/*
 * @Author: czy0729
 * @Date: 2026-12-12 21:49:46
 * @Last Modified by:   czy0729
 * @Last Modified time: 2026-12-12 21:49:46
 *
 * 校验 HTML 双引擎的依赖槽位: 根 devDependencies 的 htmlparser2@3 供 legacy 引擎占位,
 * cheerio 1.x 所需 v9 会嵌套安装; 顶层 resolutions 不得固定 htmlparser2, 否则解析链路降级
 * 用法: node scripts/check-deps-slot.cjs
 */
const fs = require('fs')
const path = require('path')

const ROOT = path.resolve(__dirname, '..')
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'))
const dev = pkg.devDependencies || {}
const problems = []

if (!dev.htmlparser2) problems.push('devDependencies.htmlparser2 缺失 (legacy 引擎占位依赖)')
else if (!/^\^?3\./.test(dev.htmlparser2))
  problems.push(`htmlparser2 应为 3.x, 当前 ${dev.htmlparser2}`)

if (!dev.cheerio) problems.push('devDependencies.cheerio 缺失')
else if (!/^\^?1\./.test(dev.cheerio)) problems.push(`cheerio 应为 1.x, 当前 ${dev.cheerio}`)

if ((pkg.resolutions || {}).htmlparser2)
  problems.push('resolutions 不得固定 htmlparser2 (会降级 cheerio 1.x 的依赖)')

if (problems.length) {
  problems.forEach(item => console.error(`✖ ${item}`))
  process.exit(1)
}

console.log(`依赖槽位正常: htmlparser2@${dev.htmlparser2}, cheerio@${dev.cheerio}`)
