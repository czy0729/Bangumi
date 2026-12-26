/*
 * @Author: czy0729
 * @Date: 2019-09-03 21:52:53
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 12:00:00
 *
 * 角色名搜索与 ID 直达
 */
import { Keyboard } from 'react-native'
import { observer } from 'mobx-react'
import { Activity, Flex } from '@components'
import { useStore } from '@stores'
import { useStableFn } from '@utils/hooks'
import { GrailChip, GrailInput } from '@tinygrail/ui'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'

function SearchBar() {
  const { $, navigation } = useStore<Ctx>()
  const styles = memoStyles()
  const { value, status, opening } = $.state
  const searching = status === 'searching'
  const disabled = !value.trim() || !!opening || searching
  const label = /^\d+$/.test(value.trim()) ? '直达' : '搜索'
  const handleSubmit = useStableFn(() => {
    if (disabled) return
    Keyboard.dismiss()
    $.doSearch(navigation)
  })

  return (
    <Flex style={styles.bar}>
      <Flex.Item>
        <GrailInput
          variant='search'
          style={styles.input}
          inputStyle={styles.text}
          selectionColor={styles.action.color}
          cursorColor={styles.action.color}
          value={value}
          placeholder='角色名或 ID'
          accessibilityLabel='角色名或 ID'
          autoFocus
          autoCorrect={false}
          autoCapitalize='none'
          autoComplete='off'
          textContentType='none'
          importantForAutofill='no'
          returnKeyType='search'
          onChangeText={$.onChange}
          onSubmitEditing={handleSubmit}
        />
      </Flex.Item>
      {searching ? (
        <Flex style={styles.button} justify='center'>
          <Activity color={styles.action.color} />
        </Flex>
      ) : (
        <GrailChip
          style={styles.button}
          title={label}
          active={!disabled}
          disabled={disabled}
          accessibilityState={{ disabled }}
          onPress={handleSubmit}
        />
      )}
    </Flex>
  )
}

export default observer(SearchBar)
