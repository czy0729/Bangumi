/*
 * @Author: czy0729
 * @Date: 2019-11-27 21:50:14
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 12:00:00
 *
 * 前百首富树图与用户菜单
 */
import { observer } from 'mobx-react'
import { useStore } from '@stores'
import { formatNumber, toFixed } from '@utils'
import { t } from '@utils/fetch'
import { useStableFn } from '@utils/hooks'
import { GrailTreeMap } from '@tinygrail/ui'
import Portrait from '../item'
import { ACTIONS } from '../ds'

import type { Id } from '@types'
import type { TreeNode } from '@tinygrail/ui/tree-map/types'
import type { Ctx } from '../types'

function menuTitle({ name, amount, ratio }: TreeNode) {
  return `${name} · ₵${formatNumber(amount, 2)} · ${toFixed(ratio * 100, 1)}%`
}

function Chart() {
  const { $, navigation } = useStore<Ctx>()
  const { failed, loading } = $.state
  const filtered = !!$.hiddenUsers.length
  const handleReset = useStableFn(() => $.restore())
  const handleHide = useStableFn((id: Id) => {
    $.hide(id)
    t('前百首富.隐藏', { id })
  })
  const handleSelect = useStableFn(({ name, id }: TreeNode, title: string) => {
    switch (title) {
      case '个人主页':
        navigation.push('Zone', { userId: id })
        break
      case '资产分析':
        navigation.push('TinygrailTree', { userName: String(id), name })
        break
      case '隐藏':
        handleHide(id)
        break
    }
    t('前百首富.人物菜单', { key: title, id })
  })

  return (
    <GrailTreeMap
      nodes={$.summary.nodes}
      hasHidden={filtered}
      other={$.summary.other}
      portrait={Portrait}
      actions={ACTIONS}
      menuTitle={menuTitle}
      loading={loading}
      emptyText={filtered ? '没有可显示的用户' : failed ? '榜单加载失败' : '当前指标暂无数据'}
      onRestore={filtered ? handleReset : undefined}
      onRefresh={$.refresh}
      onSelect={handleSelect}
      onHide={handleHide}
    />
  )
}

export default observer(Chart)
