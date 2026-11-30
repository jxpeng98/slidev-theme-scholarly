import type { RouteRecordRaw } from 'vue-router'

export default (routes: RouteRecordRaw[]) => {
  // Reuse the theme's existing print-mode setup and password guard.
  const handout = routes.find(route => route.name === 'scholarly-handout')
  if (handout) routes.unshift({
    path: '/lecture-notes',
    name: 'demo-lecture-notes',
    component: () => import('../components/LectureNotes.vue'),
    beforeEnter: handout.beforeEnter,
  })
  return routes
}
