'use client'

import React, { useMemo, useState } from 'react'
import {
  useRouter,
  useSearchParams,
} from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { CreateFromDSLModalTab } from '@/app/components/app/create-from-dsl-modal'
import { useProviderContext } from '@/context/provider-context'
import { FileArrow01, FilePlus02 } from '@/app/components/base/icons/src/vender/line/files'
import cn from '@/utils/classnames'
import dynamic from 'next/dynamic'
import { basePath } from '@/utils/var'

const CreateAppModal = dynamic(() => import('@/app/components/app/create-app-modal'), {
  ssr: false,
})
const CreateAppTemplateDialog = dynamic(() => import('@/app/components/app/create-app-dialog'), {
  ssr: false,
})
const CreateFromDSLModal = dynamic(() => import('@/app/components/app/create-from-dsl-modal'), {
  ssr: false,
})

export type CreateAppCardProps = {
  className?: string
  onSuccess?: () => void
  ref: React.RefObject<HTMLDivElement | null>
}

const CreateAppCard = ({
  ref,
  className,
  onSuccess,
}: CreateAppCardProps) => {
  const { t } = useTranslation()
  const { onPlanInfoChanged } = useProviderContext()
  const searchParams = useSearchParams()
  const { replace } = useRouter()
  const dslUrl = searchParams.get('remoteInstallUrl') || undefined

  const [showNewAppTemplateDialog, setShowNewAppTemplateDialog] = useState(false)
  const [showNewAppModal, setShowNewAppModal] = useState(false)
  const [showCreateFromDSLModal, setShowCreateFromDSLModal] = useState(!!dslUrl)

  const activeTab = useMemo(() => {
    if (dslUrl)
      return CreateFromDSLModalTab.FROM_URL

    return undefined
  }, [dslUrl])

  return (
    <div
      ref={ref}
      className={cn(' relative col-span-1 inline-flex h-[252px] flex-col justify-between rounded-xl border-[0.5px] border-components-card-border bg-components-card-bg', className)}
    >
      <div className='grow rounded-t-xl p-2'
        style={{ background: 'linear-gradient(178deg, rgb(121, 183, 255) -34%, rgb(255, 255, 255) 65%, rgb(255, 255, 255) 87%)' }}
      >

        <div style={{ width: '100%', height: '100%' }} className='items-center justify-center flex'>
          <button
            className='flex-col mb-1 flex w-[175px] cursor-pointer items-center rounded-lg px-6 py-[7px] text-[13px] font-medium leading-[18px] text-text-tertiary hover:bg-state-base-hover hover:text-text-secondary'
            onClick={() => setShowNewAppModal(true)}>
            <div className='flex h-[68px] w-[68px] items-center justify-center'
              style={{background: 'rgba(107,169,255,0.1)'}}>
              <img src={`${basePath}/logo/new.png`} style={{width: '36px', height: '36px'}}/>
            </div>
            <div style={{
              fontSize: '18px',
              color: '#107BF9',
              marginTop: '20px'
            }}>{t('app.newApp.startFromBlank')}</div>
          </button>
        </div>

        <div
          className='align-center absolute bottom-1 left-0 right-0 flex h-[42px] shrink-0 items-center justify-between pb-[6px] pl-[14px] pr-[6px] pt-1'
          style={{ borderTop: '1px solid rgba(42, 60, 97, 0.3)' }}>
          <button
            className='flex w-full cursor-pointer items-center rounded-lg px-6 py-[7px] text-[13px] font-medium leading-[18px] text-text-tertiary hover:bg-state-base-hover hover:text-text-secondary'
            onClick={() => setShowNewAppTemplateDialog(true)}>
            <FilePlus02 className='mr-2 h-4 w-4 shrink-0 text-[#107BF9]'/>
            <div className='text-[#107BF9]'>{t('app.newApp.startFromTemplate')}</div>
          </button>
          <button
            onClick={() => setShowCreateFromDSLModal(true)}
            className=' flex w-full cursor-pointer items-center rounded-lg px-6 py-[7px] text-[13px] font-medium leading-[18px] text-text-tertiary hover:bg-state-base-hover hover:text-text-secondary'>
            <FileArrow01 className='mr-2 h-4 w-4 shrink-0 text-[#107BF9]'/>
            <div className='text-[#107BF9]'>{t('app.importDSL')}</div>

          </button>
        </div>
      </div>

      {showNewAppModal && (
        <CreateAppModal
          show={showNewAppModal}
          onClose={() => setShowNewAppModal(false)}
          onSuccess={() => {
            onPlanInfoChanged()
            if (onSuccess)
              onSuccess()
          }}
          onCreateFromTemplate={() => {
            setShowNewAppTemplateDialog(true)
            setShowNewAppModal(false)
          }}
        />
      )}
      {showNewAppTemplateDialog && (
        <CreateAppTemplateDialog
          show={showNewAppTemplateDialog}
          onClose={() => setShowNewAppTemplateDialog(false)}
          onSuccess={() => {
            onPlanInfoChanged()
            if (onSuccess)
              onSuccess()
          }}
          onCreateFromBlank={() => {
            setShowNewAppModal(true)
            setShowNewAppTemplateDialog(false)
          }}
        />
      )}
      {showCreateFromDSLModal && (
        <CreateFromDSLModal
          show={showCreateFromDSLModal}
          onClose={() => {
            setShowCreateFromDSLModal(false)

            if (dslUrl)
              replace('/')
          }}
          activeTab={activeTab}
          dslUrl={dslUrl}
          onSuccess={() => {
            onPlanInfoChanged()
            if (onSuccess)
              onSuccess()
          }}
        />
      )}
    </div>
  )
}

CreateAppCard.displayName = 'CreateAppCard'

export default React.memo(CreateAppCard)
