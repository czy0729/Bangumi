/*
 * @Author: czy0729
 * @Date: 2026-12-23
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23
 *
 * 圣殿网格卡片 (与资产重组圣殿同款样式)
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { LinearGradient, Text } from '@components'
import { stl } from '@utils'
import { useNavigation } from '@utils/hooks'
import TinygrailAvatar from '@tinygrail/_/avatar'
import Progress from '@tinygrail/_/progress'
import TempleCover from '../temple-cover'
import { COVER_SHADE_GRADIENT } from '../theme'
import { memoStyles } from './styles'

import type { Props } from './types'

function TempleCard({
  width,
  cover,
  level,
  refine,
  assets,
  sacrifices,
  star,
  avatar,
  ownerName,
  ownerUserId,
  lastActive,
  event,
  title,
  extra,
  style
}: Props) {
  const navigation = useNavigation()
  const styles = memoStyles()
  return (
    <View style={stl({ width }, style)}>
      <View style={styles.cover}>
        <TempleCover
          cover={cover}
          width={width}
          height={Math.ceil((width * 4) / 3)}
          framed
          level={level}
          refine={refine}
          event={event}
        >
          <LinearGradient
            style={styles.shade}
            colors={COVER_SHADE_GRADIENT}
            pointerEvents='none'
            hue={false}
          />
          <View style={styles.owner} pointerEvents='box-none'>
            {!!avatar && (
              <TinygrailAvatar
                navigation={navigation}
                src={avatar}
                size={20}
                userId={ownerUserId || ownerName}
                name={ownerName}
                last={lastActive}
                event={event}
              />
            )}
            {!!ownerName && (
              <Text style={styles.name} size={11} lineHeight={16} bold numberOfLines={1}>
                {ownerName}
              </Text>
            )}
          </View>
        </TempleCover>
      </View>
      <Progress
        style={styles.progress}
        assets={assets}
        sacrifices={sacrifices}
        refine={refine}
        size='sm'
        star={star}
      />
      {!!title && <View style={styles.title}>{title}</View>}
      {!!extra && (
        <Text style={styles.extra} size={11} align='center' numberOfLines={1} adjustsFontSizeToFit>
          {extra}
        </Text>
      )}
    </View>
  )
}

export default observer(TempleCard)
