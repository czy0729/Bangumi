/*
 * @Author: czy0729
 * @Date: 2024-03-08 05:25:14
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 23:00:00
 *
 * 圣殿道具及可用条件
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Image, Text, Touchable } from '@components'
import { tinygrailStore, useStore } from '@stores'
import { confirm, info, stl, tinygrailOSS } from '@utils'
import { useMount, useStableFn } from '@utils/hooks'
import { ITEMS_DESC } from '@tinygrail/_/ds'
import { Details } from '@tinygrail/ui'
import { OSS } from '../ds'
import { memoStyles } from './styles'

import type { Ctx } from '../../../types'
import type { Props } from './types'

const TOOLS = [
  ['混沌魔方', 'cube'],
  ['虚空道标', 'sign'],
  ['星光碎片', 'star'],
  ['闪光结晶', 'fire'],
  ['鲤鱼之眼', 'eye2']
] as const

function List({ onOpen }: Props) {
  const { $ } = useStore<Ctx>()
  useMount(() => {
    $.fetchQueueUnique([$.fetchUserLogs, $.fetchMyTemple])
  })
  const handlePress = useStableFn((title: typeof TOOLS[number][0]) => {
    if (!tinygrailStore.checkAuth()) return
    if (title === '混沌魔方') {
      if (($.userLogs.sacrifices || 0) < 500) {
        info('需要已献祭大于500才能使用')
        return
      }
      confirm(
        '确定消耗10点固定资产使用混沌魔方？',
        () => {
          $.doUse({ title })
        },
        '小圣杯助手'
      )
      return
    }
    if (title === '星光碎片') {
      if (($.userLogs.sacrifices || 0) === ($.myTemple.assets || 0)) {
        info('当前固定资产没有损耗')
        return
      }
    } else if (($.myTemple.assets || 0) < 100) {
      info('当前固定资产不够100点')
      return
    }
    onOpen(title)
  })
  const styles = memoStyles()
  return (
    <>
      <View style={styles.grid}>
        {TOOLS.map(([title, icon]) => (
          <Touchable
            key={title}
            style={styles.item}
            accessibilityRole='button'
            accessibilityHint={ITEMS_DESC[title]}
            onPress={() => handlePress(title)}
          >
            <Image
              size={36}
              radius={9}
              src={tinygrailOSS(`${OSS}/${icon}.png`)}
              skeletonType='tinygrail'
            />
            <Text type='tinygrailPlain' size={12} bold numberOfLines={1} adjustsFontSizeToFit>
              {title}
            </Text>
          </Touchable>
        ))}
      </View>
      <Details title='道具效果'>
        {TOOLS.map(([title]) => (
          <View key={title} style={styles.effect}>
            <Text type='tinygrailPlain' size={12} lineHeight={18} bold>
              {title}
            </Text>
            <Text style={stl(styles.fill, styles.secondary)} size={12} lineHeight={18}>
              {ITEMS_DESC[title]}
            </Text>
          </View>
        ))}
      </Details>
    </>
  )
}

export default observer(List)