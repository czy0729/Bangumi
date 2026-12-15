/*
 * @Author: czy0729
 * @Date: 2019-05-16 01:46:41
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 00:00:00
 *
 * 搜索类型选择
 */
import { observer } from 'mobx-react'
import { useStore } from '@stores'
import { MODEL_SEARCH_CAT } from '@constants'
import SelectButton from '../select-button'
import { DATA } from './ds'
import { styles } from './styles'

import type { SearchCatCn } from '@types'
import type { Ctx } from '../../types'
import type { Props } from './types'

function Category({ onFocus }: Props) {
  const { $ } = useStore<Ctx>()

  return (
    <SelectButton
      data={DATA}
      style={styles.touch}
      btnStyle={styles.btn}
      textStyle={styles.text}
      type='ghostMain'
      label={MODEL_SEARCH_CAT.getLabel<SearchCatCn>($.state.cat)}
      value={$.state._value}
      hm='搜索.切换类型'
      onSelect={$.onSelect}
      onFocus={onFocus}
    />
  )
}

export default observer(Category)
