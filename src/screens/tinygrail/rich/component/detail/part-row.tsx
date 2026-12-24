/*
 * @Author: czy0729
 * @Date: 2026-12-25 01:35:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 01:35:00
 *
 * 明细构成行 (参考资产重组 ToolHeader 的标题/摘要/箭头排布)
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Iconfont, Text, Touchable } from '@components'
import { GrailOrbitMark, ICON } from '@tinygrail/ui'
import { WEALTH_STAR_SIZE } from '../../ds'
import { fullAmount, percent } from '../../utils'
import { memoStyles } from './styles'

import type { PartRowProps } from './types'

function PartRow({ part, total, open = false, expandable = false, onPress }: PartRowProps) {
  const styles = memoStyles()
  const content = (
    <>
      <View style={styles.partLabel}>
        <GrailOrbitMark size={WEALTH_STAR_SIZE} color={part.color} />
        <Text style={styles.partName} size={13} lineHeight={20} numberOfLines={1}>
          {part.label}
        </Text>
      </View>
      <View style={styles.partSummaryWrap}>
        <Text style={styles.partSummary} size={12} lineHeight={18} numberOfLines={1}>
          <Text type='tinygrailPlain' size={12} lineHeight={18}>
            ₵{fullAmount(part.value)}
          </Text>{'  '}
          <Text style={styles.secondary} size={12} lineHeight={18}>
            {percent(part.value, total)}
          </Text>
        </Text>
        {expandable ? (
          <Iconfont
            name={open ? 'md-keyboard-arrow-up' : 'md-keyboard-arrow-down'}
            size={ICON.md}
            color={styles.secondary.color}
          />
        ) : (
          <View style={styles.iconSlot} />
        )}
      </View>
    </>
  )

  if (expandable) {
    return (
      <Touchable
        style={styles.partRow}
        accessibilityRole='button'
        accessibilityState={{ expanded: open }}
        onPress={onPress}
      >
        {content}
      </Touchable>
    )
  }
  return <View style={styles.partRow}>{content}</View>
}

export default observer(PartRow)
