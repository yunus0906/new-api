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
import type { PerfModelSummary } from '@/features/performance-metrics/types'

import type {
  ModelStatusDetails,
  ModelStatusGroupMetric,
  ModelStatusMatrix,
  ModelStatusRow,
} from '../types'

const AUTO_GROUP = 'auto'

function isVisibleGroup(group: string): boolean {
  return group !== AUTO_GROUP
}

export function buildStatusMatrix(input: {
  models: PerfModelSummary[]
  groupNames: string[]
  details: ModelStatusDetails
  failedModels?: ReadonlySet<string>
}): ModelStatusMatrix {
  const groupSet = new Set<string>()
  for (const name of input.groupNames) {
    if (isVisibleGroup(name)) groupSet.add(name)
  }
  for (const detail of Object.values(input.details)) {
    for (const group of detail?.groups ?? []) {
      if (isVisibleGroup(group.group)) groupSet.add(group.group)
    }
  }
  const groups = [...groupSet].sort((a, b) => a.localeCompare(b))

  const rows: ModelStatusRow[] = input.models.map((model) => {
    const metricsByGroup: Record<string, ModelStatusGroupMetric> = {}
    for (const group of input.details[model.model_name]?.groups ?? []) {
      if (!isVisibleGroup(group.group)) continue
      metricsByGroup[group.group] = {
        group: group.group,
        success_rate: group.success_rate,
        avg_latency_ms: group.avg_latency_ms,
        avg_ttft_ms: group.avg_ttft_ms,
        avg_tps: group.avg_tps,
      }
    }
    return {
      model_name: model.model_name,
      metricsByGroup,
      ...(input.failedModels?.has(model.model_name) ? { failed: true } : {}),
    }
  })

  return { groups, rows }
}
