/*
 * @Author: czy0729
 * @Date: 2026-12-15 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 00:00:00
 *
 * 单个标记按钮
 */
import { observer } from 'mobx-react'
import { useStableFn } from '@utils/hooks'
import { Text } from '../../../../../text'
import { Touchable } from '../../../../../touchable'

import type { Props } from './types'

function Mark({ text, style, onAddSymbolText }: Props) {
  const handlePress = useStableFn(() => {
    onAddSymbolText(text, true)
  })

  return (
    <Touchable style={style} onPress={handlePress}>
      <Text type='sub' size={12} align='center'>
        {text}
      </Text>
    </Touchable>
  )
}

export default observer(Mark)
