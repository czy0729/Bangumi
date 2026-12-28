/*
 * @Author: czy0729
 * @Date: 2019-06-16 04:41:39
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 */
import { memo } from 'react'
import { Image } from '../image-v2/active'
import { getBgmAssets } from './assets'

import type { Props as BgmProps } from './types'
export type { BgmProps }

let bgm: Record<number, number>

/** BGM 表情 (渲染为图片) */
export const Bgm = memo(({ index = 1, size = 20, ...other }: BgmProps) => {
  if (!bgm) bgm = getBgmAssets()

  return (
    <Image
      src={bgm[Number(index)] as number}
      resizeMode='contain'
      size={size}
      placeholder={false}
      {...other}
    />
  )
})

export default Bgm
