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
import Topography from '@/components/Topography'
import { useTheme } from '@/context/theme-provider'
import { useMediaQuery } from '@/hooks/use-media-query'

interface TopographyBackgroundProps {
  activeIndex: number
}

/**
 * The shared, fixed terrain behind both landing panels. Light mode keeps the
 * lines deliberately faint so the copy stays dominant; switching panels only
 * nudges motion and elevation instead of remounting the WebGL context.
 */
export function TopographyBackground(props: TopographyBackgroundProps) {
  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'
  const isCompact = useMediaQuery('(max-width: 768px)')
  const isHero = props.activeIndex === 0

  // Touch layouts stop the drift entirely: a still backdrop costs nothing and
  // avoids burning battery on a render loop nobody asked for.
  let speed = isHero ? 0.22 : 0.1
  let morph = isHero ? 0.18 : 0.1
  if (isCompact) {
    speed = 0
    morph = 0
  }

  return (
    <div
      aria-hidden
      className='home-topography pointer-events-none fixed inset-0 -z-10'
    >
      <Topography
        color={isDark ? '#93b4ff' : '#334155'}
        lightMode={!isDark}
        lineCount={isCompact ? 14 : 20}
        lineWidth={isDark ? 1.05 : 0.9}
        majorLines
        elevation={isHero ? 1 : 0.92}
        foreground={isDark ? 0.18 : 0.1}
        detail={0.35}
        scale={1}
        tilt={32}
        speed={speed}
        morph={morph}
        glow={isDark ? 0.42 : 0.18}
        brightness={isDark ? 0.95 : 1.1}
        opacity={isDark ? 0.44 : 0.38}
        fog={0.3}
        depthOfField={0.35}
        mouseInteraction
        hoverEffect='lift'
        mouseRadius={1.25}
        mouseStrength={0.7}
        trail={0.3}
        parallax={0.4}
        clickEffect='pulse'
        pulseZoneSelector='[data-topo-pulse]'
        intro
        dpr={isCompact ? 1.25 : 1.5}
      />
    </div>
  )
}
