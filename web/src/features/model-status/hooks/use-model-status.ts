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
import { useQueries, useQuery } from '@tanstack/react-query'
import { useCallback, useMemo } from 'react'

import {
  getPerfMetrics,
  getPerfMetricsSummary,
} from '@/features/performance-metrics/api'
import { getUserGroups } from '@/lib/api'
import { requireServerSuccess } from '@/lib/server-error-message'

import { buildStatusMatrix } from '../lib/build-status-matrix'
import type { ModelStatusDetails } from '../types'

export function useModelStatus(hours: number) {
  const summaryQuery = useQuery({
    queryKey: ['model-status', 'summary', hours],
    queryFn: async () =>
      requireServerSuccess(await getPerfMetricsSummary(hours)),
    staleTime: 60_000,
    retry: false,
  })

  const groupsQuery = useQuery({
    queryKey: ['model-status', 'groups'],
    queryFn: async () => requireServerSuccess(await getUserGroups()),
    staleTime: 5 * 60_000,
    retry: false,
  })

  const models = useMemo(
    () => summaryQuery.data?.data.models ?? [],
    [summaryQuery.data]
  )

  const detailQueries = useQueries({
    queries: models.map((model) => ({
      queryKey: ['model-status', 'detail', model.model_name, hours],
      queryFn: async () =>
        requireServerSuccess(await getPerfMetrics(model.model_name, hours)),
      staleTime: 60_000,
      retry: false,
    })),
  })

  const groupNames = useMemo(
    () => Object.keys(groupsQuery.data?.data ?? {}),
    [groupsQuery.data]
  )

  const { details, failedModels } = useMemo(() => {
    const nextDetails: ModelStatusDetails = {}
    const nextFailedModels = new Set<string>()
    for (let index = 0; index < models.length; index++) {
      const query = detailQueries[index]
      const modelName = models[index].model_name
      if (query.isError) {
        nextFailedModels.add(modelName)
      } else if (query.data) {
        nextDetails[modelName] = query.data.data
      }
    }
    return { details: nextDetails, failedModels: nextFailedModels }
  }, [detailQueries, models])

  const matrix = useMemo(
    () =>
      buildStatusMatrix({
        models,
        groupNames,
        details,
        failedModels,
      }),
    [models, groupNames, details, failedModels]
  )

  const isLoading =
    (summaryQuery.isLoading && !summaryQuery.data) ||
    (groupsQuery.isLoading && !groupsQuery.data) ||
    (models.length > 0 &&
      detailQueries.some((query) => query.isLoading && !query.data))
  const isFetching =
    summaryQuery.isFetching ||
    groupsQuery.isFetching ||
    detailQueries.some((query) => query.isFetching)
  const isError = summaryQuery.isError || groupsQuery.isError
  const error = summaryQuery.error ?? groupsQuery.error

  const refetchSummary = summaryQuery.refetch
  const refetchGroups = groupsQuery.refetch
  const refetch = useCallback(async () => {
    await Promise.all([
      refetchSummary(),
      refetchGroups(),
      ...detailQueries.map((query) => query.refetch()),
    ])
  }, [refetchSummary, refetchGroups, detailQueries])

  return {
    summary: summaryQuery.data?.data.summary ?? null,
    models,
    groupNames,
    matrix,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
    updatedAt: summaryQuery.dataUpdatedAt,
  }
}
