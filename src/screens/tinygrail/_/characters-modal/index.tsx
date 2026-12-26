/*
 * @Author: czy0729
 * @Date: 2020-06-28 14:02:31
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 13:49:45
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { observer } from 'mobx-react'
import { tinygrailStore } from '@stores'
import { confirm, getTimestamp, info, queue, trim } from '@utils'
import { useBackHandler, useMount } from '@utils/hooks'
import { FROZEN_FN, LIST_EMPTY, M2 } from '@constants'
import { SORT_HFSJ, sortList } from '../utils'
import { CONTROL, GrailChip } from '@tinygrail/ui'
import Bottom from './bottom'
import Content from './content'
import Modal from './modal'
import Rules from './rules'
import { MODAL_SECTIONS } from './ds'
import {
  assets,
  charge,
  getItemAssetCost,
  getLocal,
  lv,
  refine,
  rk,
  setLocal,
  stardustRate
} from './utils'

export { ITEMS_TYPE, ITEMS_USED, ITEMS_NOTIFY } from './ds'
export { getItemCost } from './utils'

import type { ListEmpty, Loaded } from '@types'
import type { ModalTab, PickItem, Props } from './types'

function CharactersModal({
  visible,
  title,
  leftItem,
  rightItem,
  rightItemId,
  onClose = FROZEN_FN,
  onSubmit
}: Props) {
  // 物品类型判断
  const itemType = useMemo(
    () => ({
      isChaos: title === '混沌魔方',
      isFishEye: title === '鲤鱼之眼',
      isGuidePost: title === '虚空道标',
      isStarBreak: title === '闪光结晶',
      isStarDust: title === '星光碎片'
    }),
    [title]
  )

  // 组件状态
  const [tab, setTab] = useState<ModalTab>(MODAL_SECTIONS[0])
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState<PickItem[]>(null)
  const [amount, setAmount] = useState(0)
  const [isDownSacrifices, setIsDownSacrifices] = useState(false)

  // 左侧列表相关状态
  const [left, setLeft] = useState<ListEmpty<PickItem>>({ ...LIST_EMPTY })
  const [leftFilter, setLeftFilter] = useState('')
  const [leftSelected, setLeftSelected] = useState<PickItem>(null)
  const [leftText, setLeftText] = useState('')

  // 右侧列表相关状态
  const [right, setRight] = useState<ListEmpty<PickItem>>({ ...LIST_EMPTY })
  const [rightFilter, setRightFilter] = useState('')
  const [rightSelected, setRightSelected] = useState<PickItem>(null)
  const [rightText, setRightText] = useState('')
  const [rightSortType, setRightSortType] = useState<'price' | 'value' | ''>('')

  // 记录上次使用的道具类型
  const titleRef = useRef(title)

  // 用 ref 保存所有需要本地化的状态
  const stateRef = useRef({
    leftFilter,
    leftSelected,
    leftText,
    rightFilter,
    rightSelected,
    rightText,
    rightSortType
  })
  const hydratedRef = useRef(false)
  const submitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const searchSeqRef = useRef(0)
  const wasVisibleRef = useRef(false)
  const titleInitRef = useRef(false)
  const autoAmountSkipRef = useRef(false)
  const prevDownRef = useRef(false)

  // 实时同步并持久化状态
  useEffect(() => {
    stateRef.current = {
      leftFilter,
      leftSelected,
      leftText,
      rightFilter,
      rightSelected,
      rightText,
      rightSortType
    }
    if (hydratedRef.current) setLocal(titleRef.current, stateRef.current)
  }, [leftFilter, leftSelected, leftText, rightFilter, rightSelected, rightText, rightSortType])

  // 是否可以提交
  const memoCanSubmit = useMemo(() => {
    if (itemType.isChaos) return !!leftSelected
    if (itemType.isStarDust) {
      if (!leftSelected || !rightSelected) return false
      if (leftSelected.id === rightSelected.id) return false
      return !!amount && amount > 0 && amount <= assets(leftSelected)
    }
    if (itemType.isGuidePost || itemType.isFishEye || itemType.isStarBreak) {
      return !!(leftSelected && rightSelected)
    }
    return !!leftSelected
  }, [amount, itemType, leftSelected, rightSelected])

  const stardustRateValue =
    itemType.isStarDust && leftSelected && rightSelected
      ? stardustRate(lv(leftSelected), lv(rightSelected))
      : 1
  const maxAmount = useMemo(() => {
    if (!itemType.isStarDust || !leftSelected) return 0
    const available = assets(leftSelected)
    if (isDownSacrifices || !rightSelected || leftSelected.id === rightSelected.id) {
      return available
    }
    return Math.min(available, Math.max(0, charge(rightSelected)) * stardustRateValue)
  }, [itemType.isStarDust, leftSelected, rightSelected, isDownSacrifices, stardustRateValue])

  // 自动计算星光碎片数量
  useEffect(() => {
    if (!itemType.isStarDust || !visible) {
      prevDownRef.current = isDownSacrifices
      return
    }

    const wasDown = prevDownRef.current
    prevDownRef.current = isDownSacrifices
    if (autoAmountSkipRef.current) {
      autoAmountSkipRef.current = false
      if (wasDown && !isDownSacrifices) return
    }

    if (leftSelected && rightSelected && leftSelected.id !== rightSelected.id) {
      const available = assets(leftSelected)
      if (isDownSacrifices) {
        setAmount(available)
      } else {
        const rate = stardustRate(lv(leftSelected), lv(rightSelected))
        setAmount(Math.min(available, Math.max(0, charge(rightSelected)) * rate))
      }
    } else {
      setAmount(0)
    }
  }, [isDownSacrifices, itemType.isStarDust, leftSelected, rightSelected, visible])

  useEffect(() => {
    if (!itemType.isStarDust) return
    setAmount(prev => {
      if (prev > maxAmount) return maxAmount
      if (maxAmount > 1 && prev < 1) return 1
      return prev
    })
  }, [amount, itemType.isStarDust, maxAmount])

  const clearSubmitTimer = useCallback(() => {
    if (submitTimerRef.current) {
      clearTimeout(submitTimerRef.current)
      submitTimerRef.current = null
    }
  }, [])

  useEffect(() => {
    return () => clearSubmitTimer()
  }, [clearSubmitTimer])

  // 关闭模态框
  const handleClose = useCallback(() => {
    onClose()
    clearSubmitTimer()
    autoAmountSkipRef.current = false
    searchSeqRef.current += 1
    setLoading(false)
    setSearch(null)
    if (hydratedRef.current) setLocal(titleRef.current, stateRef.current)
  }, [clearSubmitTimer, onClose])

  // 数量变化处理
  const handleChangeAmount = useCallback((value: number) => {
    setAmount(value > 0 ? Math.floor(value) : 0)
  }, [])

  // 搜索处理
  const handleSearch = useCallback(async () => {
    if (itemType.isChaos || itemType.isStarDust || itemType.isFishEye) return

    const keyword = trim(rightText)
    const seq = ++searchSeqRef.current
    if (!keyword) {
      setSearch(null)
      info('请输入关键字')
      return
    }

    const result = await tinygrailStore.doSearchCharacter({
      keyword
    })
    if (seq !== searchSeqRef.current) return
    if (result?.data?.State === 0) {
      const searchResults = (result.data.Value || [])
        .filter(item => !item.ICO)
        .map(item => ({
          id: item.CharacterId || item.Id || 0,
          name: item.Name,
          icon: item.Icon || '',
          cover: item.Icon || '',
          level: item.Level,
          stars: item.Stars || 0,
          starForces: item.StarForces || 0,
          userTotal: item.UserTotal || 0,
          userAmount: item.UserAmount || 0,
          state: item.UserAmount || 0,
          sacrifices: item.Sacrifices || 0
        }))
        .filter(item => !!item.id)
      setSearch(searchResults)
      setRightSelected(null)
      return
    }

    setSearch(null)
    info('搜索失败')
  }, [itemType.isChaos, itemType.isFishEye, itemType.isStarDust, rightText])

  // 左侧列表过滤
  const handleFilterLeft = useCallback((value: string) => {
    setLeftFilter(value)
  }, [])

  // 左侧项选择
  const handleSelectedLeft = useCallback((item: PickItem) => {
    setLeftSelected(prev => (prev?.id === item.id ? null : item))
  }, [])

  // 左侧文本变化
  const handleChangeLeftText = useCallback((text: string) => {
    setLeftText(text)
  }, [])

  // 取消左侧选择
  const handleCancelLeft = useCallback(() => {
    setLeftSelected(null)
  }, [])

  // 右侧列表过滤
  const handleFilterRight = useCallback((value: string) => {
    setRightFilter(value)
  }, [])

  // 右侧排序切换（互斥）
  const handleToggleSortRight = useCallback((type: string) => {
    setRightSortType(prev => (prev === type ? '' : (type as 'price' | 'value')))
  }, [])

  // 右侧项选择
  const handleSelectedRight = useCallback((item: PickItem) => {
    setRightSelected(prev => (prev?.id === item.id ? null : item))
  }, [])

  // 右侧文本变化
  const handleChangeRightText = useCallback((text: string) => {
    const value = trim(text)
    searchSeqRef.current += 1
    setRightText(value)
    setSearch(null)
  }, [])

  // 取消右侧选择
  const handleCanceRight = useCallback(() => {
    setRightSelected(null)
  }, [])


  // 不可选项目弱化: 塔/角色不满足道具规则时降透明度, 不直接筛选掉
  const isDimmedLeft = useCallback(
    (item: PickItem) => {
      if (itemType.isStarDust) {
        if (assets(item) < 1) return true
        if (!rightSelected || leftSelected) return false
        if (item.id === rightSelected.id) return true
        return assets(item) < stardustRate(lv(item), lv(rightSelected))
      }
      if (itemType.isStarBreak || itemType.isFishEye) {
        if (assets(item) < getItemAssetCost(title) || (item.sacrifices || 0) < 500) return true
      }
      if (!rightSelected || leftSelected) return false
      if (itemType.isGuidePost) return lv(item) + 2 < lv(rightSelected)
      if (itemType.isFishEye) return lv(item) < lv(rightSelected)
      return false
    },
    [
      itemType.isFishEye,
      itemType.isGuidePost,
      itemType.isStarBreak,
      itemType.isStarDust,
      leftSelected,
      rightSelected,
      title
    ]
  )
  const isDimmedRight = useCallback(
    (item: PickItem) => {
      if (itemType.isStarDust) {
        if ((item.sacrifices || 0) < 500) return true
        if (assets(item) >= (item.sacrifices || 0)) return true
        if (!leftSelected || rightSelected) return false
        return item.id === leftSelected.id
      }
      if (itemType.isFishEye && (item.userAmount || 0) <= 0) return true
      if (!leftSelected || rightSelected) return false
      if (itemType.isGuidePost) return lv(item) > lv(leftSelected) + 2
      if (itemType.isFishEye) return lv(item) > lv(leftSelected)
      return false
    },
    [itemType.isFishEye, itemType.isGuidePost, itemType.isStarDust, leftSelected, rightSelected]
  )

  // 安卓返回键：直接收起当前弹窗
  const handleBackAndroid = useCallback(() => {
    if (!visible) return false

    handleClose()
    return true
  }, [handleClose, visible])
  useBackHandler(handleBackAndroid, !!visible)

  // 更新左侧列表数据
  const handleUpdateLeft = useCallback(() => {
    const templeSource = tinygrailStore.temple(tinygrailStore.hash)
    const templeList = templeSource?.list ? [...templeSource.list] : []
    const base = itemType.isStarDust ? tinygrailStore.myCharaAssets.chara : templeSource
    let filteredList = templeList

    if (itemType.isStarDust) {
      const charaList = base?.list ? [...base.list] : []
      filteredList = charaList
        .filter(item => {
          if (leftItem) return item.id === leftItem.id
          if (leftText && !item?.name?.includes(leftText)) return false
          return true
        })
        .sort((a, b) => {
          const lA = lv(a)
          const lB = lv(b)
          if (lA !== lB) return lB - lA
          return (a.current || 0) - (b.current || 0)
        })
    } else {
      const cost = getItemAssetCost(title)
      filteredList = templeList.filter(item => {
        if (leftItem) return item.id === leftItem.id
        if (
          (itemType.isGuidePost || itemType.isChaos) &&
          (assets(item) < cost || (item.sacrifices || 0) < 500)
        ) {
          return false
        }
        if (leftText) return item?.name?.includes(leftText)
        return true
      })
      filteredList = itemType.isGuidePost
        ? sortList(SORT_HFSJ.value, 'down', filteredList)
        : filteredList.sort((a, b) => (a.rate || 0) - (b.rate || 0))
    }

    setLeft({ ...LIST_EMPTY, ...base, list: filteredList })
  }, [
    itemType.isChaos,
    itemType.isGuidePost,
    itemType.isStarDust,
    leftItem,
    leftText,
    rightItem,
    rightSelected,
    title
  ])

  // 更新右侧列表数据
  const handleUpdateRight = useCallback(() => {
    if (!title || itemType.isChaos) {
      setRight({ ...LIST_EMPTY })
      return
    }

    if (search) {
      setRight({
        list: [...search],
        pagination: { page: 1, pageTotal: 1 },
        _loaded: getTimestamp()
      })
      return
    }

    if (itemType.isStarDust) {
      const templeSource = tinygrailStore.temple(tinygrailStore.hash)
      const templeList = templeSource?.list ? [...templeSource.list] : []
      const list = templeList
        .filter(item => {
          if (rightItemId) return item.id === rightItemId
          if (rightItem) return item.id === rightItem.id
          if (rightText) {
            return item?.name?.includes(rightText) || String(item.id) === rightText
          }
          return true
        })
        .sort((a, b) => {
          const rankA = rk(a)
          const rankB = rk(b)
          const refineA = rankA <= 500 ? refine(a) : 0
          const refineB = rankB <= 500 ? refine(b) : 0
          return refineA || refineB ? refineB - refineA : rankA - rankB
        })

      setRight({ ...LIST_EMPTY, ...templeSource, list })
      return
    }

    if (itemType.isGuidePost) {
      const source = tinygrailStore.msrc
      const list = (source?.list ? [...source.list] : [])
        .filter(item => {
          if (!rightText) return true
          return item?.name?.includes(rightText) || String(item.id) === rightText
        })
        .sort((a, b) => rk(a) - rk(b))

      setRight({ ...LIST_EMPTY, ...source, list })
      return
    }

    if (itemType.isStarBreak) {
      const source = tinygrailStore.star('1|100')
      const list = (source?.list ? [...source.list] : []).filter(item => {
        if (!rightText) return true
        return item?.name?.includes(rightText) || String(item.id) === rightText
      })

      setRight({ ...LIST_EMPTY, ...source, list })
      return
    }

    if (itemType.isFishEye) {
      const source = tinygrailStore.fantasy
      const list = (source?.list ? [...source.list] : []).filter(item => {
        if (rightItemId) return item.id === rightItemId
        if (rightItem) return item.id === rightItem?.id
        if (!rightText) return true
        return item?.name?.includes(rightText) || String(item.id) === rightText
      })

      setRight({ ...LIST_EMPTY, ...source, list })
      return
    }

    const source = tinygrailStore.myCharaAssets.chara
    const charaList = source?.list ? [...source.list] : []
    const list = charaList
      .filter(item => {
        if (!rightText) return true
        return item?.name?.includes(rightText) || String(item.id) === rightText
      })
      .sort((a, b) => lv(b) - lv(a))

    setRight({ ...LIST_EMPTY, ...source, list })
  }, [
    itemType.isChaos,
    itemType.isFishEye,
    itemType.isGuidePost,
    itemType.isStarBreak,
    itemType.isStarDust,
    leftSelected,
    rightItem,
    rightItemId,
    rightText,
    search,
    title
  ])

  // 提交表单
  const handleSubmit = useCallback(async () => {
    if (!memoCanSubmit || loading) return

    const doSubmit = async () => {
      setLoading(true)
      clearSubmitTimer()
      submitTimerRef.current = setTimeout(() => {
        submitTimerRef.current = null
        setLoading(false)
        if (itemType.isStarDust && prevDownRef.current === isDownSacrifices) {
          if (isDownSacrifices) autoAmountSkipRef.current = true
          setAmount(1)
          setIsDownSacrifices(false)
        }
      }, 1000)

      await onSubmit({
        title,
        monoId: leftSelected.id,
        toMonoId: rightSelected ? rightSelected.id : 0,
        amount,
        isTemple: false,
        isDownSacrifices: itemType.isStarDust ? isDownSacrifices : false,
        leftItem: leftSelected,
        rightItem: rightSelected
      })
      if (itemType.isStarDust) {
        handleUpdateLeft()
        handleUpdateRight()
      }
    }

    if (itemType.isStarDust && !isDownSacrifices) {
      const rate = stardustRate(lv(leftSelected), lv(rightSelected))
      const overLevel = lv(rightSelected) > 1 && lv(leftSelected) >= lv(rightSelected)
      if ((rate > 1 || overLevel) && amount >= 100) {
        confirm(
          rate > 1
            ? `当前性价比偏低：需要 ${rate} 活股才补 1 固定资产，确定继续？`
            : `当前性价比偏低：建议用 ${lv(rightSelected) - 1} 级活股补更划算，确定继续？`,
          doSubmit
        )
        return
      }
    }

    await doSubmit()
  }, [
    amount,
    clearSubmitTimer,
    handleUpdateLeft,
    handleUpdateRight,
    isDownSacrifices,
    itemType.isStarDust,
    leftSelected,
    loading,
    memoCanSubmit,
    onSubmit,
    rightSelected,
    title
  ])

  // 请求数据
  const handleInitFetch = useCallback(
    async (refresh: boolean = false) => {
      const now = getTimestamp()
      const isStale = (loaded: Loaded) => (refresh ? true : !loaded || now - Number(loaded) > M2)
      await queue(
        [
          isStale(tinygrailStore.temple(tinygrailStore.hash)._loaded) &&
            (() => tinygrailStore.fetchTemple()),
          isStale(tinygrailStore.myCharaAssets.chara._loaded) &&
            (() => tinygrailStore.fetchMyCharaAssets()),
          itemType.isGuidePost &&
            isStale(tinygrailStore.msrc._loaded) &&
            (() => tinygrailStore.fetchList('msrc')),
          itemType.isStarBreak &&
            isStale(tinygrailStore.star('1|100')._loaded) &&
            (() => tinygrailStore.fetchStar(1, 100)),
          itemType.isFishEye &&
            isStale(tinygrailStore.fantasy._loaded) &&
            (() => tinygrailStore.fetchFantasyList())
        ].filter(Boolean) as (() => Promise<any>)[]
      )
      handleUpdateLeft()
      handleUpdateRight()
    },
    [
      handleUpdateLeft,
      handleUpdateRight,
      itemType.isFishEye,
      itemType.isGuidePost,
      itemType.isStarBreak
    ]
  )

  // 设置右侧选中项
  const handleSetRightSelected = useCallback(
    (nextId: number) => {
      const id = nextId || rightItemId
      if (!id) return

      const foundItem =
        right.list?.find(item => item.id == id) ||
        tinygrailStore.temple(tinygrailStore.hash).list?.find(item => item.id == id) ||
        tinygrailStore.msrc.list?.find(item => item.id == id) ||
        tinygrailStore.star('1|100').list?.find(item => item.id == id) ||
        tinygrailStore.fantasy.list?.find(item => item.id == id)
      if (foundItem) {
        setRightSelected(foundItem)
        setRightFilter('')
      }
    },
    [right.list, rightItemId]
  )

  // 初始化组件本地状态
  useMount(() => {
    const currentTitle = titleRef.current
    if (!currentTitle) {
      hydratedRef.current = true
      return
    }
    const callback = async () => {
      let state
      try {
        state = await getLocal(currentTitle)
      } catch {}
      if (titleRef.current !== currentTitle) return
      if (state) {
        if (state.leftFilter !== undefined) setLeftFilter(state.leftFilter)
        if (state.leftText !== undefined) setLeftText(state.leftText)
        if (state.rightFilter !== undefined) setRightFilter(state.rightFilter)
        if (state.rightText !== undefined) setRightText(state.rightText)
        if (state.rightSortType !== undefined) setRightSortType(state.rightSortType)
        if (!leftItem && state.leftSelected !== undefined) setLeftSelected(state.leftSelected)
        if (!rightItem && !rightItemId && state.rightSelected !== undefined) {
          setRightSelected(state.rightSelected)
        }
      }
      hydratedRef.current = true
    }
    callback()
  })

  // 标题变化
  useEffect(() => {
    if (!title) titleInitRef.current = false
    if (title && titleRef.current !== title) {
      titleRef.current = title
      titleInitRef.current = true
      hydratedRef.current = false
      clearSubmitTimer()
      autoAmountSkipRef.current = false
      searchSeqRef.current += 1
      setLoading(false)
      setTab(MODAL_SECTIONS[0])
      setSearch(null)
      setAmount(0)
      setIsDownSacrifices(false)
      setLeftFilter('')
      setLeftText('')
      setRightFilter('')
      setRightText('')
      setLeftSelected(leftItem || null)
      setRightSelected(rightItem || null)
      setRightSortType('')
      handleSetRightSelected(rightItemId)

      const initData = async () => {
        await handleInitFetch()
        handleSetRightSelected(rightItemId)
      }
      initData()

      const loadData = async () => {
        let state
        try {
          state = await getLocal(title)
        } catch {}
        if (titleRef.current !== title) return
        if (state) {
          if (state.leftFilter !== undefined) setLeftFilter(state.leftFilter)
          if (state.leftText !== undefined) setLeftText(state.leftText)
          if (state.rightFilter !== undefined) setRightFilter(state.rightFilter)
          if (state.rightText !== undefined) setRightText(state.rightText)
          if (state.rightSortType !== undefined) setRightSortType(state.rightSortType)
          if (!leftItem && state.leftSelected !== undefined) setLeftSelected(state.leftSelected)
          if (!rightItem && !rightItemId && state.rightSelected !== undefined) {
            setRightSelected(state.rightSelected)
          }
        }
        hydratedRef.current = true
      }
      loadData()
    }
  }, [
    clearSubmitTimer,
    handleInitFetch,
    handleSetRightSelected,
    leftItem,
    rightItem,
    rightItemId,
    title
  ])

  // 重新打开时重置瞬时状态并刷新列表
  useEffect(() => {
    const wasVisible = wasVisibleRef.current
    wasVisibleRef.current = !!visible
    if (!visible) return
    if (wasVisible) {
      titleInitRef.current = false
      return
    }

    const handledByTitle = titleInitRef.current
    titleInitRef.current = false
    if (handledByTitle) return

    clearSubmitTimer()
    autoAmountSkipRef.current = false
    searchSeqRef.current += 1
    setTab(MODAL_SECTIONS[0])
    setLoading(false)
    setSearch(null)
    setIsDownSacrifices(false)
    if (leftItem) setLeftSelected(leftItem)
    if (rightItem) setRightSelected(rightItem)

    const initData = async () => {
      await handleInitFetch()
      handleSetRightSelected(rightItemId)
    }
    initData()
  }, [
    clearSubmitTimer,
    handleInitFetch,
    handleSetRightSelected,
    leftItem,
    rightItem,
    rightItemId,
    visible
  ])

  // 左搜索框变化
  useEffect(() => {
    handleUpdateLeft()
  }, [leftText, handleUpdateLeft])

  // 右搜索框变化
  useEffect(() => {
    handleUpdateRight()
  }, [rightText, handleUpdateRight])

  const ratioText =
    itemType.isStarDust && leftSelected && rightSelected && leftSelected.id !== rightSelected.id
      ? `${stardustRateValue} : 1`
      : ''
  const ratioWarning =
    stardustRateValue > 1 ||
    (!!leftSelected &&
      !!rightSelected &&
      lv(rightSelected) > 1 &&
      lv(leftSelected) >= lv(rightSelected))

  return (
    <Modal
      visible={visible}
      title={title}
      tab={tab}
      onTabChange={setTab}
      onClose={handleClose}
      tabAction={
        itemType.isStarDust && tab === '使用' ? (
          <GrailChip
            style={{ minHeight: CONTROL.small }}
            title='降塔'
            icon={isDownSacrifices ? 'md-check' : 'md-radio-button-off'}
            active={!!isDownSacrifices}
            tone='danger'
            accessibilityRole='switch'
            accessibilityLabel='降塔'
            accessibilityState={{ checked: !!isDownSacrifices }}
            onPress={() => setIsDownSacrifices(value => !value)}
          />
        ) : undefined
      }
      footer={
        tab === '使用' ? (
          <Bottom
            title={title}
            leftSelected={leftSelected}
            rightSelected={rightSelected}
            amount={amount}
            loading={loading}
            canSubmit={memoCanSubmit}
            isChaos={itemType.isChaos}
            isFishEye={itemType.isFishEye}
            isGuidePost={itemType.isGuidePost}
            isStarBreak={itemType.isStarBreak}
            isStarDust={itemType.isStarDust}
            isDownSacrifices={isDownSacrifices}
            maxAmount={maxAmount}
            ratioText={ratioText}
            ratioWarning={ratioWarning}
            hasRight={!itemType.isChaos}
            onCancelLeft={handleCancelLeft}
            onCancelRight={handleCanceRight}
            onFilterLeft={handleFilterLeft}
            onFilterRight={handleFilterRight}
            onChangeAmount={handleChangeAmount}
            onSubmit={handleSubmit}
          />
        ) : undefined
      }
    >
      {tab === '规则' ? (
        <Rules title={title} />
      ) : (
        <Content
          hasRight={!itemType.isChaos}
          leftProps={{
            source: left,
            variant: itemType.isStarDust ? 'character' : 'temple',
            columns: itemType.isChaos ? 4 : 2,
            hideExtra: itemType.isChaos || itemType.isGuidePost,
            searchable: !leftItem,
            filter: leftFilter,
            text: leftText,
            selected: leftSelected,
            isDimmed: isDimmedLeft,
            onChangeText: handleChangeLeftText,
            onFilter: handleFilterLeft,
            onSelect: handleSelectedLeft
          }}
          rightProps={{
            source: right,
            variant: itemType.isStarDust ? 'temple' : 'character',
            characterFocus: itemType.isStarBreak
              ? 'starForce'
              : itemType.isFishEye
              ? 'fantasy'
              : 'dividend',
            searchable: !rightItem && !rightItemId,
            filter: rightFilter,
            text: rightText,
            selected: rightSelected,
            isDimmed: isDimmedRight,
            sortType: rightSortType,
            onChangeText: handleChangeRightText,
            onFilter: handleFilterRight,
            onSelect: handleSelectedRight,
            onSubmitEditing: handleSearch,
            onToggleSort: handleToggleSortRight
          }}
        />
      )}
    </Modal>
  )
}

export default observer(CharactersModal)
