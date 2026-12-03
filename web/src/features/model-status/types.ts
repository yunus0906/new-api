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
import type { PerformanceMetricsData } from '@/features/performance-metrics/types'

export type ModelStatusRange = '1h' | '24h' | '7d' | '30d'

export const MODEL_STATUS_RANGES: readonly {
  value: ModelStatusRange
  hours: number
  labelKey: string
}[] = [
  { value: '1h', hours: 1, labelKey: '1 hour' },
  { value: '24h', hours: 24, labelKey: '24 hours' },
  { value: '7d', hours: 7 * 24, labelKey: '7 days' },
  { value: '30d', hours: 30 * 24, labelKey: '30 days' },
]

export const DEFAULT_MODEL_STATUS_RANGE: ModelStatusRange = '24h'

export type ModelStatusGroupMetric = {
  group: string
  success_rate: number
  avg_latency_ms: number
  avg_ttft_ms: number
  avg_tps: number
}

export type ModelStatusRow = {
  model_name: string
  metricsByGroup: Record<string, ModelStatusGroupMetric>
  failed?: boolean
}

export type ModelStatusMatrix = {
  groups: string[]
  rows: ModelStatusRow[]
}

export type ModelStatusDetails = Record<
  string,
  PerformanceMetricsData['data'] | undefined
>
