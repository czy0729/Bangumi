/*
 * @Author: czy0729
 * @Date: 2026-12-09 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-09 00:00:00
 *
 * 删除提示: 独立订阅 topic, 避免 Top 因 topic 数据更新重渲染
 */
import { observer } from 'mobx-react'
import { Text } from '@components'
import { _, useStore } from '@stores'

import type { Ctx } from '../../../types'

function DeleteTips() {
  const { $ } = useStore<Ctx>()

  if (!$.topic.delete) return null

  return (
    <Text style={_.mb.md} size={15} lineHeight={18} bold align='center'>
      数据库中没有查询到指定话题{'\n'}话题可能正在审核或已被删除
    </Text>
  )
}

export default observer(DeleteTips)
