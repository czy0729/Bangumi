/*
 * @Author: czy0729
 * @Date: 2026-12-27
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 08:02:00
 *
 * 圣殿网格卡片 (与资产重组圣殿同款样式)
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { LinearGradient, Text, Touchable } from '@components'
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
  square,
  selection,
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
  extraSize = 11,
  imageViewer = true,
  onPress,
  accessibilityRole,
  accessibilityState,
  accessibilityLabel,
  style
}: Props) {
  const navigation = useNavigation()
  const styles = memoStyles()
  const content = (
    <>
      {selection && <View pointerEvents='none' style={stl(styles.selection, styles[selection])} />}
      <View style={styles.cover}>
        <TempleCover
          cover={cover}
          width={width}
          height={square ? width : Math.ceil((width * 4) / 3)}
          framed
          level={level}
          refine={refine}
          imageViewer={imageViewer && !onPress}
          event={event}
        >
          {(!!avatar || !!ownerName) && (
            <>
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
            </>
          )}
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
        <Text
          style={styles.extra}
          size={extraSize}
          align='center'
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {extra}
        </Text>
      )}
    </>
  )

  if (onPress) {
    return (
      <Touchable
        style={stl({ width }, style)}
        accessibilityRole={accessibilityRole}
        accessibilityState={accessibilityState}
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
      >
        {content}
      </Touchable>
    )
  }

  return <View style={stl({ width }, style)}>{content}</View>
}

export default observer(TempleCard)
