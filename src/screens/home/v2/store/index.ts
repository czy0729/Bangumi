/*
 * @Author: czy0729
 * @Date: 2023-02-27 20:26:27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-27 00:00:00
 *
 * 首页 store 入口: 初始页面设置
 */
import { systemStore } from '@stores'
import { MODEL_SETTING_INITIAL_PAGE } from '@constants'
import HomeInit from './init'

import type { Navigation } from '@types'

export default class ScreenHomeV2 extends HomeInit {
  /** 设置应用初始页面 */
  updateInitialPage = (navigation: Navigation) => {
    const { initialPage, homeRenderTabs } = systemStore.setting
    if (initialPage === MODEL_SETTING_INITIAL_PAGE.getValue('进度')) {
      this.init()
      return
    }

    if (initialPage === MODEL_SETTING_INITIAL_PAGE.getValue('小圣杯')) {
      if (!homeRenderTabs.includes('Tinygrail')) navigation.push('Tinygrail')
      return
    }
  }
}
