/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
import { useCallback, useEffect, useRef, useState } from 'react'

import { PanelNav, type PanelNavItem } from './panel-nav'
import { Capabilities } from './sections/capabilities'
import { Hero } from './sections/hero'
import { TopographyBackground } from './topography-background'

const PANELS: PanelNavItem[] = [
  { id: 'home', label: 'Home' },
  { id: 'capabilities', label: 'Capabilities' },
]

interface HomeDeckProps {
  isAuthenticated: boolean
}

/**
 * Two full-height panels over one fixed canvas. The scroll container owns the
 * snap, so the window never scrolls and the background cannot drift.
 */
export function HomeDeck(props: HomeDeckProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  // Kept from the first render: the scroll sync below may clear the fragment
  // before the deep-link effect reads it.
  const initialHashRef = useRef(window.location.hash)
  const lastHashRef = useRef(initialHashRef.current)
  const [activeIndex, setActiveIndex] = useState(0)

  const goTo = useCallback(
    (index: number, behavior: ScrollBehavior = 'smooth') => {
      const container = containerRef.current
      const panel =
        container?.querySelectorAll<HTMLElement>('[data-panel]')[index]
      if (!container || !panel) return

      const reduceMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches

      container.scrollTo({
        top: panel.offsetTop,
        behavior: reduceMotion ? 'auto' : behavior,
      })
      setActiveIndex(index)
    },
    []
  )

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let frame = 0

    const sync = () => {
      frame = 0
      const panels = [
        ...container.querySelectorAll<HTMLElement>('[data-panel]'),
      ]
      const bounds = container.getBoundingClientRect()
      const probe = bounds.top + bounds.height * 0.4

      let next = 0
      for (const [index, panel] of panels.entries()) {
        if (panel.getBoundingClientRect().top <= probe) next = index
      }

      setActiveIndex(next)

      // The first panel keeps a clean `/` URL; only deeper panels own a hash.
      const hash = next === 0 ? '' : `#${PANELS[next].id}`
      if (hash !== lastHashRef.current) {
        lastHashRef.current = hash
        const { pathname, search } = window.location
        window.history.replaceState(null, '', `${pathname}${search}${hash}`)
      }
    }

    const onScroll = () => {
      if (frame) return
      frame = requestAnimationFrame(sync)
    }

    container.addEventListener('scroll', onScroll, { passive: true })
    sync()

    return () => {
      container.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  useEffect(() => {
    const target = initialHashRef.current.replace('#', '')
    const index = PANELS.findIndex((panel) => panel.id === target)
    if (index > 0) goTo(index, 'auto')
  }, [goTo])

  useEffect(() => {
    const moveTo = (index: number) => {
      const clamped = Math.min(Math.max(index, 0), PANELS.length - 1)
      if (clamped !== activeIndex) goTo(clamped)
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return
      if (event.metaKey || event.ctrlKey || event.altKey) return

      const target = event.target
      if (
        target instanceof HTMLElement &&
        target.closest('input, textarea, select, [contenteditable="true"]')
      ) {
        return
      }

      switch (event.key) {
        case 'ArrowDown':
        case 'PageDown':
          moveTo(activeIndex + 1)
          break
        case 'ArrowUp':
        case 'PageUp':
          moveTo(activeIndex - 1)
          break
        case 'Home':
          moveTo(0)
          break
        case 'End':
          moveTo(PANELS.length - 1)
          break
        default:
          return
      }

      event.preventDefault()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeIndex, goTo])

  return (
    <div className='home-deck relative isolate min-h-svh'>
      <TopographyBackground activeIndex={activeIndex} />
      <div
        aria-hidden
        className='home-veil pointer-events-none fixed inset-0 -z-10'
      />
      <div
        aria-hidden
        className='home-top-fade pointer-events-none fixed inset-x-0 top-0 z-20'
      />

      <div
        ref={containerRef}
        className='relative h-[100svh] overflow-y-auto overscroll-contain md:snap-y md:snap-mandatory'
      >
        <Hero isAuthenticated={props.isAuthenticated} />
        <Capabilities
          active={activeIndex === 1}
          isAuthenticated={props.isAuthenticated}
        />
      </div>

      <PanelNav items={PANELS} activeIndex={activeIndex} onSelect={goTo} />
    </div>
  )
}
