/*
 * @Author: czy0729
 * @Date: 2022-05-03 22:44:19
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 00:00:00
 */
import { IOS } from '@constants'

type BgmMap = Record<number, string>
type BgmDesc = Partial<Record<number, string>>

type BgmData = {
  maps: Record<
    'BGM_MAP_DSM' | 'BGM_MAP_CINNAMOR' | 'BGM_MAP_VICKSCARLET' | 'BGM_MAP_WUHANG',
    BgmMap
  >
  catfish: Record<
    'ios' | 'android',
    Record<'BGM_MAP_CATFISH_MUSUME' | 'BGM_MAP_CATFISH_BLAKE', BgmMap>
  >
  catfishDesc: BgmDesc
}

const data = require('./bgm.json') as BgmData
const platform = IOS ? data.catfish.ios : data.catfish.android

export const BGM_MAP_DSM = data.maps.BGM_MAP_DSM
export const BGM_MAP_CINNAMOR = data.maps.BGM_MAP_CINNAMOR
export const BGM_MAP_VICKSCARLET = data.maps.BGM_MAP_VICKSCARLET
export const BGM_MAP_WUHANG = data.maps.BGM_MAP_WUHANG
export const BGM_MAP_CATFISH_MUSUME = platform.BGM_MAP_CATFISH_MUSUME
export const BGM_MAP_CATFISH_BLAKE = platform.BGM_MAP_CATFISH_BLAKE
export const BGM_MAP = {
  ...BGM_MAP_DSM,
  ...BGM_MAP_CINNAMOR,
  ...BGM_MAP_VICKSCARLET,
  ...BGM_MAP_WUHANG,
  ...BGM_MAP_CATFISH_MUSUME,
  ...BGM_MAP_CATFISH_BLAKE
}
export const BGM_MAP_CATFISH_DESC: BgmDesc = data.catfishDesc
