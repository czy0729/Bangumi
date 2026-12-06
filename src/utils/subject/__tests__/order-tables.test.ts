/*
 * @Author: czy0729
 * @Date: 2026-12-07 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-08 00:30:00
 *
 * 位置即编码值的表: 换序不会报错, 只会让筛选静默失效或标签显示错误
 */
// 各频道 ds 复用动画的年份/收藏筛选; 真实 '../anime' 会经 @utils 拉入 reanimated 的 ESM
jest.mock('../anime', () => ({
  ANIME_YEAR: ['2026'],
  ANIME_COLLECTED: ['隐藏']
}))

import { ADV_DEV } from '../adv/ds'
import { ALBUM_CATES } from '../album/ds'
import { ANIME_TAGS } from '../anime/ds'
import { GAME_CATE, GAME_DEV, GAME_PLATFORM, GAME_PUB } from '../game/ds'
import { HENTAI_BODY, HENTAI_CHARA, HENTAI_CONTENT, HENTAI_JOB, HENTAI_TAGS } from '../hentai/ds'
import { MANGA_TAGS } from '../manga/ds'
import { REAL_FORM, REAL_REGION } from '../real/ds'
import { WENKU_CATES, WENKU_TAGS } from '../wenku/ds'

describe('位置即编码值的表', () => {
  it('ALBUM_CATES 顺序固定 (0-based)', () => {
    expect(ALBUM_CATES).toEqual(['其他', '文库', '画集', '写真集', '公式书'])
  })

  it('REAL_REGION / REAL_FORM 顺序固定, 其他在末位', () => {
    expect(REAL_REGION).toEqual(['日本', '美国', '中国', '英国', '韩国', '香港', '台湾', '其他'])
    expect(REAL_FORM).toEqual(['电视剧', '电影', '综艺', '演出', '纪录片', '特摄', '其他'])
  })

  it('HENTAI_TAGS 四段长度固定 (8 + 17 + 15 + 41)', () => {
    expect([
      HENTAI_CHARA.length,
      HENTAI_JOB.length,
      HENTAI_BODY.length,
      HENTAI_CONTENT.length
    ]).toEqual([8, 17, 15, 41])
    // 段序变化会让 getTagType 的 8 / 25 / 40 阈值整体错位
    expect(HENTAI_TAGS).toEqual([...HENTAI_CHARA, ...HENTAI_JOB, ...HENTAI_BODY, ...HENTAI_CONTENT])
    expect(HENTAI_TAGS.length).toBe(81)
  })

  it('ADV_DEV 顺序固定 (bin 的 d 为 index + 1)', () => {
    expect(ADV_DEV.length).toBe(160)
    expect(ADV_DEV).toMatchSnapshot()
  })

  it('GAME_PLATFORM / GAME_CATE / GAME_DEV / GAME_PUB 顺序固定', () => {
    expect(GAME_PLATFORM).toMatchSnapshot()
    expect(GAME_CATE).toMatchSnapshot()
    expect(GAME_DEV.length).toBe(160)
    expect(GAME_DEV).toMatchSnapshot()
    expect(GAME_PUB.length).toBe(160)
    expect(GAME_PUB).toMatchSnapshot()
  })

  it('ANIME_TAGS / MANGA_TAGS / WENKU_TAGS 顺序固定', () => {
    expect(ANIME_TAGS).toMatchSnapshot()
    expect(MANGA_TAGS).toMatchSnapshot()
    expect(WENKU_TAGS).toMatchSnapshot()
  })

  it('WENKU_CATES 顺序固定 (bin 的 c 为 1-based)', () => {
    expect(WENKU_CATES.length).toBe(98)
    expect(WENKU_CATES).toMatchSnapshot()
  })
})
