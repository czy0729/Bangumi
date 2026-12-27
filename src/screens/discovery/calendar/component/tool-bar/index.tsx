/*
 * @Author: czy0729
 * @Date: 2024-03-16 04:01:33
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 19:00:00
 *
 * 放送筛选与设置工具栏
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Iconfont, ToolBar as ToolBarComp, Touchable } from '@components'
import { _, useStore } from '@stores'
import More from './more'
import OnAir from './onair'
import { styles } from './styles'

import type { Ctx } from '../../types'

function ToolBar() {
  const { $ } = useStore<Ctx>()
  const { adapt, tag, origin, singleDay } = $.state

  return (
    <ToolBarComp style={singleDay ? styles.singleDay : styles.toolBar}>
      {adapt || tag || origin ? (
        <Touchable
          style={styles.action}
          hitSlop={7}
          accessibilityRole='button'
          accessibilityLabel='清除筛选'
          onPress={$.onClear}
        >
          <Iconfont name='md-close' color={_.colorDesc} size={19} />
        </Touchable>
      ) : (
        <View style={styles.action} />
      )}
      <Flex style={styles.filters} justify='center' wrap='wrap'>
        <OnAir adapt={adapt} tag={tag} origin={origin} />
      </Flex>
      <More />
    </ToolBarComp>
  )
}

export default observer(ToolBar)
