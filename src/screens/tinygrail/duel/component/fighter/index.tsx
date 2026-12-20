/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 对战大厅角色封面
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Iconfont, Image, LinearGradient, Text, Touchable } from '@components'
import { _ } from '@stores'
import { tinygrailOSS } from '@utils'
import Level from '@tinygrail/_/level'
import Refine from '@tinygrail/_/refine'
import { getDuelLinkColor } from '../../ds'
import { getDuelNameSize } from '../../utils'
import { memoStyles } from './styles'

import type { Props } from './types'

function Fighter({ fighter, onPress }: Props) {
  const styles = memoStyles()
  const name = fighter ? fighter.name || '暂无圣殿' : '随机对手'
  const content = (
    <>
      <View style={styles.poster}>
        {fighter?.icon ? (
          <Image
            src={tinygrailOSS(fighter.icon, 480)}
            size={styles.poster.width}
            height={styles.poster.height}
            radius={14}
            skeletonType='tinygrail'
          />
        ) : (
          <LinearGradient
            style={styles.unknown}
            colors={[_.colorTinygrailBorder, _.colorTinygrailContainer]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.diamond} />
            <Text style={styles.question} type='tinygrailText' size={46} bold>
              {fighter ? '—' : '?'}
            </Text>
          </LinearGradient>
        )}
        {!!fighter?.id && (
          <View style={styles.level}>
            <Level value={fighter.level} size={11} />
            <Refine style={_.ml.xs} value={fighter.refine} />
          </View>
        )}
      </View>
      <Text
        style={styles.name}
        type='tinygrailPlain'
        size={getDuelNameSize(name, 16, 12)}
        bold
        align='center'
        numberOfLines={1}
      >
        {name}
      </Text>
      <View style={styles.meta}>
        {onPress ? (
          <>
            <Iconfont name='md-compare-arrows' size={14} color={getDuelLinkColor()} />
            <Text style={styles.change} size={12}>
              切换圣殿
            </Text>
          </>
        ) : !fighter ? (
          <Text type='tinygrailText' size={12}>
            等待匹配
          </Text>
        ) : null}
      </View>
    </>
  )
  if (onPress)
    return (
      <Touchable style={styles.wrap} onPress={onPress}>
        {content}
      </Touchable>
    )
  return <View style={styles.wrap}>{content}</View>
}

export default observer(Fighter)
