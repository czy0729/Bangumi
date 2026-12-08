/*
 * @Author: czy0729
 * @Date: 2019-09-11 16:22:26
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-02-07 12:59:41
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { _ } from '@stores'
import Btns from './btns'
import Slider from './slider'
import Stepper from './stepper'
import Submit from './submit'
import { memoStyles } from './styles'

/** 交易表单 */
function Form() {
  const styles = memoStyles()

  return (
    <View style={styles.container}>
      <Btns />
      <Stepper style={_.mt.md} />
      <Slider style={_.mt.md} />
      <Submit style={_.mt.sm} />
    </View>
  )
}

export default observer(Form)
