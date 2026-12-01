/*
 * @Author: czy0729
 * @Date: 2026-12-01 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-01 00:00:00
 *
 * 系列兜底链接
 */
import { memo } from 'react'
import { Cover, Flex, Heatmap, Link, Squircle, Text } from '@components'
import { getCoverSrc } from '@components/cover/utils'
import { _ } from '@stores'
import { x18 } from '@utils'
import { r } from '@utils/dev'
import { WEB } from '@constants'
import { COVER_HEIGHT, COVER_WIDTH } from '../ds'
import { COMPONENT } from './ds'
import { styles } from './styles'

import type { Props } from './types'

/** 系列兜底链接 */
function SeriesLink({ subjectSeries, subjectId, size = 14 }: Props) {
  r(COMPONENT)

  return (
    <Link
      style={styles.series}
      path='Subject'
      params={{
        subjectId: subjectSeries.id,
        _jp: subjectSeries.title,
        _image: getCoverSrc(subjectSeries.image, COVER_WIDTH)
      }}
      eventId='条目.跳转'
      eventData={{
        to: 'Subject',
        from: '系列',
        subjectId
      }}
    >
      <Flex>
        <Text size={13}>⤷</Text>
        <Squircle style={_.ml.sm} width={COVER_WIDTH} height={COVER_HEIGHT} radius={4}>
          <Cover
            src={subjectSeries.image}
            size={COVER_WIDTH}
            height={COVER_HEIGHT}
            radius={0}
            cdn={!x18(subjectId, subjectSeries.title)}
            fadeDuration={0}
            skeleton={false}
            noDefault
          />
        </Squircle>
        <Flex.Item style={_.ml.sm}>
          <Text size={WEB ? 12 : size} lineHeight={(WEB ? 12 : size) + 3} numberOfLines={3} bold>
            {subjectSeries.title}
          </Text>
        </Flex.Item>
      </Flex>
      <Heatmap id='条目.跳转' from='系列' />
    </Link>
  )
}

export default memo(SeriesLink)
