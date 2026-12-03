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
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { StatusMatrix, SuccessRateLegend } from '../components/status-matrix'
import type { ModelStatusRow } from '../types'

const rows: ModelStatusRow[] = [
  {
    model_name: 'gpt-4o',
    metricsByGroup: {
      default: {
        group: 'default',
        success_rate: 99.5,
        avg_latency_ms: 120,
        avg_ttft_ms: 40,
        avg_tps: 30,
      },
      vip: {
        group: 'vip',
        success_rate: 100,
        avg_latency_ms: 100,
        avg_ttft_ms: 30,
        avg_tps: 40,
      },
    },
  },
  {
    model_name: 'claude-3-5',
    metricsByGroup: {
      default: {
        group: 'default',
        success_rate: 80,
        avg_latency_ms: 300,
        avg_ttft_ms: 90,
        avg_tps: 20,
      },
    },
  },
]

describe('model status matrix', () => {
  it('renders each model, its group success rates, the one missing cell, and the legend', () => {
    render(
      <>
        <StatusMatrix groupNames={['default', 'vip']} rows={rows} />
        <SuccessRateLegend />
      </>
    )

    expect(screen.getByText('gpt-4o')).toBeVisible()
    expect(screen.getByText('claude-3-5')).toBeVisible()
    expect(screen.getByText('99.50%')).toBeVisible()
    expect(screen.getByText('100.00%')).toBeVisible()
    expect(screen.getByText('80.00%')).toBeVisible()
    expect(screen.getAllByText('—')).toHaveLength(1)

    for (const label of ['Excellent', 'Good', 'Warning', 'Critical']) {
      expect(screen.getByText(label)).toBeVisible()
    }
  })

  it('flags a model whose status failed to load with an accessible warning label', () => {
    render(
      <StatusMatrix
        groupNames={['default']}
        rows={[
          { model_name: 'broken-model', metricsByGroup: {}, failed: true },
        ]}
      />
    )

    expect(screen.getByText('broken-model')).toBeVisible()
    expect(
      screen.getByLabelText('Model status failed to load')
    ).toBeInTheDocument()
  })

  it('shows the search-specific empty state instead of the global one', () => {
    render(<StatusMatrix groupNames={['default']} rows={[]} />)

    expect(screen.getByText('No matching models')).toBeVisible()
    expect(screen.getByText('Try a different model name.')).toBeVisible()
    expect(
      screen.queryByText('No performance data available')
    ).not.toBeInTheDocument()
  })
})
