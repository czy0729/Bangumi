/*
 * @Author: czy0729
 * @Date: 2026-12-03 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-04 00:55:22
 *
 * 并发请求限流, @utils 与 @utils/fetch 共用同一实现
 */
import pLimit from '@utils/thirdParty/p-limit'

/**
 * 并发请求
 * @param {*} fetchs 请求数组
 * @param {*} num 并发数, 默认为 2
 */
export async function queue<T>(
  fetchs: (() => Promise<T> | T)[] = [],
  num: number = 2
): Promise<T[] | false> {
  if (!fetchs?.length) return false

  const limit = pLimit(Math.max(1, num))
  return Promise.all(fetchs.map(fetch => limit(fetch)))
}
