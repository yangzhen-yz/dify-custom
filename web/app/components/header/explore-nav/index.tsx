'use client'

import { useTranslation } from 'react-i18next'
import Link from 'next/link'
import { useSelectedLayoutSegment } from 'next/navigation'
import {
  RiPlanetFill,
  RiPlanetLine,
} from '@remixicon/react'
import classNames from '@/utils/classnames'
type ExploreNavProps = {
  className?: string
}

const ExploreNav = ({
  className,
}: ExploreNavProps) => {
  const { t } = useTranslation()
  const selectedSegment = useSelectedLayoutSegment()
  const activated = selectedSegment === 'explore'
  // shadow-md
  return (
    <Link href="/explore/apps" className={classNames(
      className, 'group',
      activated ? 'text-components-main-nav-nav-button-text-active-zdy border-b-4 border-solid  border-[#107BF9]' : 'text-components-main-nav-nav-button-text hover:bg-components-main-nav-nav-button-bg-hover',
    )}>
      {
        activated
          ? <RiPlanetFill className='h-5 w-5' />
          : <RiPlanetLine className='h-5 w-5' />
      }
      <div className='ml-2 max-[1024px]:hidden text-xl font-bold'>
        {t('common.menus.explore')}
      </div>
    </Link>
  )
}
export default ExploreNav
