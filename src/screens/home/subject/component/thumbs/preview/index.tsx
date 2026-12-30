/*
 * @Author: czy0729
 * @Date: 2022-06-21 20:54:06
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 00:48:36
 */
import { observer } from 'mobx-react'
import { Image, Touchable } from '@components'
import { useStore } from '@stores'
import { showImageViewer, stl } from '@utils'
import { t } from '@utils/fetch'
import { useStableFn } from '@utils/hooks'
import { WEB } from '@constants'
import { IMAGE_HEIGHT } from '../ds'
import { styles } from './styles'

import type { Ctx } from '../../../types'
import type { Props } from './types'

function Preview({ item, index, thumbs, epsThumbsHeader }: Props) {
  const { $ } = useStore<Ctx>()

  const handlePress = useStableFn(() => {
    showImageViewer(
      thumbs.filter((_item, index) => index < 12),
      index
    )

    t('条目.预览', {
      subjectId: $.subjectId
    })
  })

  if (!$.showThumbs[0]) return null

  return (
    <Touchable withoutFeedback onPress={handlePress}>
      <Image
        style={stl(styles.image, !index && styles.side)}
        src={item}
        headers={epsThumbsHeader}
        autoHeight={IMAGE_HEIGHT}
        skeleton={false}
        errorToHide={!WEB}
        retryLimit={0}
      />
    </Touchable>
  )
}

export default observer(Preview)
