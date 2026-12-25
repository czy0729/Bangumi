/*
 * @Author: czy0729
 * @Date: 2026-12-25 06:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 06:00:00
 *
 * 角色外文本链接: 条目 / CV 等与角色本身无关的跳转
 */
import { observer } from 'mobx-react'
import { Text, Touchable } from '@components'
import { appNavigate, stl } from '@utils'
import { memoStyles } from './styles'

import type { Props } from './types'

function GrailExternalLink({ navigation, href, title, disabled, style }: Props) {
  const styles = memoStyles()
  const isDisabled = disabled || !href
  return (
    <Touchable
      style={stl(styles.link, style)}
      disabled={isDisabled}
      accessibilityRole='link'
      accessibilityLabel={title}
      onPress={() => {
        if (isDisabled || !href) return
        appNavigate(href, navigation)
      }}
    >
      <Text style={styles.text} size={12} numberOfLines={1} underline={!isDisabled}>
        {title}
      </Text>
    </Touchable>
  )
}

export default observer(GrailExternalLink)
