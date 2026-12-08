/*
 * @Author: czy0729
 * @Date: 2026-12-09 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-09 00:00:00
 *
 * 搜索框状态图标: 独立订阅刷新进度, 避免进度更新带动整个输入框重渲染
 */
import { observer } from 'mobx-react'
import { CircularProgress, Flex, Iconfont, Text } from '@components'
import { _, useStore } from '@stores'
import { memoStyles } from '../styles'

import type { Ctx } from '../../../types'
import type { Props } from './types'

function FilterIcon({ show, length }: Props) {
  const { $ } = useStore<Ctx>()

  if (!show) return null

  const styles = memoStyles()

  // 刷新进度 (total 为本次实际入队条目数, 非中间的收藏总数)
  const { fetching, current, total } = $.state.progress

  // current 为 0 时传 undefined 而非 0: 走不确定态旋转, 避免刚开始时画出一个静止空弧
  const percent = current > 0 && total > 0 ? (current / total) * 100 : undefined

  return (
    <Flex style={styles.icon} justify='center' pointerEvents='none'>
      {fetching && (
        <CircularProgress
          style={styles.loading}
          size={16}
          strokeWidth={1.5}
          showText={false}
          color={_.colorIcon}
          percent={percent}
        />
      )}
      {length ? (
        <Text type={_.select('sub', 'icon')} bold size={15}>
          {length}
        </Text>
      ) : (
        <Iconfont name='md-search' size={18} />
      )}
    </Flex>
  )
}

export default observer(FilterIcon)
