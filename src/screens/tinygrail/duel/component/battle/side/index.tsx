/*
 * @Author: czy0729
 * @Date: 2026-12-20 15:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 对战栏单侧选手信息与血条
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Image, Text } from '@components'
import { _ } from '@stores'
import { stl, tinygrailOSS } from '@utils'
import { memoStyles } from '../styles'
import { getDuelNameSize } from '../../../utils'
import HpBar from '../../hp-bar'

import type { Props } from './types'

function Side({ fighter, enemy, hp, max }: Props) {
  const styles = memoStyles()
  const name = fighter.name || (enemy ? '对手' : '我方')
  const align = enemy ? 'right' : 'left'
  return (
    <View style={_.container.flex}>
      <View style={stl(styles.identity, enemy && styles.reverse)}>
        {!!fighter.icon && (
          <Image
            src={tinygrailOSS(fighter.icon, 120)}
            size={38}
            height={44}
            radius={8}
            skeletonType='tinygrail'
          />
        )}
        <View style={_.container.flex}>
          <Text
            type='tinygrailPlain'
            align={align}
            size={getDuelNameSize(name, 14, 11)}
            bold
            numberOfLines={1}
          >
            {name}
          </Text>
          <Text style={_.mt.xs} type='tinygrailText' align={align} size={11} numberOfLines={1}>
            {fighter.playerName || (enemy ? '对手' : '我方')}
          </Text>
        </View>
      </View>
      {max > 0 && (
        <>
          <HpBar
            hp={hp}
            max={max}
            height={8}
            style={stl(styles.bar, enemy && styles.mirror)}
            color={enemy ? _.colorAsk : _.colorBid}
          />
          <Text style={styles.hp} type='tinygrailPlain' size={12} bold align={align}>
            {hp} / {max}
          </Text>
        </>
      )}
    </View>
  )
}

export default observer(Side)
