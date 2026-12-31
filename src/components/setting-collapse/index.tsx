/*
 * @Author: czy0729
 * @Date: 2026-12-31 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 10:00:00
 *
 * 关联设置展开容器
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { stl } from '@utils'
import { Component } from '../component'
import { useSettingCollapse } from './hooks'
import { styles } from './styles'

import type { Props as SettingCollapseProps } from './types'
export type { SettingCollapseProps }

/** 设置项关联内容原位展开 */
export const SettingCollapse = observer(({ expanded, children }: SettingCollapseProps) => {
  const { mounted, viewport, handleLayout } = useSettingCollapse({
    expanded
  })

  return (
    <Component id='component-setting-collapse'>
      <View
        style={stl(styles.collapse, viewport.height != null && { height: viewport.height })}
        pointerEvents={expanded ? 'auto' : 'none'}
        accessibilityElementsHidden={!expanded}
        importantForAccessibility={expanded ? 'auto' : 'no-hide-descendants'}
      >
        <View
          style={{
            opacity: viewport.opacity,
            transform: [{ translateY: viewport.translateY }]
          }}
          onLayout={handleLayout}
        >
          {mounted ? children : null}
        </View>
      </View>
    </Component>
  )
})

export default SettingCollapse
