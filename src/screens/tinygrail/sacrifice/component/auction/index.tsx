/*
 * @Author: czy0729
 * @Date: 2019-11-17 15:33:52
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 竞拍委托
 */
import { observer } from 'mobx-react'
import Amount from './amount'
import Head from './head'
import Slider from './slider'

function Auction() {
  return (
    <>
      <Head />
      <Amount />
      <Slider />
    </>
  )
}

export default observer(Auction)
