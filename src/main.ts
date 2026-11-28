import { createApp } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import './style.css'
import App from './App.vue'
import { isDate } from './dates.ts'
import HomeView from './views/HomeView.vue'
import DayView from './views/DayView.vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/day/:date', name: 'day', component: DayView, props: true },
    { path: '/:pathMatch(.*)*', redirect: { name: 'home' } },
  ],
  scrollBehavior(to, from, savedPosition) {
    return savedPosition ?? (to.path === from.path ? false : { top: 0 })
  },
})

router.beforeEach(to => {
  if (to.name === 'day' && !isDate(to.params.date)) return { name: 'home' }
})

createApp(App).use(router).mount('#app')
