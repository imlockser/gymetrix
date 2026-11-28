import type { ExerciseId } from './journal.ts'

// ExerciseDB V1 media IDs; explicit variants avoid ambiguous name searches.
export const exerciseMedia = {
  'assisted-pull-up': {"id":"kiJ4Z2K","name":"assisted pull-up"},
  'barbell-curl': {"id":"25GPyDY","name":"barbell curl"},
  'leg-extension': {"id":"my33uHU","name":"lever leg extension"},
  'pec-deck': {"id":"v3xmPAR","name":"lever seated fly"},
  'incline-machine-press': {"id":"jHAnWmT","name":"lever incline chest press"},
  'rope-triceps-pushdown': {"id":"dU605di","name":"cable pushdown (with rope attachment)"},
  'dumbbell-shoulder-press': {"id":"znQUdHY","name":"dumbbell seated shoulder press"},
  'lying-barbell-triceps-extension': {"id":"h8LFzo9","name":"barbell lying triceps extension skull crusher"},
  'machine-calf-raise': {"id":"ykUOVze","name":"lever standing calf raise"},
  "bench-press": {
    "id": "EIeI8Vf",
    "name": "barbell bench press"
  },
  "incline-press": {"id":"ns0SIbU","name":"dumbbell incline bench press"},
  "chest-fly": {
    "id": "yz9nUhF",
    "name": "dumbbell fly"
  },
  "push-up": {
    "id": "I4hDWkc",
    "name": "push-up"
  },
  "pull-up": {
    "id": "lBDjFxJ",
    "name": "pull-up"
  },
  "lat-pulldown": {
    "id": "LEprlgG",
    "name": "cable lat pulldown full range of motion"
  },
  "barbell-row": {
    "id": "eZyBC3j",
    "name": "barbell bent over row"
  },
  "seated-row": {
    "id": "fUBheHs",
    "name": "cable seated row"
  },
  "deadlift": {
    "id": "ila4NZS",
    "name": "barbell deadlift"
  },
  "squat": {
    "id": "qXTaZnJ",
    "name": "barbell full squat"
  },
  "leg-press": {
    "id": "10Z2DXU",
    "name": "sled 45в° leg press"
  },
  "romanian-deadlift": {
    "id": "wQ2c4XD",
    "name": "barbell romanian deadlift"
  },
  "leg-curl": {
    "id": "17lJ1kr",
    "name": "lever lying leg curl"
  },
  "calf-raise": {
    "id": "8ozhUIZ",
    "name": "barbell standing calf raise"
  },
  "overhead-press": {
    "id": "Kyd9Rz5",
    "name": "barbell standing wide military press"
  },
  "lateral-raise": {
    "id": "DsgkuIt",
    "name": "dumbbell lateral raise"
  },
  "biceps-curl": {
    "id": "NbVPDMW",
    "name": "dumbbell biceps curl"
  },
  "triceps-pushdown": {
    "id": "3ZflifB",
    "name": "cable pushdown"
  },
  "crunch": {
    "id": "TFqbd8t",
    "name": "crunch floor"
  }
} satisfies Record<Exclude<ExerciseId, 'cardio'>, { id: string; name: string }>
