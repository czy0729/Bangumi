/*
 * @Author: czy0729
 * @Date: 2019-08-24 23:07:43
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-24 00:00:00
 *
 * 行情预览: 现价与涨跌幅标签, 展开时展示成交量与盘口深度, ICO 项展示募集进度
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Text, Touchable } from '@components'
import { _, tinygrailStore } from '@stores'
import { calculateICO, stl, toFixed } from '@utils'
import { decimal } from '@tinygrail/_/utils'
import { getLevelBackground } from '../level-color'
import { memoStyles } from './styles'
import { MIN_CHANGE_VOLUME } from './ds'
import { depthRatio, fluctuationText as formatFluctuation } from './utils'

import type { Props } from './types'

export type { Props as StockPreviewProps } from './types'

function StockPreview(props: Props) {
  const {
    style,
    current = 0,
    fluctuation: rawFluctuation = 0,
    change = 0,
    bids = 0,
    asks = 0,
    users = 0,
    total = 0,
    _loaded = false
  } = props
  if (!_loaded) return null

  if (users) {
    const styles = memoStyles()
    const { level, next } = calculateICO({ users, total })
    const percent = toFixed((total / next) * 100, 0)
    return (
      <Flex style={styles.ico}>
        <Text
          style={styles.iconText}
          type='tinygrailPlain'
          size={11}
          align='center'
          bold
          shadow
        >
          lv{level}·{percent}%
        </Text>
        <View style={styles.icoBar}>
          <View
            style={stl(styles.icoProcess, {
              width: `${Number(percent)}%`,
              backgroundColor: getLevelBackground(level)
            })}
          />
        </View>
      </Flex>
    )
  }

  const styles = memoStyles()
  const fluctuation = Number(rawFluctuation) || 0
  const show = tinygrailStore.state._stockPreview
  const toneStyle =
    fluctuation < 0 ? styles.danger : fluctuation > 0 ? styles.success : styles.plain
  const { text, size, hidden } = formatFluctuation(current, fluctuation, show)
  const { showFloor, bidsPercent, asksPercent } = depthRatio(bids, asks)

  return (
    <Touchable
      style={stl(styles.container, style)}
      onPress={tinygrailStore.toggleStockPreview}
    >
      <Flex justify='end'>
        <Text type='tinygrailPlain' size={13} lineHeight={14} bold align='right'>
          {current ? toFixed(current, 2) : '-.--'}
        </Text>
        {!hidden && (
          <Text
            style={stl(styles.fluctuation, toneStyle)}
            size={size}
            lineHeight={14}
            align='center'
            bold
          >
            {text}
          </Text>
        )}
      </Flex>
      <Flex style={styles.bottom} justify='end'>
        {show && change >= MIN_CHANGE_VOLUME && (
          <Text type='tinygrailText' size={10}>
            量{change}{' '}
          </Text>
        )}
        {showFloor && show && (
          <Flex>
            {!!bids && (
              <Text type='bid' size={10}>
                {decimal(bids)}
              </Text>
            )}
            <Flex
              style={stl(styles.floorShowDetail, _.ml.xs)}
              justify='between'
            >
              <View style={stl(styles.bids, { width: `${bidsPercent}%` })} />
              <View style={stl(styles.asks, { width: `${asksPercent}%` })} />
            </Flex>
            {!!asks && (
              <Text style={_.ml.xs} type='ask' size={10}>
                {decimal(asks)}
              </Text>
            )}
          </Flex>
        )}
      </Flex>
    </Touchable>
  )
}

export default observer(StockPreview)
