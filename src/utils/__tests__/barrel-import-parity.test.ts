/*
 * @Author: czy0729
 * @Date: 2026-12-12 21:30:09
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-13 04:47:20
 *
 * jest/setup.js 对 '@utils' 的替身只覆盖部分导出, 生产代码新增使用而替身未提供时
 * 运行时拿到的是 undefined, 该断言用于在测试阶段暴露这处分叉
 *  - 缺口必须显式登记, 不用快照整体放行: 快照会把新出现的缺口一并吞掉, 失去防分叉作用
 *  - 登记项一旦被替身覆盖即为过期, 必须删除, 避免清单腐化
 */
import fs from 'fs'
import path from 'path'
import * as utils from '@utils'

const SRC = path.resolve(__dirname, '..', '..')
const SKIP_DIRS = new Set(['assets', 'node_modules', '__snapshots__'])
const IMPORT_RE = /^import\s+(type\s+)?\{([^}]*)\}\s+from\s+'@utils'/gm

/**
 * 已知缺口: 替身未提供, 且当前测试覆盖到的路径不依赖其返回值
 *
 * 新增一条前先判断能否在 jest/setup.js 里接真实实现 (纯函数优先), 只有确实与测试无关的才登记;
 * 按字母序排列, 便于核对新出现的缺口
 */
const KNOWN_GAPS = new Set<string>([
  'TZ',
  'androidDayNightToggle',
  'appRandom',
  'arrGroup',
  'arrGroupByColumn',
  'arrayBufferToBase64',
  'cFilter',
  'cList',
  'calculateFutureICO',
  'calculateFutureLevel',
  'calculateICO',
  'calculateMedian',
  'correctAgo',
  'debounce',
  'decimal',
  'deepClone',
  'detectSensitiveWords',
  'findSubjectCn',
  'findSubjectJp',
  'fixedBgmUrl',
  'fixedRemoteImageUrl',
  'fixedSubjectInfo',
  'formatNumber',
  'formatPlaytime',
  'formatTime',
  'genICSCalenderEventDate',
  'getAvatarLocal',
  'getBangumiUrl',
  'getBlurRadius',
  'getCalenderEventTitle',
  'getCommentPlainText',
  'getCoverLarge',
  'getGroupThumbStatic',
  'getHeaderTitleSize',
  'getIsBlocked',
  'getIsBlockedUser',
  'getKeyString',
  'getMonoCoverSmall',
  'getOnAirItem',
  'getRating',
  'getSPAId',
  'getSPAParams',
  'getStorageValues',
  'getSubjectId',
  'getType',
  'getUserIdFromAvatar',
  'getVisualLength',
  'isAnimationDisabled',
  'isArray',
  'isChineseParagraph',
  'keepBasicChars',
  'keyExtractor',
  'mapStringLeaves',
  'matchBgmLink',
  'matchBgmUrl',
  'matchCover',
  'matchCoverUrl',
  'matchStar',
  'matchSubjectId',
  'matchUserIdFromAvatar',
  'matchYear',
  'matchYearAndMonth',
  'omit',
  'open',
  'openSearch',
  'openVideo',
  'optimize',
  'pad',
  'pick',
  'queue',
  'randomizeImgHost',
  'removeURLs',
  'runAfter',
  'saveCalenderEvent',
  'scrollToView',
  'scrollToX',
  'setDefaultProps',
  'shortTime',
  'showActionSheet',
  'showImageViewer',
  'similar',
  'simpleTime',
  'sleep',
  'sliceByVisualLength',
  'sortObject',
  'throttle',
  'timing',
  'tinygrailFixedTime',
  'tinygrailOSS',
  'toCN',
  'toFixed',
  'toJP',
  'toLocal',
  'truncateMiddle',
  'unzipBangumiData',
  'updateVisibleBottom',
  'urlStringify',
  'x18s'
])

function walk(dir: string, out: string[] = []): string[] {
  for (const name of fs.readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue

    const full = path.join(dir, name)
    if (fs.statSync(full).isDirectory()) walk(full, out)
    else if (/\.tsx?$/.test(name) && !name.endsWith('.d.ts')) out.push(full)
  }
  return out
}

function parseNames(body: string): string[] {
  return body
    .split(',')
    .map(item => item.trim())
    .filter(Boolean)
    .map(item => item.split(/\s+as\s+/)[0].trim())
}

/** 收集替身未提供但生产代码有具名导入的成员, 附带导入方文件便于定位 */
function collectMissing(provided: Set<string>) {
  const missing = new Map<string, string[]>()

  for (const file of walk(SRC)) {
    const source = fs.readFileSync(file, 'utf8')
    IMPORT_RE.lastIndex = 0
    const rel = path.relative(SRC, file)

    let match: RegExpExecArray | null
    while ((match = IMPORT_RE.exec(source))) {
      // type-only 导入在编译后不产生取值, 不需要替身提供
      if (match[1]) continue

      for (const name of parseNames(match[2])) {
        if (provided.has(name)) continue
        if (!missing.has(name)) missing.set(name, [])
        const files = missing.get(name) as string[]
        if (!files.includes(rel)) files.push(rel)
      }
    }
  }

  return missing
}

describe('@utils 替身覆盖', () => {
  it('生产代码具名导入的成员均由 jest/setup.js 提供', () => {
    const missing = collectMissing(new Set(Object.keys(utils)))
    const unexpected = [...missing.keys()].filter(name => !KNOWN_GAPS.has(name)).sort()

    if (unexpected.length) {
      const detail = unexpected
        .map(name => `  ${name} ← ${(missing.get(name) as string[]).slice(0, 3).join(', ')}`)
        .join('\n')

      throw new Error(
        `@utils 替身缺少 ${unexpected.length} 个成员, 先在 jest/setup.js 提供, 或确认与测试无关后登记到 KNOWN_GAPS:\n${detail}`
      )
    }
  })

  it('KNOWN_GAPS 不含已被替身覆盖的过期项', () => {
    const provided = new Set(Object.keys(utils))
    const stale = [...KNOWN_GAPS].filter(name => provided.has(name)).sort()

    expect(stale).toEqual([])
  })
})
