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
import { AlertTriangle } from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import {
  StaticDataTable,
  staticDataTableClassNames,
  type StaticDataTableColumn,
} from '@/components/data-table'
import { GroupBadge } from '@/components/group-badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  formatLatency,
  formatThroughput,
  formatUptimePct,
  getSuccessRateDotClass,
  getSuccessRateTextClass,
} from '@/features/performance-metrics/lib/format'
import { cn } from '@/lib/utils'

import type { ModelStatusGroupMetric, ModelStatusRow } from '../types'

const STICKY_MODEL_CELL = 'bg-background sticky left-0'

const SUCCESS_RATE_LEGEND = [
  { rate: 100, labelKey: 'Excellent' },
  { rate: 95, labelKey: 'Good' },
  { rate: 80, labelKey: 'Warning' },
  { rate: 50, labelKey: 'Critical' },
] as const

const SKELETON_ROW_IDS = ['r1', 'r2', 'r3', 'r4', 'r5', 'r6'] as const

type StatusMatrixProps = {
  groupNames: string[]
  rows: ModelStatusRow[]
}

export function StatusMatrix(props: StatusMatrixProps) {
  const { t } = useTranslation()

  const columns = useMemo<StaticDataTableColumn<ModelStatusRow>[]>(() => {
    const modelColumn: StaticDataTableColumn<ModelStatusRow> = {
      id: 'model',
      header: t('Model'),
      className: cn(
        staticDataTableClassNames.compactHeaderCell,
        STICKY_MODEL_CELL,
        'z-20 min-w-[12rem] max-w-[18rem]'
      ),
      cellClassName: cn(
        staticDataTableClassNames.compactCell,
        STICKY_MODEL_CELL,
        'z-10 min-w-[12rem] max-w-[18rem]'
      ),
      cell: (row) => <ModelNameCell row={row} />,
    }

    const groupColumns = props.groupNames.map((group) => ({
      id: `group-${group}`,
      header: <GroupBadge group={group} size='sm' />,
      className: cn(
        staticDataTableClassNames.compactHeaderCell,
        'min-w-[7rem] text-center'
      ),
      cellClassName: cn(staticDataTableClassNames.compactCell, 'text-center'),
      cell: (row: ModelStatusRow) => (
        <GroupMetricCell group={group} metric={row.metricsByGroup[group]} />
      ),
    }))

    return [modelColumn, ...groupColumns]
  }, [props.groupNames, t])

  return (
    <TooltipProvider delay={100}>
      <StaticDataTable
        className='overflow-x-auto rounded-lg'
        tableProps={{ withContainer: false }}
        tableClassName='min-w-max'
        headerRowClassName={staticDataTableClassNames.compactHeaderRow}
        data={props.rows}
        getRowKey={(row) => row.model_name}
        empty={props.rows.length === 0}
        emptyContent={
          <div className='flex flex-col items-center gap-1 py-6'>
            <span className='text-foreground text-sm font-medium'>
              {t('No matching models')}
            </span>
            <span className='text-muted-foreground text-xs'>
              {t('Try a different model name.')}
            </span>
          </div>
        }
        columns={columns}
      />
    </TooltipProvider>
  )
}

function ModelNameCell(props: { row: ModelStatusRow }) {
  const { t } = useTranslation()

  return (
    <div className='flex min-w-0 items-center gap-1.5'>
      <span className='truncate font-mono text-xs' title={props.row.model_name}>
        {props.row.model_name}
      </span>
      {props.row.failed ? (
        <Tooltip>
          <TooltipTrigger
            aria-label={t('Model status failed to load')}
            className='text-warning inline-flex shrink-0 rounded-sm focus-visible:ring-2 focus-visible:outline-none'
          >
            <AlertTriangle className='size-3.5' aria-hidden='true' />
          </TooltipTrigger>
          <TooltipContent>{t('Model status failed to load')}</TooltipContent>
        </Tooltip>
      ) : null}
    </div>
  )
}

function GroupMetricCell(props: {
  group: string
  metric?: ModelStatusGroupMetric
}) {
  const { t } = useTranslation()
  const metric = props.metric

  if (!metric) {
    return <span className='text-muted-foreground/60'>—</span>
  }

  const successRateText = formatUptimePct(metric.success_rate)

  return (
    <Tooltip>
      <TooltipTrigger
        aria-label={`${props.group}: ${successRateText}`}
        className='inline-flex items-center justify-center gap-1.5 rounded-sm px-1 py-0.5 focus-visible:ring-2 focus-visible:outline-none'
      >
        <span
          className={cn(
            'size-1.5 rounded-full',
            getSuccessRateDotClass(metric.success_rate)
          )}
          aria-hidden='true'
        />
        <span
          className={cn(
            'font-mono text-xs font-semibold tabular-nums',
            getSuccessRateTextClass(metric.success_rate)
          )}
        >
          {successRateText}
        </span>
      </TooltipTrigger>
      <TooltipContent className='max-w-60 text-left'>
        <dl className='grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5'>
          <dt className='font-semibold'>{t('Group')}</dt>
          <dd>{props.group}</dd>
          <dt>{t('Success rate')}</dt>
          <dd>{successRateText}</dd>
          <dt>{t('Average latency')}</dt>
          <dd>{formatLatency(metric.avg_latency_ms)}</dd>
          <dt>{t('Average TTFT')}</dt>
          <dd>{formatLatency(metric.avg_ttft_ms)}</dd>
          <dt>{t('Throughput')}</dt>
          <dd>{formatThroughput(metric.avg_tps)}</dd>
        </dl>
      </TooltipContent>
    </Tooltip>
  )
}

export function SuccessRateLegend() {
  const { t } = useTranslation()

  return (
    <div className='text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]'>
      {SUCCESS_RATE_LEGEND.map((item) => (
        <span key={item.labelKey} className='inline-flex items-center gap-1.5'>
          <span
            className={cn(
              'size-1.5 rounded-full',
              getSuccessRateDotClass(item.rate)
            )}
            aria-hidden='true'
          />
          {t(item.labelKey)}
        </span>
      ))}
    </div>
  )
}

export function StatusMatrixSkeleton() {
  return (
    <div className='space-y-2 rounded-lg border p-3'>
      <Skeleton className='h-8 w-full' />
      {SKELETON_ROW_IDS.map((key) => (
        <Skeleton key={key} className='h-7 w-full' />
      ))}
    </div>
  )
}
