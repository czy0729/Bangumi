/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 圣殿对战选手信息与字号
 */
import { getVisualLength } from '@utils/app/text'

import type { DuelFighter, DuelHero, DuelHeroPlayer, DuelPlayerRaw } from '../types'

/** 创建空选手占位 */
export function createEmptyFighter(): DuelFighter {
  return {
    id: 0,
    name: '',
    icon: '',
    level: 0,
    refine: 0,
    playerId: 0,
    playerName: '',
    avatar: '',
    hp: 0,
    max: 0
  }
}

/** 圣殿数据转选手展示数据 */
export function heroToFighter(hero: DuelHero, owner?: Partial<DuelHeroPlayer>): DuelFighter {
  return {
    id: hero.Id,
    name: hero.Name,
    icon: hero.Icon,
    level: hero.Level,
    refine: hero.Refine,
    playerId: owner?.Id || 0,
    playerName: owner?.Nickname || '',
    avatar: owner?.Avatar || '',
    hp: 0,
    max: 0
  }
}

/** 从对局玩家数据提取选手信息 */
export function buildFighter(player?: DuelPlayerRaw | null): DuelFighter {
  const hero = player?.hero
  const owner = hero?.Player
  return {
    id: hero?.Id || 0,
    name: hero?.Name || '',
    icon: hero?.Icon || '',
    level: hero?.Level || 0,
    refine: hero?.Refine || 0,
    playerId: owner?.Id || 0,
    playerName: owner?.Nickname || '',
    avatar: owner?.Avatar || '',
    hp: player?.hp ?? 0,
    max: player?.max ?? 0
  }
}

/** 用回合结果更新选手血量 */
export function mergeFighter(fighter: DuelFighter, player?: DuelPlayerRaw | null): DuelFighter {
  const heroId = player?.hero?.Id
  if (!fighter.id || (heroId && heroId !== fighter.id)) return buildFighter(player)

  return {
    ...fighter,
    hp: player?.hp ?? fighter.hp,
    max: player?.max || fighter.max
  }
}

/** 角色名按视觉长度动态降字号 */
export function getDuelNameSize(name: string = '', maxSize: number = 13, minSize: number = 9) {
  const length = getVisualLength(name)
  const drop = length > 18 ? 4 : length > 14 ? 3 : length > 10 ? 2 : length > 6 ? 1 : 0
  return Math.max(minSize, maxSize - drop)
}
