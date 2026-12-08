/*
 * @Author: czy0729
 * @Date: 2021-03-12 15:58:10
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-09 00:00:00
 */
import { useCallback, useState } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Input } from '@components'
import { useStore } from '@stores'
import FilterIcon from './icon'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'
import type { Props } from './types'

function Filter({ title, length }: Props) {
  const { $ } = useStore<Ctx>()

  const [focus, setFocus] = useState(false)

  const handleFocus = useCallback(() => setFocus(true), [])
  const handleBlur = useCallback(() => setFocus(false), [])

  const styles = memoStyles()

  const filter = $.filterValue(title)

  return (
    <View style={styles.filter}>
      <Input
        style={styles.input}
        defaultValue={filter}
        clearButtonMode='never'
        onFocus={handleFocus}
        onBlur={handleBlur}
        onChangeText={$.onFilterChange}
      />
      <FilterIcon show={!focus && !filter} length={length} />
    </View>
  )
}

export default observer(Filter)
