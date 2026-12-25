/*
 * @Author: czy0729
 * @Date: 2025-06-14 01:34:34
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 11:00:00
 */
import { observer } from 'mobx-react'
import { Flex, HeaderV2, Iconfont, Text, Touchable } from '@components'
import { _, monoStore, useStore } from '@stores'
import { HEADER_ICON, pageBgColor } from '@tinygrail/ui'
import { styles } from './styles'

import type { Ctx } from '../types'

function Header() {
  const { $, navigation } = useStore<Ctx>()

  const { name } = $.chara
  const picTotal = name ? monoStore.picTotal(name) : 0

  const headerRight = () => {
    if (!name) return null
    return (
      <Touchable
        style={styles.touch}
        accessibilityLabel='查看角色图库'
        onPress={() => {
          navigation.push('Pic', { name })
        }}
      >
        <Flex>
          <Iconfont
            name='icon-image'
            size={HEADER_ICON.sizes['icon-image'] ?? HEADER_ICON.size}
            color={_.colorTinygrailPlain}
          />
          {!!picTotal && (
            <Text style={styles.num} type='tinygrailPlain' size={10} bold>
              {picTotal > 99 ? '99+' : picTotal}
            </Text>
          )}
        </Flex>
      </Touchable>
    )
  }

  return (
    <HeaderV2
      backgroundStyle={{ backgroundColor: pageBgColor() }}
      title='ICO'
      alias='ICO'
      hm={$.hm}
      headerRight={headerRight}
    />
  )
}

export default observer(Header)
