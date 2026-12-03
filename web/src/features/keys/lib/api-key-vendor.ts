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
import type { ApiKeyVendorFilter } from '../constants'

const VENDOR_GROUP_KEYWORDS: Array<{
  vendor: Exclude<ApiKeyVendorFilter, 'all'>
  keywords: string[]
}> = [
  { vendor: 'openai', keywords: ['openai', 'gpt', 'chatgpt'] },
  { vendor: 'anthropic', keywords: ['anthropic', 'claude'] },
  {
    vendor: 'domestic',
    keywords: ['deepseek', 'kimi', 'glm', 'zhipu', '智谱', 'minimax'],
  },
  {
    vendor: 'other',
    keywords: [
      'gemini',
      'grok',
      'xai',
      'antigravity',
      'opencode',
      'mixed',
      '混合',
    ],
  },
]

export function getApiKeyGroupVendor(
  group: string
): Exclude<ApiKeyVendorFilter, 'all'> {
  const normalized = group.toLowerCase()
  const matched = VENDOR_GROUP_KEYWORDS.find((entry) =>
    entry.keywords.some((keyword) => normalized.includes(keyword))
  )
  return matched?.vendor ?? 'other'
}

export function filterApiKeyGroupsByVendor<T extends { value: string }>(
  groups: T[],
  vendor: ApiKeyVendorFilter
): T[] {
  if (vendor === 'all') return groups
  return groups.filter(
    (group) =>
      group.value === 'default' ||
      group.value === 'auto' ||
      getApiKeyGroupVendor(group.value) === vendor
  )
}
