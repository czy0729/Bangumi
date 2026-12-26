/*
 * @Author: czy0729
 * @Date: 2024-12-26 01:13:32
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 20:40:00
 */
import { View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { observer } from 'mobx-react'
import { Iconfont, Image, LinearGradient, Text, Touchable } from '@components'
import { _, useStore } from '@stores'
import { formatNumber, stl, tinygrailOSS } from '@utils'
import { useStableFn } from '@utils/hooks'
import { ITEMS_TYPE, getItemCost } from '@tinygrail/_/characters-modal'
import { ITEMS_DESC } from '@tinygrail/_/ds'
import { ICON, RADIUS } from '@tinygrail/ui'
import { GRADIENT_END, GRADIENT_START, ITEM_ICON_SIZE, ITEM_META } from '../../ds'
import { getAccentStyles, getItemAccent } from '../../utils'
import Used from '../used'
import { memoStyles } from './styles'

import type { Ctx, ItemsKeys } from '../../types'
import type { Props } from './types'

function Item({ item }: Props) {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()

  const itemKey = item.name as ItemsKeys
  const meta = ITEM_META[item.name]
  const canUse = !!ITEMS_TYPE[itemKey]
  const desc = ITEMS_DESC[itemKey] || item.line
  const cost = getItemCost(item.name)
  const accent = getItemAccent(item.name)
  const accentStyles = getAccentStyles(accent)

  const handlePress = useStableFn(() => {
    if (canUse) $.onShowModal(item.name)
  })

  const content = (
    <>
      <LinearGradient
        style={styles.fill}
        pointerEvents='none'
        colors={accentStyles.gradientColors}
        start={GRADIENT_START}
        end={GRADIENT_END}
        hue={false}
      />
      <View style={styles.main}>
        <View style={stl(styles.artBox, accentStyles.artFrame)}>
          <LinearGradient
            style={styles.fill}
            pointerEvents='none'
            colors={accentStyles.artGradientColors}
            start={GRADIENT_START}
            end={GRADIENT_END}
            hue={false}
          />
          <Image
            style={styles.image}
            size={ITEM_ICON_SIZE}
            src={tinygrailOSS(item.icon)}
            radius={RADIUS.sm}
            skeletonType='tinygrail'
          />
          <Svg
            style={styles.sparkle}
            width={12}
            height={12}
            viewBox='0 0 24 24'
            pointerEvents='none'
          >
            <Path
              d='M12 0 15 9 24 12 15 15 12 24 9 15 0 12 9 9Z'
              fill={accent}
            />
          </Svg>
        </View>
        <View style={styles.body}>
          <View style={styles.tagRow}>
            <View style={stl(styles.tagBox, accentStyles.tagBox)}>
              <Text
                style={stl(accentStyles.tagText, styles.tagLabel)}
                size={10}
                lineHeight={14}
                bold
              >
                {meta?.tag || '道具'}
              </Text>
            </View>
            <View style={stl(styles.countBox, accentStyles.countBox)}>
              <Text
                style={stl(accentStyles.tagText, styles.countText)}
                size={12}
                lineHeight={14}
                bold
              >
                x{formatNumber(item.amount, 0)}
              </Text>
            </View>
          </View>
          <View style={styles.nameRow}>
            <Text style={styles.name} size={18} numberOfLines={1} bold>
              {item.name}
            </Text>
            {canUse && (
              <Iconfont
                style={styles.chevron}
                name='md-navigate-next'
                size={ICON.md}
                color={_.colorTinygrailText}
              />
            )}
          </View>
          <Text style={styles.desc} size={12} numberOfLines={2}>
            {desc}
          </Text>
        </View>
      </View>
      {!!cost && (
        <View style={stl(styles.costBox, accentStyles.costBox)}>
          <View style={stl(styles.diamond, accentStyles.diamond)} />
          <Text style={styles.costLabel} size={11} lineHeight={16}>
            消耗
          </Text>
          <Text style={styles.costText} size={11} lineHeight={16}>
            {cost}
          </Text>
        </View>
      )}
    </>
  )

  return (
    <View style={accentStyles.card}>
      {canUse ? (
        <Touchable style={styles.touch} onPress={handlePress}>
          {content}
        </Touchable>
      ) : (
        <View style={styles.touch}>{content}</View>
      )}
      {canUse && <Used name={itemKey} />}
    </View>
  )
}

export default observer(Item)
