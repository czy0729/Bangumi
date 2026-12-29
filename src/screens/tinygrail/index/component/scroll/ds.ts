/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 03:16:00
 *
 * 首页场景映射与风力场景集合
 */
export const DAY_SCENES = {
  white: '极简素白',
  snow: '晴日雪原',
  lake: '晨光湖面',
  wheat: '风起麦田',
  sakura: '樱花铁道',
  windmill: '晴空风车',
  meadow: '千年花野',
  hanaikada: '春水花筏',
  sunflower: '向日葵',
  afterSchool: '放课之后'
} as const

export const NIGHT_SCENES = {
  ink: '极简墨夜',
  gold: '星落金沙',
  summer: '夏夜流萤',
  rain: '雨夜霓虹',
  aurora: '极夜流光',
  prayer: '月下祈愿',
  tsukuyomi: '月面开演',
  cosmonaut: '暮海升空'
} as const

export const DAY_SCENE_OPTIONS = {
  white: DAY_SCENES.white,
  snow: DAY_SCENES.snow,
  lake: DAY_SCENES.lake,
  meadow: DAY_SCENES.meadow,
  afterSchool: DAY_SCENES.afterSchool
} as const

export const NIGHT_SCENE_OPTIONS = {
  ink: NIGHT_SCENES.ink,
  gold: NIGHT_SCENES.gold,
  tsukuyomi: NIGHT_SCENES.tsukuyomi,
  summer: NIGHT_SCENES.summer,
  cosmonaut: NIGHT_SCENES.cosmonaut
} as const

export const WIND_SCENES = [
  'wheat',
  'sakura',
  'windmill',
  'rain',
  'summer',
  'aurora',
  'prayer',
  'meadow',
  'sunflower',
  'afterSchool',
  'tsukuyomi'
] as const
