'use client'
import React, { useRef } from 'react'

import { useRouter } from 'next/navigation'
import { useHover } from 'ahooks'
import cn from '@/utils/classnames'
import ItemOperation from '@/app/components/explore/item-operation'
import AppIcon from '@/app/components/base/app-icon'
import type { AppIconType } from '@/types/app'

export type IAppNavItemProps = {
  isMobile: boolean
  name: string
  id: string
  icon_type: AppIconType | null
  icon: string
  icon_background: string
  icon_url: string
  isSelected: boolean
  isPinned: boolean
  togglePin: () => void
  uninstallable: boolean
  onDelete: (id: string) => void
}

export default function AppNavItem({
  isMobile,
  name,
  id,
  icon_type,
  icon,
  icon_background,
  icon_url,
  isSelected,
  isPinned,
  togglePin,
  uninstallable,
  onDelete,
}: IAppNavItemProps) {
  const router = useRouter()
  const url = `/explore/installed/${id}`
  const ref = useRef(null)
  const isHovering = useHover(ref)
  return (
    <div
      ref={ref}
      key={id}
      className={cn(
        'system-sm-medium flex h-10 items-center justify-between px-2 text-sm font-normal text-components-menu-item-text mobile:justify-center mobile:px-1',
        isSelected ? '' : 'hover:bg-state-base-hover hover:text-components-menu-item-text-hover',
      )}
      style={isSelected ? { background: 'rgba(16,123,249,0.1)' } : undefined}
      onClick={() => {
        router.push(url) // use Link causes popup item always trigger jump. Can not be solved by e.stopPropagation().
      }}
    >
      {isMobile && <AppIcon size='tiny' iconType={icon_type} icon={icon} background={icon_background} imageUrl={icon_url} />}
      {!isMobile && (
        <>
          <div className='flex w-0 grow items-center space-x-2'>
            {/* eslint-disable-next-line sonarjs/no-all-duplicated-branches */}
            <div className='ml-4 h-1.5 w-1.5' style={isSelected ? { background: '#107BF9', borderRadius: '50%' } : { background: 'rgba(16,123,249,0.4)', borderRadius: '50%' }}></div>
            <div className={cn(
              'overflow-hidden text-ellipsis whitespace-nowrap text-base font-normal',
              isSelected ? 'text-[rgba(16,123,249,1)]' : 'text-[#293A5D]',
            )} title={name}>{name}</div>
          </div>
          <div className='h-6 shrink-0' onClick={e => e.stopPropagation()}>
            <ItemOperation
              isPinned={isPinned}
              isItemHovering={isHovering}
              togglePin={togglePin}
              isShowDelete={!uninstallable && !isSelected}
              onDelete={() => onDelete(id)}
            />
          </div>
        </>
      )}
    </div>
  )
}
