/*
 * @Author: czy0729
 * @Date: 2026-12-29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29
 */
import type { Props } from './item/types'

export const EVENT_APP_TAB_PRESS = 'appTabPress'

export function pressTab(
  navigation: Props['navigation'],
  route: Props['route'],
  isFocused: boolean
) {
  const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true })
  if (event.defaultPrevented) return
  if (!isFocused) {
    navigation.navigate(route.name)
    return
  }

  navigation.emit({
    type: `${EVENT_APP_TAB_PRESS}|${route.name}`,
    target: route.key,
    canPreventDefault: true
  })
}
