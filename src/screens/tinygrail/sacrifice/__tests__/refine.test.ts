/*
 * @Author: czy0729
 * @Date: 2026-12-20 18:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 20:00:00
 *
 * 精炼报价、确认与明细
 */
import { tinygrailStore } from '@stores'
import { amount, effect, fee, getRefineAction, historyChange, historyOdds, MODES } from '../refine'
import Action from '../store/action'

import type { RefineHistoryRow, RefinePanel } from '@types'

jest.mock('@tinygrail/_/characters-modal', () => ({ ITEMS_TYPE: {} }))
jest.mock('@utils', () => ({ feedback: jest.fn() }))
jest.mock('@utils/fetch', () => ({ t: jest.fn() }))
jest.mock('@stores', () => ({
  userStore: { myId: 'me' },
  tinygrailStore: {
    fetchStarLogPage: jest.fn(),
    error: jest.fn(),
    checkAuth: jest.fn(() => true),
    fetchRefineV2: jest.fn(),
    doRefineV2: jest.fn(),
    fetchMyTemple: jest.fn(),
    fetchCharaTemple: jest.fn(),
    fetchAssets: jest.fn()
  }
}))
jest.mock(
  '../store/computed',
  () =>
    class {
      monoId = '42'
      assets = { id: '7' }
      state = { focused: true }
      setState(patch: object) {
        Object.assign(this.state, patch)
      }
      log() {}
    }
)

const odds = [10, 60, 20, 8, 2]
const panel: RefinePanel = {
  Refine: 9,
  Peak: 10,
  Assets: 2500,
  Sacrifices: 2500,
  Balance: 15000,
  Legacy: false,
  Attempts: 0,
  TotalCost: 0,
  Quote: '00123',
  History: [],
  Options: [
    { Mode: 2, Cost: 12000, Odds: odds, BaseOdds: odds },
    { Mode: 0, Cost: 10000, Odds: odds, BaseOdds: odds },
    { Mode: 1, Cost: 15000, Odds: odds, BaseOdds: odds }
  ]
}

describe('getRefineAction', () => {
  it('根据模式匹配乱序报价，资产和余额恰好达标时可直接提交', () => {
    const action = getRefineAction(panel, 1, false)
    expect(MODES[action.option.Mode]).toBe('稳固')
    expect(action.option.Cost).toBe(15000)
    expect(action.request).toEqual({ Mode: 1, Quote: '00123', AcceptLegacyRisk: false })
  })

  it.each([{ Assets: 2499 }, { Sacrifices: 2499 }])(
    '任一持有条件不足即阻塞，不可通过确认绕过：%o',
    patch => {
      const action = getRefineAction({ ...panel, ...patch }, 0, true)
      expect(action.blocked).toBe('固定资产和献祭量均需达到 2,500 股')
      expect(action.request).toBeNull()
    }
  )

  it('区分余额不足和费用上限', () => {
    expect(getRefineAction({ ...panel, Balance: 14999 }, 1, false).blocked).toBe('余额不足')
    const Options = panel.Options.map(item => ({ ...item, Cost: 0 }))
    expect(getRefineAction({ ...panel, Options }, 2, true).blocked).toBe('费用超出上限')
  })

  it('继承等级仅确认后携带风险标志，数值报价不转字符串', () => {
    const inherited = { ...panel, Legacy: true, Quote: 0 }
    expect(getRefineAction(inherited, 0, false).request).toBeNull()
    expect(getRefineAction(inherited, 0, true).request).toEqual({
      Mode: 0,
      Quote: 0,
      AcceptLegacyRisk: true
    })
  })

  it('达到十级或选择极限时独立要求确认，不接受继承风险', () => {
    expect(getRefineAction({ ...panel, Refine: 10 }, 0, false).request).toBeNull()
    expect(getRefineAction(panel, 2, false).request).toBeNull()
    expect(getRefineAction(panel, 2, true).request.AcceptLegacyRisk).toBe(false)
  })
})

describe('精炼面板', () => {
  const read = jest.mocked(tinygrailStore.fetchRefineV2)
  const submit = jest.mocked(tinygrailStore.doRefineV2)
  const row: RefineHistoryRow = {
    Id: '9999999999999999999',
    LogTime: '2026-12-20T10:00:00',
    Mode: 2,
    Cost: 12000,
    Outcome: 4,
    PreviousLevel: 9,
    FinalLevel: 0,
    Odds: '10,60,20,8,2'
  }

  beforeEach(() => {
    jest.clearAllMocks()
    read.mockReset().mockResolvedValue(panel)
    submit.mockReset()
  })

  it.each([true, false])(
    '升至 +15 时仅有全局监听才同步日志，日志失败不影响回执：%s',
    async enabled => {
      const store = new Action()
      const logs = jest.mocked(tinygrailStore.fetchStarLogPage)
      logs.mockReset().mockRejectedValue(new Error('日志请求失败'))
      tinygrailStore.onStarLogs = enabled ? jest.fn() : undefined
      try {
        read.mockResolvedValueOnce({ ...panel, Refine: 14 })
        await store.openRefine()
        await store.doRefine()
        expect(logs).not.toHaveBeenCalled()
        submit.mockResolvedValueOnce({
          ...panel,
          Refine: 15,
          History: [{ ...row, Outcome: 1, PreviousLevel: 14, FinalLevel: 15 }]
        })
        await store.doRefine()
        expect(logs).toHaveBeenCalledTimes(enabled ? 1 : 0)
        expect(store.state.refineResult).toBe(true)
        expect(store.state.refinePanel.Refine).toBe(15)
        expect(tinygrailStore.fetchAssets).toHaveBeenCalledTimes(1)
      } finally {
        tinygrailStore.onStarLogs = undefined
      }
    }
  )

  it('极限切换页签后重新确认，连点只结算一次，崩坏切回普通并同步资产', async () => {
    const store = new Action()
    await store.openRefine()
    store.selectRefineMode(2)
    await store.doRefine()
    store.selectRefineTab('记录')
    store.selectRefineTab('精炼')
    await store.doRefine()
    expect(submit).not.toHaveBeenCalled()
    submit.mockResolvedValueOnce({ ...panel, History: [row], Refine: 0, Quote: 'new' })
    await Promise.all([store.doRefine(), store.doRefine()])
    expect(submit).toHaveBeenCalledTimes(1)
    expect(submit).toHaveBeenCalledWith('42', { Mode: 2, Quote: '00123', AcceptLegacyRisk: false })
    expect(store.state.refineMode).toBe(0)
    expect(store.state.refinePanel.Quote).toBe('new')
    expect(store.state.refineResult).toBe(true)
    expect(tinygrailStore.fetchMyTemple).toHaveBeenCalledWith('42')
    expect(tinygrailStore.fetchCharaTemple).toHaveBeenCalledWith('42')
    expect(tinygrailStore.fetchAssets).toHaveBeenCalledTimes(1)
  })

  it('服务端明确拒绝时只展示原因，不追加核对提示', async () => {
    const store = new Action()
    await store.openRefine()
    submit.mockRejectedValueOnce(Object.assign(new Error('余额不足'), { needsRefresh: false }))
    await store.doRefine()
    expect(store.state.refineError).toBe('余额不足')
  })

  it('结算超时后禁止重复提交，刷新后才可使用新报价', async () => {
    const store = new Action()
    await store.openRefine()
    submit.mockRejectedValue(new Error('超时'))
    await store.doRefine()
    expect(store.state.refineError).toContain('核对精炼记录')
    await store.doRefine()
    expect(submit).toHaveBeenCalledTimes(1)
    read.mockResolvedValueOnce({ ...panel, Quote: 'next' })
    await store.fetchRefine()
    await store.doRefine()
    expect(submit).toHaveBeenLastCalledWith('42', {
      Mode: 0,
      Quote: 'next',
      AcceptLegacyRisk: false
    })
  })

  it('以末条原始编号翻页，去除交叠记录并在末页停止', async () => {
    const store = new Action()
    read.mockResolvedValueOnce({ ...panel, Attempts: 2, History: [row] })
    await store.openRefine()
    read.mockResolvedValueOnce({ ...panel, Attempts: 2, History: [row, { ...row, Id: 1 }] })
    await store.fetchEarlierRefine()
    await store.fetchEarlierRefine()
    expect(read).toHaveBeenCalledTimes(2)
    expect(read).toHaveBeenLastCalledWith('42', row.Id)
    expect(store.state.refinePanel.History.map(item => item.Id)).toEqual([row.Id, 1])
  })

  it('翻页期间累计次数变化时要求重新核对，不混入旧记录', async () => {
    const store = new Action()
    read.mockResolvedValueOnce({ ...panel, Attempts: 2, History: [row] })
    await store.openRefine()
    read.mockResolvedValueOnce({ ...panel, Attempts: 3, History: [{ ...row, Id: 1 }] })
    await store.fetchEarlierRefine()
    expect(store.state.refineError).toContain('刷新')
    expect(store.state.refinePanel.History).toEqual([row])
  })

  it('结果页可返回精炼，顶部返回直接关闭弹窗', async () => {
    const store = new Action()
    await store.openRefine()
    submit.mockResolvedValueOnce({ ...panel, History: [row], Refine: 0, Quote: 'new' })
    await store.doRefine()
    store.returnRefine()
    expect(store.state.refineVisible).toBe(true)
    expect(store.state.refineResult).toBe(false)
    store.setState({ refineResult: true })
    store.backRefine()
    expect(store.state.refineVisible).toBe(false)
    expect(store.state.refinePanel).toBeNull()
  })

  it('关闭后重开不会被上次读取的迟到结果覆盖', async () => {
    const store = new Action()
    let finish: (value: RefinePanel) => void
    read.mockReturnValueOnce(
      new Promise(resolve => {
        finish = resolve
      })
    )
    const first = store.openRefine()
    store.closeRefine()
    await store.openRefine()
    finish({ ...panel, Quote: 'expired' })
    await first
    expect(store.state.refinePanel.Quote).toBe('00123')
  })
})

describe('refine', () => {
  it('保留超长整数扣费和余额小数', () => {
    expect(amount('900719925474099312345')).toBe('900,719,925,474,099,312,345')
    expect(amount(303974725.1)).toBe('303,974,725.1')
    expect(fee(0)).toBe('超出上限')
    expect(fee(12000)).toBe('12,000 cc')
  })

  it('历史概率保留零值，区分无上一锤和奇迹', () => {
    expect(historyOdds('10,60,20,10,0')).toBe('奇迹10% / 成功60% / 停滞20% / 受损10% / 崩坏0%')
    expect(effect(null)).toBe('初始')
    expect(effect(-1)).toBe('初始')
    expect(effect(0)).toBe('神眷')
    expect(
      historyChange({
        Id: 1,
        LogTime: '2026-12-20T10:00:00',
        Mode: 0,
        Cost: 10000,
        Outcome: 0,
        PreviousLevel: 9,
        FinalLevel: 11,
        Odds: '10,60,20,8,2'
      })
    ).toBe('奇迹 +9 → +11')
  })
})
