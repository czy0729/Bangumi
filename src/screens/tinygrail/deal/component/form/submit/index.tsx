/*
 * @Author: czy0729
 * @Date: 2019-09-12 11:40:12
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 10:00:00
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Text, Touchable } from '@components'
import { tinygrailStore, useStore } from '@stores'
import { stl } from '@utils'
import { useStableFn } from '@utils/hooks'
import { GrailSubmit } from '@tinygrail/ui'
import { memoStyles } from './styles'

import type { Ctx } from '../../../types'

/** 提交按钮 */
function Submit() {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  const { loading } = $.state
  const direction = $.isBid ? 'bid' : 'ask'
  const title = $.isBid ? '买入' : '卖出'
  const handleSubmit = useStableFn((isIce: boolean) => {
    if (!$.state.loading && tinygrailStore.checkAuth()) $.doSubmit(isIce)
  })

  return (
    <Flex style={styles.group}>
      <Flex.Item>
        <GrailSubmit
          style={styles.btn}
          title={title}
          direction={direction}
          loading={loading}
          onPress={() => handleSubmit(false)}
        />
      </Flex.Item>
      <Touchable
        style={stl(styles.ice, styles[direction])}
        accessibilityRole='button'
        accessibilityLabel={`冰山${title}`}
        disabled={loading}
        onPress={() => handleSubmit(true)}
      >
        <View
          pointerEvents='none'
          style={stl(
            styles.cut,
            $.isBid ? styles.bidCut : styles.askCut,
            $.isBid ? styles.bidSeam : styles.askSeam
          )}
        />
        <Text type={direction} size={12} bold>
          冰山
        </Text>
      </Touchable>
    </Flex>
  )
}

export default observer(Submit)
