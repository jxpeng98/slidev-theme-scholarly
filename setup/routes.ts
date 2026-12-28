import type { RouteRecordRaw } from 'vue-router'
import configs from '#slidev/configs'

declare const __SCHOLARLY_SLIDES_ONLY__: boolean

export default (routes: RouteRecordRaw[]) => {
  // Compile out both reading views from presentation-only production bundles.
  if (__SCHOLARLY_SLIDES_ONLY__) return routes
  // Follow Slidev's print availability and password guard, including in static builds.
  const print = routes.find(route => route.name === 'print')
  if (print) routes.unshift({
    path: '/handout',
    name: 'scholarly-handout',
    component: () => import('../components/ScholarlyHandout.vue'),
    beforeEnter: [
      ...(Array.isArray(print.beforeEnter) ? print.beforeEnter : print.beforeEnter ? [print.beforeEnter] : []),
      (to) => {
        const url = new URL(location.href)
        if (url.searchParams.get('print') === 'true') return true
        for (const [key, value] of Object.entries(to.query)) {
          if (typeof value === 'string') url.searchParams.set(key, value)
        }
        url.searchParams.set('print', 'true')
        if (configs.routerMode === 'hash') url.hash = to.fullPath
        else url.pathname = `${import.meta.env.BASE_URL}${to.path.replace(/^\//, '')}`
        location.replace(url.href)
        // Slidev 53.3+ reports a rejected first navigation as an error, so leave it pending until the page unloads.
        return new Promise<never>(() => {})
      },
    ],
  })
  // Reading mode is available during authoring too; keep Slidev's existing remote guard.
  const guarded = print || routes.find(route => route.name === 'notes')
  routes.unshift({
    path: '/lecture-notes',
    name: 'scholarly-notes',
    component: () => import('../components/ScholarlyNotes.vue'),
    beforeEnter: guarded?.beforeEnter,
  })
  return routes
}
