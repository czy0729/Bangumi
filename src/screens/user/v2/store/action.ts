/*
 * @Author: czy0729
 * @Date: 2023-04-04 06:26:51
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 10:00:00
 */
import { _, collectionStore, uiStore } from '@stores'
import { debounce, feedback, updateVisibleBottom } from '@utils'
import { logger } from '@utils/dev'
import { t } from '@utils/fetch'
import { MODEL_COLLECTIONS_ORDERBY, MODEL_SUBJECT_TYPE } from '@constants'
import { TABS } from '../ds'
import Fetch from './fetch'
import { NAMESPACE } from './ds'

import type { ScrollToIndex, ScrollToOffset } from '@components'
import type { ScrollHeader } from '@components/nested-scroll/nested-scroll-parallax-header/types'
import type {
  CollectionsOrder,
  CollectionsOrderCn,
  ScrollEvent,
  SubjectType,
  SubjectTypeCn,
  TextInputChangeEvent
} from '@types'
import type { STATE } from './ds'

export default class Action extends Fetch {
  /** ScrollView.scrollToIndex */
  scrollToIndex: Record<string | number, ScrollToIndex> = {}

  /** ScrollView.scrollToOffset */
  scrollToOffset: Record<string | number, ScrollToOffset> = {}

  /** 页面滚动容器提供的吸顶距离 */
  collapseRange?: number

  /** 嵌套滚动的外层头部定位 */
  scrollHeader?: ScrollHeader

  forwardHeaderRef = (scroll: ScrollHeader | null) => {
    this.scrollHeader = scroll ?? undefined
  }

  private scrollToToolbar(page: number, fallback: number) {
    this.scrollHeader?.(true)
    this.scrollToOffset[page]?.({
      offset: this.scrollHeader ? 0 : this.collapseRange ?? fallback,
      animated: true
    })
  }

  /** 收集 ListView.scrollToIndex 引用 */
  forwardRef = (
    ref: {
      scrollToIndex?: ScrollToIndex
      scrollToOffset?: ScrollToOffset
    },
    index: string | number
  ) => {
    this.scrollToIndex[index] = ref?.scrollToIndex
    this.scrollToOffset[index] = ref?.scrollToOffset
  }

  /** 刷新到顶 */
  onRefreshThenScrollTop = () => {
    try {
      const { page } = this.state
      if (this.scrollHeader || typeof this.scrollToIndex[page] === 'function') {
        t('其他.刷新到顶', {
          screen: 'User'
        })

        if (this.scrollHeader) {
          this.scrollHeader(false)
          this.scrollToOffset[page]?.({ offset: 0, animated: true })
        } else {
          this.scrollToIndex[page]({
            animated: true,
            index: 0,
            viewOffset: 8000
          })
        }
        setTimeout(() => {
          feedback()
        }, 400)

        this.fetchIsNeedToEnd(true)
      }
    } catch (error) {
      logger.error(NAMESPACE, 'onRefreshThenScrollTop', error)
    }
  }

  /** 标签页切换 */
  onChange = (page: number) => {
    if (page === this.state.page) return

    t('我的.标签页切换', {
      page
    })

    const { loadedPage } = this.state
    const next: Partial<typeof STATE> = {
      page,
      tag: '',
      ipt: '1'
    }
    if (!loadedPage.includes(page)) next.loadedPage = [...loadedPage, page]
    this.setState(next)
    this.fetchIsNeedToEnd(true)
    this.save()
  }

  /** 条目类型选择 */
  onSelectSubjectType = (title: SubjectTypeCn) => {
    const subjectType = MODEL_SUBJECT_TYPE.getLabel<SubjectType>(title)
    if (subjectType === this.state.subjectType) return

    t('我的.类型选择', {
      title
    })

    const { page } = this.state

    this.setState({
      subjectType,
      tag: '',
      ipt: '1',
      loadedPage: [page]
    })
    this.fetchIsNeedRefreshToEnd()
    this.save()
  }

  /** 排序选择 */
  onOrderSelect = async (label: CollectionsOrderCn) => {
    t('我的.排序选择', {
      label
    })

    this.setState({
      order: MODEL_COLLECTIONS_ORDERBY.getValue<CollectionsOrder>(label)
    })
    this.fetchIsNeedRefreshToEnd()
    this.save()
  }

  /** 标签选择 */
  onTagSelect = (label: string) => {
    t('我的.筛选选择', {
      label
    })

    let tag: string
    if (label === '重置') {
      tag = ''
    } else {
      tag = label.replace(/ \(\d+\)/, '')
    }

    this.setState({
      tag
    })
    this.fetchIsNeedRefreshToEnd()
    this.save()
  }

  /** 布局选择 */
  onRefreshOffset = () => {
    const { list } = this.state
    t('我的.布局选择', {
      list: !list
    })

    this.setState({
      list: !list
    })
    this.save()
  }

  /** 固定切换 (工具条) */
  onToggleFixed = () => {
    const { fixed } = this.state

    this.setState({
      fixed: !fixed
    })
    this.save()
  }

  /** 是否显示条目年份 (工具条) */
  onToggleShowYear = () => {
    const { showYear } = this.state

    this.setState({
      showYear: !showYear
    })
    this.save()
  }

  /** 展开收起搜索栏 */
  onToggleFilter = () => {
    const { showFilter } = this.state
    if (!showFilter) {
      this.setState({
        showFilter: !showFilter,
        filter: ''
      })

      const { page } = this.state
      setTimeout(() => {
        if (page === this.state.page && this.state.showFilter) {
          this.scrollToToolbar(page, this.fixedHeight)
        }
      }, 0)
    } else {
      this.setState({
        showFilter: !showFilter,
        fliterInputText: ''
      })

      // 因为会瞬间触发大量计算阻塞 UI, 需要把关键字延迟入库
      setTimeout(() => {
        this.setState({
          filter: ''
        })
      }, 160)
    }
  }

  private _onFilterChange = debounce((filter: string) => {
    try {
      this.setState({
        filter
      })

      const { subjectType, page } = this.state
      if (filter.length) this.fetchUntilTheEnd(subjectType, TABS[page].key)
    } catch {}
  }, 1200)

  /** 同步更新 filterInputText, 异步更新 filter */
  onFilterChange = (filter: string) => {
    const _filter = String(filter).trim()
    this.setState({
      fliterInputText: _filter
    })
    this._onFilterChange(_filter)
  }

  onManagePress = (args: Parameters<typeof uiStore.showManageModal>[0]) => {
    uiStore.showManageModal(args, '时光机', values => {
      // 状态不相同需要手动更新列表数据
      if (this.isMe && this.type && values?.status && this.type !== values?.status) {
        collectionStore.removeOneInUserCollections({
          userId: this.username,
          subjectType: this.state.subjectType,
          type: this.type,
          subjectId: values.subjectId
        })
      }
    })
  }

  /** 上一页 */
  onPrev = () => {
    const { ipt } = this.state
    if (Number(ipt) === 1) return

    const value = Number(ipt) - 1
    this.onPage(value)
  }

  /** 下一页 */
  onNext = () => {
    const { ipt } = this.state
    const value = Number(ipt) + 1
    this.onPage(value)
  }

  /** 输入框改变 */
  onPageChange = ({ nativeEvent }: TextInputChangeEvent) => {
    const { text } = nativeEvent
    this.setState({
      ipt: text
    })
    this.save()
  }

  /** 刷新页 */
  onPage = (value: number | string) => {
    const next = Number(value)
    if (!next || next < 1) return

    const { page } = this.state
    this.setState({
      ipt: String(next)
    })
    this.save()

    try {
      this.scrollToToolbar(page, _.parallaxImageHeight - 100)
    } catch {}
    this.fetchUserCollectionsNormal(next)
  }

  updateVisibleBottom = updateVisibleBottom.bind(this)

  /** 更新可视范围底部 y */
  onScroll = (e: ScrollEvent) => {
    this.updateVisibleBottom(e)

    uiStore.closeAll()
  }
}
