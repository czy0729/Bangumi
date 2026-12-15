/*
 * @Author: czy0729
 * @Date: 2024-06-03 11:47:13
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 07:50:00
 *
 * 搜索交互: 类型切换 / 提交 / 历史 / 布局切换
 */
import { Keyboard } from 'react-native'
import { searchStore, systemStore, usersStore } from '@stores'
import { debounce, info, loading, t2s, updateVisibleBottom } from '@utils'
import { t } from '@utils/fetch'
import { MODEL_SEARCH_CAT, MODEL_SEARCH_LEGACY } from '@constants'
import Fetch from './fetch'
import { INIT_STATE_DELAY, SEARCH_DELAY, SUBMIT_DELAY } from './ds'

import type { Navigation, SearchCat, SearchLegacy } from '@types'
import type { EXCLUDE_STATE } from './ds'

export default class Action extends Fetch {
  /** 处理初始参数 */
  initState = () => {
    this.delay(() => {
      const type = this.params.type || this.params._type
      if ((!this.state.touched && type) || (this.params._from && type)) {
        this.setState({
          cat: MODEL_SEARCH_CAT.getValue<SearchCat>(type)
        })
      }

      const value = this.params.value || this.params._value
      if (value) {
        this.setState({
          value: String(value),
          _value: String(value)
        })
        this.save()
        this.doSearch()
      }
    }, INIT_STATE_DELAY)
  }

  /** 切换类型 */
  onSelect = (label: string) => {
    const { cat } = this.state
    const nextCat = MODEL_SEARCH_CAT.getValue<SearchCat>(label)
    if (nextCat !== cat) {
      this.setState({
        cat: nextCat
      })
      this.save()
      this.setState({
        touched: true
      })

      if (this.state.value) this.doSearch()

      t('搜索.切换类型', {
        cat: nextCat
      })
    }
  }

  /** 切换细分类型 */
  onLegacySelect = (label: string) => {
    const { legacy } = this.state
    const nextLegacy = MODEL_SEARCH_LEGACY.getValue<SearchLegacy>(label)
    if (nextLegacy !== legacy) {
      this.setState({
        legacy: nextLegacy
      })
      this.save()

      if (this.state.value) this.doSearch()

      t('搜索.切换细分类型', {
        legacy: nextLegacy
      })
    }
  }

  /** 输入框改变 */
  onChangeText = (text: string) => {
    if (systemStore.setting.s2t && this.state.t2s) text = t2s(text)

    const state: Partial<typeof EXCLUDE_STATE> = {
      _value: text
    }
    if (text) state.focus = true

    this.setState(state)
    this.onChangeTextConfirm(text)
  }

  /** 输入框值提交, 反应数据 */
  onChangeTextConfirm = debounce((text: string) => {
    const state: Partial<typeof EXCLUDE_STATE> = {
      value: text
    }
    this.setState(state)
  })

  /** 选择历史 */
  selectHistory = (value: string) => {
    this.setState({
      _value: value,
      value
    })

    // 已有该关键字的搜索快照, 结果立即展示, 键盘不再需要
    if (searchStore.search(value, this.state.cat)._loaded) Keyboard.dismiss()

    t('搜索.选择历史', {
      value
    })
  }

  /** 删除历史 */
  deleteHistory = (value: string) => {
    const { history } = this.state
    this.setState({
      history: history.filter(item => item !== value)
    })
    this.save()

    t('搜索.删除历史', {
      value
    })
  }

  /** 删除全部历史 */
  deleteHistoryAll = () => {
    this.setState({
      history: []
    })
    this.save()
  }

  /** 提交 */
  onSubmit = (navigation?: Navigation) => {
    // 避免用户输入完文字后立马点击搜索前，文字还没有更新到状态里面导致空提示
    this.delay(() => {
      if (this.isUser) {
        this.submitUser(navigation)
        return
      }

      if (this.isCatalog) {
        this.submitCatalog(navigation)
        return
      }

      this.delay(() => {
        this.doSearch(true)
      }, SEARCH_DELAY)
    }, SUBMIT_DELAY)
  }

  /** 提交用户 ID 搜索 */
  private submitUser = async (navigation?: Navigation) => {
    const { value } = this.state
    if (!value) {
      info('请输入完整的用户 ID')
      return
    }

    const chineseRegex = /[\u4e00-\u9fa5]/
    if (chineseRegex.test(value)) {
      info('请输入用户 ID 而非用户昵称')
      return
    }

    const hide = loading('检查用户 ID')
    const isExist = await usersStore.checkUserExist(value)
    hide()
    if (!isExist) {
      info('该用户 ID 不存在')
      return
    }

    navigation.push('Zone', {
      userId: value
    })
  }

  /** 提交目录搜索 */
  private submitCatalog = (navigation?: Navigation) => {
    const { value } = this.state
    if (!value) {
      info('请输入目录关键字')
      return
    }

    if (this.params._from === 'Catalog') navigation.popToTop()
    navigation.push('Catalog', {
      _keyword: value.trim()
    })
  }

  /** 本地快速搜索索引点击 */
  onAdvance = (text: string, navigation?: Navigation) => {
    this.setState({
      _value: text,
      value: text,
      focus: false
    })
    this.onSubmit(navigation)
  }

  /** 获得焦点 */
  onFocus = () => {
    this.setState({
      focus: true
    })
  }

  /** 失去焦点 */
  onBlur = () => {
    this.setState({
      focus: false
    })
  }

  /** 输入框繁体转简体 */
  onT2S = () => {
    const value = !this.state.t2s
    this.setState({
      t2s: value
    })
    if (value) this.onChangeText(t2s(this.state.value || this.state._value))
    this.save()

    info(`${value ? '开启' : '关闭'}输入内容自动转为简体`)
  }

  /** 切换布局 */
  switchLayout = () => {
    const layout = this.isList ? 'grid' : 'list'
    this.setState({
      layout
    })
    this.save()

    t('搜索.切换布局', {
      layout
    })
  }

  /** 更新可视范围底部 y */
  onScroll = updateVisibleBottom.bind(this)
}
