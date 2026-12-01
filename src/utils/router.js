import { projects } from '../data/projects.js'

const BASE_PATH = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '')

export const VALID_ROUTES = [
  { id: 'home', path: '/', label: 'Inicio', code: '00' },
  { id: 'projects', path: '/proyectos', label: 'Proyectos', code: '01' },
  { id: 'formacion', path: '/formacion', label: 'Formación', code: '02' },
  { id: 'contact', path: '/contacto', label: 'Contacto', code: '03' },
]

/**
 * Normaliza una ruta relativa eliminando el prefijo base de Vite y barras finales.
 * Ej: "/Portafolio_Dev/proyectos/" -> "/proyectos"
 */
export function getRelativePath(pathname = window.location.pathname) {
  let path = pathname || '/'

  if (BASE_PATH && path.toLowerCase().startsWith(BASE_PATH.toLowerCase())) {
    path = path.slice(BASE_PATH.length) || '/'
  }

  if (!path.startsWith('/')) {
    path = `/${path}`
  }

  if (path.length > 1) {
    path = path.replace(/\/+$/, '')
  }

  return path
}

/**
 * Construye la URL completa incluyendo el base path de Vite (/Portafolio_Dev).
 */
export function buildUrl(relativePath = '/') {
  const normalized = relativePath.startsWith('/')
    ? relativePath
    : `/${relativePath}`

  if (!BASE_PATH) return normalized
  return normalized === '/' ? `${BASE_PATH}/` : `${BASE_PATH}${normalized}`
}

/**
 * Resuelve una ruta relativa a la pantalla correspondiente, proyecto activo (si aplica)
 * y título del documento. Cualquier ruta desconocida cae en 'not-found'.
 */
export function parseRoute(relativePath = '/') {
  const cleanPath = getRelativePath(relativePath)
  const segments = cleanPath.split('/').filter(Boolean)

  if (segments.length === 0) {
    return {
      screen: 'home',
      projectId: null,
      path: '/',
      title: 'Erick Cuá — Developer',
    }
  }

  const [first, second, ...rest] = segments
  const section = first.toLowerCase()

  if (section === 'proyectos' && rest.length === 0) {
    const availableProjects = projects.filter((project) => !project.draft)

    if (!second) {
      return {
        screen: 'projects',
        projectId: availableProjects[0]?.id ?? null,
        path: '/proyectos',
        title: 'Proyectos — Erick Cuá',
      }
    }

    const matchedProject = availableProjects.find(
      (project) => project.id.toLowerCase() === second.toLowerCase()
    )

    if (matchedProject) {
      return {
        screen: 'projects',
        projectId: matchedProject.id,
        path: `/proyectos/${matchedProject.id}`,
        title: `${matchedProject.title} — Proyectos | Erick Cuá`,
      }
    }
  }

  if (section === 'formacion' && !second) {
    return {
      screen: 'formacion',
      projectId: null,
      path: '/formacion',
      title: 'Formación — Erick Cuá',
    }
  }

  if (section === 'contacto' && !second) {
    return {
      screen: 'contact',
      projectId: null,
      path: '/contacto',
      title: 'Contacto — Erick Cuá',
    }
  }

  return {
    screen: 'not-found',
    projectId: null,
    path: cleanPath,
    title: '404 · Sector no encontrado — Erick Cuá',
  }
}

/**
 * Convierte un identificador de pantalla (y opcionalmente un proyecto) en su subruta.
 */
export function screenToPath(screen, projectId = null) {
  switch (screen) {
    case 'home':
      return '/'
    case 'projects':
      return projectId ? `/proyectos/${projectId}` : '/proyectos'
    case 'formacion':
      return '/formacion'
    case 'contact':
      return '/contacto'
    default:
      return '/'
  }
}

/**
 * Actualiza la barra de direcciones del navegador sin recargar la página.
 */
export function updateBrowserUrl(relativePath, { replace = false } = {}) {
  if (typeof window === 'undefined') return
  const targetUrl = buildUrl(relativePath)
  const currentFull = `${window.location.pathname}${window.location.search}${window.location.hash}`

  if (currentFull === targetUrl) return

  if (replace) {
    window.history.replaceState({ path: relativePath }, '', targetUrl)
  } else {
    window.history.pushState({ path: relativePath }, '', targetUrl)
  }
}
