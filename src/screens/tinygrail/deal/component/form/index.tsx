/*
 * @Author: czy0729
 * @Date: 2019-09-11 16:22:26
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 10:00:00
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex } from '@components'
import { memoStyles } from '../../styles'
import Depth, { Current } from '../depth'
import Btns from './btns'
import Slider, { Balance, Summary } from './slider'
import Stepper from './stepper'
import Submit from './submit'

/** 交易表单与盘口 */
function Form() {
  const styles = memoStyles()

  return (
    <View style={styles.trade}>
      <Flex style={styles.columns} align='stretch'>
        <View style={styles.controls}>
          <Btns />
          <Stepper />
          <Balance />
        </View>
        <View style={styles.right}>
          <Depth side='ask' />
        </View>
      </Flex>
      <Flex style={styles.columns}>
        <View style={styles.left}>
          <Slider />
        </View>
        <View style={styles.right}>
          <Current />
        </View>
      </Flex>
      <Flex style={styles.columns} align='stretch'>
        <View style={styles.controls}>
          <Summary />
          <Submit />
        </View>
        <View style={styles.right}>
          <Depth side='bid' />
        </View>
      </Flex>
    </View>
  )
}

export default observer(Form)
