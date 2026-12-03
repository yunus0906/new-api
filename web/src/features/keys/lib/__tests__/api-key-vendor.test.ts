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
import { describe, expect, test } from 'vitest'

import {
  filterApiKeyGroupsByVendor,
  getApiKeyGroupVendor,
} from '../api-key-vendor'

function groupValues(groups: Array<{ value: string }>): string[] {
  return groups.map((group) => group.value)
}

describe('getApiKeyGroupVendor', () => {
  test.each([
    ['openai-gpt', 'openai'],
    ['GPT-4o', 'openai'],
    ['claude-pro', 'anthropic'],
    ['anthropic-vip', 'anthropic'],
    ['deepseek-chat', 'domestic'],
    ['kimi', 'domestic'],
    ['zhipu-glm', 'domestic'],
    ['minimax', 'domestic'],
    ['gemini-pro', 'other'],
    ['grok-4', 'other'],
    ['opencode', 'other'],
    ['vip', 'other'],
  ])('classifies the group %s as %s', (group, vendor) => {
    expect(getApiKeyGroupVendor(group)).toBe(vendor)
  })

  test('matches keywords case-insensitively', () => {
    expect(getApiKeyGroupVendor('OpenAI-Pro')).toBe('openai')
    expect(getApiKeyGroupVendor('CLAUDE-3')).toBe('anthropic')
  })
})

describe('filterApiKeyGroupsByVendor', () => {
  const groups = [
    'default',
    'auto',
    'openai-gpt',
    'claude-pro',
    'deepseek-chat',
    'gemini-pro',
    'vip',
  ].map((value) => ({ value }))

  test('keeps default and auto under every specific vendor', () => {
    expect(groupValues(filterApiKeyGroupsByVendor(groups, 'openai'))).toEqual([
      'default',
      'auto',
      'openai-gpt',
    ])
    expect(
      groupValues(filterApiKeyGroupsByVendor(groups, 'anthropic'))
    ).toEqual(['default', 'auto', 'claude-pro'])
    expect(groupValues(filterApiKeyGroupsByVendor(groups, 'domestic'))).toEqual(
      ['default', 'auto', 'deepseek-chat']
    )
    expect(groupValues(filterApiKeyGroupsByVendor(groups, 'other'))).toEqual([
      'default',
      'auto',
      'gemini-pro',
      'vip',
    ])
  })

  test('returns all groups unchanged when the vendor is all', () => {
    expect(filterApiKeyGroupsByVendor(groups, 'all')).toBe(groups)
  })
})
