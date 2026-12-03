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
import { ExternalLink, Gift, Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { TitledCard } from '@/components/ui/titled-card'

interface RedemptionCardProps {
  redemptionCode: string
  onRedemptionCodeChange: (code: string) => void
  onRedeem: () => void
  redeeming: boolean
  topupLink?: string
  enabled: boolean
}

export function RedemptionCard(props: RedemptionCardProps) {
  const { t } = useTranslation()

  return (
    <TitledCard
      title={t('Redemption Code')}
      description={t('Add funds instantly with a redemption code')}
      icon={<Gift className='h-4 w-4' />}
      iconTone='warning'
      disableHoverEffect
      action={
        props.enabled && props.topupLink ? (
          <Button
            size='lg'
            className='w-full gap-2 font-semibold sm:w-auto'
            render={
              <a
                href={props.topupLink}
                target='_blank'
                rel='noopener noreferrer'
              />
            }
          >
            {t('Get one here')}
            <ExternalLink className='h-4 w-4' />
          </Button>
        ) : null
      }
      contentClassName='space-y-2.5 sm:space-y-3'
    >
      {props.enabled ? (
        <div className='grid grid-cols-[minmax(0,1fr)_auto] gap-2'>
          <Input
            id='redemption-code'
            value={props.redemptionCode}
            onChange={(e) => props.onRedemptionCodeChange(e.target.value)}
            placeholder={t('Enter your redemption code')}
            aria-label={t('Enter your redemption code')}
            className='h-9 min-w-0'
          />
          <Button
            onClick={props.onRedeem}
            disabled={props.redeeming}
            className='h-9 px-4'
          >
            {props.redeeming && (
              <Loader2 className='mr-2 h-4 w-4 animate-spin' />
            )}
            {t('Redeem')}
          </Button>
        </div>
      ) : (
        <Alert>
          <AlertDescription>
            {t(
              'Redemption codes are disabled until the administrator confirms compliance terms.'
            )}
          </AlertDescription>
        </Alert>
      )}
    </TitledCard>
  )
}
