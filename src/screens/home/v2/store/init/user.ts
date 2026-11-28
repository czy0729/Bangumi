/*
 * @Author: czy0729
 * @Date: 2026-11-27 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-27 00:00:00
 *
 * 首页设备上报: 注册设备名, 构建监测报错信息的环境变量
 */
import * as Device from 'expo-device'
import { _, systemStore, userStore } from '@stores'
import { date, getTimestamp, pick, sortObject } from '@utils'
import { update } from '@utils/kv'
import { getProxyStrategy } from '@utils/proxy'
import { DEVICE_MODEL_NAME, VERSION_GITHUB_RELEASE } from '@constants'
import { IOS_IPA } from '@src/config'
import { HEADER_HEIGHT, STATUS_BAR_HEIGHT } from '@styles'
import Action from '../action'

/** 设备上报状态 (每次进程只上报一次) */
export const USER_INIT_STATE = { inited: false }

export default class InitUser extends Action {
  /** 注册设备名，构建监测报错信息的环境变量 */
  initUser = () => {
    if (USER_INIT_STATE.inited) return

    setTimeout(() => {
      // 未就绪时保持未上报状态, 下次登录态变化还能补报
      if (!this.userId || !DEVICE_MODEL_NAME) return false
      USER_INIT_STATE.inited = true

      const boot = this.state.boot + 1
      this.setState({
        boot
      })
      this.save()

      const { setting } = systemStore
      update(`u_${this.userId}`, {
        v: VERSION_GITHUB_RELEASE,
        a: systemStore.advance,
        n: boot,
        t: date('Y-m-d H:i:s', getTimestamp()),
        ipa: IOS_IPA,
        nsfw: userStore.userSetting.show_nsfw_subject ? 1 : 0,
        p: {
          disabled: setting.workerProxyDisabled,
          proxy: setting.workerProxy.length,
          api: setting.workerApiProxy.length,
          lain: setting.workerLainProxy.length,
          direct: setting.workerProxyDirect,
          secret: setting.workerSecret.length,
          lainSecret: setting.workerLainSecret.length,
          ech: setting.echProxyEnabled,
          supporter: getProxyStrategy().supporter
        },
        l: {
          statusBar: STATUS_BAR_HEIGHT,
          header: HEADER_HEIGHT,
          tarBar: _.tabBarHeight,
          isDark: _.isDark,
          deepDark: _.deepDark,
          ..._.window
        },
        d: {
          brand: Device.brand,
          year: Device.deviceYearClass,
          id: String(Device.modelId),
          name: Device.modelName,
          os: Device.osVersion,
          mem: `${Math.floor(Device.totalMemory / 1000 / 1000 / 1000)}G`
        },
        s: pick(setting, [
          'androidBlur',
          'avatarRound',
          'cdn',
          'cdnAvatarV2',
          'cnFirst',
          'customFontFamily',
          'heatMap',
          'homeLayout',
          'homeListCompact',
          'homeRenderTabs',
          'homeSorting',
          'homeTabs',
          'homeTopLeftCustom',
          'homeTopRightCustom',
          'homeTopExtraCustom',
          'initialPage',
          'katakana',
          'live2DV2',
          'onlineStatus',
          's2t',
          'showGame',
          'squircle',
          'tinygrail',
          'vibration',
          'webhook'
        ]),
        e: sortObject(systemStore.t)
      })
    }, 8000)
  }
}
