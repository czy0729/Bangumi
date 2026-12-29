/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 首页动画开关参数
 */
export type Props = {
  /** 是否开启动画 */
  animationsOn: boolean

  /** 是否展示铁道场景 */
  railway: boolean

  /** 切换动画开关 */
  onToggle: () => void
}
