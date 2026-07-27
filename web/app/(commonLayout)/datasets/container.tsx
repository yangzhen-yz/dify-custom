'use client'

// Libraries
import React, {type CSSProperties, useEffect, useMemo, useRef, useState} from 'react'
import { useRouter } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { useBoolean, useDebounceFn } from 'ahooks'
import { useQuery } from '@tanstack/react-query'

// Components
import ExternalAPIPanel from '../../components/datasets/external-api/external-api-panel'
import Datasets from './datasets'
import DatasetFooter from './dataset-footer'
import ApiServer from '../../components/develop/ApiServer'
import Doc from './doc'
import TabSliderNew from '@/app/components/base/tab-slider-new'
import TagManagementModal from '@/app/components/base/tag-management'
import TagFilter from '@/app/components/base/tag-management/filter'
import Button from '@/app/components/base/button'
import Input from '@/app/components/base/input'
import { ApiConnectionMod } from '@/app/components/base/icons/src/vender/solid/development'
import CheckboxWithLabel from '@/app/components/datasets/create/website/base/checkbox-with-label'

// Services
import { fetchDatasetApiBaseUrl } from '@/service/datasets'

// Hooks
import { useTabSearchParams } from '@/hooks/use-tab-searchparams'
import { useStore as useTagStore } from '@/app/components/base/tag-management/store'
import { useAppContext } from '@/context/app-context'
import { useExternalApiPanel } from '@/context/external-api-panel-context'
import { useGlobalPublicStore } from '@/context/global-public-context'
import useDocumentTitle from '@/hooks/use-document-title'
import { basePath } from '@/utils/var'
import s from '@/app/components/explore/app-list/style.module.css'

const Container = () => {
  const { t } = useTranslation()
  const { systemFeatures } = useGlobalPublicStore()
  const router = useRouter()
  const { currentWorkspace, isCurrentWorkspaceOwner } = useAppContext()
  const showTagManagementModal = useTagStore(s => s.showTagManagementModal)
  const { showExternalApiPanel, setShowExternalApiPanel } = useExternalApiPanel()
  const [includeAll, { toggle: toggleIncludeAll }] = useBoolean(false)
  useDocumentTitle(t('dataset.knowledge'))

  const options = useMemo(() => {
    return [
      { value: 'dataset', text: t('dataset.datasets') },
      ...(currentWorkspace.role === 'dataset_operator' ? [] : [{ value: 'api', text: t('dataset.datasetsApi') }]),
    ]
  }, [currentWorkspace.role, t])

  const [activeTab, setActiveTab] = useTabSearchParams({
    defaultTab: 'dataset',
  })
  const containerRef = useRef<HTMLDivElement>(null)
  const { data } = useQuery(
    {
      queryKey: ['datasetApiBaseInfo'],
      queryFn: () => fetchDatasetApiBaseUrl('/datasets/api-base-info'),
      enabled: activeTab !== 'dataset',
    },
  )

  const [keywords, setKeywords] = useState('')
  const [searchKeywords, setSearchKeywords] = useState('')
  const { run: handleSearch } = useDebounceFn(() => {
    setSearchKeywords(keywords)
  }, { wait: 500 })
  const handleKeywordsChange = (value: string) => {
    setKeywords(value)
    handleSearch()
  }
  const [tagFilterValue, setTagFilterValue] = useState<string[]>([])
  const [tagIDs, setTagIDs] = useState<string[]>([])
  const { run: handleTagsUpdate } = useDebounceFn(() => {
    setTagIDs(tagFilterValue)
  }, { wait: 500 })
  const handleTagsChange = (value: string[]) => {
    setTagFilterValue(value)
    handleTagsUpdate()
  }

  useEffect(() => {
    if (currentWorkspace.role === 'normal')
      return router.replace('/apps')
  }, [currentWorkspace, router])

  return (
    <div style={{ backgroundImage: `url('${basePath}/logo/zsk123.png')`, backgroundRepeat: 'no-repeat', backgroundSize: 'cover' }} ref={containerRef} className={'scroll-container relative flex grow flex-col overflow-y-hidden rounded-t-xl outline-none'}>
      <div
        className={`sticky top-0 z-10 shrink-0 flex-wrap items-center justify-between gap-y-2 rounded-t-xl px-6 py-2 ${activeTab === 'api' ? 'border-b border-solid border-b-divider-regular' : ''}`}>
        <div className="flex items-center pt-6">
          <div className="flex items-center justify-center" style={{
            width: '78px', height: '78px',
            borderRadius: '8px',
          }}>
            <img src={`${basePath}/logo/zskbg.png`} style={{ width: '100%', height: '100%' }}/>
          </div>
          <div className='shrink-0 pl-4'>
            <div
              className={`mb-1 ${s.textGradient} text-[rgba(16, 123, 249, 1)] text-[26px] text-xl font-semibold`}>知识库
            </div>
            <div
              className='text-[rgba(42, 60, 97, 1)] text-base text-text-tertiary'>整合各类信息，提供精准检索，助力高效获取知识的系统。</div>
          </div>
        </div>
        <div className="flex items-center pt-6 justify-between flex-wrap sticky">
          <TabSliderNew
              value={activeTab}
              onChange={newActiveTab => setActiveTab(newActiveTab)}
              options={options}
          />
          {activeTab === 'dataset' && (
              <div className='flex items-center justify-center gap-2'>
                {isCurrentWorkspaceOwner && <CheckboxWithLabel
                    isChecked={includeAll}
                    onChange={toggleIncludeAll}
                    label={t('dataset.allKnowledge')}
                    labelClassName='system-md-regular text-text-secondary'
                    className='mr-2'
                    tooltip={t('dataset.allKnowledgeDescription') as string}
                />}
                <TagFilter type='knowledge' value={tagFilterValue} onChange={handleTagsChange}/>
                <Input
                    showLeftIcon
                    showClearIcon
                    wrapperClassName='w-[200px]'
                    value={keywords}
                    onChange={e => handleKeywordsChange(e.target.value)}
                    onClear={() => handleKeywordsChange('')}
                />
                <div className="h-4 w-[1px] bg-divider-regular"/>
                <Button
                className='shadows-shadow-xs gap-0.5'
                styleCss={{ height: '38px' }}
                onClick={() => setShowExternalApiPanel(true)}
                >
                  <ApiConnectionMod className='h-4 w-4 text-components-button-secondary-text'/>
                  <div
                      className='system-sm-medium flex items-center justify-center gap-1 px-0.5 text-components-button-secondary-text'>{t('dataset.externalAPIPanelTitle')}</div>
                </Button>
              </div>
          )}
          {activeTab === 'api' && data && <ApiServer apiBaseUrl={data.api_base_url || ''}/>}
        </div>

      </div>
      {activeTab === 'dataset' && (
        <>
          <Datasets containerRef={containerRef} tags={tagIDs} keywords={searchKeywords} includeAll={includeAll}/>
          {!systemFeatures.branding.enabled && <DatasetFooter/>}
          {showTagManagementModal && (
            <TagManagementModal type='knowledge' show={showTagManagementModal}/>
          )}
        </>
      )}
      {activeTab === 'api' && data && <Doc apiBaseUrl={data.api_base_url || ''}/>}

      {showExternalApiPanel && <ExternalAPIPanel onClose={() => setShowExternalApiPanel(false)}/>}
    </div>
  )
}

export default Container
