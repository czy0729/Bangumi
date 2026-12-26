/*
 * @Author: czy0729
 * @Date: 2026-12-26 23:50:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 00:20:00
 *
 * 可展开搜索框: 收起为按钮, 点击向右展开输入
 */
import { useEffect, useRef } from 'react'
import { observer } from 'mobx-react'
import { Iconfont, Text, Touchable } from '@components'
import { stl } from '@utils'
import GrailInput from '../input'
import { ICON } from '../theme'
import { memoStyles } from './styles'

import type { InputInstance } from '../input/types'
import type { Props } from './types'

function GrailSearchToggle({
  expanded,
  value,
  placeholder,
  onExpand,
  onCollapse,
  onChangeText,
  onSubmitEditing,
  style
}: Props) {
  const styles = memoStyles()
  const inputRef = useRef<InputInstance>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const refocusTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const keyword = String(value || '')

  useEffect(() => {
    if (!expanded) return

    const focusTimer = setTimeout(() => {
      inputRef.current?.inputRef?.focus()
    }, 0)
    return () => clearTimeout(focusTimer)
  }, [expanded])

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current)
      if (refocusTimer.current) clearTimeout(refocusTimer.current)
    }
  }, [])

  if (!expanded) {
    return (
      <Touchable
        style={stl(
          styles.button,
          keyword ? styles.buttonWithText : styles.iconButton,
          style
        )}
        accessibilityRole='button'
        accessibilityLabel={keyword ? `搜索：${keyword}` : '搜索'}
        onPress={onExpand}
      >
        <Iconfont style={styles.icon} name='md-search' size={ICON.sm} />
        {!!keyword && (
          <Text style={styles.text} type='tinygrailPlain' size={13} numberOfLines={1}>
            {keyword}
          </Text>
        )}
      </Touchable>
    )
  }

  const handleFocus = () => {
    if (timer.current) {
      clearTimeout(timer.current)
      timer.current = null
    }
  }

  const handleBlur = () => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(onCollapse, 120)
  }

  const handleChangeText = (text: string) => {
    onChangeText?.(text)
    if (text) return

    if (timer.current) {
      clearTimeout(timer.current)
      timer.current = null
    }
    if (refocusTimer.current) clearTimeout(refocusTimer.current)
    refocusTimer.current = setTimeout(() => {
      refocusTimer.current = null
      inputRef.current?.inputRef?.focus()
    }, 0)
  }

  return (
    <GrailInput
      ref={inputRef}
      style={stl(styles.input, style)}
      variant='search'
      value={keyword}
      placeholder={placeholder}
      autoFocus
      autoComplete='off'
      textContentType='none'
      importantForAutofill='no'
      returnKeyType='search'
      onChangeText={handleChangeText}
      onSubmitEditing={onSubmitEditing}
      onFocus={handleFocus}
      onBlur={handleBlur}
    />
  )
}

export default observer(GrailSearchToggle)
