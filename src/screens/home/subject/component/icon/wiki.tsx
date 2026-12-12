/*
 * @Author: czy0729
 * @Date: 2021-07-12 13:36:52
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-13 02:14:38
 */
import { useCallback } from 'react'
import { observer } from 'mobx-react'
import { Flex, Iconfont, Link, Text } from '@components'
import { useStore } from '@stores'
import styles from './styles'

import type { Ctx } from '../../types'

function IconWiki() {
  const { $ } = useStore<Ctx>()

  const getParams = useCallback(() => ({ subjectId: $.subjectId, name: $.cn }), [$])
  const getEventData = useCallback(
    () => ({ to: 'SubjectWiki', from: '详情', subjectId: $.subjectId }),
    [$]
  )

  if (!$.showInfo[0]) return null

  return (
    <Link
      style={styles.touch}
      path='SubjectWiki'
      getParams={getParams}
      eventId='条目.跳转'
      getEventData={getEventData}
    >
      <Flex>
        <Text type='sub'>修订</Text>
        <Iconfont name='md-navigate-next' />
      </Flex>
    </Link>
  )
}

export default observer(IconWiki)
