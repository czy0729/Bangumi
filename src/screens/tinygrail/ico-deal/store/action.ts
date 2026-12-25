/*
 * @Author: czy0729
 * @Date: 2024-12-31 00:51:20
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 04:50:00
 */
import { monoStore, subjectStore, tinygrailStore } from '@stores'
import { calculateICO, confirm, feedback, getTimestamp, info, queue } from '@utils'
import { t } from '@utils/fetch'
import { M1 } from '@constants'
import { AMOUNT_CONFIRM, AMOUNT_MIN, AMOUNT_WARN, PARTICIPANT_PAGE_SIZE } from '../ds'
import { parseAmountInput } from '../utils'
import Computed from './computed'

export default class Action extends Computed {
  participantsSeq = 0

  participantsRefreshing = false

  fetchInitial = async (refresh = false) => {
    const seq = ++this.participantsSeq
    if (refresh) {
      this.participantsRefreshing = true
      this.setState({
        loadingMore: false,
        participantsDone: false
      })
    }

    try {
      const result = await tinygrailStore.fetchInitial(this.chara.id || this.monoId, refresh)
      if (seq !== this.participantsSeq) return result

      if (refresh) {
        this.setState({
          participantsDone: (result?.list?.length || 0) < PARTICIPANT_PAGE_SIZE
        })
      }
      return result
    } finally {
      if (refresh && seq === this.participantsSeq) this.participantsRefreshing = false
    }
  }

  fetchMoreInitial = async () => {
    const { loadingMore, participantsDone } = this.state
    const { list, _loaded } = this.initial
    const users = this.chara?.users || 0
    if (
      loadingMore ||
      this.participantsRefreshing ||
      participantsDone ||
      !list.length ||
      list.length % PARTICIPANT_PAGE_SIZE !== 0 ||
      (users && list.length >= users)
    ) {
      return
    }

    const seq = ++this.participantsSeq
    const beforeLength = list.length
    this.setState({ loadingMore: true })
    try {
      const result = await tinygrailStore.fetchInitial(this.chara.id || this.monoId)
      if (seq !== this.participantsSeq) return

      // 请求失败时 store 不更新 _loaded, 保留加载更多供重试
      if (!result?._loaded || result._loaded === _loaded) return

      const added = (result.list?.length || 0) - beforeLength
      if (added < PARTICIPANT_PAGE_SIZE) {
        this.setState({ participantsDone: true })
      }
    } finally {
      if (seq === this.participantsSeq) this.setState({ loadingMore: false })
    }
  }

  fetchInvested = async (refresh: boolean = false) => {
    const hash = await tinygrailStore.ensureHash()
    if (!hash) return

    const { _loaded } = tinygrailStore.charaAssets(hash)
    if (!refresh && _loaded && getTimestamp() - Number(_loaded) < M1) return

    return tinygrailStore.fetchCharaAssets(hash)
  }

  fetchMono = async () => {
    if (this.mono._loaded) return true

    return subjectStore.fetchMono(`character/${this.chara?.monoId || this.monoId}`)
  }

  refresh = async () => {
    await queue<unknown>([
      () => tinygrailStore.fetchCharacters([this.monoId]),
      () => tinygrailStore.fetchAssets(),
      () => this.fetchInvested(true),
      () => this.fetchInitial(true)
    ])
    monoStore.fetchPicTotal(this.chara.name)

    return this.fetchMono()
  }

  submit = async () => {
    const { loading, amount } = this.state
    if (loading) return
    if (!tinygrailStore.checkAuth()) return

    if (!amount || amount < AMOUNT_MIN) {
      info('请输入有效的金额（参与ICO至少需要5000cc。）')
      return
    }

    if (amount < AMOUNT_CONFIRM) {
      this.doSubmit()
      return
    }

    const confirmJoin = () =>
      confirm('除非ICO启动失败，注资将不能退回，确定参与ICO？', this.doSubmit, '确认注资')

    const { total = 0 } = this.chara
    const { next, users: userGap } = calculateICO(this.chara)
    if (amount > AMOUNT_WARN && total + amount >= next && userGap > 0) {
      confirm(
        '当前参与人数不足，继续注资可能会导致高于正常发行价，是否继续？',
        confirmJoin,
        '注资提示',
        undefined,
        '继续'
      )
      return
    }

    confirmJoin()
  }

  /** 注资 */
  doSubmit = async () => {
    const { loading, amount } = this.state
    if (loading || !amount || amount < AMOUNT_MIN) return

    this.setState({
      loading: true
    })

    const { id, monoId } = this.chara
    t('ICO交易.注资', {
      monoId: monoId || this.monoId,
      amount
    })

    try {
      const result = await tinygrailStore.doJoin({
        id: id || this.monoId,
        amount
      })
      feedback()

      if (!result) {
        info('注资失败')
        this.setState({ loading: false })
        return
      }

      info('注资成功')
      this.setState({
        amount: AMOUNT_MIN,
        amountText: String(AMOUNT_MIN),
        loading: false
      })
      this.refresh()
    } catch {
      this.setState({ loading: false })
      info('注资失败')
    }
  }

  /** 金额格式过滤 */
  changeAmount = (text: string) => {
    const next = parseAmountInput(text)
    this.setState(next)
  }

  changeSlider = (value: number) => {
    const amount = Math.max(AMOUNT_MIN, Math.round(value))
    this.setState({
      amount,
      amountText: String(amount)
    })
  }

  toggleParticipants = () => {
    this.setState({
      showParticipants: !this.state.showParticipants
    })
  }

  onStep = (value: 1 | -1 | 0 = 1) => {
    const next = value === 0 ? 0 : Math.max(0, this.state.step + value)
    if (next === this.state.step) return

    this.setState({
      step: next
    })
    feedback(true)
  }
}
