/*
 * @Author: czy0729
 * @Date: 2019-12-28 13:37:53
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 00:00:00
 *
 * 精准与模糊搜索切换
 */
import { observer } from 'mobx-react'
import { useStore } from '@stores'
import { MODEL_SEARCH_CAT, MODEL_SEARCH_LEGACY } from '@constants'
import { NO_LEGACY_DS } from '../ds'
import SelectButton from '../select-button'
import { DATA } from './ds'
import { memoStyles } from './styles'

import type { SearchCatCn } from '@types'
import type { Ctx } from '../../types'
import type { Props } from './types'

function Legacy({ onFocus }: Props) {
  const { $ } = useStore<Ctx>()

  if (NO_LEGACY_DS.includes(MODEL_SEARCH_CAT.getLabel<SearchCatCn>($.state.cat))) return null

  const styles = memoStyles()

  return (
    <SelectButton
      data={DATA}
      style={styles.touch}
      btnStyle={styles.btn}
      textStyle={styles.text}
      type='ghostPlain'
      label={MODEL_SEARCH_LEGACY.getLabel<SearchCatCn>($.state.legacy)}
      value={$.state._value}
      hm='搜索.切换细分类型'
      onSelect={$.onLegacySelect}
      onFocus={onFocus}
    />
  )
}

export default observer(Legacy)
