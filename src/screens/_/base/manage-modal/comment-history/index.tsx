/*
 * @Author: czy0729
 * @Date: 2023-02-18 04:03:20
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 02:12:00
 *
 * 吐槽历史选择面板
 */
import { useMemo, useState } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { ActionSheet, Text, Touchable } from '@components'
import { feedback } from '@utils'
import { useStableFn } from '@utils/hooks'
import { IconTouchable } from '../../../icon'
import { memoStyles } from './styles'

import type { Props } from './types'

function CommentHistory({ data, onShow, onSelect }: Props) {
  const [show, setShow] = useState<boolean | null>(null)
  const styles = memoStyles()

  const handlePress = useStableFn(async () => {
    await onShow()
    setShow(true)
  })
  const handleClose = useStableFn(() => setShow(null))
  const handleSelect = useStableFn((item: string) => {
    onSelect(item)
    setShow(false)
    feedback(true)
  })
  const mounted = show !== null
  const selectHandlers = useMemo(
    () => (mounted ? data.map(item => () => handleSelect(item)) : []),
    [data, handleSelect, mounted]
  )

  return (
    <>
      <View style={styles.icon}>
        <IconTouchable name='icon-history' size={20} onPress={handlePress} />
      </View>
      {mounted && (
        <ActionSheet size='auto' show={show} title='吐槽历史' onClose={handleClose}>
          {data.map((item, index) => (
            <Touchable key={index} style={styles.commentHistory} onPress={selectHandlers[index]}>
              <Text lineHeight={18}>{item}</Text>
            </Touchable>
          ))}
        </ActionSheet>
      )}
    </>
  )
}

export default observer(CommentHistory)
