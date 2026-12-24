/*
 * @Author: czy0729
 * @Date: 2021-03-06 16:26:10
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 20:00:00
 */
import { ToastAndroid } from 'react-native'
import { getTimestamp, throttle, titleCase, toFixed } from '@utils'
import { info } from '@utils/ui'
import { IOS } from '@constants'
import { INIT_CHARACTERS_ITEM } from './init'

import type { RefinePanel, TinygrailItem } from '@types'

/**
 * 计算角色当前股息
 *  - version 2021/03/05
 * */
export function calculateRate(rate: number = 0, rank: number = 0, stars: number = 0) {
  if (rank < 501 && rate > 0) return (601 - rank) * 0.005 * rate
  return stars * 2
}

function _info(message: string) {
  info(message, 0.4)
}

/**
 * 批量请求时用的提示
 * @param {*} message
 */
export const throttleInfo = throttle(_info, IOS ? 400 : ToastAndroid.SHORT)

/**
 * 严格数据映射函数（只映射明确指定的字段）
 * @param items 原始数据数组
 * @param fieldMap 字段映射配置 { 新字段名: 原始字段名或转换函数 }
 * @returns 映射后的新数组（只包含fieldMap中指定的字段）
 */
export function mapItems<
  T extends Record<string, any>,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  M extends Record<string, string | ((item: T) => any)>
>(
  items: T[],
  fieldMap: M
): {
  [K in keyof M]: M[K] extends string
    ? T[M[K] extends keyof T ? M[K] : never]
    : M[K] extends (item: T) => infer R
    ? R
    : never
}[] {
  return items.map(item => {
    const result: any = {}

    for (const [newField, originalField] of Object.entries(fieldMap)) {
      if (typeof originalField === 'function') {
        // 如果是函数，直接执行
        result[newField] = (originalField as (item: T) => any)(item)
      } else {
        // 只映射明确指定的字段
        result[newField] = item[originalField as keyof T]
      }
    }
    return result
  })
}

const TO_CHARACTER_KEYS = Object.keys(INIT_CHARACTERS_ITEM)

type CharacterSource = object

/** 把服务器的返回结果后处理成 APP 内使用的结构 */
export function toCharacter(
  item: CharacterSource,
  keys: readonly string[] = TO_CHARACTER_KEYS
): TinygrailItem {
  const source = item as unknown as Record<string, unknown>

  // 字段由 keys 动态写入, 用索引签名保留各字段的读取类型
  const data: Record<string, unknown> = {
    _loaded: getTimestamp()
  }

  keys.forEach(key => {
    const _key = titleCase(key)
    switch (key) {
      case 'fluctuation':
        data[key] = source[_key] ? Number(toFixed((Number(source[_key]) || 0) * 100, 2)) : 0
        break

      case 'rate':
        data[key] = Number(toFixed(Number(source[_key]) || 0, 2))
        break

      case 'sa':
        data[key] = source.Sacrifices
        break

      case 'monoId':
        data[key] = source.CharacterId || source.Id
        break

      case 'icon':
        data[key] = source.Icon || source.Cover
        break

      case 'st':
        data[key] = source.ZeroCount
        break

      default:
        data[key] =
          source[_key] || (INIT_CHARACTERS_ITEM as Record<string, unknown>)[key]
        break
    }
  })

  return data as TinygrailItem
}

const REFINE_OPTION_MODES = [0, 1, 2] as const
const INTEGER_TOKEN_RE = /^-?(0|[1-9]\d*)$/

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function isRefineOdds(value: unknown): value is number[] {
  return Array.isArray(value) && value.length === 5 && value.every(isFiniteNumber)
}

/**
 * 解析精炼接口的原始 JSON，保留超出安全范围的整数
 *
 * @param raw 原始响应文本
 */
export function parseRefineJSON(raw: string): unknown {
  let output = ''
  let inString = false
  for (let i = 0; i < raw.length; i += 1) {
    const char = raw[i]
    if (inString) {
      output += char
      if (char === '\\') {
        i += 1
        output += raw[i] || ''
      } else if (char === '"') {
        inString = false
      }
      continue
    }

    if (char === '"') {
      inString = true
      output += char
      continue
    }

    if (char === '-' || (char >= '0' && char <= '9')) {
      let end = i + 1
      while (end < raw.length && /[0-9eE+.-]/.test(raw[end])) end += 1
      const token = raw.slice(i, end)
      output +=
        INTEGER_TOKEN_RE.test(token) && !Number.isSafeInteger(Number(token)) ? `"${token}"` : token
      i = end - 1
      continue
    }

    output += char
  }
  return JSON.parse(output) as unknown
}

/** 校验精炼面板响应字段完整性 */
export function isRefinePanel(value: unknown): value is RefinePanel {
  if (!isRecord(value)) return false
  if (
    ![value.Refine, value.Peak, value.Assets, value.Sacrifices, value.Balance].every(
      isFiniteNumber
    ) ||
    !Number.isInteger(value.Attempts) ||
    (value.Attempts as number) < 0 ||
    !(isFiniteNumber(value.TotalCost)
      ? value.TotalCost >= 0
      : typeof value.TotalCost === 'string' && /^\d+$/.test(value.TotalCost)) ||
    typeof value.Legacy !== 'boolean' ||
    !(
      value.Previous == null ||
      (Number.isInteger(value.Previous) &&
        (value.Previous as number) >= -1 &&
        (value.Previous as number) <= 4)
    ) ||
    !(typeof value.Quote === 'string' || isFiniteNumber(value.Quote)) ||
    !Array.isArray(value.Options) ||
    !Array.isArray(value.History)
  )
    return false

  const options = value.Options as unknown[]
  const history = value.History as unknown[]
  if (
    !history.every(row => {
      if (!isRecord(row)) return false
      const validId =
        (typeof row.Id === 'string' && !!row.Id) ||
        (isFiniteNumber(row.Id) && Number.isInteger(row.Id))
      return (
        validId &&
        typeof row.LogTime === 'string' &&
        !!row.LogTime &&
        REFINE_OPTION_MODES.includes(row.Mode as 0 | 1 | 2) &&
        isFiniteNumber(row.Cost) &&
        row.Cost >= 0 &&
        Number.isInteger(row.Outcome) &&
        (row.Outcome as number) >= 0 &&
        (row.Outcome as number) <= 4 &&
        isFiniteNumber(row.PreviousLevel) &&
        row.PreviousLevel >= 0 &&
        isFiniteNumber(row.FinalLevel) &&
        row.FinalLevel >= 0 &&
        typeof row.Odds === 'string'
      )
    })
  )
    return false

  return REFINE_OPTION_MODES.every(mode => {
    const option = options.find(item => isRecord(item) && item.Mode === mode)
    return (
      isRecord(option) &&
      isFiniteNumber(option.Cost) &&
      option.Cost >= 0 &&
      isRefineOdds(option.Odds) &&
      isRefineOdds(option.BaseOdds)
    )
  })
}
