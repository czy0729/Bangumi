/*
 * @Author: czy0729
 * @Date: 2019-12-28 13:37:53
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-03-20 18:26:45
 *
 * 精准与模糊搜索切换
 */
import { observer } from 'mobx-react'
import { Button, Heatmap } from '@components'
import { KeyboardDismiss, Popover } from '@_'
import { useStore } from '@stores'
import { useStableFn } from '@utils/hooks'
import { MODEL_SEARCH_CAT, MODEL_SEARCH_LEGACY } from '@constants'
import { NO_LEGACY_DS } from '../ds'
import { DATA } from './ds'
import { memoStyles } from './styles'

import type { SearchCatCn } from '@types'
import type { Ctx } from '../../types'
import type { Props } from './types'

function Legacy({ onFocus }: Props) {
  const { $ } = useStore<Ctx>()

  const handleSelect = useStableFn((label: string) => {
    $.onLegacySelect(label)

    // 输入为空时才聚焦, 避免只想切精度看结果时弹键盘
    if (!$.state._value) {
      setTimeout(() => {
        onFocus()
      }, 0)
    }
  })

  if (NO_LEGACY_DS.includes(MODEL_SEARCH_CAT.getLabel<SearchCatCn>($.state.cat))) return null

  const styles = memoStyles()

  return (
    <Popover style={styles.touch} data={DATA} onSelect={handleSelect}>
      <KeyboardDismiss>
        <Button style={styles.btn} styleText={styles.text} type='ghostPlain' size='sm'>
          {MODEL_SEARCH_LEGACY.getLabel<SearchCatCn>($.state.legacy)}
        </Button>
      </KeyboardDismiss>
      <Heatmap id='搜索.切换细分类型' />
    </Popover>
  )
}

export default observer(Legacy)
