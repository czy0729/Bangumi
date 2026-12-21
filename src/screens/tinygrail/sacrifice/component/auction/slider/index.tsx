/*
 * @Author: czy0729
 * @Date: 2024-03-07 21:24:49
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 *
 * 竞拍上限、资金核对与提交
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Text } from '@components'
import { _, tinygrailStore, useStore } from '@stores'
import { formatNumber, stl } from '@utils'
import { useStableFn } from '@utils/hooks'
import GrailSlider, { SliderValue } from '@tinygrail/ui/slider'
import { GrailSubmit, SLIDER_CAPTION } from '@tinygrail/ui'
import { toolPalette } from '../../../ds'
import { memoStyles } from './styles'

import type { Ctx } from '../../../types'

function Slider() {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  const { auctionAmount, auctionPrice, auctionLoading } = $.state
  const { price = 0, amount } = $.valhallChara
  const { balance } = $.assets
  const { state, type } = $.auctionStatus
  const max = Math.min(
    amount || 0,
    Math.floor(balance / Math.max(Number(auctionPrice), price || 1))
  )
  const { rank } = $.topWeek
  const handleSubmit = useStableFn(() => {
    if (tinygrailStore.checkAuth()) $.doAuction()
  })
  return (
    <>
      <View style={styles.slider}>
        <GrailSlider
          label='竞拍数量'
          value={auctionAmount}
          max={max}
          color={toolPalette('竞拍')[1]}
          onChange={$.changeAuctionAmount}
        />
      </View>
      <View style={styles.between}>
        <Text style={styles.secondary} {...SLIDER_CAPTION}>
          满拍金额{max < (amount || 0) ? `（余额可拍 ${formatNumber(max, 0)} 股）` : ''}
        </Text>
        <SliderValue max={max}>
          ₵{formatNumber(Number(auctionPrice || 0) * (max || 0), 2, $.short)}
        </SliderValue>
      </View>
      <View style={stl(styles.between, _.mt.sm)}>
        <Text type='tinygrailPlain' size={13}>
          当前竞拍 {state} 人 / {formatNumber(type, 0)} 股
        </Text>
        {!!rank && (
          <Text style={styles.accent} size={13} bold>
            本周 #{rank}
          </Text>
        )}
      </View>
      <View style={stl(styles.row, _.mt.md)}>
        <View style={styles.fill}>
          <Text style={styles.secondary} size={12}>
            合计（₵）
          </Text>
          <Text type='ask' size={19} bold>
            -{formatNumber(auctionAmount * Number(auctionPrice), 2, true)}
          </Text>
        </View>
        <View style={styles.submitWidth}>
          <GrailSubmit
            title='竞拍'
            direction='bid'
            loading={auctionLoading}
            onPress={handleSubmit}
          />
        </View>
      </View>
    </>
  )
}

export default observer(Slider)