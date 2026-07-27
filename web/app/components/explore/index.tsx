'use client'
import type { FC } from 'react'
import React, { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import ExploreContext from '@/context/explore-context'
import Sidebar from '@/app/components/explore/sidebar'
import { useAppContext } from '@/context/app-context'
import { fetchMembers } from '@/service/common'
import type { InstalledApp } from '@/models/explore'
import { useTranslation } from 'react-i18next'
import useDocumentTitle from '@/hooks/use-document-title'
import { basePath } from '@/utils/var'
export type IExploreProps = {
  children: React.ReactNode
}

const Explore: FC<IExploreProps> = ({
  children,
}) => {
  const router = useRouter()
  const pathname = usePathname()
  const [controlUpdateInstalledApps, setControlUpdateInstalledApps] = useState(0)
  const { userProfile, isCurrentWorkspaceDatasetOperator } = useAppContext()
  const [hasEditPermission, setHasEditPermission] = useState(false)
  const [installedApps, setInstalledApps] = useState<InstalledApp[]>([])
  const [isFetchingInstalledApps, setIsFetchingInstalledApps] = useState(false)
  const { t } = useTranslation()

  useDocumentTitle(t('common.menus.explore'))

  useEffect(() => {
    (async () => {
      const { accounts } = await fetchMembers({ url: '/workspaces/current/members', params: {} })
      if (!accounts)
        return
      const currUser = accounts.find(account => account.id === userProfile.id)
      setHasEditPermission(currUser?.role !== 'normal')
    })()
  }, [])

  useEffect(() => {
    if (isCurrentWorkspaceDatasetOperator)
      return router.replace('/datasets')
  }, [isCurrentWorkspaceDatasetOperator])

  // 内网部署：探索页默认展示第一个已安装智能体，而非工具市场
  useEffect(() => {
    if (isFetchingInstalledApps || installedApps.length === 0) return
    // 仅在 /explore 或 /explore/apps 路径时自动跳转
    if (pathname === '/explore' || pathname === '/explore/apps') {
      const firstApp = installedApps[0]
      if (firstApp) {
        router.replace(`/explore/installed/${firstApp.id}`)
      }
    }
  }, [pathname, isFetchingInstalledApps, installedApps, router])

  return (
    <div className='flex h-full overflow-hidden border-t border-divider-regular bg-background-body'>
      <ExploreContext.Provider
        value={
          {
            controlUpdateInstalledApps,
            setControlUpdateInstalledApps,
            hasEditPermission,
            installedApps,
            setInstalledApps,
            isFetchingInstalledApps,
            setIsFetchingInstalledApps,
          }
        }
      >
        <Sidebar controlUpdateInstalledApps={controlUpdateInstalledApps} />
        <div className='w-0 grow' style={{ backgroundImage: `url('${basePath}/logo/tsbg.png')`,backgroundRepeat: 'no-repeat', backgroundSize: 'cover' }}>
          {children}
        </div>
      </ExploreContext.Provider>
    </div>
  )
}
export default React.memo(Explore)
