import { useCallback, useEffect, useState } from 'react'
import Preloader from './sections/Preloader.jsx'
import TerminalLoader from './sections/TerminalLoader.jsx'
import ParticleDemo from './sections/ParticleDemo.jsx'
import Projects from './sections/Projects.jsx'
import PixelCurtain from './components/PixelCurtain.jsx'
import ScreenTransition from './components/ScreenTransition.jsx'
import ParallelogramButton from './components/ParallelogramButton.jsx'
import SiteHeader from './components/SiteHeader.jsx'
import DotField from './components/DotField.jsx'
import SocialLinks from './sections/SocialLinks.jsx'
import Formacion from './sections/Formacion.jsx'
import NotFound from './sections/NotFound.jsx'
import { playCancel } from './utils/soundEffects.js'
import {
  getRelativePath,
  parseRoute,
  screenToPath,
  updateBrowserUrl,
} from './utils/router.js'

function App() {
  const [route, setRoute] = useState(() => parseRoute(getRelativePath()))
  const isInitialNotFound = route.screen === 'not-found'

  const [showPreloader, setShowPreloader] = useState(!isInitialNotFound)
  const [showTerminal, setShowTerminal] = useState(false)
  const [showCurtain, setShowCurtain] = useState(false)
  const [siteVisible, setSiteVisible] = useState(isInitialNotFound)
  const [pendingTransition, setPendingTransition] = useState(null)

  const activeScreen = route.screen

  // Sincronizar el título de la pestaña con la ruta activa
  useEffect(() => {
    document.title = route.title
  }, [route.title])

  // Asegurar que siempre inicie en la parte superior sin restaurar posiciones anteriores
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual'
    }
    window.scrollTo(0, 0)
  }, [])

  const handlePreloaderDone = useCallback(() => {
    setShowPreloader(false)
    setShowTerminal(true)
  }, [])
  const handleTerminalReveal = useCallback(() => setShowCurtain(true), [])
  const handleTerminalDone = useCallback(() => setShowTerminal(false), [])
  const handleCurtainCovered = useCallback(() => {
    window.scrollTo(0, 0)
    setSiteVisible(true)
  }, [])
  const handleCurtainDone = useCallback(() => setShowCurtain(false), [])

  const navigateTo = useCallback(
    (target, { projectId = null, skipHistory = false } = {}) => {
      if (!target || pendingTransition) return

      const targetPath = target.startsWith('/')
        ? target
        : screenToPath(target, projectId)
      const nextRoute = parseRoute(targetPath)

      if (nextRoute.screen === route.screen && nextRoute.path === route.path) {
        return
      }

      // Cambio de pestaña dentro de /proyectos/:id sin transición de pantalla completa
      if (nextRoute.screen === 'projects' && route.screen === 'projects') {
        setRoute(nextRoute)
        if (!skipHistory) {
          updateBrowserUrl(nextRoute.path)
        }
        return
      }

      setPendingTransition({ route: nextRoute, skipHistory })
    },
    [route.screen, route.path, pendingTransition]
  )

  const handleSelectProject = useCallback(
    (projectId) => {
      navigateTo('projects', { projectId })
    },
    [navigateTo]
  )

  const handleTransitionCovered = useCallback(() => {
    if (pendingTransition) {
      const { route: nextRoute, skipHistory } = pendingTransition
      setRoute(nextRoute)
      if (!skipHistory) {
        updateBrowserUrl(nextRoute.path)
      }
      window.scrollTo(0, 0)
    }
  }, [pendingTransition])

  const handleTransitionDone = useCallback(() => {
    setPendingTransition(null)
  }, [])

  // Sincronizar con botones Atrás / Adelante del navegador
  useEffect(() => {
    const handlePopState = () => {
      const nextRoute = parseRoute(getRelativePath())
      setRoute(nextRoute)
      setPendingTransition(null)
      setShowPreloader(false)
      setShowTerminal(false)
      setShowCurtain(false)
      setSiteVisible(true)
      window.scrollTo(0, 0)
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  // Atajo ESC para regresar al menú principal cuando no hay modales abiertos
  useEffect(() => {
    if (!siteVisible || activeScreen === 'home' || pendingTransition) {
      return undefined
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !document.querySelector('[role="dialog"]')) {
        playCancel()
        navigateTo('home')
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [siteVisible, activeScreen, pendingTransition, navigateTo])

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100">
      <main
        className={`min-h-screen w-full transition-opacity duration-500 ${
          siteVisible ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        {siteVisible && <DotField />}

        {/* Pantalla activa según la subruta actual */}
        {siteVisible && (
          <div className="relative z-10">
            {activeScreen === 'home' && (
              <ParticleDemo
                onSelectScreen={navigateTo}
                isTransitioning={Boolean(pendingTransition)}
              />
            )}
            {activeScreen === 'projects' && (
              <Projects
                activeProjectId={route.projectId}
                onSelectProject={handleSelectProject}
              />
            )}
            {activeScreen === 'formacion' && <Formacion />}
            {activeScreen === 'contact' && <SocialLinks />}
            {activeScreen === 'not-found' && (
              <NotFound
                attemptedPath={route.path}
                onNavigate={navigateTo}
                disabled={Boolean(pendingTransition)}
              />
            )}
          </div>
        )}

        {/* Botón único de regreso al menú en pantallas secundarias */}
        {siteVisible && activeScreen !== 'home' && (
          <div className="fixed top-4 right-4 sm:top-6 sm:right-6 z-40">
            <ParallelogramButton
              variant="back"
              label="Menú"
              disabled={Boolean(pendingTransition)}
              onClick={() => navigateTo('home')}
            />
          </div>
        )}

        {siteVisible && (
          <SiteHeader
            isHome={activeScreen === 'home'}
            onGoHome={() => navigateTo('home')}
          />
        )}
      </main>

      {showPreloader && <Preloader onDone={handlePreloaderDone} />}
      {showTerminal && (
        <TerminalLoader
          onReveal={handleTerminalReveal}
          onDone={handleTerminalDone}
        />
      )}
      {showCurtain && (
        <PixelCurtain
          onCovered={handleCurtainCovered}
          onDone={handleCurtainDone}
        />
      )}
      {pendingTransition && (
        <ScreenTransition
          onCovered={handleTransitionCovered}
          onDone={handleTransitionDone}
        />
      )}
    </div>
  )
}

export default App
