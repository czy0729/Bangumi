/*
 * @Author: czy0729
 * @Date: 2019-11-23 04:45:48
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 12:00:00
 *
 * 资产分析树图与角色菜单
 */
import { useCallback } from 'react'
import { observer } from 'mobx-react'
import { useStore } from '@stores'
import { toFixed } from '@utils'
import { t } from '@utils/fetch'
import { useStableFn } from '@utils/hooks'
import { GrailTreeMap } from '@tinygrail/ui'
import { getOnPress } from '@tinygrail/ui/utils'
import Portrait from '../item'
import { ACTIONS } from '../ds'
import { formatMetric } from '../utils'

import type { Id } from '@types'
import type { TreeNode } from '@tinygrail/ui/tree-map/types'
import type { Ctx } from '../types'

function Chart() {
  const { $, navigation } = useStore<Ctx>()
  const { failed, loading, _loaded, calculateType, hidden, hideLow } = $.state
  const { nodes, other, missing } = $.summary
  const filtered = !!hidden.length || hideLow
  const metric = $.metric
  const menuTitle = useCallback(
    ({ name, amount, ratio, direction }: TreeNode) => {
      const value = formatMetric(amount, calculateType, direction, true)
      const percent = ratio < 0.0001 ? '<0.01%' : `${toFixed(ratio * 100, 2)}%`
      return `${name} · ${metric} ${value} · ${percent}`
    },
    [calculateType, metric]
  )
  const handleReset = useStableFn(() => $.restore())
  const handleHide = useStableFn((id: Id) => {
    $.hide(id)
    t('资产分析.隐藏', { id })
  })
  const handleSelect = useStableFn(({ id, name }: TreeNode, title: string) => {
    if (title === '隐藏') handleHide(id)
    else if (title === '人物资料') {
      navigation.push('Mono', { monoId: `character/${id}`, _name: name })
    } else getOnPress(id, title, navigation)()
    t('资产分析.人物菜单', { key: title, id })
  })

  let emptyText = '当前指标暂无数据'
  if (filtered) emptyText = '没有可显示的角色'
  else if (failed) emptyText = '资产加载失败'
  else if (missing) emptyText = '暂无可用行情'

  return (
    <GrailTreeMap
      nodes={nodes}
      hasHidden={!!hidden.length}
      other={other}
      portrait={Portrait}
      actions={ACTIONS}
      menuTitle={menuTitle}
      loading={!_loaded || loading || $.state.quoting}
      emptyText={emptyText}
      onRestore={filtered ? handleReset : undefined}
      onRefresh={$.refresh}
      onSelect={handleSelect}
      onHide={handleHide}
    />
  )
}

export default observer(Chart)
