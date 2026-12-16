import React, { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'

const SECTIONS = [
  { id: 'hero', label: 'Hero', progress: 0 },
  { id: 'about', label: 'About Us', progress: 0.14 },
  { id: 'services', label: 'Services', progress: 0.32 },
  { id: 'map', label: 'Ecosystem Map', progress: 0.55 },
  { id: 'projects', label: 'Projects', progress: 0.66 },
  { id: 'worked-with', label: 'Worked With', progress: 0.86 },
  { id: 'contact', label: 'Contact', progress: 0.96 },
  { id: 'footer', label: 'Footer', progress: 1.0 },
]

const PROGRESS_THRESHOLD = 0.015

export default function SectionNavigator({ isPreloaderDone, lenisRef }) {
  const containerRef = useRef(null)
  const hasEnteredRef = useRef(false)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (!isPreloaderDone || hasEnteredRef.current || !containerRef.current) return
    hasEnteredRef.current = true

    gsap.fromTo(
      containerRef.current,
      { y: 28, opacity: 0, filter: 'blur(8px)' },
      {
        y: 0,
        opacity: 1,
        filter: 'blur(0px)',
        duration: 1.1,
        delay: 1.3,
        ease: 'power3.out',
      }
    )
  }, [isPreloaderDone])

  useEffect(() => {
    if (!isPreloaderDone) return

    const syncProgress = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight
      const current = maxScroll > 0 ? window.scrollY / maxScroll : 0
      setProgress(Math.min(1, Math.max(0, current)))
    }

    syncProgress()
    window.addEventListener('scroll', syncProgress, { passive: true })
    window.addEventListener('resize', syncProgress, { passive: true })
    return () => {
      window.removeEventListener('scroll', syncProgress)
      window.removeEventListener('resize', syncProgress)
    }
  }, [isPreloaderDone])

  if (!isPreloaderDone) return null

  const prevSection = [...SECTIONS]
    .reverse()
    .find((section) => section.progress < progress - PROGRESS_THRESHOLD)

  const nextSection = SECTIONS.find(
    (section) => section.progress > progress + PROGRESS_THRESHOLD
  )

  const scrollToProgress = (targetProgress) => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight
    const targetY = Math.max(0, Math.round(maxScroll * targetProgress))

    if (lenisRef?.current) {
      lenisRef.current.scrollTo(targetY, { duration: 1.15 })
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' })
    }
  }

  return (
    <div
      ref={containerRef}
      className="hero-section-nav-cluster"
      style={{ opacity: 0 }}
    >
      <div className="hero-subtext-actions">
        <button
          type="button"
          className="hero-subtext-icon-btn"
          disabled={!prevSection}
          onClick={() => prevSection && scrollToProgress(prevSection.progress)}
          title={prevSection ? `Previous: ${prevSection.label}` : 'At top'}
          aria-label={prevSection ? `Go to ${prevSection.label}` : 'Previous section unavailable'}
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="12" y1="20" x2="12" y2="4" />
            <polyline points="6 10 12 4 18 10" />
          </svg>
        </button>

        <button
          type="button"
          className="hero-subtext-icon-btn"
          disabled={!nextSection}
          onClick={() => nextSection && scrollToProgress(nextSection.progress)}
          title={nextSection ? `Next: ${nextSection.label}` : 'At bottom'}
          aria-label={nextSection ? `Go to ${nextSection.label}` : 'Next section unavailable'}
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="12" y1="4" x2="12" y2="20" />
            <polyline points="6 14 12 20 18 14" />
          </svg>
        </button>
      </div>
    </div>
  )
}
