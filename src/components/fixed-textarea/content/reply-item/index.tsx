/*
 * @Author: czy0729
 * @Date: 2026-12-15 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 00:00:00
 *
 * 回复历史单行
 */
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { useStableFn } from '@utils/hooks'
import { Flex } from '../../../flex'
import { Iconfont } from '../../../iconfont'
import { Text } from '../../../text'
import { Touchable } from '../../../touchable'
import { memoStyles } from './styles'

import type { Props } from './types'

function ReplyItem({ text, locked, onChange, onLockHistory }: Props) {
  const styles = memoStyles()

  const handleChange = useStableFn(() => {
    onChange(text)
  })
  const handleLock = useStableFn(() => {
    onLockHistory(text)
  })

  return (
    <Flex style={styles.replys}>
      <Flex.Item>
        <Touchable style={styles.reply} onPress={handleChange}>
          <Text lineHeight={18}>{text}</Text>
        </Touchable>
      </Flex.Item>
      <Touchable style={styles.lock} onPress={handleLock}>
        <Iconfont
          name='md-vertical-align-top'
          color={locked ? _.colorMain : _.colorSub}
          size={18}
        />
      </Touchable>
    </Flex>
  )
}

export default observer(ReplyItem)
