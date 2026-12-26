/*
 * @Author: czy0729
 * @Date: 2024-03-10 16:53:07
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 22:00:00
 *
 * 资金日志文案解析与跳转
 */
import { stripCharacterPrefix, toCharacterId } from '@utils/app/tinygrail'
import { t } from '@utils/fetch'
import { ITEMS } from './ds'

import type { Id, Navigation, Paths, TinygrailBalanceModel } from '@types'

/** 描述文本分段 */
export type DescSegment = {
  /** 原文 */
  text: string

  /** 角色 Id，存在时表示角色胶囊 */
  id?: string

  /** 描述中带出的角色名 */
  name?: string
}

const DUEL_TICKET_REGEXP = /^(圣殿对战(?:购票|缺额退款|超时退款)?) [0-9a-f]{32}(?= #\d+$|$)/i
const CHARACTER_REGEXP = /#(\d+)(?:「([^」\r\n]*)」)?/g

export function getMonoOnPress(id: Id, name: string, navigation: Navigation) {
  return () => {
    navigation.push('Mono', {
      monoId: `character/${toCharacterId(id)}`,
      ...(name ? { _name: name } : {})
    })
    t('资金日志.跳转', {
      to: 'Mono',
      monoId: stripCharacterPrefix(id)
    })
  }
}

export function getOnPress(charaId: Id, go: string, navigation: Navigation) {
  return () => {
    let to: Paths
    let params: Record<string, string>

    switch (go) {
      case 'K线':
        to = 'TinygrailTrade'
        break

      case '买入':
        to = 'TinygrailDeal'
        params = {
          type: 'bid'
        }
        break

      case '卖出':
        to = 'TinygrailDeal'
        params = {
          type: 'asks'
        }
        break

      case '资产重组':
        to = 'TinygrailSacrifice'
        break

      default:
        return
    }

    t('资金日志.跳转', {
      to,
      monoId: stripCharacterPrefix(charaId)
    })

    navigation.push(to, {
      monoId: `character/${toCharacterId(charaId)}`,
      ...params
    })
  }
}

/** 清理圣殿对战日志请求号并补全充能关联角色 */
export function getDuelLogText(desc: string = '', relatedId: number = 0) {
  if (!desc.startsWith('圣殿对战')) return desc

  const text = desc.replace(DUEL_TICKET_REGEXP, '$1')
  if (
    text.startsWith('圣殿对战充能 #') &&
    !text.includes('→') &&
    Number.isInteger(relatedId) &&
    relatedId > 0
  ) {
    return text.replace('圣殿对战充能 ', `圣殿对战充能 #${relatedId} → `)
  }
  return text
}

/** 按 #id 拆分描述文本 */
export function parseCharacterSegments(text: string): DescSegment[] {
  const segments: DescSegment[] = []
  let lastIndex = 0
  let match: RegExpExecArray | null
  CHARACTER_REGEXP.lastIndex = 0
  while ((match = CHARACTER_REGEXP.exec(text))) {
    if (match.index > lastIndex) {
      segments.push({
        text: text.slice(lastIndex, match.index)
      })
    }
    segments.push({
      text: match[0],
      id: match[1],
      ...(match[2] ? { name: match[2] } : {})
    })
    lastIndex = CHARACTER_REGEXP.lastIndex
  }
  if (lastIndex < text.length) {
    segments.push({
      text: text.slice(lastIndex)
    })
  }
  return segments
}

/** 收集日志描述中需要解析名称与头像的角色 Id */
export function collectCharacterIds(
  list: ReadonlyArray<Pick<TinygrailBalanceModel, 'desc' | 'charaId'>>
) {
  const ids = new Set<number>()
  list.forEach(item => {
    const text = getDuelLogText(item.desc, item.charaId)
    let hasCharacter = false
    parseCharacterSegments(text).forEach(segment => {
      if (!segment.id) return

      hasCharacter = true
      const id = Number(segment.id)
      if (id > 0) ids.add(id)
    })
    if (!hasCharacter && item.charaId > 0 && ITEMS.some(name => text.includes(name))) {
      ids.add(item.charaId)
    }
  })
  return [...ids]
}
