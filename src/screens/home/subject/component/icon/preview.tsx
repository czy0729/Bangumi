/*
 * @Author: czy0729
 * @Date: 2022-10-21 13:06:31
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 01:24:10
 */
import { useCallback } from 'react'
import { observer } from 'mobx-react'
import { Flex, Iconfont, Link, Text } from '@components'
import { useStore } from '@stores'
import styles from './styles'

import type { Ctx } from '../../types'

type Props = {
  /** 预览图列表 */
  data?: string[]

  /** 图片请求头 */
  headers?: Record<string, string>
}

function IconPreview({ data, headers }: Props) {
  const { $ } = useStore<Ctx>()

  const getParams = useCallback(
    () => ({
      subjectId: $.subjectId,
      cn: $.cn,
      jp: $.jp,
      year: $.year,
      _images: JSON.stringify(data || []),
      _headers: JSON.stringify(headers || {})
    }),
    [$, data, headers]
  )
  const getEventData = useCallback(
    () => ({ to: 'Preview', from: '预览', subjectId: $.subjectId }),
    [$]
  )

  if (!$.showThumbs[0]) return null

  return (
    <Link
      style={styles.touch}
      path='Preview'
      getParams={getParams}
      eventId='条目.跳转'
      getEventData={getEventData}
    >
      <Flex>
        <Text type='sub'>更多</Text>
        <Iconfont name='md-navigate-next' />
      </Flex>
    </Link>
  )
}

export default observer(IconPreview)
