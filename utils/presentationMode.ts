// Accept Vue Router's reactive fullPath; also support callers outside a component.
function currentRoute() {
  if (typeof window === 'undefined') return ''
  return window.location.hash.startsWith('#/')
    ? window.location.hash.slice(1) + window.location.search
    : window.location.pathname + window.location.search
}

export const isPrintExportRoute = (route = currentRoute()) =>
  /(?:[?&])print(?:=|&|$)/.test(route) || /\/(?:export|print)(?:[/?#]|$)/.test(route)

export const isInteractiveSlideRoute = (route = currentRoute()) =>
  !!route && !isPrintExportRoute(route)
  && !/(?:[?&])embedded(?:=|&|$)/.test(route)
  && !/\/(?:overview|notes|lecture-notes|handout|entry|presenter)(?:[/?#]|$)/.test(route)
