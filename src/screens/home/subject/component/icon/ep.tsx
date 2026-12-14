/*
 * @Author: czy0729
 * @Date: 2021-01-17 00:58:09
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 00:47:52
 */
import { observer } from 'mobx-react'
import { Heatmap } from '@components'
import { IconTouchable } from '@_'
import { _, useStore } from '@stores'
import { t } from '@utils/fetch'
import { useStableFn } from '@utils/hooks'

/** 图标样式 */
const EP_ICON_STYLE = { marginRight: -1, marginLeft: _.xs } as const

import type { Ctx } from '../../types'

function IconEp() {
  const { $, navigation } = useStore<Ctx>()

  const handlePress = useStableFn(() => {
    navigation.push('Episodes', {
      subjectId: $.subjectId,
      name: $.cn || $.jp,
      epsThumbs: $.state.epsThumbs,
      epsThumbsHeader: $.state.epsThumbsHeader,
      filterEps: $.state.filterEps
    })

    t('条目.跳转', {
      to: 'Episodes',
      from: '章节',
      subjectId: $.subjectId
    })
  })

  return (
    <IconTouchable style={EP_ICON_STYLE} name='md-menu' onPress={handlePress}>
      <Heatmap right={13} id='条目.跳转' from='章节' />
    </IconTouchable>
  )
}

export default observer(IconEp)
