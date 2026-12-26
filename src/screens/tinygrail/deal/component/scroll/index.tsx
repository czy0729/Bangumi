/*
 * @Author: czy0729
 * @Date: 2024-12-28 06:16:52
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 10:00:00
 */
import { observer } from 'mobx-react'
import { useStore } from '@stores'
import ScrollView from '@tinygrail/_/scroll-view'
import Form from '../form'
import Logs from '../logs'
import Records from '../records'
import { contentStyle } from './styles'

import type { Ctx } from '../../types'

/** 滚动内容区 */
function Scroll() {
  const { $ } = useStore<Ctx>()

  return (
    <ScrollView contentContainerStyle={contentStyle()} onRefresh={$.refresh}>
      <Form />
      <Logs />
      <Records />
    </ScrollView>
  )
}

export default observer(Scroll)
