/*
 * @Author: czy0729
 * @Date: 2026-03-17 04:06:57
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 21:00:00
 */
import type { Props as SwitchProps, TrackAppearance } from '../switch/types'

/** 切换开关的函数类型 */
export type ToggleSwitchFn = (result: boolean, callback?: (value: boolean) => void) => void

export type Props = Omit<SwitchProps, 'checked' | 'onChange' | 'color'> &
  TrackAppearance & {
    /** 开关当前值 */
    value: boolean

    /** 同步点击回调 */
    onSyncPress?: SwitchProps['onChange']

    /** 异步点击回调 */
    onAsyncPress?: (toggleSwitch: ToggleSwitchFn) => void
  }
