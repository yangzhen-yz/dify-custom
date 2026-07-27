import {
  useCallback,
  useState,
} from 'react'
import { useTranslation } from 'react-i18next'

import { useChatWithHistoryContext } from '../context'
import List from '@/app/components/base/chat/chat-with-history/sidebar/list'
import MenuDropdown from '@/app/components/share/text-generation/menu-dropdown'
import Confirm from '@/app/components/base/confirm'
import RenameModal from '@/app/components/base/chat/chat-with-history/sidebar/rename-modal'
import type { ConversationItem } from '@/models/share'
import cn from '@/utils/classnames'

type Props = {
  isPanel?: boolean
}
import { basePath } from '@/utils/var'
import Button from '@/app/components/base/button'
export type LogoStyle = 'default' | 'monochromeWhite'

export const logoPathMap: Record<LogoStyle, string> = {
  default: '/logo/logo.png',
  monochromeWhite: '/logo/logo-png',
}
const Sidebar = ({ isPanel }: Props) => {
  const { t } = useTranslation()
  const {
    isInstalledApp,
    appData,
    handleNewConversation,
    pinnedConversationList,
    conversationList,
    currentConversationId,
    handleChangeConversation,
    handlePinConversation,
    handleUnpinConversation,
    conversationRenaming,
    handleRenameConversation,
    handleDeleteConversation,
    sidebarCollapseState,
    handleSidebarCollapse,
    isMobile,
    isResponding,
  } = useChatWithHistoryContext()
  const isSidebarCollapsed = sidebarCollapseState
  const [showConfirm, setShowConfirm] = useState<ConversationItem | null>(null)
  const [showRename, setShowRename] = useState<ConversationItem | null>(null)

  const handleOperate = useCallback((type: string, item: ConversationItem) => {
    if (type === 'pin')
      handlePinConversation(item.id)

    if (type === 'unpin')
      handleUnpinConversation(item.id)

    if (type === 'delete')
      setShowConfirm(item)

    if (type === 'rename')
      setShowRename(item)
  }, [handlePinConversation, handleUnpinConversation])
  const handleCancelConfirm = useCallback(() => {
    setShowConfirm(null)
  }, [])
  const handleDelete = useCallback(() => {
    if (showConfirm)
      handleDeleteConversation(showConfirm.id, { onSuccess: handleCancelConfirm })
  }, [showConfirm, handleDeleteConversation, handleCancelConfirm])
  const handleCancelRename = useCallback(() => {
    setShowRename(null)
  }, [])
  const handleRename = useCallback((newName: string) => {
    if (showRename)
      handleRenameConversation(showRename.id, newName, { onSuccess: handleCancelRename })
  }, [showRename, handleRenameConversation, handleCancelRename])

  return (
    <div className={cn(
      'flex w-full grow flex-col',
      isPanel && 'rounded-xl border-[0.5px] border-components-panel-border-subtle bg-components-panel-bg shadow-lg',
    )}>
      <div className={cn(
        'flex shrink-0 items-center gap-3 p-3 pr-2',
      )}>
        <div className={cn('system-md-semibold grow truncate text-text-secondary')} style={{
          fontSize: '20px',
          color: '#293A5D',
        }}>{appData?.site.title}</div>
        {!isMobile && isSidebarCollapsed && (
          <img
            src={`${basePath}/logo/zankai.png`}
            style={{ width: '22px', height: '22px', cursor: 'pointer' }} onClick={() => handleSidebarCollapse(false)}/>
        )}
        {!isMobile && !isSidebarCollapsed && (
          <img
            src={`${basePath}/logo/zankai.png`}
            style={{ width: '22px', height: '22px', cursor: 'pointer' }} onClick={() => handleSidebarCollapse(true)}/>
        )
        }
      </div>
      <div className='shrink-0 px-3 pt-4'>
        <Button variant='secondary-accent' disabled={isResponding} style={{
          width: '100%',
          height: '44px',
          background: 'rgba(16, 123, 249, 0.1)',
          alignItems: 'center',
        }} className='rounded flex justify-center' onClick={handleNewConversation}>
          <img
            className='mr-1'
            src={`${basePath}/logo/add.png`}
            style={{ width: '16px', height: '16px', cursor: 'pointer' }}/>
          <span className='text-[16px] text-[#107BF9] font-medium'>新建对话</span>
        </Button>
        <div className='text-[16px] text-[rgba(41,58,93,0.7)] font-medium mt-5'>
          历史记录
        </div>
      </div>
      <div className='h-0 grow space-y-2 overflow-y-auto px-3 pt-4'>
        {!!pinnedConversationList.length && (
          <div className='mb-4'>
            <List
              isPin
              title={t('share.chat.pinnedTitle') || ''}
              list={pinnedConversationList}
              onChangeConversation={handleChangeConversation}
              onOperate={handleOperate}
              currentConversationId={currentConversationId}
            />
          </div>
        )}
        {!!conversationList.length && (
          <List
            title={(pinnedConversationList.length && t('share.chat.unpinnedTitle')) || ''}
            list={conversationList}
            onChangeConversation={handleChangeConversation}
            onOperate={handleOperate}
            currentConversationId={currentConversationId}
          />
        )}
      </div>
      <div className='flex shrink-0 items-center justify-between p-3'>
        <MenuDropdown hideLogout={isInstalledApp} placement='top-start' data={appData?.site} />
        {/* powered by */}
        <div className='shrink-0'>
          {!appData?.custom_config?.remove_webapp_brand && (
            <div className={cn(
              'flex shrink-0 items-center gap-1.5 px-1',
            )}>
              <div className='system-2xs-medium-uppercase text-text-tertiary'></div>
              {/* { */}
              {/*  systemFeatures.branding.enabled && systemFeatures.branding.workspace_logo */}
              {/*    ? <img src={systemFeatures.branding.workspace_logo} alt='logo' className='block h-5 w-auto' /> */}
              {/*    : appData?.custom_config?.replace_webapp_logo */}
              {/*      ? <img src={`${appData?.custom_config?.replace_webapp_logo}`} alt='logo' className='block h-5 w-auto' /> */}
              {/*      : <DifyLogo size='small' /> */}
              {/* } */}
            </div>
          )}
        </div>
        {!!showConfirm && (
          <Confirm
            title={t('share.chat.deleteConversation.title')}
            content={t('share.chat.deleteConversation.content') || ''}
            isShow
            onCancel={handleCancelConfirm}
            onConfirm={handleDelete}
          />
        )}
        {showRename && (
          <RenameModal
            isShow
            onClose={handleCancelRename}
            saveLoading={conversationRenaming}
            name={showRename?.name || ''}
            onSave={handleRename}
          />
        )}
      </div>
    </div>
  )
}

export default Sidebar
