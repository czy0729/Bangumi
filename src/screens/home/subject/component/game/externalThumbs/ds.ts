/*
 * @Author: czy0729
 * @Date: 2026-05-24 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-05-25 01:14:36
 */
import { _ } from '@stores'

export const THUMB_WIDTH = _.r(160)

export const THUMB_HEIGHT = Math.round(THUMB_WIDTH * 0.56)

export const GALLERY_INFO_MESSAGE = [
  '此数据是根据详情中，维基人编辑的 VNDB、DLsite、Getchu、Steam 链接，进行简易匹配的结果，未必准确请自行判断。',
  '由于 VNDB 的大图加载非常慢，暂时决定只能打开外部浏览器加载，以保证能顺利查看。',
  '由于 DLsite / Getchu 的预览图不能有效区分 NSFW，普通用户组默认使用外部浏览器加载。'
]
