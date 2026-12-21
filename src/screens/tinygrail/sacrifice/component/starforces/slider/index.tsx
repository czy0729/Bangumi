/*
 * @Author: czy0729
 * @Date: 2024-03-07 18:35:30
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 *
 * 通天塔灌注滑块
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Text } from '@components'
import { useStore } from '@stores'
import { formatNumber } from '@utils'
import GrailSlider, { SliderValue } from '@tinygrail/ui/slider'
import { SLIDER_CAPTION } from '@tinygrail/ui'
import { toolPalette } from '../../../ds'
import { memoStyles } from './styles'

import type { Ctx } from '../../../types'

function Slider() {
  const { $ } = useStore<Ctx>()
  const max = Number($.myTemple.assets || $.userLogs.sacrifices || 0)
  const styles = memoStyles()
  return (
    <>
      <GrailSlider
        label='灌注数量'
        value={$.state.starForcesValue}
        max={max}
        color={toolPalette('通天塔')[1]}
        onChange={$.changeStarForces}
      />
      <View style={styles.between}>
        <Text style={styles.secondary} {...SLIDER_CAPTION}>
          可用固定资产
        </Text>
        <SliderValue max={max}>{formatNumber(max, 0)} 塔</SliderValue>
      </View>
    </>
  )
}

export default observer(Slider)