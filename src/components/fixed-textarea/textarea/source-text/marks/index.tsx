/*
 * @Author: czy0729
 * @Date: 2023-08-01 04:51:20
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 00:00:00
 */
import { observer } from 'mobx-react'
import { useStableFn } from '@utils/hooks'
import Mark from './mark'
import { styles } from './styles'

import type { Props } from './types'

function Marks({ marks = [], showSource, showSourceText, onAddSymbolText }: Props) {
  const handleAddSymbolText = useStableFn(onAddSymbolText)

  if (!marks?.length) return null

  return (
    <>
      {marks
        .filter((_, index) => {
          if (!showSourceText) return index < (showSource ? 3 : 10)
          return index < (showSource ? 2 : 10)
        })
        .map(item => (
          <Mark key={item} style={styles.mark} text={item} onAddSymbolText={handleAddSymbolText} />
        ))}
    </>
  )
}

export default observer(Marks)
