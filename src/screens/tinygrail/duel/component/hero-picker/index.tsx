/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 选择出战圣殿弹窗
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Image, Text, Touchable } from '@components'
import { _ } from '@stores'
import { stl, tinygrailOSS } from '@utils'
import Level from '@tinygrail/_/level'
import Refine from '@tinygrail/_/refine'
import TinygrailScrollView from '@tinygrail/_/scroll-view'
import { getDuelNameSize } from '../../utils'
import { memoStyles } from './styles'

import type { Props } from './types'

function HeroPicker({ hero, heroes, heroTotal, selectHero, onClose }: Props) {
  const styles = memoStyles()
  return (
    <TinygrailScrollView style={styles.modalBody} contentContainerStyle={styles.grid}>
      {heroTotal > heroes.length && (
        <Text style={styles.tip} type='tinygrailText' size={12} align='center'>
          仅展示前 {heroes.length} 座圣殿
        </Text>
      )}
      {heroes.map(item => (
        <Touchable
          key={item.Id}
          style={styles.cell}
          onPress={() => {
            selectHero(item)
            onClose()
          }}
        >
          <View style={stl(styles.choice, item.Id === hero.id && styles.selected)}>
            {item.Icon ? (
              <Image
                src={tinygrailOSS(item.Icon, 120)}
                size={36}
                height={46}
                radius={6}
                skeletonType='tinygrail'
              />
            ) : (
              <View style={styles.blank} />
            )}
            <View style={_.container.flex}>
              <Text
                type='tinygrailPlain'
                bold
                size={getDuelNameSize(item.Name || '', 13, 11)}
                numberOfLines={1}
              >
                {item.Name}
              </Text>
              <View style={styles.level}>
                <Level value={item.Level} size={11} />
                <Refine style={_.ml.xs} value={item.Refine} />
              </View>
            </View>
          </View>
        </Touchable>
      ))}
    </TinygrailScrollView>
  )
}

export default observer(HeroPicker)
