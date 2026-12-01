/*
 * @Author: czy0729
 * @Date: 2026-12-01 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-01 00:00:00
 *
 * 条目标题
 */
import { memo } from 'react'
import { View } from 'react-native'
import { Heatmap, Katakana, Text } from '@components'
import { _ } from '@stores'
import { r } from '@utils/dev'
import { COMPONENT } from './ds'

import type { Props } from './types'

/** 条目标题 */
function Title({
  top,
  bottom,
  topsString,
  year,
  size,
  topSize,
  hasSeries,
  showSubtitle,
  onCopy
}: Props) {
  r(COMPONENT)

  return (
    <View>
      <Katakana.Provider firstLineStyle={_.mt.xs} size={size} lineHeight={size + 1} bold>
        <Katakana size={size} lineHeight={size + 1} bold onLongPress={() => onCopy(bottom)}>
          {bottom}
          {!!year && (
            <Text size={size - 3} lineHeight={size + 1}>
              {' '}
              ({year})
            </Text>
          )}
        </Katakana>
      </Katakana.Provider>
      {showSubtitle && (
        <View style={!!bottom && _.mt.xs}>
          <Katakana.Provider
            firstLineStyle={_.mt.sm}
            type='sub'
            size={topSize}
            numberOfLines={hasSeries ? 2 : 4}
          >
            <Katakana
              type='sub'
              size={topSize}
              numberOfLines={hasSeries ? 2 : 4}
              onLongPress={() => onCopy(top)}
            >
              {topsString}
            </Katakana>
          </Katakana.Provider>
        </View>
      )}
      <Heatmap id='条目.复制标题' />
    </View>
  )
}

export default memo(Title)
