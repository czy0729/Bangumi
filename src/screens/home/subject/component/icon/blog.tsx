/*
 * @Author: czy0729
 * @Date: 2021-07-15 19:15:08
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-13 02:14:22
 */
import { useCallback } from 'react'
import { observer } from 'mobx-react'
import { Flex, Iconfont, Link, Text } from '@components'
import { useStore } from '@stores'
import styles from './styles'

import type { Ctx } from '../../types'

function IconBlog() {
  const { $ } = useStore<Ctx>()

  const getParams = useCallback(() => ({ subjectId: $.subjectId, name: $.cn }), [$])
  const getEventData = useCallback(
    () => ({ to: 'Reviews', from: '日志', subjectId: $.subjectId }),
    [$]
  )

  if (!$.showBlog[0]) return null

  return (
    <Link
      style={styles.touch}
      path='Reviews'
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

export default observer(IconBlog)
