/*
 * @Author: czy0729
 * @Date: 2026-12-31 14:12:08
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 14:12:08
 *
 * 年鉴卡片菜单选择
 */
import { open } from '@utils'
import { useNavigation, useStableFn } from '@utils/hooks'
import {
  TEXT_MENU_ENTER,
  TEXT_MENU_ENTER_TBA,
  TEXT_MENU_EXTERNAL_BROWSER,
  TEXT_MENU_EXTERNAL_BROWSER_TBA
} from '@constants/text'

export function useAwardMenu(uri: string, tbaUri?: string) {
  const navigation = useNavigation()

  const handleSelect = useStableFn((title?: string) => {
    if (title === TEXT_MENU_ENTER) {
      navigation.push('Award', { uri })
      return
    }
    if (title === TEXT_MENU_EXTERNAL_BROWSER) {
      open(uri)
    }
  })

  const handleSelectTba = useStableFn((title?: string) => {
    const target = tbaUri || uri
    if (title === TEXT_MENU_ENTER_TBA) {
      navigation.push('Award', { uri: target })
      return
    }
    if (title === TEXT_MENU_EXTERNAL_BROWSER_TBA) {
      open(target)
    }
  })

  return {
    handleSelect,
    handleSelectTba
  }
}
