/*
 * @Author: czy0729
 * @Date: 2025-02-04 07:09:13
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-18 04:25:00
 */
import { useMemo } from 'react'
import { observer } from 'mobx-react'
import { Image, Link } from '@components'
import { _, useStore } from '@stores'
import { GROUP_THUMB_MAP } from '@assets/images'
import { memoStyles } from './styles'

import type { Ctx } from '../../../types'

function WordCloud() {
  const { $ } = useStore<Ctx>()

  const styles = memoStyles()

  const { subjectId, type } = $
  const params = useMemo(() => ({ subjectId, _type: type }), [subjectId, type])
  const eventData = useMemo(() => ({ to: 'WordCloud', subjectId }), [subjectId])

  return (
    <Link
      style={styles.wordCloud}
      path='WordCloud'
      params={params}
      eventId='条目.跳转'
      eventData={eventData}
    >
      <Image
        src={_.select(GROUP_THUMB_MAP.wordcloud_0, GROUP_THUMB_MAP.wordcloud)}
        size={19}
        resizeMode='contain'
        placeholder={false}
        skeleton={false}
      />
    </Link>
  )
}

export default observer(WordCloud)
