/*
 * @Author: czy0729
 * @Date: 2019-11-27 21:50:48
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 12:00:00
 *
 * 首富指标、可见合计与隐藏用户管理
 */
import { observer } from 'mobx-react'
import { Flex } from '@components'
import { Popover } from '@_'
import { useStore } from '@stores'
import { decimal, toFixed } from '@utils'
import { t } from '@utils/fetch'
import { useStableFn } from '@utils/hooks'
import { M, MODEL_TINYGRAIL_CALCULATE_RICH_TYPE } from '@constants'
import { GrailChip, GrailValueChip } from '@tinygrail/ui'
import { METRICS } from '../ds'
import { styles } from './styles'

import type { Ctx } from '../types'

function ToolBar() {
  const { $ } = useStore<Ctx>()
  const hidden = $.hiddenUsers
  const { total } = $.summary
  const metric = MODEL_TINYGRAIL_CALCULATE_RICH_TYPE.getLabel($.state.calculateType) || METRICS[0]
  const amount = total ? `₵${total >= M ? decimal(total) : toFixed(total, 1)}` : '—'
  const handleRestore = useStableFn((title: string, index: number) => {
    if (index === 0) $.restore()
    else if (hidden[index - 1]) $.restore(hidden[index - 1].userId)
    t('前百首富.选择筛选', { title })
  })

  return (
    <Flex style={styles.controls}>
      <Popover data={METRICS} value={metric} onSelect={$.onCalculateTypeSelect}>
        <GrailChip style={styles.chip} title={metric} suffixIcon='md-keyboard-arrow-down' />
      </Popover>
      <GrailValueChip
        style={styles.total}
        title={amount}
        accessibilityLabel={`${hidden.length ? '可见合计' : '合计'} ${amount}`}
      />
      {!!hidden.length && (
        <Popover
          title='恢复显示'
          data={['恢复全部', ...hidden.map(item => `${item.nickname} #${item.userId}`)]}
          onSelect={handleRestore}
        >
          <GrailChip
            style={styles.chip}
            title='已隐藏'
            count={hidden.length}
            suffixIcon='md-keyboard-arrow-down'
          />
        </Popover>
      )}
    </Flex>
  )
}

export default observer(ToolBar)
