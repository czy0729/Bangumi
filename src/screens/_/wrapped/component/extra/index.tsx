/*
 * @Author: czy0729
 * @Date: 2026-12-16 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 00:00:00
 *
 * 2026 社区年鉴页面埋点与热力图
 */
import { observer } from 'mobx-react'
import { Heatmap, Track } from '@components'
import { EVENT } from '../../ds'

import type { Props } from './types'

function Extra({ year }: Props) {
  return (
    <>
      <Track title={EVENT.screen} hm={[`award/${year}`, 'Award']} />
      <Heatmap id={EVENT.screen} screen='Award' />
      <Heatmap right={80} bottom={40} id={EVENT.id} transparent />
    </>
  )
}

export default observer(Extra)
