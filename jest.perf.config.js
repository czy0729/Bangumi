/*
 * @Author: czy0729
 * @Date: 2026-12-03 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-05 00:49:15
 *
 * 性能基准专用配置: 只跑 perf / engine-benchmark
 * 忽略项复用 jest/ignore.js; 新增基准用例需同步 testMatch
 */
const base = require('./jest.config')
const BASE_IGNORE = require('./jest/ignore')

module.exports = {
  ...base,
  testMatch: ['**/__tests__/perf.test.ts', '**/__tests__/engine-benchmark.test.ts'],

  // 复用主配置的通用忽略项, 只是不含 perf / engine-benchmark
  testPathIgnorePatterns: BASE_IGNORE
}
