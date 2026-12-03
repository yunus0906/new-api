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
import userEvent from '@testing-library/user-event'
import { createInstance } from 'i18next'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { beforeEach, expect, it, vi } from 'vitest'

import en from '@/i18n/locales/en.json'
import zh from '@/i18n/locales/zh.json'

import { RedemptionCard } from '../components/redemption-card'

const i18n = createInstance()

beforeEach(async () => {
  await i18n.use(initReactI18next).init({
    lng: 'zh',
    fallbackLng: false,
    nsSeparator: false,
    resources: { en, zh },
    interpolation: { escapeValue: false },
  })
})

it('reports typed redemption codes and redeem clicks', async () => {
  const user = userEvent.setup()
  const onRedemptionCodeChange = vi.fn()
  const onRedeem = vi.fn()
  render(
    <I18nextProvider i18n={i18n}>
      <RedemptionCard
        redemptionCode=''
        onRedemptionCodeChange={onRedemptionCodeChange}
        onRedeem={onRedeem}
        redeeming={false}
        enabled
      />
    </I18nextProvider>
  )

  await user.type(screen.getByRole('textbox'), 'a')
  expect(onRedemptionCodeChange).toHaveBeenCalledWith('a')

  await user.click(screen.getByRole('button', { name: /兑换/ }))
  expect(onRedeem).toHaveBeenCalledTimes(1)
})

it('disables the redeem button while redeeming', () => {
  render(
    <I18nextProvider i18n={i18n}>
      <RedemptionCard
        redemptionCode='code'
        onRedemptionCodeChange={vi.fn()}
        onRedeem={vi.fn()}
        redeeming
        enabled
      />
    </I18nextProvider>
  )

  expect(screen.getByRole('button', { name: /兑换/ })).toBeDisabled()
})

it('renders the get-code action as a new-tab link only when a topup link exists', () => {
  const { rerender } = render(
    <I18nextProvider i18n={i18n}>
      <RedemptionCard
        redemptionCode=''
        onRedemptionCodeChange={vi.fn()}
        onRedeem={vi.fn()}
        redeeming={false}
        topupLink='https://example.com/codes'
        enabled
      />
    </I18nextProvider>
  )

  const link = screen.getByRole('button', { name: /点此获取/ })
  expect(link).toHaveAttribute('href', 'https://example.com/codes')
  expect(link).toHaveAttribute('target', '_blank')
  expect(link).toHaveAttribute('rel', 'noopener noreferrer')

  rerender(
    <I18nextProvider i18n={i18n}>
      <RedemptionCard
        redemptionCode=''
        onRedemptionCodeChange={vi.fn()}
        onRedeem={vi.fn()}
        redeeming={false}
        enabled
      />
    </I18nextProvider>
  )
  expect(
    screen.queryByRole('button', { name: /点此获取/ })
  ).not.toBeInTheDocument()
})

it('shows the compliance notice instead of the form when redemption is disabled', () => {
  render(
    <I18nextProvider i18n={i18n}>
      <RedemptionCard
        redemptionCode=''
        onRedemptionCodeChange={vi.fn()}
        onRedeem={vi.fn()}
        redeeming={false}
        topupLink='https://example.com/codes'
        enabled={false}
      />
    </I18nextProvider>
  )

  expect(screen.getByRole('alert')).toBeVisible()
  expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  expect(
    screen.queryByRole('button', { name: /点此获取/ })
  ).not.toBeInTheDocument()
})
