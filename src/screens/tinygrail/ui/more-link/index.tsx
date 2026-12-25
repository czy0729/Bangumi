/*
 * @Author: czy0729
 * @Date: 2026-12-25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 05:30:00
 *
 * 文本展开按钮: 资产重组董事会与 ICO 参与者共用
 */
import { observer } from 'mobx-react'
import { Text, Touchable } from '@components'
import { memoStyles } from './styles'

import type { Props } from './types'

function GrailMoreLink({ title, onPress, disabled, accessibilityLabel }: Props) {
  const styles = memoStyles()
  return (
    <Touchable
      style={styles.link}
      disabled={disabled}
      accessibilityRole='button'
      accessibilityLabel={accessibilityLabel ?? title}
      onPress={onPress}
    >
      <Text style={styles.secondary} size={12} lineHeight={18} bold>
        {title}
      </Text>
    </Touchable>
  )
}

export default observer(GrailMoreLink)
