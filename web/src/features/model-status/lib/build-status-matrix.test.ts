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
import { expect, test } from 'vitest'

import type {
  PerformanceGroup,
  PerformanceMetricsData,
  PerfModelSummary,
} from '@/features/performance-metrics/types'

import type {
  ModelStatusDetails,
  ModelStatusGroupMetric,
  ModelStatusMatrix,
} from '../types'
import { buildStatusMatrix } from './build-status-matrix'

function model(name: string): PerfModelSummary {
  return {
    model_name: name,
    avg_latency_ms: 100,
    success_rate: 100,
    avg_tps: 50,
  }
}

function group(
  name: string,
  successRate: number,
  latency: number,
  ttft: number,
  tps: number
): PerformanceGroup {
  return {
    group: name,
    success_rate: successRate,
    avg_latency_ms: latency,
    avg_ttft_ms: ttft,
    avg_tps: tps,
    series: [],
  }
}

function detail(
  modelName: string,
  groups: PerformanceGroup[]
): PerformanceMetricsData['data'] {
  return { model_name: modelName, groups }
}

function metric(
  name: string,
  successRate: number,
  latency: number,
  ttft: number,
  tps: number
): ModelStatusGroupMetric {
  return {
    group: name,
    success_rate: successRate,
    avg_latency_ms: latency,
    avg_ttft_ms: ttft,
    avg_tps: tps,
  }
}

type Case = {
  name: string
  input: {
    models: PerfModelSummary[]
    groupNames: string[]
    details: ModelStatusDetails
    failedModels?: ReadonlySet<string>
  }
  expected: ModelStatusMatrix
}

const cases: Case[] = [
  {
    name: 'merges details into rows and unions/sorts group columns',
    input: {
      models: [model('gpt-4o'), model('claude-3-5')],
      groupNames: ['vip', 'default'],
      details: {
        'gpt-4o': detail('gpt-4o', [
          group('default', 99.5, 120, 40, 30),
          group('vip', 98, 200, 60, 25),
          group('gamma', 96, 300, 90, 20),
        ]),
        'claude-3-5': detail('claude-3-5', [group('vip', 97, 300, 80, 20)]),
      },
    },
    expected: {
      groups: ['default', 'gamma', 'vip'],
      rows: [
        {
          model_name: 'gpt-4o',
          metricsByGroup: {
            default: metric('default', 99.5, 120, 40, 30),
            vip: metric('vip', 98, 200, 60, 25),
            gamma: metric('gamma', 96, 300, 90, 20),
          },
        },
        {
          model_name: 'claude-3-5',
          metricsByGroup: {
            vip: metric('vip', 97, 300, 80, 20),
          },
        },
      ],
    },
  },
  {
    name: 'leaves missing group entries absent instead of zero',
    input: {
      models: [model('m1')],
      groupNames: ['team-a', 'team-b'],
      details: {
        m1: detail('m1', [group('team-a', 100, 100, 20, 50)]),
      },
    },
    expected: {
      groups: ['team-a', 'team-b'],
      rows: [
        {
          model_name: 'm1',
          metricsByGroup: {
            'team-a': metric('team-a', 100, 100, 20, 50),
          },
        },
      ],
    },
  },
  {
    name: 'excludes the auto group from columns and cells',
    input: {
      models: [model('m1')],
      groupNames: ['auto', 'default'],
      details: {
        m1: detail('m1', [
          group('auto', 50, 500, 100, 5),
          group('default', 99, 80, 20, 60),
        ]),
      },
    },
    expected: {
      groups: ['default'],
      rows: [
        {
          model_name: 'm1',
          metricsByGroup: {
            default: metric('default', 99, 80, 20, 60),
          },
        },
      ],
    },
  },
  {
    name: 'keeps failed models as rows and flags them',
    input: {
      models: [model('m1')],
      groupNames: ['default'],
      details: {},
      failedModels: new Set(['m1']),
    },
    expected: {
      groups: ['default'],
      rows: [
        {
          model_name: 'm1',
          metricsByGroup: {},
          failed: true,
        },
      ],
    },
  },
  {
    name: 'returns an empty matrix when there are no models',
    input: {
      models: [],
      groupNames: [],
      details: {},
    },
    expected: {
      groups: [],
      rows: [],
    },
  },
  {
    name: 'preserves the summary model order',
    input: {
      models: [model('zeta'), model('alpha'), model('mu')],
      groupNames: ['default'],
      details: {
        zeta: detail('zeta', [group('default', 100, 10, 5, 60)]),
        alpha: detail('alpha', [group('default', 99, 20, 6, 55)]),
        mu: detail('mu', [group('default', 98, 30, 7, 50)]),
      },
    },
    expected: {
      groups: ['default'],
      rows: [
        {
          model_name: 'zeta',
          metricsByGroup: { default: metric('default', 100, 10, 5, 60) },
        },
        {
          model_name: 'alpha',
          metricsByGroup: { default: metric('default', 99, 20, 6, 55) },
        },
        {
          model_name: 'mu',
          metricsByGroup: { default: metric('default', 98, 30, 7, 50) },
        },
      ],
    },
  },
]

test.each(cases)('$name', ({ input, expected }) => {
  expect(buildStatusMatrix(input)).toEqual(expected)
})
