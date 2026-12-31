/*
 * @Author: czy0729
 * @Date: 2022-07-18 07:15:41
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-06-22 20:35:50
 */

export const BLUR_SETTINGS = [
  'blurTopTabs',
  'blurBottomTabs',
  'blurInput',
  'blurToast',
  'blurModal'
] as const

export const TEXTS = {
  theme: {
    hd: '主题',
    // information: '整体主题颜色',
    setting: {
      title: '主题',
      information: `长按顶部 LOGO 可快速前往设置，切换主题可能需要重新启动才能正确生效；若屏幕为 AMOLED 选用「纯黑」可能更省电`
    },
    light: {
      title: '明亮'
    },
    deepDark: {
      title: '纯黑'
    },
    dark: {
      title: '黑暗'
    }
  },
  autoColorScheme: {
    hd: '跟随系统',
    information: '客户端冷启动或系统主动切换主题时，主题是否跟随系统'
  },
  logoToggleTheme: {
    hd: '快速切换主题',
    information: '是否允许点击顶部 Logo 快速切换主题'
  },
  androidBlur: {
    hd: '毛玻璃效果',
    information:
      '在首屏顶部底部、输入框、轻提示、弹窗与浮层等界面背景上启用实时毛玻璃效果\n\n毛玻璃会随页面内容滚动和切换实时更新，持续占用一定性能，性能较低的设备可能出现掉帧，请按实际体验开启'
  },
  blurTopTabs: {
    hd: '首屏页面顶部'
  },
  blurBottomTabs: {
    hd: '首屏页面底部'
  },
  blurInput: {
    hd: '输入框'
  },
  blurToast: {
    hd: '轻提示'
  },
  blurModal: {
    hd: '弹窗与浮层'
  }
} as const
