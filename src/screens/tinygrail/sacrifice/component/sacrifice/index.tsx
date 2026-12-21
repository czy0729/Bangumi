/*
 * @Author: czy0729
 * @Date: 2019-09-20 22:05:50
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 23:00:00
 *
 * 献祭和出售
 */
import { observer } from 'mobx-react'
import { useStore } from '@stores'
import { Details } from '@tinygrail/ui'
import Amount from './amount'
import Check from './check'
import Head from './head'
import Slider from './slider'

import type { Ctx } from '../../types'

function Sacrifice() {
  const { $ } = useStore<Ctx>()
  return (
    <>
      <Head />
      <Amount />
      <Slider />
      {!$.state.isSale && (
        <Details title='献祭记录与效率测试'>
          <Check />
        </Details>
      )}
    </>
  )
}

export default observer(Sacrifice)