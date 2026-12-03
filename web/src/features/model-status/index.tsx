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
import { Activity, RotateCw, Search } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { EmptyState } from '@/components/empty-state'
import { ErrorState } from '@/components/error-state'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toIntlLocale } from '@/i18n/languages'
import { cn } from '@/lib/utils'

import {
  SuccessRateLegend,
  StatusMatrix,
  StatusMatrixSkeleton,
} from './components/status-matrix'
import { SummaryCards } from './components/summary-cards'
import { useModelStatus } from './hooks/use-model-status'
import {
  DEFAULT_MODEL_STATUS_RANGE,
  MODEL_STATUS_RANGES,
  type ModelStatusRange,
} from './types'

export function ModelStatusPage() {
  const { t, i18n } = useTranslation()
  const [range, setRange] = useState<ModelStatusRange>(
    DEFAULT_MODEL_STATUS_RANGE
  )
  const [search, setSearch] = useState('')

  const activeRange =
    MODEL_STATUS_RANGES.find((item) => item.value === range) ??
    MODEL_STATUS_RANGES[0]

  const {
    summary,
    models,
    matrix,
    isLoading,
    isFetching,
    isError,
    refetch,
    updatedAt,
  } = useModelStatus(activeRange.hours)

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return matrix.rows
    return matrix.rows.filter((row) =>
      row.model_name.toLowerCase().includes(query)
    )
  }, [matrix.rows, search])

  const locale = toIntlLocale(i18n.resolvedLanguage || i18n.language)
  const lastUpdated = useMemo(() => {
    if (!updatedAt) return '—'
    return new Intl.DateTimeFormat(locale, {
      dateStyle: 'medium',
      timeStyle: 'medium',
    }).format(new Date(updatedAt))
  }, [locale, updatedAt])

  let matrixContent: ReactNode
  if (isLoading) {
    matrixContent = <StatusMatrixSkeleton />
  } else if (matrix.rows.length === 0) {
    matrixContent = (
      <EmptyState
        icon={Activity}
        title={t('No performance data available')}
        description={t(
          'Performance metrics may be disabled or there is no traffic in the selected time range.'
        )}
        bordered
      />
    )
  } else {
    matrixContent = (
      <StatusMatrix groupNames={matrix.groups} rows={filteredRows} />
    )
  }

  return (
    <div className='space-y-3 sm:space-y-4'>
      <p className='text-muted-foreground max-w-3xl text-sm'>
        {t(
          'Model health by group for models with traffic in the selected time range.'
        )}{' '}
        {t(
          'Success rate excludes business rejections and includes the current partial hour.'
        )}
      </p>

      <div className='flex flex-wrap items-center gap-2'>
        <Tabs
          value={range}
          onValueChange={(value) => setRange(value as ModelStatusRange)}
        >
          <TabsList className='max-w-full flex-wrap justify-start group-data-horizontal/tabs:h-auto'>
            {MODEL_STATUS_RANGES.map((item) => (
              <TabsTrigger key={item.value} value={item.value}>
                {t(item.labelKey)}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className='relative w-full sm:ml-auto sm:w-56'>
          <Search
            className='text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2'
            aria-hidden='true'
          />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t('Search models')}
            aria-label={t('Search models')}
            className='pl-8'
          />
        </div>

        <Button
          variant='outline'
          size='sm'
          onClick={() => {
            void refetch()
          }}
          disabled={isFetching}
          aria-label={t('Refresh')}
        >
          <RotateCw
            className={cn(isFetching && 'animate-spin')}
            aria-hidden='true'
          />
          <span className='hidden sm:inline'>{t('Refresh')}</span>
        </Button>
      </div>

      <p className='text-muted-foreground text-xs'>
        {t('Last updated')}: {lastUpdated}
      </p>

      {isError ? (
        <ErrorState
          title={t('Failed to load models')}
          description={t('Please try again later.')}
          onRetry={() => {
            void refetch()
          }}
        />
      ) : (
        <>
          <SummaryCards
            summary={summary}
            activeModelCount={models.length}
            isLoading={isLoading}
          />

          <section className='space-y-2'>
            <div className='flex flex-wrap items-center justify-between gap-2'>
              <h3 className='text-sm font-semibold'>
                {t('Per-group performance')}
              </h3>
              <SuccessRateLegend />
            </div>

            {matrixContent}

            <p className='text-muted-foreground text-xs'>
              {t(
                'Only models with traffic in the selected time range are shown.'
              )}{' '}
              {t(
                'Request volume and token usage are not available from the existing APIs.'
              )}
            </p>
          </section>
        </>
      )}
    </div>
  )
}
