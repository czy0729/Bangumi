/*
 * @Author: czy0729
 * @Date: 2021-03-07 02:43:22
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 23:00:00
 *
 * 通天塔灌注与档位
 */
import { observer } from 'mobx-react'
import { Details } from '@tinygrail/ui'
import Amount from './amount'
import Head from './head'
import RankPercents from './rank-percents'
import Slider from './slider'

function Starforces() {
  return (
    <>
      <Head />
      <Amount />
      <Slider />
      <Details title='按排名档位填入'>
        <RankPercents />
      </Details>
    </>
  )
}

export default observer(Starforces)