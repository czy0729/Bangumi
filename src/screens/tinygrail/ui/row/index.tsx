/*
 * @Author: czy0729
 * @Date: 2026-12-23 23:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:40:00
 *
 * 角色与 ICO 列表共用行骨架: 头像 + 两行内容
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Text, Touchable } from '@components'
import { stl } from '@utils'
import FundGlow from '../fund-glow'
import RowAvatar from './avatar'
import { memoStyles } from './styles'

import type { RowProps } from './types'

export { default as RowAvatar } from './avatar'

function Row(props: RowProps) {
  const styles = memoStyles()
  const {
    editing,
    selected,
    hero,
    heroColor,
    hideAvatar,
    onPress,
    onMetaPress,
    title,
    right,
    menu,
    meta,
    status,
    details,
    style
  } = props
  const showHero = !!hero && !(editing && selected)
  return (
    <View style={stl(styles.row, editing && selected && styles.selected, style)}>
      {showHero && <FundGlow color={heroColor} />}
      {!hideAvatar && <RowAvatar {...props} />}
      <View style={styles.body}>
        <View style={styles.line}>
          <Touchable style={styles.title} onPress={onPress} withoutFeedback={editing}>
            {title}
          </Touchable>
          {right}
          {!!menu && <View style={styles.menu}>{menu}</View>}
        </View>
        <View style={styles.line}>
          <Touchable style={styles.meta} onPress={onMetaPress || onPress} withoutFeedback={editing}>
            {meta}
          </Touchable>
          {status}
        </View>
        {!!details?.length && (
          <Touchable style={styles.details} onPress={onPress} withoutFeedback={editing}>
            {details.map(text => (
              <Text key={text} style={styles.secondary} size={12} lineHeight={17}>
                {text}
              </Text>
            ))}
          </Touchable>
        )}
      </View>
    </View>
  )
}

export default observer(Row)
