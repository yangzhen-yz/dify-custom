'use client'
import { useTranslation } from 'react-i18next'

import Link from 'next/link'
import { basePath } from '@/utils/var'
import React from 'react'
import {RiArrowRightLine} from "@remixicon/react";

type CreateAppCardProps = {
  ref?: React.Ref<HTMLAnchorElement>
}

const CreateAppCard = ({ ref }: CreateAppCardProps) => {
  const { t } = useTranslation()

  return (
    // <div className='grow rounded-t-xl p-2'
    //   style={{background: 'linear-gradient(178deg, rgb(121, 183, 255) -34%, rgb(255, 255, 255) 65%, rgb(255, 255, 255) 87%)'}}
    // >
    //   <div style={{width: '100%', height: '100%'}} className='items-center justify-center flex'>
    //     <button
    //       className='flex-col mb-1 flex w-[175px] cursor-pointer items-center rounded-lg px-6 py-[7px] text-[13px] font-medium leading-[18px] text-text-tertiary hover:bg-state-base-hover hover:text-text-secondary'
    //     >
    //       <div className='flex h-[68px] w-[68px] items-center justify-center'
    //         style={{background: 'rgba(107,169,255,0.1)'}}>
    //         <img src={`${basePath}/logo/new.png`} style={{width: '36px', height: '36px'}}/>
    //       </div>
    //       <div style={{
    //           fontSize: '18px',
    //         color: '#107BF9',
    //           marginTop: '20px'
    //         }}>{t('app.newApp.startFromBlank')}</div>
    //       </button>
    //     </div>
    //
    //     <div
    //         className='align-center absolute bottom-1 left-0 right-0 flex h-[42px] shrink-0 items-center justify-between pb-[6px] pl-[14px] pr-[6px] pt-1'
    //         style={{borderTop: '1px solid rgba(42, 60, 97, 0.3)'}}>
    //     </div>
    //   </div>
    <div className='flex h-[252px] flex-col rounded-xl border-[0.5px]
        border-components-panel-border transition-all duration-200 ease-in-out'
    style={{ background: 'linear-gradient(178deg, rgb(121, 183, 255) -34%, rgb(255, 255, 255) 65%, rgb(255, 255, 255) 87%)' }}
    >
      <Link ref={ref} className='flex-col group flex grow cursor-pointer items-center justify-center p-4' href='/datasets/create'>
        <div className='flex h-[68px] w-[68px] items-center justify-center'
          style={{ background: 'rgba(107,169,255,0.1)' }}>
          <img src={`${basePath}/logo/zsknew.png`} style={{ width: '36px', height: '36px' }}/>
        </div>
        <div style={{
          fontSize: '18px',
          color: '#107BF9',
          marginTop: '20px',
        }}>
          {t('dataset.createDataset')}
        </div>
        <div style={{
          fontSize: '14px',
          marginTop:'10px',
          color: 'rgba(42,60,97,0.6)',
        }}>
          导入您自己的文本数据或通过Webhook实时写入数据以增强LLM的上下文。
        </div>
      </Link>
      <Link className='group flex cursor-pointer items-center gap-1 rounded-b-xl p-4 justify-end' style={{borderTop: '1px solid rgba(187,187,187,0.3)' }} href='/datasets/connect'>
        <div className='system-xs-medium text-text-tertiary group-hover:text-text-accent text-[14px]'>{t('dataset.connectDataset')}</div>
        <RiArrowRightLine className='h-3.5 w-3.5 text-text-tertiary group-hover:text-text-accent' />
      </Link>
    </div>
  )
}

CreateAppCard.displayName = 'CreateAppCard'

export default CreateAppCard
