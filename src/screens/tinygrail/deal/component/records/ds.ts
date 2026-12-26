/*
 * @Author: czy0729
 * @Date: 2026-12-26
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 10:00:00
 */
export const RECORD_LIMIT = 10

const BID_TYPE_MAP: Record<number, string> = {
  5: '刮刮乐',
  4: '竞拍',
  3: '道标'
}

const ASK_TYPE_MAP: Record<number, string> = {
  5: '刮刮乐',
  3: '道标',
  2: '献祭'
}

export const RECORD_SIDES = [
  { key: 'bid', title: '买入记录', sign: '-', typeMap: BID_TYPE_MAP },
  { key: 'ask', title: '卖出记录', sign: '+', typeMap: ASK_TYPE_MAP }
] as const
