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
import { type CSSProperties, type ElementType } from 'react'

import { cn } from '@/lib/utils'

type SplitTextEffect = 'rise' | 'blur' | 'fade'

interface SplitTextProps {
  /** Plain text to split. Inline markup is not supported. */
  text: string
  /** Rendered element; keep the semantic tag on the caller side when splitting a heading. */
  as?: ElementType
  /** `chars` splits per character (CJK friendly), `words` splits per word. */
  splitType?: 'chars' | 'words'
  effect?: SplitTextEffect
  /** Clips each piece so it can be revealed instead of faded. */
  mask?: boolean
  /** Stagger between pieces, in milliseconds. */
  delay?: number
  /** Delay before the first piece, in milliseconds. */
  startDelay?: number
  /** Single piece animation duration, in seconds. */
  duration?: number
  className?: string
  style?: CSSProperties
}

const SPACE_RE = /^\s+$/

/**
 * Text reveal primitive: splits text into pieces and staggers a CSS keyframe
 * per piece. Animation is CSS-driven so `prefers-reduced-motion` degrades to
 * static text without JS, and no animation library is required.
 */
export function SplitText(props: SplitTextProps) {
  const {
    text,
    as: Tag = 'span',
    splitType = 'chars',
    effect = 'rise',
    mask = false,
    delay = 30,
    startDelay = 0,
    duration = 1.1,
    className,
    style,
  } = props

  const pieces =
    splitType === 'chars'
      ? Array.from(text)
      : text.split(/(\s+)/).filter(Boolean)

  return (
    <Tag className={cn('split-text', className)} style={style}>
      {/* Assistive tech reads the sentence once; the split pieces are hidden. */}
      <span className='sr-only'>{text}</span>
      {pieces.map((piece, index) =>
        SPACE_RE.test(piece) ? (
          <span key={index} aria-hidden className='split-text__space'>
            {piece}
          </span>
        ) : (
          <span
            key={index}
            aria-hidden
            className={cn('split-text__mask', mask && 'is-masked')}
          >
            <span
              className='split-text__piece'
              data-effect={effect}
              style={{
                animationDelay: `${startDelay + index * delay}ms`,
                animationDuration: `${duration}s`,
              }}
            >
              {piece}
            </span>
          </span>
        )
      )}
    </Tag>
  )
}
