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
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { Skeleton } from '@/components/ui/skeleton'
import { usePricingData } from '@/features/pricing/hooks/use-pricing-data'
import { toIntlLocale } from '@/i18n/languages'
import { formatNumber } from '@/lib/format'

const MAX_VENDORS = 8
const MAX_MODELS = 10
const MAX_MODEL_NAME_LENGTH = 28

/** Used when the pricing endpoint is unavailable, so the panel never shows an
 * error box on a landing page. */
const FALLBACK_VENDORS = [
  'OpenAI',
  'Anthropic',
  'Google',
  'DeepSeek',
  'Qwen',
  'Moonshot',
  'Mistral',
  'xAI',
]

const chipClassName =
  'border-border/50 bg-background/60 text-foreground/85 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs backdrop-blur-sm'

interface CapabilityModelsProps {
  active: boolean
}

/**
 * Vendor and model summary for the capabilities panel. Pricing data is only
 * requested once the panel becomes active, and prices themselves are never
 * rendered here — this is a capability overview, not a second pricing page.
 */
export function CapabilityModels(props: CapabilityModelsProps) {
  const { t, i18n } = useTranslation()
  const locale = toIntlLocale(i18n.resolvedLanguage || i18n.language)
  const { models, isLoading } = usePricingData(props.active)

  const vendors = useMemo(() => {
    const counts = new Map<string, number>()
    for (const model of models) {
      if (!model.vendor_name) continue
      counts.set(model.vendor_name, (counts.get(model.vendor_name) ?? 0) + 1)
    }

    return [...counts.entries()]
      .sort((left, right) => right[1] - left[1])
      .slice(0, MAX_VENDORS)
  }, [models])

  const samples = useMemo(() => {
    const seen = new Set<string>()
    const picked: string[] = []

    for (const model of models) {
      const name = model.model_name
      if (!name || name.length > MAX_MODEL_NAME_LENGTH || seen.has(name)) {
        continue
      }
      seen.add(name)
      picked.push(name)
      if (picked.length >= MAX_MODELS) break
    }

    return picked
  }, [models])

  const showSkeleton = props.active && isLoading && vendors.length === 0
  const vendorEntries: [string, number | undefined][] =
    vendors.length > 0
      ? vendors
      : FALLBACK_VENDORS.map((name) => [name, undefined])

  return (
    <div className='space-y-6'>
      <div>
        <h3 className='text-muted-foreground/70 mb-3 text-[11px] font-semibold tracking-[0.14em] uppercase'>
          {t('Vendors')}
        </h3>
        <div className='flex flex-wrap gap-2'>
          {showSkeleton
            ? Array.from({ length: MAX_VENDORS }, (_, index) => (
                <Skeleton key={index} className='h-7 w-24 rounded-full' />
              ))
            : vendorEntries.map(([name, count]) => (
                <span key={name} className={chipClassName}>
                  <span>{name}</span>
                  {count === undefined ? null : (
                    <span className='text-muted-foreground tabular-nums'>
                      {formatNumber(count, locale)}
                    </span>
                  )}
                </span>
              ))}
        </div>
      </div>

      <div>
        <h3 className='text-muted-foreground/70 mb-3 text-[11px] font-semibold tracking-[0.14em] uppercase'>
          {t('All Models')}
        </h3>
        <div className='flex flex-wrap gap-2'>
          {showSkeleton
            ? Array.from({ length: 6 }, (_, index) => (
                <Skeleton key={index} className='h-7 w-32 rounded-full' />
              ))
            : (samples.length > 0 ? samples : []).map((name) => (
                <span key={name} className={chipClassName}>
                  {name}
                </span>
              ))}
          {!showSkeleton && samples.length === 0 ? (
            <span className='text-muted-foreground text-xs'>
              {t('Browse the model catalog to see what is available.')}
            </span>
          ) : null}
        </div>
      </div>
    </div>
  )
}
