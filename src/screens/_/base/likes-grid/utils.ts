/*
 * @Author: czy0729
 * @Date: 2023-03-31 14:30:56
 * @Last Modified by: czy0729
 * @Last Modified time: 2025-11-09 03:06:55
 */
import { DATA } from './ds'

export function getLikesGridEmoji(value: string | number) {
  const item = DATA.find(([, second]) => second === Number(value))
  return item ? item[0] : 38
}
