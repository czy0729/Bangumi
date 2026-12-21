/*
 * @Author: czy0729
 * @Date: 2019-09-11 17:20:59
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 23:00:00
 *
 * 竞拍出价步进输入
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Input, Touchable } from '@components'
import { tinygrailStore, useStore } from '@stores'
import { stl } from '@utils'
import { memoStyles } from './styles'

import type { WithViewStyles } from '@types'
import type { Ctx } from '../../types'

function Stepper({ style }: WithViewStyles) {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  const { auctionPrice } = $.state
  return (
    <View style={stl(styles.wrap, style)}>
      <View style={styles.fill}>
        <Input
          style={styles.input}
          keyboardType='numeric'
          value={String(auctionPrice)}
          clearButtonMode='never'
          returnKeyType='done'
          returnKeyLabel='竞拍'
          onChangeText={$.changeAuctionPrice}
          onSubmitEditing={() => {
            if (tinygrailStore.checkAuth()) $.doAuction()
          }}
        />
      </View>
      <Touchable
        style={styles.step}
        accessibilityLabel='降低出价'
        onPress={$.stepMinus}
      >
        <View style={styles.minus} />
      </Touchable>
      <View style={styles.split} />
      <Touchable
        style={styles.step}
        accessibilityLabel='提高出价'
        onPress={$.stepPlus}
      >
        <View style={styles.minus} />
        <View style={styles.plus} />
      </Touchable>
    </View>
  )
}

export default observer(Stepper)