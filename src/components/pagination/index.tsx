/*
 * @Author: czy0729
 * @Date: 2019-07-13 20:58:50
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 01:37:40
 */
import { useState } from 'react'
import { KeyboardAvoidingView } from 'react-native'
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { feedback, stl } from '@utils'
import { useStableFn } from '@utils/hooks'
import { FROZEN_FN, IOS } from '@constants'
import { Component } from '../component'
import { Flex, flexStyle } from '../flex'
import { Heatmap } from '../heatmap'
import { Iconfont } from '../iconfont'
import { Input } from '../input'
import { KeyboardSpacer } from '../keyboard-spacer'
import { SafeAreaBottom } from '../safe-area-bottom'
import { Touchable } from '../touchable'
import { memoStyles } from './styles'

import type { EventKeys } from '@constants'
import type { Props as PaginationProps } from './types'
export type { PaginationProps }

/** 分页器 */
export const Pagination = observer(
  ({
    style,
    inputStyle,
    input,
    pageTotal,
    heatmaps = {},
    onPrev = FROZEN_FN,
    onNext = FROZEN_FN,
    onChange = FROZEN_FN,
    onSearch = FROZEN_FN
  }: PaginationProps) => {
    const [isFocused, setIsFocused] = useState(false)

    const styles = memoStyles()

    const handlePrev = useStableFn(() => {
      onPrev()
      feedback(true)
    })

    const handleNext = useStableFn(() => {
      onNext()
      feedback(true)
    })

    const handleFocus = useStableFn(() => setIsFocused(true))
    const handleBlur = useStableFn(() => setIsFocused(false))
    const handleSubmitEditing = useStableFn(() => {
      onSearch()
      feedback(true)
    })

    /** 左右按钮（前后翻页） */
    const renderButton = (
      name: 'md-navigate-before' | 'md-navigate-next',
      onPress: () => void,
      heatmapId?: EventKeys,
      disabled?: boolean
    ) => (
      <Touchable
        style={stl(
          flexStyle({ justify: 'center' }),
          styles.touch,
          styles.pagination,
          disabled && styles.disabled
        )}
        disabled={disabled}
        onPress={onPress}
      >
        <Iconfont name={name} size={22} color={_.colorDesc} />
        {!!heatmapId && <Heatmap id={heatmapId} />}
      </Touchable>
    )

    /** 输入框 + 提交按钮 */
    const renderInput = () => (
      <Flex>
        <Input
          style={stl(styles.input, inputStyle)}
          value={input}
          keyboardType='number-pad'
          placeholder='页'
          showClear={false}
          returnKeyType='search'
          returnKeyLabel='跳转'
          onChange={onChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onSubmitEditing={handleSubmitEditing}
        />
      </Flex>
    )

    return (
      <Component id='component-pagination'>
        <KeyboardAvoidingView
          behavior={IOS && isFocused ? 'padding' : undefined}
          keyboardVerticalOffset={0}
        >
          <SafeAreaBottom type='paddingBottom'>
            <Flex style={stl(styles.container, style)}>
              <Flex.Item>
                {renderButton('md-navigate-before', handlePrev, heatmaps.prev, input === '1')}
              </Flex.Item>

              <Flex.Item style={_.ml.lg}>
                {renderInput()}
                {!!heatmaps.search && <Heatmap id={heatmaps.search} />}
              </Flex.Item>

              <Flex.Item style={_.ml.lg}>
                {renderButton(
                  'md-navigate-next',
                  handleNext,
                  heatmaps.next,
                  pageTotal && String(pageTotal) === input ? true : false
                )}
              </Flex.Item>
            </Flex>

            {!IOS && isFocused && <KeyboardSpacer />}
          </SafeAreaBottom>
        </KeyboardAvoidingView>
      </Component>
    )
  }
)

export default Pagination
