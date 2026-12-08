/*
 * @Author: czy0729
 * @Date: 2024-01-04 16:44:05
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-10-31 00:00:00
 *
 * 额外层: 统计与埋点
 */
import { observer } from 'mobx-react'
import { Track } from '@components'
import Heatmaps from '../heatmaps'
import { HM } from './ds'

function Extra() {
  return (
    <>
      <Track title='时间胶囊' hm={HM} />
      <Heatmaps />
    </>
  )
}

export default observer(Extra)
