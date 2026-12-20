/*
 * @Author: czy0729
 * @Date: 2026-12-20 16:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 主将等级与圣殿阶位
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Text } from '@components'
import Level from '@tinygrail/_/level'
import Refine from '@tinygrail/_/refine'
import { memoStyles } from '../styles'

import type { HeroMetaProps } from '../types'

function HeroMeta({ hero }: HeroMetaProps) {
  const styles = memoStyles()
  return (
    <View style={styles.meta}>
      <Level value={hero.Level} size={11} />
      <Refine value={hero.Refine ?? 0} size={11} />
      <Text type='tinygrailText' size={11} numberOfLines={1}>
        圣殿 Lv.{hero.Tier ?? 0}
      </Text>
    </View>
  )
}

export default observer(HeroMeta)
