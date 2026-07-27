import type { FC } from 'react'
import cn from '@/utils/classnames'

type Option = {
  value: string
  text: string
  icon?: React.ReactNode
}
type TabSliderProps = {
  className?: string
  value: string
  onChange: (v: string) => void
  options: Option[]
}
const TabSliderNew: FC<TabSliderProps> = ({
  className,
  value,
  onChange,
  options,
}) => {
  return (
    <div className={cn(className, 'relative flex')}>
      {options.map(option => (
        <div
          key={option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            'bg-[#ffffff] mr-1 flex h-[40px] w-[110px] cursor-pointer items-center justify-center rounded-lg border-[0.5px] text-[16px] font-medium leading-[18px] text-text-tertiary hover:bg-components-main-nav-nav-button-bg-actives',
            value === option.value && 'border-components-main-nav-nav-button-border text-components-main-nav-nav-button-text-active shadow-xs border-[#107BF9] bg-[#D5E7FC]',
          )}
        >
          {option.icon}
          {option.text}
        </div>
      ))}
    </div>
  )
}

export default TabSliderNew
