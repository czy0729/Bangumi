/*
 * @Author: czy0729
 * @Date: 2019-09-03 21:52:18
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 12:00:00
 *
 * 人物直达与最近访问
 */
import { computed, observable } from 'mobx'
import { tinygrailStore } from '@stores'
import { info } from '@utils'
import { computedFn } from '@utils/computed-fn'
import { t } from '@utils/fetch'
import store from '@utils/store'
import { DATA as DESTINATIONS } from '@tinygrail/_/icon-go/ds'
import { getOnPress } from '@tinygrail/ui/utils'
import { EXCLUDE_STATE, HISTORY_MAX, JUMP_EVENT, NAMESPACE, STATE } from './ds'

import type { Id, Navigation } from '@types'
import type { SearchItem } from './types'

export default class ScreenTinygrailSearch extends store<typeof STATE> {
  state = observable(STATE)

  private requestId = 0

  init = async () => {
    const state = (await this.getStorage(NAMESPACE)) as Partial<typeof STATE>
    const history = Array.isArray(state?.history)
      ? Array.from(
          new Set(
            state.history
              .map(item => String(item))
              .filter(item => /^\d+$/.test(item))
          )
        ).slice(0, HISTORY_MAX)
      : []
    this.setState({
      history,
      go: DESTINATIONS.find(item => item === state?.go) || STATE.go,
      ...EXCLUDE_STATE,
      _loaded: true
    })
    const missing = history.filter(id => !this.chara(id).icon)
    if (missing.length) void tinygrailStore.fetchCharactersList(missing)
  }

  unmount = () => {
    this.requestId++
  }

  chara = computedFn((id: Id) => tinygrailStore.characters(id))

  @computed get fixedAssets() {
    const assets: Record<Id, number> = {}
    for (const item of tinygrailStore.temple().list) {
      if (item.assets != null) assets[item.id] = item.assets
    }
    return assets
  }

  onSelectGo = (go: string) => {
    if (go === this.state.go) return
    this.setState({ go })
    this.saveStorage(NAMESPACE, EXCLUDE_STATE)
  }

  onChange = (value: string) => {
    if (value === this.state.value) return
    this.requestId++
    this.setState({ value, status: 'idle', opening: '', list: [] })
  }

  openCharacter = (navigation: Navigation, id: Id, ico: boolean) => {
    const key = String(id)
    const history = [key, ...this.state.history.filter(item => item !== key)].slice(0, HISTORY_MAX)
    if (
      history.length !== this.state.history.length ||
      history.some((item, index) => item !== this.state.history[index])
    ) {
      this.setState({ history })
      this.saveStorage(NAMESPACE, EXCLUDE_STATE)
    }

    if (ico) {
      navigation.push('TinygrailICODeal', { monoId: `character/${id}` })
      t(JUMP_EVENT.id, { to: 'TinygrailICODeal', monoId: id })
    } else {
      getOnPress(id, this.state.go, navigation, JUMP_EVENT.id)()
    }
  }

  deleteHistory = (value: string) => {
    this.setState({ history: this.state.history.filter(item => item !== value) })
    this.saveStorage(NAMESPACE, EXCLUDE_STATE)
    t('人物直达.删除历史', { value })
  }

  doSearch = async (navigation: Navigation, historyId?: string) => {
    const { value, status, opening } = this.state
    if (status === 'searching' || opening) return

    const keyword = historyId || value.trim()
    if (!keyword) return info('请输入角色名或 ID')

    const requestId = ++this.requestId
    if (historyId) {
      this.setState({ opening: historyId })
    } else {
      this.setState({ status: 'searching', list: [] })
    }

    try {
      if (/^\d+$/.test(keyword)) {
        const characters = await tinygrailStore.fetchCharacters([keyword])
        if (requestId !== this.requestId) return
        const character = characters?.[keyword]
        if (!character) {
          if (historyId) info('未找到该角色，请重试')
          else this.setState({ status: 'missing' })
          return
        }

        this.setState({ status: 'idle' })
        this.openCharacter(navigation, keyword, !!character.users)
        t('人物直达.搜索', { value: keyword })
        return
      }

      const result = await tinygrailStore.doSearchCharacter({ keyword })
      if (requestId !== this.requestId) return
      const data = result?.data
      if (data?.State !== 0 || !Array.isArray(data.Value)) {
        this.setState({ status: 'error' })
        return
      }

      const list: SearchItem[] = []
      for (const item of data.Value) {
        const id = item.CharacterId || item.Id
        if (id) list.push({ ...item, id })
      }
      this.setState({ list, status: 'results' })
      if (!list.length) return

      void tinygrailStore.fetchCharactersList(list.map(item => item.id))
      if (list.some(item => item.Sacrifices > 0) && tinygrailStore.hash) {
        void tinygrailStore.fetchTemple()
      }
    } catch {
      if (requestId !== this.requestId) return
      if (historyId) info('查询失败，请重试')
      else this.setState({ status: 'error' })
    } finally {
      if (historyId && requestId === this.requestId) this.setState({ opening: '' })
    }
  }
}
