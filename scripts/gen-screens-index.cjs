/*
 * @Author: czy0729
 * @Date: 2026-12-12 21:38:43
 * @Last Modified by:   czy0729
 * @Last Modified time: 2026-12-12 21:38:43
 *
 * 从 src/screens 目录同步 .claude/docs/screens.md 各分组下的页面列表
 * 用法: node scripts/gen-screens-index.cjs [--check]
 */
const fs = require('fs')
const path = require('path')

const ROOT = path.resolve(__dirname, '..')
const SCREENS = path.join(ROOT, 'src/screens')
const DOC = path.join(ROOT, '.claude/docs/screens.md')
const SKIP = new Set(['_', 'index', '__tests__', 'components'])
const TITLES = { 'web-view': 'WebView' }

function title(name) {
  return TITLES[name] || name.charAt(0).toUpperCase() + name.slice(1)
}

function pages(group) {
  return fs
    .readdirSync(path.join(SCREENS, group), { withFileTypes: true })
    .filter(item => item.isDirectory() && !SKIP.has(item.name))
    .map(item => item.name)
    .sort()
}

function wanted() {
  return new Map(
    fs
      .readdirSync(SCREENS, { withFileTypes: true })
      .filter(item => item.isDirectory() && !SKIP.has(item.name))
      .map(item => item.name)
      .sort()
      .map(group => [title(group), pages(group).join(', ')])
  )
}

function sync(source) {
  const lines = source.split('\n')
  const target = wanted()
  const seen = new Set()
  const out = []

  for (let i = 0; i < lines.length; i++) {
    out.push(lines[i])
    if (!lines[i].startsWith('## ')) continue

    const name = lines[i].slice(3).trim()
    if (!target.has(name)) continue

    seen.add(name)
    let j = i + 1
    const gaps = []
    while (j < lines.length && lines[j].trim() === '') {
      gaps.push(lines[j])
      j++
    }

    // 分组的首行若是正文列表则覆盖, 若是 ### 小节则插入
    if (j < lines.length && !lines[j].startsWith('#') && !lines[j].startsWith('>')) {
      out.push(...gaps, target.get(name))
      i = j
    } else {
      out.push(...gaps, target.get(name), '')
      i = j - 1
    }
  }

  const missing = [...target.keys()].filter(name => !seen.has(name))
  for (const name of missing) out.push(`## ${name}`, '', target.get(name), '')
  return out.join('\n')
}

const current = fs.readFileSync(DOC, 'utf8')
const next = sync(current)

if (process.argv.includes('--check')) {
  if (next !== current) {
    console.log('screens.md 与 src/screens 目录不一致, 请运行 npm run docs:screens')
    process.exit(1)
  }
  console.log('screens.md 已同步')
} else {
  fs.writeFileSync(DOC, next)
  console.log('screens.md 已更新')
}
