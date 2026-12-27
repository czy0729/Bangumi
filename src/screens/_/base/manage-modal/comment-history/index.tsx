/*
 * @Author: czy0729
 * @Date: 2023-02-18 04:03:20
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 02:12:00
 *
 * 吐槽历史选择面板
 */
import { useMemo } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { ActionSheet, Text, Touchable } from '@components'
import { feedback } from '@utils'
import { useBoolean, useStableFn } from '@utils/hooks'
import { IconTouchable } from '../../../icon'
import { memoStyles } from './styles'

import type { Props } from './types'

function CommentHistory({ data, onShow, onSelect }: Props) {
  const { state: show, setTrue, setFalse } = useBoolean(false)

  const styles = memoStyles()

  const handlePress = useStableFn(async () => {
    await onShow()
    setTrue()
  })

  const handleSelect = useStableFn((item: string) => {
    onSelect(item)
    setFalse()
    feedback(true)
  })
  const selectHandlers = useMemo(
    () => data.map(item => () => handleSelect(item)),
    [data, handleSelect]
  )

  return (
    <>
      <View style={styles.icon}>
        <IconTouchable name='icon-history' size={20} onPress={handlePress} />
      </View>
      <ActionSheet show={show} title='吐槽历史' autoHeight onClose={setFalse}>
        {data.map((item, index) => (
          <Touchable key={index} style={styles.commentHistory} onPress={selectHandlers[index]}>
            <Text lineHeight={18}>{item}</Text>
          </Touchable>
        ))}
      </ActionSheet>
    </>
  )
}

export default observer(CommentHistory)
