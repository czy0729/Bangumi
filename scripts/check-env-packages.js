/*
 * @Author: czy0729
 * @Date: 2026-12-04 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-05 00:49:33
 *
 * 多环境依赖漂移检查: 对比 packages/{ios,android,web}/package.json 与主环境
 * 用法: node scripts/check-env-packages.js [--all]
 * ios 与主环境必须完全一致 (切换环境后未同步视为失败), android / web 只提示差异项
 */
const fs = require('fs')
const path = require('path')
const { isDeepStrictEqual } = require('util')

const ROOT = path.join(__dirname, '..')
const ENVS = ['ios', 'android', 'web']
const FIELDS = [
  'dependencies',
  'devDependencies',
  'resolutions',
  'overrides',
  'patchedDependencies'
]
const LIMIT = process.argv.includes('--all') ? Infinity : 10

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'))
}

/** 本地依赖只比较类型, 各环境相对路径基准不同 */
function normalize(value) {
  if (typeof value === 'string' && value.startsWith('file:')) return 'file:'
  return value
}

/** 单个字段的差异行, 对象型值 (overrides 等) 走深比较 */
function diffField(field, base = {}, target = {}, env) {
  const rows = []
  for (const name of new Set([...Object.keys(base), ...Object.keys(target)])) {
    const rootValue = base[name]
    const targetValue = target[name]
    if (typeof rootValue === 'object' || typeof targetValue === 'object') {
      if (!isDeepStrictEqual(rootValue, targetValue)) {
        rows.push(
          `${field} ${name}: root=${JSON.stringify(rootValue) || '-'} ${env}=${
            JSON.stringify(targetValue) || '-'
          }`
        )
      }
      continue
    }

    if (normalize(rootValue) !== normalize(targetValue)) {
      rows.push(`${field} ${name}: root=${rootValue || '-'} ${env}=${targetValue || '-'}`)
    }
  }
  return rows
}

const root = readJson(path.join(ROOT, 'package.json'))
let failed = false

for (const env of ENVS) {
  const file = path.join(ROOT, 'packages', env, 'package.json')
  if (!fs.existsSync(file)) {
    console.log(`[${env}] package.json 缺失`)
    failed = true
    continue
  }

  const pkg = readJson(file)
  const rows = []
  for (const field of FIELDS) rows.push(...diffField(field, root[field], pkg[field], env))

  console.log(`[${env}] 与主环境差异 ${rows.length} 项`)
  rows.slice(0, LIMIT).forEach(row => console.log(`  ${row}`))
  if (rows.length > LIMIT) console.log(`  ... 其余 ${rows.length - LIMIT} 项用 --all 查看`)

  // ios 是主环境, 依赖必须一致, 否则说明切换后没有同步回去
  if (env === 'ios' && rows.length) failed = true
}

process.exit(failed ? 1 : 0)
