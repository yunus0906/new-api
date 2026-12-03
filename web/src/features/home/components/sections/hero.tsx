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
import { CherryStudio } from '@lobehub/icons'
import { Link } from '@tanstack/react-router'
import { ArrowRight, BookOpen } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { SplitText } from '@/components/ui/split-text'
import { useStatus } from '@/hooks/use-status'

interface HeroProps {
  className?: string
  isAuthenticated?: boolean
}

const MoreIcon = () => (
  <svg
    className='text-muted-foreground/60 group-hover:text-foreground size-6 shrink-0 transition-colors'
    viewBox='0 0 24 24'
    fill='none'
    xmlns='http://www.w3.org/2000/svg'
  >
    <circle cx='6' cy='12' r='2' fill='currentColor' />
    <circle cx='12' cy='12' r='2' fill='currentColor' />
    <circle cx='18' cy='12' r='2' fill='currentColor' />
  </svg>
)

const appPillClassName =
  'group text-foreground/80 hover:border-border hover:bg-muted/30 hover:text-foreground border-border/40 bg-muted/15 flex items-center gap-3 rounded-full border px-5 py-2.5 text-sm font-medium transition-colors duration-200'

const outlineButtonClassName =
  'group border-border/50 hover:border-border hover:bg-muted/50 inline-flex h-11 items-center gap-1.5 rounded-lg px-5 text-sm font-medium'

export function Hero(props: HeroProps) {
  const { t } = useTranslation()
  const { status } = useStatus()
  const docsUrl =
    (status?.docs_link as string | undefined) || 'https://docs.newapi.pro'

  const renderDocsButton = () => {
    const isExternal = docsUrl.startsWith('http')
    if (isExternal) {
      return (
        <Button
          variant='outline'
          className={outlineButtonClassName}
          render={
            <a href={docsUrl} target='_blank' rel='noopener noreferrer' />
          }
        >
          <BookOpen className='text-muted-foreground/80 group-hover:text-foreground size-4 transition-colors duration-200' />
          <span>{t('Docs')}</span>
        </Button>
      )
    }
    return (
      <Button
        variant='outline'
        className={outlineButtonClassName}
        render={<Link to={docsUrl} />}
      >
        <BookOpen className='text-muted-foreground/80 group-hover:text-foreground size-4 transition-colors duration-200' />
        <span>{t('Docs')}</span>
      </Button>
    )
  }

  return (
    <section
      id='home'
      data-panel='home'
      /* On md+ the deck snaps page-by-page, so a panel must never be taller
       * than the viewport — otherwise the snap point strands the overflow.
       * Panels scroll inside themselves instead; mobile keeps free scrolling. */
      className='relative flex min-h-[100svh] snap-start flex-col px-6 pb-24 md:h-[100svh] md:overflow-y-auto md:pb-10'
    >
      <div className='mx-auto flex w-full max-w-6xl flex-1 flex-col pt-[var(--home-top)] pr-3 md:pr-16 lg:pr-20'>
        <div data-topo-pulse className='max-w-3xl'>
          <div
            className='landing-animate-fade-up mb-6 inline-flex items-center gap-2 rounded-full border border-blue-500/25 bg-blue-500/[0.06] px-3 py-1.5 text-[11px] font-medium text-blue-600 opacity-0 dark:border-blue-400/25 dark:bg-blue-400/[0.06] dark:text-blue-300'
            style={{ animationDelay: '0ms' }}
          >
            <span className='relative flex size-1.5'>
              <span className='absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-75' />
              <span className='relative inline-flex size-1.5 rounded-full bg-blue-500 dark:bg-blue-400' />
            </span>
            <span>{t('AI Application Infrastructure Foundation')}</span>
          </div>

          <h1 className='w-full text-[clamp(1.75rem,7.2vw,2.75rem)] leading-[1.12] font-bold tracking-[-0.03em] text-balance md:text-[clamp(3rem,4.8vw,4.25rem)] md:leading-[1.04]'>
            <SplitText
              as='span'
              className='block'
              text={t('Unified API Gateway for')}
              splitType='chars'
              effect='rise'
              mask
              startDelay={120}
              delay={32}
              duration={1.1}
            />
            <span className='landing-accent-reveal mt-1 block w-fit'>
              <span className='landing-accent-ink'>
                {t('Vast Range of AI Models')}
              </span>
            </span>
          </h1>

          <p
            className='landing-animate-fade-up text-muted-foreground mt-6 max-w-xl text-[15px] leading-[1.7] opacity-0 md:text-[17px]'
            style={{ animationDelay: '700ms' }}
          >
            {t(
              'Access a vast selection of models via a standard, unified API protocol. Power AI applications, manage digital assets, and connect the Future.'
            )}
          </p>

          <div
            className='landing-animate-fade-up mt-8 flex flex-wrap items-center gap-3 opacity-0'
            style={{ animationDelay: '900ms' }}
          >
            {props.isAuthenticated ? (
              <>
                <Button
                  className='group h-11 rounded-lg px-5 text-sm font-medium'
                  render={<Link to='/dashboard' />}
                >
                  {t('Go to Dashboard')}
                  <ArrowRight className='ml-1.5 size-4 transition-transform duration-200 group-hover:translate-x-0.5' />
                </Button>
                {renderDocsButton()}
              </>
            ) : (
              <>
                <Button
                  className='group h-11 rounded-lg px-5 text-sm font-medium'
                  render={<Link to='/sign-up' />}
                >
                  {t('Get Started')}
                  <ArrowRight className='ml-1.5 size-4 transition-transform duration-200 group-hover:translate-x-0.5' />
                </Button>
                <Button
                  variant='outline'
                  className='border-border/50 hover:border-border hover:bg-muted/50 h-11 rounded-lg px-5 text-sm font-medium'
                  render={<Link to='/pricing' />}
                >
                  {t('View Pricing')}
                </Button>
                {renderDocsButton()}
              </>
            )}
          </div>
        </div>

        <div
          className='landing-animate-fade-up relative mt-12 w-full max-w-xl opacity-0'
          style={{ animationDelay: '1200ms' }}
        >
          {/* Local scrim: the terrain passes behind this block, and small type
           * over contour lines reads as noise otherwise. */}
          <div
            aria-hidden
            className='pointer-events-none absolute -inset-6'
            style={{
              background:
                'radial-gradient(ellipse 100% 100% at 32% 50%, var(--background) 0%, transparent 72%)',
            }}
          />
          <div className='relative'>
            <div className='mb-3.5 flex flex-col gap-1'>
              <span className='text-muted-foreground/60 text-[10px] font-semibold tracking-[0.16em] uppercase'>
                {t('Supported Applications')}
              </span>
              <p className='text-muted-foreground/70 text-[11.5px] leading-relaxed'>
                {t(
                  'Supports one-click configuration and perfectly adapts to NewAPI multi-protocol configuration.'
                )}
              </p>
            </div>
            <div className='flex flex-wrap items-center gap-3'>
              <a
                href='https://cherry-ai.com'
                target='_blank'
                rel='noopener noreferrer'
                className={appPillClassName}
              >
                <CherryStudio.Color size={24} className='shrink-0' />
                <span>Cherry Studio</span>
              </a>

              <a
                href='https://ccswitch.io'
                target='_blank'
                rel='noopener noreferrer'
                className={appPillClassName}
              >
                <img
                  src='https://ccswitch.io/favicon.png'
                  alt='CC Switch'
                  className='size-6 shrink-0 rounded-md object-contain'
                  onError={(event) => {
                    event.currentTarget.style.display = 'none'
                    const fallback = event.currentTarget
                      .nextSibling as HTMLElement | null
                    if (fallback) fallback.style.display = 'flex'
                  }}
                />
                <span
                  style={{ display: 'none' }}
                  className='size-6 shrink-0 items-center justify-center rounded-md bg-blue-500/10 text-[10px] font-bold text-blue-600 dark:bg-blue-400/10 dark:text-blue-400'
                >
                  CC
                </span>
                <span>CC Switch</span>
              </a>

              <div className='group text-foreground/55 hover:border-border hover:bg-muted/30 hover:text-foreground border-border/40 bg-muted/15 flex cursor-default items-center gap-2.5 rounded-full border px-5 py-2.5 text-sm font-medium transition-colors duration-200'>
                <MoreIcon />
                <span>{t('More Apps')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
