import type { FC } from 'react'
import { memo, useEffect } from 'react'
import type { ChatItem } from '../../types'
import { useChatContext } from '../context'
import type { OnSend } from '../../types'

type SuggestedQuestionsProps = {
  item: ChatItem
  onSend?: OnSend
}

const SuggestedQuestions: FC<SuggestedQuestionsProps> = ({
  item,
  onSend: propOnSend,
}) => {
  const chatContext = useChatContext()
  const contextOnSend = chatContext.onSend

  // 优先使用 prop 传入的 onSend，如果没有则使用 context 中的 onSend
  // 添加备用的 onSend 实现，当两者都不可用时提供有用的错误信息
  const fallbackOnSend = (question: string) => {
    console.warn('使用了备用 onSend 实现，这表明组件没有接收到有效的 onSend 函数', {
      source: 'SuggestedQuestions 备用实现',
      question,
    })
  }

  const onSend = propOnSend || contextOnSend || fallbackOnSend

  const {
    isOpeningStatement,
    suggestedQuestions,
  } = item

  // 组件挂载时记录调试信息
  useEffect(() => {
    console.log('SuggestedQuestions 组件已挂载:', {
      hasPropOnSend: !!propOnSend,
      propOnSendType: typeof propOnSend,
      hasContextOnSend: !!contextOnSend,
      contextOnSendType: typeof contextOnSend,
      finalOnSend: onSend,
      finalOnSendType: typeof onSend,
      hasSuggestedQuestions: !!suggestedQuestions?.length,
      isOpeningStatement: isOpeningStatement
    })
  }, [propOnSend, contextOnSend, suggestedQuestions, isOpeningStatement])

  if (!isOpeningStatement || !suggestedQuestions?.length)
    return null

  const handleClick = (question: string) => {
    console.log('Suggested question clicked:', question)

    // 确保 onSend 函数存在并且是可调用的
    if (typeof onSend === 'function') {
      console.log('调用 onSend 函数:', question)
      try {
        onSend(question)
      } catch (error) {
        console.error('调用 onSend 函数时出错:', error)
      }
    } else {
      console.error('onSend 函数未定义或不可调用:', {
        onSendValue: onSend,
        onSendType: typeof onSend,
        question,
        hasPropOnSend: !!propOnSend,
        hasContextOnSend: !!contextOnSend,
      })
    }
  }

  return (
    <div className='flex flex-wrap'>
      {suggestedQuestions.filter(q => !!q && q.trim()).map((question, index) => (
        <div
          key={index}
          className='system-sm-medium mr-1 mt-1 inline-flex max-w-full shrink-0 cursor-pointer flex-wrap rounded-lg border-[0.5px] border-components-button-secondary-border bg-components-button-secondary-bg px-3.5 py-2 text-components-button-secondary-accent-text shadow-xs last:mr-0 hover:border-components-button-secondary-border-hover hover:bg-components-button-secondary-bg-hover'
          onClick={(e) => {
            e.stopPropagation() // 防止事件冒泡
            handleClick(question)
          }}
        >
          {question}
        </div>),
      )}
    </div>
  )
}

export default memo(SuggestedQuestions)
