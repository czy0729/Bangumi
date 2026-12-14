/*
 * @Author: czy0729
 * @Date: 2024-03-07 05:28:03
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-01-14 06:59:02
 */
import { observer } from 'mobx-react'
import { Flex, Image } from '@components'
import { useStore } from '@stores'
import { getCoverLarge, tinygrailOSS } from '@utils'

import type { Ctx } from '../../../types'

/** 封面占位高度 */
const COVER_STYLE = { minHeight: 96 } as const

function Cover() {
  const { $ } = useStore<Ctx>()

  if (!$.state.showCover) return null

  return (
    <Flex style={COVER_STYLE} justify='center'>
      {!!$.icon && (
        <Image
          src={tinygrailOSS($.icon, 120)}
          size={104}
          imageViewer
          imageViewerSrc={tinygrailOSS(getCoverLarge($.icon), 480)}
          skeletonType='tinygrail'
          event={{
            id: '资产重组.封面图查看',
            data: {
              monoId: $.monoId
            }
          }}
        />
      )}
    </Flex>
  )
}

export default observer(Cover)
