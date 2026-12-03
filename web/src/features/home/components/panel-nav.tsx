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
import type { MouseEvent } from 'react'
import { useTranslation } from 'react-i18next'

import { cn } from '@/lib/utils'

export type PanelNavItem = {
  id: string
  label: string
}

interface PanelNavProps {
  items: PanelNavItem[]
  activeIndex: number
  onSelect: (index: number) => void
}

/**
 * Anchor rail for the two landing panels. Desktop shows a vertical rail with
 * labels on hover; touch layouts fall back to a small capsule so the copy keeps
 * the full width.
 */
export function PanelNav(props: PanelNavProps) {
  const { t } = useTranslation()

  const renderItem = (item: PanelNavItem, index: number, compact: boolean) => {
    const active = index === props.activeIndex

    const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
      event.preventDefault()
      props.onSelect(index)
    }

    if (compact) {
      return (
        <a
          key={item.id}
          href={`#${item.id}`}
          aria-current={active ? 'true' : undefined}
          onClick={handleClick}
          className={cn(
            'rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors duration-200',
            active
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          {t(item.label)}
        </a>
      )
    }

    return (
      <a
        key={item.id}
        href={`#${item.id}`}
        aria-current={active ? 'true' : undefined}
        onClick={handleClick}
        className='group focus-visible:ring-ring flex items-center gap-3 rounded-full py-1.5 pl-3 focus-visible:ring-2 focus-visible:outline-none'
      >
        <span
          className={cn(
            'text-xs font-medium transition-all duration-300',
            active
              ? 'text-foreground opacity-100'
              : 'text-muted-foreground opacity-0 group-hover:opacity-100'
          )}
        >
          {t(item.label)}
        </span>
        <span
          className={cn(
            'block rounded-full transition-all duration-300',
            active
              ? 'bg-primary h-5 w-1.5'
              : 'bg-muted-foreground/35 group-hover:bg-muted-foreground/70 size-1.5'
          )}
        />
      </a>
    )
  }

  return (
    <>
      <nav
        aria-label={t('Sections')}
        className='fixed top-1/2 right-3 z-30 hidden -translate-y-1/2 md:block'
      >
        <ul className='flex flex-col items-end gap-3'>
          {props.items.map((item, index) => (
            <li key={item.id}>{renderItem(item, index, false)}</li>
          ))}
        </ul>
      </nav>

      <nav
        aria-label={t('Sections')}
        className='border-border/60 bg-background/75 fixed right-4 bottom-5 z-30 flex items-center gap-0.5 rounded-full border p-1 shadow-sm backdrop-blur-md md:hidden'
      >
        {props.items.map((item, index) => renderItem(item, index, true))}
      </nav>
    </>
  )
}
