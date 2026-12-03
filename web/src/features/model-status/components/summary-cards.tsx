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
import { Boxes, Gauge, HeartPulse, Timer, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { IconBadge, type IconBadgeTone } from '@/components/ui/icon-badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  formatLatency,
  formatThroughput,
  formatUptimePct,
  getSuccessRateTextClass,
} from '@/features/performance-metrics/lib/format'
import type { PerformanceSummary } from '@/features/performance-metrics/types'
import { cn } from '@/lib/utils'

type SummaryCardsProps = {
  summary: PerformanceSummary | null
  activeModelCount: number
  isLoading: boolean
}

export function SummaryCards(props: SummaryCardsProps) {
  const { t } = useTranslation()
  const successRate = props.summary?.success_rate ?? Number.NaN

  return (
    <div className='grid grid-cols-2 gap-2 lg:grid-cols-4'>
      <SummaryCard
        icon={HeartPulse}
        tone='success'
        label={t('Success rate')}
        value={formatUptimePct(successRate)}
        valueClassName={getSuccessRateTextClass(successRate)}
        isLoading={props.isLoading}
      />
      <SummaryCard
        icon={Timer}
        tone='warning'
        label={t('Average latency')}
        value={formatLatency(props.summary?.avg_latency_ms ?? 0)}
        isLoading={props.isLoading}
      />
      <SummaryCard
        icon={Gauge}
        tone='info'
        label={t('Throughput')}
        value={formatThroughput(props.summary?.avg_tps ?? 0)}
        isLoading={props.isLoading}
      />
      <SummaryCard
        icon={Boxes}
        tone='neutral'
        label={t('Active models')}
        value={String(props.activeModelCount)}
        isLoading={props.isLoading}
      />
    </div>
  )
}

type SummaryCardProps = {
  icon: LucideIcon
  tone: IconBadgeTone
  label: string
  value: ReactNode
  valueClassName?: string
  isLoading: boolean
}

function SummaryCard(props: SummaryCardProps) {
  const Icon = props.icon

  return (
    <div className='flex min-w-0 flex-col gap-1 rounded-lg border p-3'>
      <span className='text-muted-foreground inline-flex items-center gap-1.5 text-[10px] font-medium tracking-wider uppercase'>
        <IconBadge tone={props.tone} size='xs'>
          <Icon />
        </IconBadge>
        <span className='truncate' title={props.label}>
          {props.label}
        </span>
      </span>
      {props.isLoading ? (
        <Skeleton className='h-6 w-20' />
      ) : (
        <span
          className={cn(
            'text-foreground font-mono text-lg font-semibold tabular-nums',
            props.valueClassName
          )}
        >
          {props.value}
        </span>
      )}
    </div>
  )
}
