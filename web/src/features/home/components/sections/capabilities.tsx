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
import { Link } from '@tanstack/react-router'
import { ArrowRight, Code, Globe, Shield, Zap } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { Footer } from '@/components/layout/components/footer'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import { CapabilityModels } from '../capability-models'

interface CapabilitiesProps {
  active: boolean
  isAuthenticated?: boolean
}

type Advantage = {
  icon: ReactNode
  title: string
  description: string
}

const iconClassName = 'size-4'

/** Reuses the copy the landing page already had, so no new claims appear. */
function useAdvantages(): Advantage[] {
  const { t } = useTranslation()

  return [
    {
      icon: <Zap className={iconClassName} />,
      title: t('Lightning Fast'),
      description: t(
        'Optimized network architecture ensures millisecond response times'
      ),
    },
    {
      icon: <Shield className={iconClassName} />,
      title: t('Secure & Reliable'),
      description: t(
        'Enterprise-grade security with comprehensive permission management'
      ),
    },
    {
      icon: <Globe className={iconClassName} />,
      title: t('Global Coverage'),
      description: t('Multi-region deployment for stable global access'),
    },
    {
      icon: <Code className={iconClassName} />,
      title: t('Developer Friendly'),
      description: t(
        'Compatible API routes for common AI application workflows'
      ),
    },
  ]
}

export function Capabilities(props: CapabilitiesProps) {
  const { t } = useTranslation()
  const advantages = useAdvantages()

  const revealClassName = cn(
    'transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]',
    props.active ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
  )

  return (
    <section
      id='capabilities'
      data-panel='capabilities'
      className='relative flex min-h-[100svh] snap-start flex-col pb-16 md:h-[100svh] md:overflow-y-auto md:pb-0'
    >
      <div className='mx-auto flex w-full max-w-6xl flex-1 flex-col px-6 pt-[var(--home-top)] pr-3 md:pr-16 lg:pr-20'>
        <header className={revealClassName}>
          <p className='text-muted-foreground mb-3 text-xs font-medium tracking-widest uppercase'>
            {t('Models')}
          </p>
          <h2 className='max-w-2xl text-[clamp(1.6rem,4vw,2.25rem)] leading-tight font-bold tracking-tight text-balance'>
            {t('One endpoint for every model and capability')}
          </h2>
          <p className='text-muted-foreground mt-4 max-w-xl text-sm leading-relaxed md:text-[15px]'>
            {t(
              'Route requests to the upstream services you already use, with one protocol, one bill, and one set of controls.'
            )}
          </p>
        </header>

        <div
          className={cn(
            'mt-9 grid gap-9 lg:grid-cols-12 lg:gap-12',
            revealClassName
          )}
          style={{ transitionDelay: props.active ? '120ms' : '0ms' }}
        >
          <div className='lg:col-span-7'>
            <CapabilityModels active={props.active} />
          </div>

          <div className='lg:col-span-5'>
            <h3 className='text-muted-foreground/70 mb-3 text-[11px] font-semibold tracking-[0.14em] uppercase'>
              {t('Core Features')}
            </h3>
            <ul className='space-y-4'>
              {advantages.map((advantage) => (
                <li key={advantage.title} className='flex items-start gap-3'>
                  <span className='border-border/50 bg-background/60 text-muted-foreground mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border backdrop-blur-sm'>
                    {advantage.icon}
                  </span>
                  <span className='min-w-0'>
                    <span className='block text-sm font-medium'>
                      {advantage.title}
                    </span>
                    <span className='text-muted-foreground mt-0.5 block text-xs leading-relaxed'>
                      {advantage.description}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div
          data-topo-pulse
          className={cn(
            'border-border/50 bg-background/85 mt-9 flex flex-col gap-4 rounded-xl border p-5 backdrop-blur-xl md:flex-row md:items-center md:justify-between md:p-6',
            revealClassName
          )}
          style={{ transitionDelay: props.active ? '220ms' : '0ms' }}
        >
          <div>
            <h2 className='text-lg font-semibold tracking-tight md:text-xl'>
              {t('Ready to simplify')} {t('your AI integration?')}
            </h2>
            <p className='text-muted-foreground mt-1.5 max-w-md text-xs leading-relaxed md:text-sm'>
              {t(
                'Deploy your own gateway and start routing requests through your configured upstream services.'
              )}
            </p>
          </div>
          <div className='flex flex-wrap items-center gap-3'>
            {props.isAuthenticated ? (
              <Button
                className='group rounded-lg'
                render={<Link to='/dashboard' />}
              >
                {t('Go to Dashboard')}
                <ArrowRight className='ml-1 size-3.5 transition-transform duration-200 group-hover:translate-x-0.5' />
              </Button>
            ) : (
              <Button
                className='group rounded-lg'
                render={<Link to='/sign-up' />}
              >
                {t('Get Started')}
                <ArrowRight className='ml-1 size-3.5 transition-transform duration-200 group-hover:translate-x-0.5' />
              </Button>
            )}
            <Button
              variant='outline'
              className='border-border/50 hover:border-border hover:bg-muted/50 rounded-lg'
              render={<Link to='/pricing' />}
            >
              {t('View Pricing')}
            </Button>
          </div>
        </div>
      </div>

      <div className='relative mt-12'>
        <div
          aria-hidden
          className='from-background/0 via-background to-background pointer-events-none absolute inset-0 bg-gradient-to-b'
        />
        <div className='relative'>
          <Footer />
        </div>
      </div>
    </section>
  )
}
