/*
 * @Author: czy0729
 * @Date: 2019-03-26 18:37:17
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-08 20:03:50
 */

/**
 * 调试工具统一出口
 *
 * - logger       控制台日志输出 (./logger)
 * - rerender     组件 re-render 调试 (./rerender)
 * - render-trace 注入式 render 调试 / 冷启动本地上报 (./render-trace)
 * - ll           收集项数据调试 (./collect)
 * - log          通用测试 log (./log)
 * - utils        时间 / 字符串工具 (./utils)
 * - env          运行环境判定 (./env)
 *
 * 外部统一从 '@utils/dev' 引入, 不直接引子文件
 * 例外: env.ts 无任何依赖, 需要跳过常驻副作用 (定时器等) 的模块直接引
 * './env' 或 '../dev/env', 避免把整个 dev barrel 的依赖链带进上层模块
 */
export { createLogger, logger } from './logger'
export { isTestEnv } from './env'
export { rerender, rc } from './rerender'
export { RENDER_TRACE, reportSettings, rt, rtApi, rtProvide, useRenderTrace } from './render-trace'
export { ll } from './collect'
export { log, globalLog, globalWarn } from './log'
export { now, getDisplayWidth, padDisplay, fill } from './utils'
