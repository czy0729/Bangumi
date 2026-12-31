/*
 * @Author: czy0729
 * @Date: 2019-04-29 19:55:09
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-04-20 11:58:40
 */
import { HEADER_TRANSITION_HEIGHT } from '@components/header-v2/utils'
import { rakuenStore, usersStore } from '@stores'
import { getTimestamp } from '@utils'
import { M1 } from '@constants'
import Action from './action'
import { EXCLUDE_STATE, NAMESPACE, RESET_STATE } from './ds'

import type { STATE } from './ds'

let loadedFavor = false

export default class ScreenTopic extends Action {
  init = async () => {
    const now = getTimestamp()
    const { _loaded } = this.state
    const needRefresh = !_loaded || now - Number(_loaded) > M1
    const loadedTime = needRefresh ? now : _loaded
    const commonState = await this.getStorage(NAMESPACE)

    try {
      const storageData = await this.getStorageOnce<typeof STATE, typeof EXCLUDE_STATE>(
        this.namespace
      )
      const state: typeof STATE = {
        ...storageData,
        ...EXCLUDE_STATE,
        fixed: this.onScrollY > HEADER_TRANSITION_HEIGHT,
        reverse: commonState.reverse,
        focused: true,
        _loaded: loadedTime
      }

      // 若跳转只显示跳转楼层可以更快跳到指定楼层
      if (this.postId) {
        state.filterType = ''
        state.filterPost = this.postId
      }
      this.setState(state)

      this.fetchTopicFromOSS()
      if (!loadedFavor) {
        rakuenStore.getFavor()
        loadedFavor = true
      }

      if (needRefresh) {
        // 章节需要请求章节详情
        if (this.isEp) {
          this.fetchEpFromHTML()
        } else {
          rakuenStore.checkIsFavor(this.topicId)
        }

        usersStore.updateFriendsMap()

        // 本地帖子过来不主动请求
        const { _noFetch } = this.params
        if (!_noFetch) {
          await this.fetchTopic()

          setTimeout(() => {
            this.cacheAvatars()
          }, 0)
          return true
        }
      }
    } catch (error) {
      this.setState({
        ...EXCLUDE_STATE,
        fixed: this.onScrollY > HEADER_TRANSITION_HEIGHT,
        reverse: commonState.reverse,
        focused: true,
        _loaded: loadedTime
      })
      return true
    }
  }

  unmount = () => {
    this.onScrollY = 0
    this.setState(RESET_STATE)
  }
}
