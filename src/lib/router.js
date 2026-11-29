import { useEffect, useState } from 'react'

const read = () => window.location.hash.replace(/^#\/?/, '') || 'home'

export function useRoute() {
  const [route, setRoute] = useState(read)
  useEffect(() => {
    const onChange = () => setRoute(read())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}

export const href = (path) => `#/${path}`

export function go(path) {
  window.location.hash = `/${path}`
}
