/*
 * @Author: czy0729
 * @Date: 2026-12-15 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 00:00:00
 *
 * 校验组件目录下的 hook 组织: 同层多个 hook 应收进 hooks/ 文件夹
 * 用法: node scripts/check-structure.cjs
 */
const fs = require('fs')
const path = require('path')

const ROOT = path.resolve(__dirname, '..')

/** component.md「复合组件」明确允许子组件目录内平铺专属 hook */
const EXEMPT = new Set([
  'src/components/hold-menu/hold-item',
  'src/components/hold-menu/menu'
])

const problems = []

function scan(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue
    if (['__tests__', 'node_modules', 'hooks'].includes(entry.name)) continue

    const child = path.join(dir, entry.name)
    const relative = path.relative(ROOT, child)
    const files = fs.readdirSync(child)

    const hooks = files.filter(file => /^use[A-Z][^.]*\.tsx?$/.test(file))
    const isComponentRoot = files.includes('index.tsx') || files.includes('index.ts')

    if (hooks.length >= 2 && isComponentRoot && !EXEMPT.has(relative)) {
      problems.push(
        `${relative}: 同层 ${hooks.length} 个 hook (${hooks.join(', ')}), 应收进 hooks/ 文件夹`
      )
    }

    scan(child)
  }
}

scan(path.join(ROOT, 'src', 'screens'))
scan(path.join(ROOT, 'src', 'components'))

if (problems.length) {
  problems.forEach(item => console.error(`✖ ${item}`))
  process.exit(1)
}

console.log('结构检查通过: hook 目录组织正常')
