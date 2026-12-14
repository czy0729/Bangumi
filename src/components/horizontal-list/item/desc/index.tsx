/*
 * @Author: czy0729
 * @Date: 2024-05-07 04:50:13
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-29 05:10:36
 */
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { getAdaptiveFontSize } from '@utils'
import { useStableFn } from '@utils/hooks'
import { Katakana } from '../../../katakana'
import { Touchable } from '../../../touchable'
import { REASON_MAP } from './ds'
import { styles } from './styles'

import type { TextProps } from '../../../text'
import type { ItemData } from '../../types'
import type { Props } from './types'

function Desc<T extends ItemData>({ item, typeCn, onPress }: Props<T>) {
  const handlePress = useStableFn(() => {
    onPress?.(item, typeCn)
  })

  const text = String(item?.desc || item?.reason || '')
  if (!text) return null
  const textProps: TextProps = {
    type: 'sub',
    size: getAdaptiveFontSize(text.length, [
      [6, 9],
      [0, 10]
    ]),
    numberOfLines: 2,
    bold: true
  } as const

  return (
    <Touchable style={_.mt.xs} animate scale={0.85} onPress={handlePress}>
      <Katakana.Provider itemStyle={styles.itemStyle} {...textProps}>
        <Katakana {...textProps}>{REASON_MAP[text] || text}</Katakana>
      </Katakana.Provider>
    </Touchable>
  )
}

export default observer(Desc)
