/*
 * @Author: czy0729
 * @Date: 2019-11-21 23:37:31
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 12:00:00
 *
 * 资产范围、指标与隐藏角色
 */
import { observer } from 'mobx-react'
import { Flex } from '@components'
import { Popover } from '@_'
import { _, useStore } from '@stores'
import { t } from '@utils/fetch'
import { useStableFn } from '@utils/hooks'
import { MODEL_TINYGRAIL_ASSETS_TYPE } from '@constants'
import { GrailChip, GrailValueChip } from '@tinygrail/ui'
import { LOW_VALUE, METRICS, SCOPES, TEMPLE_METRICS } from '../ds'
import { formatMetric } from '../utils'
import { memoStyles } from './styles'

import type { Ctx } from '../types'

function ToolBar() {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  const { calculateType, hideLow, quoting } = $.state
  const { total, count, nodes, lowCount, missing } = $.summary
  const hidden = $.hiddenItems
  const filtered = hideLow || !!hidden.length
  const hiddenCount = hidden.length + lowCount
  const scope = MODEL_TINYGRAIL_ASSETS_TYPE.getLabel($.scope) || SCOPES[0]
  const amount = total ? formatMetric(total, calculateType) : '—'
  const label = calculateType === 'value' ? '估值' : calculateType === 'fluctuation' ? '绝对值合计' : '合计'
  const status = quoting ? '更新行情中' : missing ? `${missing} 个缺价` : ''
  const handleFilter = useStableFn((title: string, index: number) => {
    if (index === 0) $.toggleLow()
    else if (index === 1) $.restore()
    else if (hidden[index - 2]) $.restore(hidden[index - 2].id)
    t('资产分析.选择筛选', { title })
  })

  return (
    <Flex style={styles.controls}>
      {$.isValhall ? (
        <GrailValueChip title='英灵殿' />
      ) : (
        <Popover data={SCOPES} value={scope} onSelect={$.onTypeSelect}>
          <GrailChip style={styles.chip} title={scope} suffixIcon='md-keyboard-arrow-down' />
        </Popover>
      )}
      <Popover
        data={$.scope === 'temple' ? TEMPLE_METRICS : METRICS}
        value={$.metric}
        onSelect={$.onCalculateTypeSelect}
      >
        <GrailChip style={styles.chip} title={$.metric} suffixIcon='md-keyboard-arrow-down' />
      </Popover>
      <GrailValueChip
        style={styles.total}
        title={calculateType === 'fluctuation' && total ? `绝对值 ${amount}` : amount}
        accessibilityLabel={`${label} ${amount}`}
      />
      <Popover
        title={[`角色筛选 · ${nodes.length + count} 个`, filtered && `已隐藏 ${hiddenCount} 个`, status]
          .filter(Boolean)
          .join(' · ')}
        data={[
          hideLow ? '显示低持仓' : `隐藏低持仓（低于 ₵${LOW_VALUE}）`,
          '恢复全部',
          ...hidden.map(item => `${item.name || ''} #${item.id}`)
        ]}
        onSelect={handleFilter}
      >
        <GrailChip
          style={styles.chip}
          title={filtered ? '已隐藏' : '筛选'}
          count={filtered && _.window.width >= 390 ? hiddenCount : undefined}
          suffixIcon='md-keyboard-arrow-down'
        />
      </Popover>
    </Flex>
  )
}

export default observer(ToolBar)
