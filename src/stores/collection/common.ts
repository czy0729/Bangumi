/*
 * @Author: czy0729
 * @Date: 2025-08-24 06:23:50
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 00:00:00
 */
import { cData, cHas, cheerio, cMap, cPagination, cText, HTMLDecode, htmlMatch } from '@utils'
import { COLLECTION_STATUS } from '@constants'

import type { ResponseApi } from '@types'
import type { Collection, UserCollections, UserCollectionsTags } from './types'

/** 旧 API 返回的收藏表单字段 */
export function isCollection(data: unknown): data is Collection {
  const item = data as ResponseApi<Collection>
  return (
    !!item &&
    !Array.isArray(item) &&
    !item.error &&
    (item.code === undefined || item.code === 200) &&
    COLLECTION_STATUS.some(({ value }) => value === item.status?.type) &&
    Number.isInteger(item.rating) &&
    item.rating >= 0 &&
    item.rating <= 10 &&
    (item.private === 0 || item.private === 1) &&
    typeof item.comment === 'string' &&
    Array.isArray(item.tag) &&
    item.tag.every(tag => typeof tag === 'string')
  )
}

/** 旧 API 明确返回未收藏 */
export function isNotCollected(data: unknown): boolean {
  const item = data as ResponseApi<Collection>
  return item?.code === 400 && typeof item.error === 'string' && /^Nothing found\b/.test(item.error)
}

/** 用户收藏概览 */
export function cheerioUserCollections(html: string) {
  const fragment = htmlMatch(html, '<ul id="browserItemList"', '<div id="columnSubjectBrowserB"')
  const $ = cheerio(fragment)
  const pagination = cPagination($)
  const rows = $('#browserItemList > li.item')
  const list = cMap(rows, $row => {
    const $a = $row.find('h3 a.l')
    const cover = cData($row.find('img.cover'), 'src')
    return {
      collected: cHas($row.find('.collectModify .thickbox')),
      comments: HTMLDecode(cText($row.find('.text_main_even'))),
      cover: cover === '/img/info_only.png' ? '' : cover,
      id: cData($a, 'href').match(/^\/subject\/([1-9]\d*)$/)?.[1] || '',
      name: HTMLDecode(cText($row.find('small.grey'))),
      nameCn: HTMLDecode(cText($a)),
      score: cData($row.find('.starlight'), 'class').replace('starlight stars', ''),
      tags: HTMLDecode(cText($row.find('.collectInfo .tip')).replace('标签: ', '')),
      time: cText($row.find('.collectInfo .tip_j')),
      tip: HTMLDecode(cText($row.find('.info.tip')).replace(/\s+/g, ' '))
    }
  })

  // 解析器会自动闭合截断的标签, 需在原文中检查列表边界
  const closed = /<ul\b[^>]*\bid=["']browserItemList["'][^>]*>[\s\S]*<\/li>\s*<\/ul>/i.test(
    fragment
  )
  const hasEnd = /id=["']columnSubjectBrowserB["']|id=["']footer["']|<\/html>/i.test(html)
  const complete =
    closed &&
    hasEnd &&
    list.length <= 24 &&
    Number.isSafeInteger(pagination.pageTotal) &&
    pagination.page >= 1 &&
    list.length === $('#browserItemList > li').length &&
    list.every(item => item.id && (item.nameCn || item.name)) &&
    new Set(list.map(item => item.id)).size === list.length &&
    pagination.page <= pagination.pageTotal &&
    (pagination.page === pagination.pageTotal || list.length === 24)
  const empty =
    !cHas($('#browserItemList > li')) &&
    pagination.pageTotal === 1 &&
    /id=["']columnSubjectBrowserB["']/.test(html) &&
    (/(?:暂无收藏|还没有收藏|没有符合条件的|这里还没有)/.test(
      cText($('#columnSubjectBrowserA, #browserItemList'))
    ) ||
      (/<ul\b[^>]*\bid=["']browserItemList["'][^>]*>\s*<\/ul>/i.test(html) &&
        /id=["']footer["']|<\/html>/i.test(html)))

  return { _ok: list.length ? complete : empty, pagination, list } as UserCollections & {
    _ok: boolean
  }
}

/** 用户收藏概览的标签 */
export function cheerioUserCollectionsTags(html: string) {
  const $ = cheerio(htmlMatch(html, '<ul id="userTagList"', '<div class="menu_inner"'))
  return cMap($('#userTagList li a.l'), $row => ({
    count: Number(cText($row.find('small')) || 0),
    tag: cText($row, true)
  })) as UserCollectionsTags
}
