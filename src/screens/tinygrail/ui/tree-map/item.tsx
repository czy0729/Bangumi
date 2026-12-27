/*
 * @Author: czy0729
 * @Date: 2019-11-27 21:50:42
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 12:00:00
 *
 * 树图斜切渐变单元
 */
import { useCallback } from 'react'
import { View } from 'react-native'
import { GestureDetector } from 'react-native-gesture-handler'
import Animated, { FadeIn, Layout } from 'react-native-reanimated'
import { observer } from 'mobx-react'
import { LinearGradient, Text } from '@components'
import { computedLineHeight } from '@components/text/utils'
import { Popover } from '@_'
import { decimal, toFixed } from '@utils'
import { M } from '@constants'
import { GEMS } from '../rank/ds'
import { SPACE } from '../theme'
import { useTileDrag } from './hooks'
import { getAvatarSize } from './utils'
import { memoStyles, tileColors, tileGradient } from './styles'

import type { TileProps } from './types'

const REFLOW = Layout.duration(230)
const ENTER = FadeIn.duration(180)

function Item(props: TileProps) {
  const { tile, portrait: Portrait, actions, menuTitle, onSelect } = props
  const { left, top, width, height, name, amount, valueText, ratio, rank, large, others } = tile
  const styles = memoStyles()
  const colors = tileColors()
  const { gesture, dragStyle } = useTileDrag(props)
  const handleSelect = useCallback(
    (title?: string) => {
      if (title) onSelect(tile, title)
    },
    [onSelect, tile]
  )
  const w = width - SPACE.inline
  const h = height - SPACE.inline
  if (w <= 0 || h <= 0) return null

  const gem = others ? undefined : GEMS[rank - 1]
  const tint = others ? 'muted' : gem ? 'amber' : 'jade'
  const share = ratio < 0.0001 ? '<0.01%' : `${toFixed(ratio * 100, ratio < 0.001 ? 2 : 1)}%`
  const price = valueText ?? `₵${amount >= M ? decimal(amount) : toFixed(amount, 1)}`
  const frame = { left: left + SPACE.micro, top: top + SPACE.micro, width: w, height: h }
  const avatarSize = getAvatarSize(tile, computedLineHeight)
  const cut = Math.min(h / 4, w * 0.32)
  const depthLeft = Math.min(w * 0.12, w * 0.44 - cut)
  const content = (
    <View pointerEvents='none' style={[styles.content, { width: w, height: h }]}>
      <View style={[styles.depth, { left: depthLeft }]}>
        <LinearGradient
          {...tileGradient(tint)}
          style={{ flex: 1, opacity: others ? 0.7 : rank === 1 ? 0.85 : 0.62 }}
        />
        <View style={[styles.cut, { borderLeftWidth: cut, borderBottomWidth: h }]} />
      </View>
      {gem && large && (
        <View style={[styles.rank, { borderColor: gem.edge, backgroundColor: gem.face }]}>
          <Text style={{ color: gem.ink }} size={9} lineHeight={12} align='center' bold>
            {rank}
          </Text>
        </View>
      )}
      {!!avatarSize && (
        <View style={styles.portrait}>
          <Portrait id={tile.id} name={name} avatar={tile.avatar} avatarSize={avatarSize} />
        </View>
      )}
      {!!tile.nameHeight && (
        <Text
          style={styles.name}
          size={large ? 12 : 10}
          lineHeight={tile.nameHeight}
          align='center'
          numberOfLines={1}
          bold
        >
          {name}
        </Text>
      )}
      <Text
        style={{ color: colors[tint] }}
        size={large ? 14 : 11}
        lineHeight={tile.shareHeight}
        align='center'
        numberOfLines={1}
        adjustsFontSizeToFit
        bold
      >
        {share}
      </Text>
      {tile.showAmount && (
        <Text
          style={{ color: colors[tile.direction ?? 'amount'] }}
          size={large ? 11 : 9}
          lineHeight={13}
          align='center'
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {price}
        </Text>
      )}
    </View>
  )

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View entering={ENTER} layout={REFLOW} style={[styles.tile, frame, dragStyle]}>
        {others ? (
          content
        ) : (
          <Popover data={actions} title={menuTitle(tile)} activateOn='tap' onSelect={handleSelect}>
            {content}
          </Popover>
        )}
      </Animated.View>
    </GestureDetector>
  )
}

export default observer(Item)
