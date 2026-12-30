/*
 * @Author: czy0729
 * @Date: 2026-12-30 18:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 19:00:00
 *
 * 设置面板单选标签
 */
import { Pressable } from 'react-native'
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { stl } from '@utils'
import { syncS2T } from '@utils/async'
import useStableFn from '@utils/hooks/useStableFn'
import SettingText from '../setting/text'
import { memoStyles } from './styles'

import type { ChipProps } from './types'

function Chip({ title, group, index, width, active, count, singleLine, multiple, onSelect }: ChipProps) {
  const styles = memoStyles()
  const handlePress = useStableFn(() => onSelect(index))
  const label = count === undefined ? title : `${title}，${count}`

  return (
    <Pressable
      style={stl(styles.chip, { width }, active && styles.active)}
      hitSlop={_.sm / 2}
      accessibilityRole={multiple ? 'checkbox' : 'radio'}
      accessibilityLabel={syncS2T(`${group}，${label}`)}
      accessibilityState={{ checked: active }}
      onPress={handlePress}
    >
      <SettingText
        role='chip'
        align='center'
        noWrap={singleLine}
        numberOfLines={singleLine ? 1 : undefined}
      >
        {title}
      </SettingText>
      {count !== undefined && <SettingText role='description'>{count}</SettingText>}
    </Pressable>
  )
}

export default observer(Chip)
