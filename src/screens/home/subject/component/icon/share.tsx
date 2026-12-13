/*
 * @Author: czy0729
 * @Date: 2021-07-09 23:45:15
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 00:48:10
 */
import { observer } from 'mobx-react'
import { HeaderV2Popover } from '@components'
import { _ } from '@stores'
import { useStableFn } from '@utils/hooks'
import { WEB } from '@constants'

import type { ColorValue, Override } from '@types'
import type { Ctx } from '../../types'

const TEXT_POST_SHARE = '海报分享'
const TEXT_WEB_SHARE = 'APP 网页版分享'
const DATA = [TEXT_POST_SHARE, TEXT_WEB_SHARE] as const

function IconShare({
  $,
  navigation,
  color
}: Override<
  Ctx,
  {
    color?: ColorValue
  }
>) {
  const handleSelect = useStableFn((key: string) => {
    switch (key) {
      case TEXT_POST_SHARE:
        $.onPostShare(navigation)
        break

      case TEXT_WEB_SHARE:
        $.onWebShare()
        break

      default:
        break
    }
  })

  if (WEB) return null

  return (
    <HeaderV2Popover
      style={_.mr.xs}
      data={DATA}
      name='md-ios-share'
      color={color}
      size={19}
      onSelect={handleSelect}
    />
  )
}

export default observer(IconShare)
