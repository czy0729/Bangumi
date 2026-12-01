/*
 * @Author: czy0729
 * @Date: 2026-12-01 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-01 00:00:00
 */
import type { systemStore } from '@stores'

export type Props = {
  /** 是否隐藏评分 */
  hideScore: typeof systemStore.setting.hideScore

  /** 网站评分 */
  score: string | number

  /** 动画时长 */
  duration: string

  /** 音乐时长 */
  musicDuration: string

  /** 游戏时长 */
  gameDuration: string

  /** 置顶的游戏时长类型 */
  pinnedGameDuration: typeof systemStore.setting.pinnedGameDuration | 'vndb'

  /** 是否 R18 */
  nsfw: boolean
}
