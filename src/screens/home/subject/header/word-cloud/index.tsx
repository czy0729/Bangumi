/*
 * @Author: czy0729
 * @Date: 2025-02-04 07:09:13
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 00:49:07
 */
import { observer } from 'mobx-react'
import { Image, Touchable } from '@components'
import { useStore } from '@stores'
import { t } from '@utils/fetch'
import { useStableFn } from '@utils/hooks'
import { GROUP_THUMB_MAP } from '@assets/images'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'

function WordCloud() {
  const { $, navigation } = useStore<Ctx>()

  const styles = memoStyles()

  const handlePress = useStableFn(() => {
    navigation.push('WordCloud', {
      subjectId: $.subjectId,
      _type: $.type
    })

    t('条目.跳转', {
      to: 'WordCloud',
      subjectId: $.subjectId
    })
  })

  return (
    <Touchable style={styles.wordCloud} onPress={handlePress}>
      <Image
        src={GROUP_THUMB_MAP.wordcloud}
        size={19}
        resizeMode='contain'
        placeholder={false}
        skeleton={false}
      />
    </Touchable>
  )
}

export default observer(WordCloud)
