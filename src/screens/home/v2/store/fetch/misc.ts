/*
 * @Author: czy0729
 * @Date: 2026-11-27 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-27 00:00:00
 *
 * 首页其他请求: bangumi-data / 在玩游戏 / 收藏时间线
 */
import { collectionStore, systemStore, timelineStore } from '@stores'
import { getTimestamp, queue } from '@utils'
import { logger } from '@utils/dev'
import { decode } from '@utils/thirdParty/protobuf'
import {
  H1,
  MODEL_COLLECTION_STATUS,
  MODEL_COLLECTIONS_ORDERBY,
  MODEL_SUBJECT_TYPE
} from '@constants'
import { NAMESPACE } from '../ds'
import FetchQueue from './queue'

import type { CollectionsOrder, CollectionStatus, SubjectType } from '@types'

export default class FetchMisc extends FetchQueue {
  /** 加载 bangumi-data */
  fetchBangumiData = async () => {
    if (this.state.loadedBangumiData) return

    await decode('bangumi-data')
    this.setState({
      loadedBangumiData: true
    })
  }

  /** 请求在玩的游戏 */
  fetchDoingGames = (refresh?: boolean) => {
    return collectionStore.fetchUserCollections(
      {
        userId: this.usersInfo.username || this.userId,
        subjectType: MODEL_SUBJECT_TYPE.getLabel<SubjectType>('游戏'),
        type: MODEL_COLLECTION_STATUS.getValue<CollectionStatus>('在看'),
        order: MODEL_COLLECTIONS_ORDERBY.getValue<CollectionsOrder>('收藏时间'),
        tag: ''
      },
      refresh
    )
  }

  /** 追踪特定用户收藏时间线 */
  fetchCollectionTimelines = () => {
    if (!this.isLogin) return false

    const { lastfetchedCollectionTimelines } = this.state
    if (getTimestamp() - Number(lastfetchedCollectionTimelines) < H1) return true

    const { collectionTimelines } = systemStore.setting
    if (!collectionTimelines?.length) return false

    this.setState({
      lastfetchedCollectionTimelines: getTimestamp()
    })
    this.save()

    return queue(
      collectionTimelines.map(userName => () => timelineStore.fetchCollectionTimelines(userName)),
      1
    ).catch(error => {
      logger.error(NAMESPACE, 'fetchCollectionTimelines', error)
      return false
    })
  }
}
