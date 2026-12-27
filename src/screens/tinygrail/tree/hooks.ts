/*
 * @Author: czy0729
 * @Date: 2024-11-19 18:58:46
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 12:00:00
 *
 * 资产分析页面初始化与说明
 */
import { useInitStore } from '@stores'
import { alert } from '@utils'
import { t } from '@utils/fetch'
import { useRunAfter, useStableFn } from '@utils/hooks'
import store from './store'

import type { NavigationProps } from '@types'
import type { Ctx } from './types'

export function useTinygrailTreePage(props: NavigationProps) {
  const context = useInitStore<Ctx['$']>(props, store)
  useRunAfter(() => {
    context.$.init()
  })
  const handleAlert = useStableFn(() => {
    alert(
      [
        '点图块查看详情，按住图块向外拖动会逐渐缩小，拖远松手即隐藏；拖回松手取消。图中最多显示 16 个角色，其余合并为「其他 N 个」灰色图块，占比按未隐藏的全部正值计算。',
        '持仓价值按现价估算，固定资产按半价计入，缺价角色不计入估值。持股数按实际数量统计。',
        '周股息为当前持股与圣殿股息之和，不含新股返税。股息为每股加权平均值。',
        '涨跌按绝对值分配面积，正负号表示方向。行情指标仅统计有对应行情的角色。',
        '数据优先读取缓存，可点右上角刷新。估算结果与财富榜结算值可能不同。'
      ].join('\n\n'),
      '资产分析'
    )
    t('资产分析.提醒')
  })
  return { ...context, handleAlert }
}
