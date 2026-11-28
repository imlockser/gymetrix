import { deepEqual, equal, throws } from 'node:assert/strict'
import { test } from 'node:test'
import { isDate, mondayOf, shiftDate, weekday } from '../src/dates.ts'
import { calendarDay, chartSeries, emptyJournal, listSessions, parseJournal, parseWeight, updateWeight } from '../src/journal.ts'

test('set weights propagate forward, preserving earlier sets and accepting decimal commas', () => {
  const sets = ['', '', '']
  updateWeight(sets, 0, '60')
  deepEqual(sets, ['60', '60', '60'])
  updateWeight(sets, 1, '65,5')
  deepEqual(sets, ['60', '65,5', '65,5'])
  updateWeight(sets, 2, '50')
  deepEqual(sets.map(parseWeight), [60, 65.5, 50])
  updateWeight(sets, 0, '')
  deepEqual(sets, ['', '65,5', '50'])
  equal(parseWeight('-5'), null)
  equal(parseWeight('0'), 0)
  equal(parseWeight('2,1234'), null)
  equal(parseWeight('10000'), null)
})

test('week calculations preserve calendar dates across year boundaries', () => {
  equal(mondayOf('2027-01-01'), '2026-12-28')
  equal(shiftDate('2027-01-01', -7), '2026-12-25')
  equal(weekday('2027-01-01'), 4)
  equal(isDate('2027-02-29'), false)
  equal(isDate('2028-02-29'), true)
})

test('all-session and weekday charts use observed sets and the maximum of each session', () => {
  const journal = emptyJournal()
  journal.workouts['2026-11-23'] = [{ id: 'bench-press', weights: [50, 55] }, { id: 'squat', weights: [] }]
  journal.workouts['2026-11-25'] = [{ id: 'bench-press', weights: [65, 60] }, { id: 'squat', weights: [70] }]
  journal.workouts['2026-11-30'] = [{ id: 'bench-press', weights: [60, 62.5] }]
  const all = chartSeries(listSessions(journal))
  const mondays = chartSeries(listSessions(journal, 0))
  deepEqual(all.get('bench-press')?.map(point => point.y), [55, 65, 62.5])
  deepEqual(mondays.get('bench-press')?.map(point => point.y), [55, 62.5])
  deepEqual(mondays.get('bench-press')?.at(-1)?.weights, [60, 62.5])
  equal(mondays.has('squat'), false)
})

test('only valid versioned backups restore and retain omitted exercises in session snapshots', () => {
  const journal = emptyJournal()
  journal.plans[0] = ['bench-press', 'push-up']
  journal.workouts['2026-11-23'] = [{ id: 'bench-press', weights: [60] }, { id: 'push-up', weights: [] }]
  deepEqual(parseJournal(JSON.stringify(journal)), journal)
  throws(() => parseJournal(JSON.stringify({ ...journal, version: 2 })))
  throws(() => parseJournal(JSON.stringify({ ...journal, plans: { 0: ['constructor'] } })))
  throws(() => parseJournal(JSON.stringify({ ...journal, plans: { 0: ['push-up', 'push-up'] } })))
  throws(() => parseJournal(JSON.stringify({ ...journal, workouts: { '2026-02-30': journal.workouts['2026-11-23'] } })))
  throws(() => parseJournal(JSON.stringify({ ...journal, workouts: { '2026-11-23': [{ id: 'push-up', weights: [-1] }] } })))
})

test('missed workouts start with the schedule and exclude today and recorded sessions', () => {
  const journal = emptyJournal()
  journal.plans[0] = ['bench-press']
  journal.planStarts = { 0: '2026-11-24' }
  equal(calendarDay(journal, '2026-11-23', '2026-12-08').count, 0)
  equal(calendarDay(journal, '2026-11-23', '2026-12-08').missed, false)
  equal(calendarDay(journal, '2026-11-30', '2026-12-08').missed, true)
  equal(calendarDay(journal, '2026-11-30', '2026-11-30').missed, false)
  equal(calendarDay(journal, '2026-12-14', '2026-12-08').missed, false)
  equal(calendarDay(journal, '2026-12-01', '2026-12-08').count, 0)
  journal.workouts['2026-11-30'] = [{ id: 'bench-press', weights: [] }]
  equal(calendarDay(journal, '2026-11-30', '2026-12-08').missed, true)
  journal.workouts['2026-11-30'] = [{ id: 'bench-press', weights: [0] }]
  equal(calendarDay(journal, '2026-11-30', '2026-12-08').missed, false)
  equal(calendarDay(journal, '2026-11-30', '2026-12-08').saved, true)
  deepEqual(parseJournal(JSON.stringify(journal)), journal)
  throws(() => parseJournal(JSON.stringify({ ...journal, planStarts: { 0: '2026-02-30' } })))
})

test('cardio duration survives backup and counts as a workout without adding weight chart points', () => {
  const journal = emptyJournal()
  journal.plans[0] = ['cardio']
  journal.planStarts = { 0: '2026-11-23' }
  journal.workouts['2026-11-23'] = [{ id: 'cardio', weights: [], durationMinutes: 25.5 }]
  deepEqual(parseJournal(JSON.stringify(journal)), journal)
  equal(calendarDay(journal, '2026-11-23', '2026-11-24').saved, true)
  equal(calendarDay(journal, '2026-11-23', '2026-11-24').missed, false)
  const sessions = listSessions(journal)
  equal(sessions.length, 1)
  equal(chartSeries(sessions).size, 0)
  for (const durationMinutes of [0, -1, 1441, '30']) {
    throws(() => parseJournal(JSON.stringify({ ...journal, workouts: { '2026-11-23': [{ id: 'cardio', weights: [], durationMinutes }] } })))
  }
  journal.workouts['2026-11-23']!.push({ id: 'bench-press', weights: [50] })
  equal(chartSeries(listSessions(journal)).get('bench-press')?.[0]?.y, 50)
})
