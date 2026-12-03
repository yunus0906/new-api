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
import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { GroupBadge } from '@/components/group-badge'
import { StatusBadge } from '@/components/status-badge'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { useMediaQuery } from '@/hooks'
import { handleServerError } from '@/lib/handle-server-error'
import { createServerError } from '@/lib/server-error-message'
import { cn } from '@/lib/utils'

import { updateApiKey } from '../api'
import { ERROR_MESSAGES, SUCCESS_MESSAGES } from '../constants'
import { buildApiKeyGroupUpdatePayload } from '../lib'
import type { ApiKey } from '../types'
import {
  ApiKeyGroupCommandList,
  type ApiKeyGroupOption,
} from './api-key-group-combobox'
import { useApiKeys } from './api-keys-provider'
import { GroupRatioBadge, type GroupRatio } from './auto-group-visuals'

type ApiKeyGroupCellProps = {
  crossGroupRetry: boolean
  group: string
  ratio?: GroupRatio
  shouldReduceMotion: boolean
  groupOptions: ApiKeyGroupOption[]
  onGroupChange: (group: string) => void
  isUpdating?: boolean
}

export function ApiKeyGroupCell(props: ApiKeyGroupCellProps) {
  const { t } = useTranslation()
  const isMobile = useMediaQuery('(max-width: 640px)')
  const [open, setOpen] = useState(false)

  const group = props.group?.trim() || ''
  const isAuto = group === 'auto'
  const ratio =
    group && typeof props.ratio === 'number' ? props.ratio : undefined
  const triggerTitle = `${
    isAuto ? t('Cross-group') : group || t('Follow user group')
  } · ${t('Change group')}`

  const handleSelect = (nextGroup: string) => {
    setOpen(false)
    if (nextGroup === group) return
    props.onGroupChange(nextGroup)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type='button'
            variant='ghost'
            data-api-key-group-cell={isAuto ? 'auto' : undefined}
            title={triggerTitle}
            aria-label={t('Change group')}
            disabled={props.isUpdating}
            className={cn(
              'h-auto min-w-0 gap-3 rounded-md px-2 py-1 font-normal',
              isMobile ? 'w-full justify-between' : 'max-w-50 justify-start'
            )}
          />
        }
      >
        {isAuto ? (
          <>
            <StatusBadge
              label={t('Cross-group')}
              variant='info'
              copyable={false}
              className='px-0'
            />
            <GroupRatioBadge
              ratio={props.ratio}
              isAuto
              shouldReduceMotion={props.shouldReduceMotion}
            />
          </>
        ) : (
          <GroupBadge
            group={group}
            ratio={ratio}
            ratioLabel={group ? undefined : t('Inherited')}
            copyable={false}
            type='text'
            className='px-0'
            containerClassName={cn(
              'gap-3',
              isMobile && 'w-full justify-between'
            )}
          />
        )}
      </PopoverTrigger>
      <PopoverContent
        align='start'
        className='w-72 overflow-hidden rounded-xl p-0 shadow-lg'
      >
        {isAuto && (
          <p className='text-muted-foreground border-b px-3 py-2 text-xs'>
            {t(
              'Automatically selects the best available group with circuit breaker mechanism'
            )}
          </p>
        )}
        <ApiKeyGroupCommandList
          options={props.groupOptions}
          value={group}
          onSelect={handleSelect}
        />
      </PopoverContent>
    </Popover>
  )
}

type ApiKeyGroupQuickSwitchCellProps = {
  apiKey: ApiKey
  ratio?: GroupRatio
  shouldReduceMotion: boolean
  groupOptions: ApiKeyGroupOption[]
}

export function ApiKeyGroupQuickSwitchCell(
  props: ApiKeyGroupQuickSwitchCellProps
) {
  const { t } = useTranslation()
  const { triggerRefresh } = useApiKeys()

  const mutation = useMutation({
    mutationFn: async (nextGroup: string) => {
      const result = await updateApiKey({
        ...buildApiKeyGroupUpdatePayload(props.apiKey, nextGroup),
        id: props.apiKey.id,
      })
      if (!result.success) {
        throw createServerError(result)
      }
      return result
    },
    onSuccess: () => {
      toast.success(t(SUCCESS_MESSAGES.API_KEY_UPDATED))
      triggerRefresh()
    },
    onError: (error) => {
      handleServerError(error, t(ERROR_MESSAGES.UPDATE_FAILED))
    },
  })

  return (
    <ApiKeyGroupCell
      group={props.apiKey.group || ''}
      ratio={props.ratio}
      crossGroupRetry={props.apiKey.cross_group_retry}
      shouldReduceMotion={props.shouldReduceMotion}
      groupOptions={props.groupOptions}
      onGroupChange={(nextGroup) => mutation.mutate(nextGroup)}
      isUpdating={mutation.isPending}
    />
  )
}
