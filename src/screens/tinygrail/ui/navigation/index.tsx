/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 02:30:00
 *
 * 全屏功能切换导航
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Iconfont, Touchable } from '@components'
import { _ } from '@stores'
import { stl } from '@utils'
import Tab from '../tab'
import { memoStyles } from './styles'

import type { NavigationProps } from './types'

function GrailNavigation<T extends string>({
  sections,
  current,
  onSelect,
  onBack,
  close,
  disabled,
  maxWidth = 600,
  firstTitle,
  children
}: NavigationProps<T>) {
  const styles = memoStyles()
  return (
    <Flex style={stl(styles.nav, { maxWidth })}>
      <Touchable
        style={styles.back}
        hitSlop={{ top: 24, right: 16, bottom: 16, left: 16 }}
        accessibilityLabel={close ? '关闭' : '返回'}
        disabled={disabled}
        onPress={onBack}
      >
        <Iconfont
          name={close ? 'md-close' : 'md-arrow-back'}
          size={22}
          color={_.colorTinygrailPlain}
        />
      </Touchable>
      {sections.map((section, index) => (
        <Tab
          key={section}
          label={index === 0 && firstTitle ? firstTitle : section}
          selected={current === section}
          disabled={disabled}
          onPress={() => onSelect(section)}
        />
      ))}
      <View style={styles.fill} />
      {children}
    </Flex>
  )
}

export default observer(GrailNavigation) as typeof GrailNavigation
