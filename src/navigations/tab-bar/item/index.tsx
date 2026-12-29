/*
 * @Author: czy0729
 * @Date: 2024-03-03 16:47:15
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-29 22:33:42
 */
import { observer } from 'mobx-react'
import { Flex } from '@components/flex'
import { Iconfont } from '@components/iconfont'
import { Text } from '@components/text'
import { Touchable } from '@components/touchable'
import { _ } from '@stores'
import { useStableFn } from '@utils/hooks'
import { WSA } from '@constants'
import { pressTab } from '../press'
import { styles } from './styles'

import type { Props } from './types'

export { EVENT_APP_TAB_PRESS } from '../press'

function TabBarItem({ navigation, route, config, isFocused }: Props) {
  const isHorizontal = WSA || _.isPad || _.isLandscape

  const handlePress = useStableFn(() => pressTab(navigation, route, isFocused))

  return (
    <Touchable style={styles.item} animate scale={0.9} onPress={handlePress}>
      <Flex style={styles.content} direction={isHorizontal ? undefined : 'column'} justify='center'>
        <Flex style={styles.icon} justify='center'>
          <Iconfont
            name={config.icon}
            size={config.size || 24}
            color={isFocused ? _.colorMain : _.colorDesc}
          />
        </Flex>
        {isFocused && (
          <Text style={isHorizontal && _.ml.sm} type='main' size={12}>
            {config.label}
          </Text>
        )}
      </Flex>
    </Touchable>
  )
}

export default observer(TabBarItem)
