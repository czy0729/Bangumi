/*
 * @Author: czy0729
 * @Date: 2026-12-15 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 00:00:00
 *
 * 搜索类型选择按钮: 弹出选项后按需聚焦输入框
 */
import { memo } from 'react'
import { Button, Heatmap } from '@components'
import { KeyboardDismiss, Popover } from '@_'
import { useStableFn } from '@utils/hooks'

import type { Props } from './types'

function SelectButton({
  data,
  style,
  btnStyle,
  textStyle,
  type,
  label,
  value,
  hm,
  onSelect,
  onFocus
}: Props) {
  const handleSelect = useStableFn((selected: string) => {
    onSelect(selected)

    // 输入为空时才聚焦, 避免只想切换选项看结果时弹键盘
    if (!value) {
      setTimeout(() => {
        onFocus()
      }, 0)
    }
  })

  return (
    <Popover style={style} data={data} onSelect={handleSelect}>
      <KeyboardDismiss>
        <Button style={btnStyle} styleText={textStyle} type={type} size='sm'>
          {label}
        </Button>
      </KeyboardDismiss>
      <Heatmap id={hm} />
    </Popover>
  )
}

export default memo(SelectButton)
