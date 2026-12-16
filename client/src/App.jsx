import React, { Suspense, lazy, useState, useEffect, useCallback, useRef } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './index.css'
import Scene from './canvas/Scene'
import Preloader from './components/Preloader'
import AboutSection from './components/AboutSection'
import ServicesSection from './components/ServicesSection'
import HeroSection from './components/HeroSection'
import KolkataMapOverlay from './components/KolkataMapOverlay'
import ProjectShowcase from './components/ProjectShowcase'
import WorkedWithSection from './components/WorkedWithSection'
import FooterSection from './components/FooterSection'
import Navbar from './components/Navbar'
import SectionNavigator from './components/SectionNavigator'
import MobileView from './components/mobile/MobileView'
import { useScrollTimeline } from './hooks/useScrollTimeline'
import { useIsMobileOrTablet } from './hooks/useIsMobileOrTablet'

const AdminPage = lazy(() => import('./components/admin/AdminPage'))

function checkIsAdminRoute() {
  if (typeof window === 'undefined') return false
  return (
    window.location.pathname.startsWith('/giveyoursoul') ||
    window.location.hash.startsWith('#/giveyoursoul')
  )
}

function App() {
  const isMobileOrTablet = useIsMobileOrTablet()
  const [isAdminRoute, setIsAdminRoute] = useState(checkIsAdminRoute)
  const [isPreloaderDone, setIsPreloaderDone] = useState(false)
  const sceneSnapRef = useRef(null)

  useEffect(() => {
    const syncRoute = () => setIsAdminRoute(checkIsAdminRoute())
    window.addEventListener('popstate', syncRoute)
    window.addEventListener('hashchange', syncRoute)
    return () => {
      window.removeEventListener('popstate', syncRoute)
      window.removeEventListener('hashchange', syncRoute)
    }
  }, [])

  const navigateHome = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/')
      setIsAdminRoute(false)
      window.scrollTo(0, 0)
    }
  }, [])

  // Initialize Lenis smooth scroll + GSAP ScrollTrigger ONLY on desktop main site
  const lenisRef = useScrollTimeline(isPreloaderDone, !isMobileOrTablet && !isAdminRoute)

  // Lock scroll during preloader, reset to top, and refresh on complete (for desktop)
  useEffect(() => {
    if (isAdminRoute) {
      document.body.style.overflow = ''
      return
    }
    if (isMobileOrTablet) return

    if (!isPreloaderDone) {
      document.body.style.overflow = 'hidden'
      window.scrollTo(0, 0)
    } else {
      document.body.style.overflow = ''
      window.scrollTo(0, 0)
      setTimeout(() => {
        ScrollTrigger.refresh()
      }, 100)
    }
  }, [isPreloaderDone, isMobileOrTablet, isAdminRoute])

  // Called by HeroSection once it has measured the 'O' gap pixel offset from screen center
  const handleGapMeasured = useCallback((screenOffsetX) => {
    // screenOffsetX = gapCenterX - viewportCenterX (negative when gap is left of center)
    // We pass the raw pixel offset to Scene — it translates the canvas div by that many px
    console.log('[App] O-gap screen offset from center:', screenOffsetX.toFixed(1), 'px')
    if (sceneSnapRef.current) {
      sceneSnapRef.current(screenOffsetX)
    } else {
      console.warn('[App] sceneSnapRef not set yet')
    }
  }, [])

  if (isAdminRoute) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#03040b] text-white flex items-center justify-center text-sm text-white/70">
            Loading Admin Console...
          </div>
        }
      >
        <AdminPage onNavigateHome={navigateHome} />
      </Suspense>
    )
  }

  // On mobile & tablet: render lightweight, static, zero-WebGL mobile experience
  if (isMobileOrTablet) {
    return <MobileView />
  }

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        background: '#000',
        color: '#fff',
        overflowX: 'hidden',
      }}
    >
      {/* Layer 0: WebGPU Black Hole Canvas (fixed behind everything) */}
      <Scene
        isPreloaderDone={isPreloaderDone}
        registerSnapCallback={(fn) => { sceneSnapRef.current = fn }}
      />

      {/* Layer 1: Scrollable content (hero wordmark, about us section, map, project showcase, worked with stage) */}
      <div style={{ position: 'relative', zIndex: 10 }}>
        <HeroSection
          isPreloaderDone={isPreloaderDone}
          onGapMeasured={handleGapMeasured}
        />
        <AboutSection isPreloaderDone={isPreloaderDone} />
        <ServicesSection isPreloaderDone={isPreloaderDone} />
        <KolkataMapOverlay isPreloaderDone={isPreloaderDone} />
        <ProjectShowcase isPreloaderDone={isPreloaderDone} />
        <WorkedWithSection isPreloaderDone={isPreloaderDone} />
        <FooterSection isPreloaderDone={isPreloaderDone} />
      </div>

      {/* Layer 2: Preloader overlay (highest, removed on complete) */}
      {!isPreloaderDone && (
        <Preloader onComplete={() => setIsPreloaderDone(true)} />
      )}

      {/* Layer 3: Floating Section Up/Down Controls & Bottom Navbar */}
      <SectionNavigator isPreloaderDone={isPreloaderDone} lenisRef={lenisRef} />
      <Navbar isPreloaderDone={isPreloaderDone} />
    </div>
  )
}

export default App
