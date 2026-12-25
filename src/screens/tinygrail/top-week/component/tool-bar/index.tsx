/*
 * @Author: czy0729
 * @Date: 2025-07-17 17:05:23
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 09:40:00
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Iconfont, Text, Touchable } from '@components'
import { useStore } from '@stores'
import { stl } from '@utils'
import { useStableFn } from '@utils/hooks'
import { ICON, SPACE } from '@tinygrail/ui'
import { MAX_PREV } from '../../ds'
import { getWeekData } from './utils'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'

/** 工具栏: 左右圆形步进钮 + 中间期次轨道 */
function ToolBar() {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()

  const { prev } = $.state
  const prevDisabled = prev >= MAX_PREV
  const nextDisabled = prev <= 0

  const handlePrev = useStableFn(() => $.onSubtractDay(1))
  const handleNext = useStableFn(() => $.onSubtractDay(-1))

  return (
    <View style={styles.toolBar}>
      <Touchable
        style={stl(styles.stepBtn, prevDisabled && styles.stepBtnDisabled)}
        hitSlop={SPACE.block}
        disabled={prevDisabled}
        accessibilityRole='button'
        accessibilityLabel='上一周'
        accessibilityState={{ disabled: prevDisabled }}
        onPress={handlePrev}
      >
        <Iconfont
          name='md-navigate-before'
          size={ICON.xs}
          color={styles.iconColor.color}
        />
      </Touchable>

      <View style={styles.weekTrack}>
        <Text
          type='tinygrailPlain'
          size={12}
          lineHeight={16}
          bold
          numberOfLines={1}
          align='center'
        >
          {getWeekData(prev)}
        </Text>
      </View>

      <Touchable
        style={stl(styles.stepBtn, nextDisabled && styles.stepBtnDisabled)}
        hitSlop={SPACE.block}
        disabled={nextDisabled}
        accessibilityRole='button'
        accessibilityLabel='下一周'
        accessibilityState={{ disabled: nextDisabled }}
        onPress={handleNext}
      >
        <Iconfont
          name='md-navigate-next'
          size={ICON.xs}
          color={styles.iconColor.color}
        />
      </Touchable>
    </View>
  )
}

export default observer(ToolBar)
