/*
 * @Author: czy0729
 * @Date: 2026-12-09 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-09 00:00:00
 *
 * 推荐话题: 独立订阅推荐状态, 避免 Top 跟着重渲染
 */
import { observer } from 'mobx-react'
import { RecommendTopic } from '@_'
import { useStore } from '@stores'

import type { Ctx } from '../../../types'

function Recommend() {
  const { $ } = useStore<Ctx>()

  if (!$.isTopic) return null

  return (
    <RecommendTopic
      visible={$.state.recommendVisible}
      loading={$.state.recommendLoading}
      data={$.state.recommendTopics}
      iconSize={17}
      onShow={$.showRecommend}
      onHide={$.hideRecommend}
      onLoadMore={$.fetchRecommendTopics}
    />
  )
}

export default observer(Recommend)
