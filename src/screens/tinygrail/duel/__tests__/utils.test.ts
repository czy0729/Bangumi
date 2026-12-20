/*
 * @Author: czy0729
 * @Date: 2026-12-20 02:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:30:00
 *
 * 圣殿对战工具函数测试
 */
import { getStorage, setStorage } from '@utils'
import {
  buildDuelLotteryRankDetail,
  buildFighter,
  buildRound,
  createRequestId,
  filterDuelRecordsByDays,
  formatDuelRate,
  getDuelHeroStandings,
  getDuelNameSize,
  getDuelOutcomeResult,
  getLaneFlow,
  getLaneInfo,
  getPlayersResult,
  getPlayerSummary,
  getReceiptBonus,
  loadDuelHero,
  mergeFighter,
  rankDuelRows,
  saveDuelHero,
  summarizeDuelRecords
} from '../utils'

import type { DuelHero, DuelReceipt } from '../types'

describe('loadDuelHero', () => {
  const heroes = [{ Id: 1 }, { Id: 2 }, { Id: 3 }] as DuelHero[]

  beforeEach(() => {
    const storage = new Map<string, unknown>()
    jest
      .mocked(setStorage)
      .mockReset()
      .mockImplementation(async (key, value) => {
        storage.set(key, value)
      })
    jest
      .mocked(getStorage)
      .mockReset()
      .mockImplementation(async key => storage.get(key) ?? null)
  })

  it('不同账号分别恢复上次手动选择的圣殿', async () => {
    await saveDuelHero(10, 2)
    await saveDuelHero(20, 3)
    expect(await loadDuelHero(10, heroes)).toBe(heroes[1])
    expect(await loadDuelHero(20, heroes)).toBe(heroes[2])
  })

  it('未完成对局优先使用服务端圣殿，不覆盖手动选择', async () => {
    await saveDuelHero(10, 2)
    expect(await loadDuelHero(10, heroes, 3)).toBe(heroes[2])
    expect(await loadDuelHero(10, heroes)).toBe(heroes[1])
  })

  it('无偏好或圣殿失效时使用首项，空列表返回空值', async () => {
    expect(await loadDuelHero(10, heroes)).toBe(heroes[0])
    await saveDuelHero(10, 4)
    expect(await loadDuelHero(10, heroes)).toBe(heroes[0])
    expect(await loadDuelHero(10, [])).toBeNull()
  })

  it('服务端圣殿失效时回落到本地已保存的选择', async () => {
    await saveDuelHero(10, 2)
    expect(await loadDuelHero(10, heroes.slice(0, 2), 3)).toBe(heroes[1])
  })
})

describe('buildRound', () => {
  it('把回合结果转成左右出战阵容与数据', () => {
    const turn = {
      lanes: ['出售抢先 +10'],
      fatigue: 5,
      over: false,
      plans: [
        {
          cost: 2,
          changed: 1,
          actions: [
            {
              card: {
                Id: 2422,
                Name: '爱丽丝',
                Icon: 'icon.jpg',
                Level: 10,
                specialty: 2,
                bonus: 8,
                replaced: { Name: '旧角色', Icon: 'old.jpg' }
              },
              move: 1,
              power: 39
            }
          ]
        },
        {
          cost: 0,
          changed: -1,
          actions: [
            {
              card: {
                Id: 161095,
                Name: '噗尼露',
                Icon: 'enemy.jpg',
                Level: 9,
                specialty: 1,
                bonus: 8
              },
              move: 0,
              power: 27
            }
          ]
        }
      ],
      players: [
        {
          hp: 89,
          max: 118,
          damage: 29,
          shield: 0,
          heal: 0,
          counter: 0,
          funds: 36,
          bonus: 2,
          absorbed: 0,
          barrier: 6
        },
        {
          hp: 88,
          max: 118,
          damage: 30,
          shield: 0,
          heal: 0,
          counter: 0,
          funds: 35,
          bonus: 2,
          absorbed: 0,
          barrier: 6
        }
      ]
    }

    const data = buildRound(turn, 3, 1)
    expect(data.round).toBe(3)
    expect(data.lanes).toEqual(['出售抢先 +10'])
    expect(data.plans[0].actions[0]).toMatchObject({
      id: 2422,
      name: '爱丽丝',
      move: 1,
      power: 39,
      specialty: 2,
      replaced: { name: '旧角色', icon: 'old.jpg' }
    })
    expect(data.plans[1].actions[0].name).toBe('噗尼露')
    expect(data.players[0].hp).toBe(89)
  })

  it('缺少回合数据时返回 null', () => {
    expect(buildRound(null, 1, 1)).toBeNull()
    expect(buildRound({ plans: [], players: [] }, 1, 1)).not.toBeNull()
  })
})

describe('buildFighter / mergeFighter', () => {
  it('提取英雄与玩家信息，并同步血量', () => {
    const fighter = buildFighter({
      hero: {
        Id: 86066,
        Name: '派蒙',
        Icon: 'a.jpg',
        Level: 9,
        Refine: 20,
        Player: { Id: 1301, Nickname: '咕咕子', Avatar: 'avatar.jpg' }
      },
      hp: 118,
      max: 118
    })
    expect(fighter).toMatchObject({
      id: 86066,
      name: '派蒙',
      level: 9,
      refine: 20,
      playerName: '咕咕子',
      hp: 118,
      max: 118
    })
    expect(mergeFighter(fighter, { hp: 89, max: 118 }).hp).toBe(89)
  })

  it('服务端英雄变化时重建展示数据', () => {
    const fighter = buildFighter({
      hero: { Id: 86066, Name: '派蒙', Icon: 'a.jpg', Level: 9, Refine: 20 },
      hp: 0,
      max: 0
    })
    const next = mergeFighter(fighter, {
      hero: { Id: 10001, Name: '黑天鹅', Icon: 'b.jpg', Level: 8, Refine: 12 },
      hp: 118,
      max: 118
    })
    expect(next).toMatchObject({ id: 10001, name: '黑天鹅', hp: 118, max: 118 })
  })
})

describe('getPlayersResult', () => {
  it('按血量高低判断胜平负', () => {
    expect(getPlayersResult([{ hp: 10 }, { hp: -1 }])).toBe('win')
    expect(getPlayersResult([{ hp: -1 }, { hp: 10 }])).toBe('lose')
    expect(getPlayersResult([{ hp: -4 }, { hp: -4 }])).toBe('draw')
    expect(getPlayersResult()).toBe('')
  })
})

describe('getLaneInfo', () => {
  it('把招式克制转成易懂文案与箭头方向', () => {
    expect(getLaneInfo('出售抢先 +10')).toEqual({
      title: '抢先',
      sub: '出售克融资',
      tone: 'ask',
      from: 0,
      to: 1
    })
    expect(getLaneInfo('融资穿盾')).toEqual({
      title: '破盾',
      sub: '融资克充能',
      tone: 'primary',
      from: 1,
      to: 2
    })
    expect(getLaneInfo('充能反击')).toEqual({
      title: '反击',
      sub: '充能克出售',
      tone: 'bid',
      from: 2,
      to: 0
    })
    expect(getLaneInfo('同招')).toEqual({ title: '同招', sub: '效果抵消', tone: 'muted' })
    expect(getLaneInfo()).toEqual({ title: '', sub: '', tone: 'muted' })
  })
})

describe('getLaneFlow', () => {
  it('箭头由克制方指向被克方', () => {
    const lane = getLaneInfo('融资穿盾')
    expect(getLaneFlow(lane, 1, 2)).toMatchObject({
      left: 1,
      right: 2,
      arrow: '→',
      enemyWins: false
    })
    expect(getLaneFlow(lane, 2, 1)).toMatchObject({
      left: 2,
      right: 1,
      arrow: '←',
      enemyWins: true
    })
    expect(getLaneFlow(getLaneInfo('同招'), 0, 0)).toBeNull()
    expect(getLaneFlow(getLaneInfo(), 0, 1)).toBeNull()
    expect(getLaneFlow(getLaneInfo('融资穿盾'))).toBeNull()
  })

  it('单边缺牌时按被克方推断克制方', () => {
    const lane = getLaneInfo('融资穿盾')
    expect(getLaneFlow(lane, 2, undefined)).toMatchObject({
      left: 2,
      right: 1,
      arrow: '←',
      enemyWins: true
    })
    expect(getLaneFlow(lane, 1, undefined)).toMatchObject({
      left: 1,
      right: 2,
      arrow: '→',
      enemyWins: false
    })
    expect(getLaneFlow(lane, undefined, 1)).toMatchObject({
      left: 2,
      right: 1,
      arrow: '←',
      enemyWins: true
    })
    expect(getLaneFlow(lane, undefined, 2)).toMatchObject({
      left: 1,
      right: 2,
      arrow: '→',
      enemyWins: false
    })
  })
})

describe('getPlayerSummary', () => {
  it('合并反击到攻击并保留四项指标', () => {
    expect(getPlayerSummary({ funds: 28, counter: 10, heal: 13, shield: 12, damage: 22 })).toEqual({
      attack: 38,
      heal: 13,
      shield: 12,
      damage: 22
    })
    expect(getPlayerSummary()).toEqual({ attack: 0, heal: 0, shield: 0, damage: 0 })
  })
})

describe('getDuelNameSize', () => {
  it('按视觉长度逐级降字号并保底', () => {
    expect(getDuelNameSize('雷姆', 13, 9)).toBe(13)
    expect(getDuelNameSize('某'.repeat(7), 13, 9)).toBe(12)
    expect(getDuelNameSize('某'.repeat(11), 13, 9)).toBe(11)
    expect(getDuelNameSize('某'.repeat(15), 13, 9)).toBe(10)
    expect(getDuelNameSize('某'.repeat(19), 13, 9)).toBe(9)
    expect(getDuelNameSize('abcdefghijklm', 12, 8)).toBe(11)
  })
})

describe('buildDuelLotteryRankDetail', () => {
  const receipt = {
    id: 'abc123',
    fee: 1000,
    rows: [
      {
        card: { Id: 2422, Name: '爱丽丝', Icon: 'icon.jpg', Level: 10, Price: 398 },
        count: 23
      },
      {
        card: { Id: 6691, Name: 'ウォルター', Icon: 'icon2.jpg', Level: 5, Price: 35 },
        count: 12
      },
      {
        card: { Id: 10822, Name: '风见幽香', Icon: 'icon3.jpg', Level: 8, Price: 100 },
        count: 0
      }
    ]
  } as unknown as DuelReceipt
  const user = { username: 'test-user', nickname: '测试用户', avatar: { large: 'avatar.jpg' } }

  it('按领奖回执生成日榜详情', () => {
    expect(buildDuelLotteryRankDetail(receipt, user)).toEqual({
      price: 1000,
      total: 398 * 23 + 35 * 12,
      list: [
        [2422, 'icon.jpg', '爱丽丝', 10, 398, 23],
        [6691, 'icon2.jpg', 'ウォルター', 5, 35, 12]
      ],
      user: { username: 'test-user', nickname: '测试用户', avatar: 'avatar.jpg' }
    })
  })

  it('缺少用户或回执时返回 null', () => {
    expect(buildDuelLotteryRankDetail(receipt, null)).toBeNull()
    expect(buildDuelLotteryRankDetail(null, user)).toBeNull()
    expect(buildDuelLotteryRankDetail({ ...receipt, rows: [] }, user)).toBeNull()
  })
})

describe('胜率榜统计', () => {
  it('格式化胜率与对局结果', () => {
    expect(formatDuelRate(2 / 3)).toBe('66.7%')
    expect(formatDuelRate(0)).toBe('0.0%')
    expect(getDuelOutcomeResult(1)).toBe('win')
    expect(getDuelOutcomeResult(0)).toBe('draw')
    expect(getDuelOutcomeResult(-1)).toBe('lose')
  })

  it('按北京时间自然日筛选最近记录', () => {
    const now = Date.parse('2026-12-20T10:00:00+08:00')
    const records = [
      { id: 'today', time: Date.parse('2026-12-20T01:00:00+08:00') },
      { id: 'yesterday', time: Date.parse('2026-12-19T23:30:00+08:00') },
      { id: 'old', time: Date.parse('2026-12-10T12:00:00+08:00') }
    ]
    expect(filterDuelRecordsByDays(records, 1, now).map(item => item.id)).toEqual(['today'])
    expect(filterDuelRecordsByDays(records, 7, now).map(item => item.id)).toEqual([
      'today',
      'yesterday'
    ])
    expect(filterDuelRecordsByDays(records, 30, now)).toHaveLength(3)
  })

  it('汇总胜平负并排序上榜资格', () => {
    const summary = summarizeDuelRecords([
      { outcome: 1 },
      { outcome: 0 },
      { outcome: -1 },
      { outcome: 1 }
    ])
    expect(summary).toEqual({ games: 4, wins: 2, draws: 1, losses: 1, rate: 0.5 })

    const makeHero = (name: string) => ({
      Id: 1,
      Name: name,
      Level: 1,
      Tier: 1,
      Refine: 0,
      Icon: '',
      Player: { Id: 1, Nickname: name, Avatar: '' }
    })
    const rows = rankDuelRows([
      { hero: makeHero('A'), wins: 4, draws: 0, losses: 0, rate: 1, qualified: false },
      { hero: makeHero('B'), wins: 3, draws: 0, losses: 2, rate: 1, qualified: false },
      { hero: makeHero('C'), wins: 3, draws: 2, losses: 0, rate: 1, qualified: false }
    ])
    expect(rows.map(row => row.hero?.Name)).toEqual(['C', 'B', 'A'])
    expect(rows.map(row => row.qualified)).toEqual([true, true, false])
    expect(rows[1]).toMatchObject({ games: 5, rate: 0.6 })
  })

  it('玩家昵称为空时回退主将名称参与排序', () => {
    const makeRow = (name: string) => ({
      player: { Id: 1, Nickname: '', Avatar: '' },
      hero: {
        Id: 1,
        Name: name,
        Level: 1,
        Tier: 1,
        Refine: 0,
        Icon: '',
        Player: { Id: 1, Nickname: '', Avatar: '' }
      },
      wins: 3,
      draws: 0,
      losses: 0,
      rate: 1,
      qualified: false
    })
    const rows = rankDuelRows([makeRow('B'), makeRow('A')])
    expect(rows.map(row => row.hero?.Name)).toEqual(['A', 'B'])
  })

  it('从对局记录统计主将胜率', () => {
    const hero = {
      Id: 1,
      Name: '雷姆',
      Level: 10,
      Tier: 5,
      Refine: 3,
      Icon: '',
      Player: { Id: 10, Nickname: '玩家', Avatar: '' }
    }
    const rival = { ...hero, Id: 2, Name: '拉姆', Player: { Id: 11, Nickname: '对手', Avatar: '' } }
    const standings = getDuelHeroStandings([
      { id: '1', time: 1, mode: '托管', outcome: 1, sides: [hero, rival] },
      { id: '2', time: 2, mode: '手动', outcome: 0, sides: [hero, rival] },
      { id: '3', time: 3, mode: '托管', outcome: -1, sides: [hero, rival] }
    ] as any)
    expect(standings).toHaveLength(1)
    expect(standings[0]).toMatchObject({
      hero: { Id: 1 },
      games: 3,
      wins: 1,
      draws: 1,
      losses: 1,
      qualified: false
    })
  })
})

describe('createRequestId', () => {
  it('返回 32 位小写十六进制字符串', () => {
    expect(createRequestId()).toMatch(/^[0-9a-f]{32}$/)
  })

  it('多次调用不重复', () => {
    const ids = new Set(Array.from({ length: 100 }, () => createRequestId()))
    expect(ids.size).toBe(100)
  })
})

describe('getReceiptBonus', () => {
  it('把领奖回执转成刮刮乐结果列表', () => {
    const receipt = {
      rows: [
        {
          card: { Id: 2422, Name: '爱丽丝·盖恩斯巴勒', Icon: 'icon.jpg', Level: 10, Price: 398 },
          count: 23
        }
      ]
    } as unknown as DuelReceipt

    expect(getReceiptBonus(receipt)).toEqual([
      {
        Amount: 23,
        Cover: 'icon.jpg',
        CurrentPrice: 398,
        FinancePrice: 0,
        Id: 2422,
        Level: 10,
        Name: '爱丽丝·盖恩斯巴勒',
        Rate: 0,
        SellAmount: 0,
        SellPrice: 0
      }
    ])
  })

  it('缺少 rows 时返回空数组', () => {
    expect(getReceiptBonus({} as DuelReceipt)).toEqual([])
  })

  it('忽略缺少 card 的回执行', () => {
    const receipt = { rows: [{ card: null, count: 1 }] } as unknown as DuelReceipt
    expect(getReceiptBonus(receipt)).toEqual([])
  })

  it('过滤数量为 0 的回执行', () => {
    const receipt = {
      rows: [
        { card: { Id: 1, Name: 'A', Icon: 'a.jpg', Level: 1, Price: 1 }, count: 0 },
        { card: { Id: 2, Name: 'B', Icon: 'b.jpg', Level: 1, Price: 2 }, count: 2 }
      ]
    } as unknown as DuelReceipt
    expect(getReceiptBonus(receipt).map(item => item.Id)).toEqual([2])
  })
})
