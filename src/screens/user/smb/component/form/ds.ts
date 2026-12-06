/*
 * @Author: czy0729
 * @Date: 2022-10-30 06:58:16
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 06:37:57
 */
import { rc } from '@utils/dev'
import { FROZEN_FN } from '@constants'
import { COMPONENT as PARENT } from '../ds'

import type { memoStyles } from './styles'
import type { StoreType as $ } from '../../types'

export const COMPONENT = rc(PARENT, 'Form')

type $State = $['state']

export const DEFAULT_PROPS = {
  store: {} as $,
  styles: {} as ReturnType<typeof memoStyles>,
  visible: false as $State['visible'],
  name: '' as $State['name'],
  onClose: FROZEN_FN as $['onClose']
}

export const URL_DDPLAY = 'ddplay:[PATH]/[FILE]'
export const URL_POTPLAYRER = 'potplayer://[PATH]/[FILE]'
export const URL_VLC = 'vlc://[PATH]/[FILE]'
export const URL_MPV = 'mpv://weblink?url=[PATH]/[FILE]'
