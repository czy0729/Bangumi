/*
 * @Author: czy0729
 * @Date: 2022-05-11 19:33:22
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-18 06:28:04
 */
import { getTimestamp, postTask } from '@utils'
import { get, update } from '@utils/kv'
import {
  fetchGetchuSamples,
  fetchSteamScreenshots,
  fetchVndbData,
  probeDlsiteImages
} from '@utils/thirdParty/dlsite-vndb'
import { hltb } from '@utils/thirdParty/hltb'
import ThirdParty from './third-party'

import type { DlsiteImage, SourceImage, VndbScreenshot } from '@utils/thirdParty/dlsite-vndb'
import type { HltbCache } from '@utils/thirdParty/hltb/types'
import type { DeepPartial } from '@types'

/** 读 KV 缓存, 未命中时请求并回写; 请求失败返回 null */
async function fetchCachedImages(
  cacheKey: string,
  fetcher: () => Promise<SourceImage[]>
): Promise<SourceImage[] | null> {
  try {
    const cache = await get<{ data?: SourceImage[] }>(cacheKey)
    if (Array.isArray(cache?.data) && cache.data.length) return cache.data
  } catch {}

  try {
    const images = await fetcher()
    if (images.length) {
      postTask(() => {
        update(cacheKey, { data: images })
      }, 0)
    }
    return images
  } catch {
    return null
  }
}

/** 游戏扩展数据 (VNDB/DLsite/Getchu/Steam 截图 / 通关时长) */
export default class Game extends ThirdParty {
  /** 获取外部来源 (VNDB / DLsite / Getchu / Steam) 截图 */
  fetchExternalScreenshots = async () => {
    if (this.type !== '游戏') return false
    if (!this.vndbId && !this.dlsiteId && !this.getchuId && !this.steamAppId) return false

    const screenshots = this.state.externalScreenshots
    // 旧缓存没有 getchu/steam 字段, 跳过节流以便补抓新来源
    const hasNewFields = Array.isArray(screenshots.getchu) && Array.isArray(screenshots.steam)
    if (this.hasExternalScreenshots && this.state.gameDuration.vndb && hasNewFields) return true
    if (hasNewFields && (await this.throttle.cooling('screenshots', this.subjectId))) return true

    const now = getTimestamp()

    // 收集各外部来源的结果
    const results: {
      vndb?: { screenshots: VndbScreenshot[]; duration?: string }
      dlsite?: { images: DlsiteImage[] }
      getchu?: { images: SourceImage[] }
      steam?: { images: SourceImage[] }
    } = {}

    const promises: Promise<void>[] = []

    if (this.vndbId) {
      promises.push(
        (async () => {
          const cacheKey = `vndb_${this.subjectId}` as const
          const hltbKey = `hltb_${this.subjectId}` as const

          try {
            const cache = await get<{ data?: VndbScreenshot[] }>(cacheKey)
            const hltbCache = await get<HltbCache>(hltbKey)
            if (Array.isArray(cache?.data) && cache.data.length && hltbCache?.vndb) {
              results.vndb = { screenshots: cache.data, duration: hltbCache.vndb }
              return
            }
          } catch {}

          try {
            const result = await fetchVndbData(this.vndbId)
            if (result) {
              const vndbDuration = `${(result.lengthMinutes / 60).toFixed(1)}h`
              results.vndb = { screenshots: result.screenshots, duration: vndbDuration }

              if (result.screenshots.length) {
                postTask(() => {
                  update(cacheKey, { data: result.screenshots })
                }, 0)
              }

              if (vndbDuration) {
                postTask(() => {
                  const { _loaded, ...rest } = this.state.gameDuration
                  update(hltbKey, { ...rest, vndb: vndbDuration })
                }, 0)
              }
            }
          } catch {}
        })()
      )
    }

    if (this.dlsiteId) {
      promises.push(
        (async () => {
          const cacheKey = `dlsite_${this.subjectId}` as const

          try {
            const cache = await get<{ data?: DlsiteImage[] }>(cacheKey)
            if (Array.isArray(cache?.data) && cache.data.length) {
              results.dlsite = { images: cache.data }
              return
            }
          } catch {}

          try {
            const images = await probeDlsiteImages(this.dlsiteId)
            results.dlsite = { images }

            if (images.length) {
              postTask(() => {
                update(cacheKey, { data: images })
              }, 0)
            }
          } catch {}
        })()
      )
    }

    const getchuId = this.getchuId
    if (getchuId) {
      promises.push(
        (async () => {
          const images = await fetchCachedImages(`getchu_${this.subjectId}`, () =>
            fetchGetchuSamples(getchuId)
          )
          if (images) results.getchu = { images }
        })()
      )
    }

    const steamAppId = this.steamAppId
    if (steamAppId) {
      promises.push(
        (async () => {
          const images = await fetchCachedImages(`steam_${this.subjectId}`, () =>
            fetchSteamScreenshots(steamAppId)
          )
          if (images) results.steam = { images }
        })()
      )
    }

    await Promise.all(promises)

    // 全部来源失败时不写冷却, 保留下一次自愈重试
    if (!Object.keys(results).length) return false

    // 统一更新状态, 并补全旧缓存缺失的新来源字段
    const prev = this.state.externalScreenshots
    const updates: DeepPartial<typeof this.state> = {
      externalScreenshots: {
        vndb: prev.vndb || [],
        dlsite: prev.dlsite || [],
        getchu: prev.getchu || [],
        steam: prev.steam || [],
        _loaded: now
      }
    }

    if (results.vndb) {
      updates.externalScreenshots = {
        ...updates.externalScreenshots,
        vndb: results.vndb.screenshots
      }
      if (results.vndb.duration) {
        updates.gameDuration = {
          vndb: results.vndb.duration
        }
      }
    }

    if (results.dlsite) {
      updates.externalScreenshots = {
        ...updates.externalScreenshots,
        dlsite: results.dlsite.images
      }
    }

    if (results.getchu) {
      updates.externalScreenshots = {
        ...updates.externalScreenshots,
        getchu: results.getchu.images
      }
    }

    if (results.steam) {
      updates.externalScreenshots = {
        ...updates.externalScreenshots,
        steam: results.steam.images
      }
    }

    await this.throttle.mark('screenshots', this.subjectId)
    this.setState(updates)
    this.save()

    return true
  }

  /** 游戏通关时长 */
  fetchGameDuration = async () => {
    if (
      this.type !== '游戏' ||
      // 这个不是找 ADV 时长的
      (this.state.externalScreenshots.vndb || []).length ||
      (this.state.externalScreenshots.dlsite || []).length ||
      this.state.gameDuration.mainStory ||
      this.state.gameDuration.vndb
    ) {
      return false
    }

    const now = getTimestamp()

    // 查询缓存
    const cacheKey = `hltb_${this.subjectId}` as const
    try {
      const cache = await get<HltbCache>(cacheKey)
      if (cache?.mainStory) {
        this.setState({
          gameDuration: {
            ...cache,
            _loaded: now
          }
        })
        this.save()
        return true
      }
    } catch {}

    // 不管如何，若请求过就不再抓取
    if (this.state.gameDuration._loaded) return false

    // 中日韩文字 Unicode 范围：中文 一-鿿，平假名 ぀-ゟ，片假名 ゠-ヿ，韩文 가-힯
    const CJK_RE = /[一-鿿぀-ゟ゠-ヿ가-힯]/
    const m = this.rawInfo.match(/(?:中文名|英文名|别名)[\s\S]*?<\/span>\s*([^<]+)/g)
    let englishName = ''
    if (m) {
      for (const item of m) {
        const text = item.match(/<\/span>\s*([^<]+)/)?.[1]?.trim() || ''
        // 不包含中日韩文字，选最长的
        if (!CJK_RE.test(text) && text.length > englishName.length) {
          englishName = text
        }
      }
    }

    if (!englishName && !CJK_RE.test(this.cn || '')) {
      englishName = this.cn
    } else if (!englishName && !CJK_RE.test(this.jp || '')) {
      englishName = this.jp
    }
    if (!englishName) return false

    const result = await hltb(englishName)
    if (result) {
      this.setState({
        gameDuration: {
          ...result,
          _loaded: now
        }
      })
      this.save()

      postTask(() => {
        const { _loaded, ...rest } = this.state.gameDuration
        update(cacheKey, rest)
      }, 0)

      return true
    }

    this.setState({
      gameDuration: {
        _loaded: now
      }
    })
    this.save()
    return false
  }
}
