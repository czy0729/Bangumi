/*
 * @Author: czy0729
 * @Date: 2023-12-09 16:46:36
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-12 23:21:31
 */
import { getCover400, matchCoverUrl } from '@utils'
import { IMG_DEFAULT, WEB } from '@constants'

import type { ImageSource } from '@types'
import type { CoverPrefix, CoverSize, Props } from './types'

/** 修正封面图地址 */
export function getCoverSrc(
  src: Props['src'],
  width: number,
  cdn?: boolean,
  noDefault?: boolean,
  hiRes?: boolean
): string | ImageSource {
  if (src && typeof src !== 'string') return src
  if (typeof src !== 'string') return IMG_DEFAULT

  const { prefix, size } = getCoverPramas(width, hiRes)
  const matched = cdn !== false ? matchCoverUrl(src, noDefault, prefix) : src

  // matchCoverUrl 的返回类型含 number, 这里只接受字符串结果
  const url = typeof matched === 'string' ? matched : src
  const cover = getCover400(url, size)

  // noDefault 要贯穿到兜底, 否则空串又会被换回默认封面
  return cover || (noDefault ? '' : IMG_DEFAULT)
}

/** 相册模式强制大图 */
export function getImageViewerSrc(imageViewerSrc: Props['imageViewerSrc'], src: Props['src']) {
  if (imageViewerSrc && typeof src === 'string' && src.includes('/bgm_poster')) {
    return src.replace(/\/bgm_poster_(100|200|400)/g, '/bgm_poster')
  }

  return imageViewerSrc
}

/** 高清档位, 在原档位上升一级 */
const HI_RES_SIZE: Record<CoverSize, CoverSize> = {
  100: 200,
  200: 400,
  400: 600,
  600: 600
}

/** 对部分尺寸过少的图片, 强制使用缩略图 */
function getCoverPramas(width: number, hiRes?: boolean) {
  let prefix: CoverPrefix = 'bgm_poster_100'
  let size: CoverSize = 100

  if (WEB && width > 400) {
    prefix = 'bgm_poster'
    size = 600
  } else if (width > 134) {
    prefix = 'bgm_poster'
    size = 400
  } else if (width > 67) {
    prefix = 'bgm_poster_200'
    size = 200
  }

  // 主站封面大图实在太慢, 为了兼顾实用度暂限制为最大 400
  if (size > 400) {
    prefix = 'bgm_poster'
    size = 400
  }

  if (hiRes) {
    size = HI_RES_SIZE[size]
    prefix = size === 200 ? 'bgm_poster_200' : 'bgm_poster'
  }

  return { prefix, size }
}
