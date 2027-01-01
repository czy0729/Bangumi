/*
 * @Author: czy0729
 * @Date: 2026-12-19 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 03:02:17
 *
 * 发现页 Live2D 配置与代理路径
 */
import { WRAPPED_PROXY_PREFIX } from '../ds'

/** Live2D 舞台宽度 */
export const STAGE_WIDTH = 210

/** Live2D 舞台高度 */
export const STAGE_HEIGHT = 325

/** Live2D SDK 脚本代理路径 (与 workers/cf/lain.js 保持一致) */
export const LIVE_2D_SCRIPT_PATH = `${WRAPPED_PROXY_PREFIX}/bgm/js/oml-cubism4.min.js`

/** Live2D jQuery 代理路径 (与 workers/cf/lain.js 保持一致) */
export const LIVE_2D_JQUERY_PATH = `${WRAPPED_PROXY_PREFIX}/pkg/jquery@3.6.0/dist/jquery.min.js`

/** Live2D 资源代理签名路径 (与 workers/cf/lain.js 保持一致) */
export const LIVE_2D_RESOURCE_SIGN_PATH = `${WRAPPED_PROXY_PREFIX}/live2d`

/** 模型配置 (路径与 workers/cf/lain.js 白名单保持一致) */
export const MODEL_CONFIG = {
  musume_classic: {
    path: 'img/musume_2d/bangumi_musume_2d.model3.json?v3',
    scaleAdjust: -0.06,
    stageHeight: 352
  },
  musume_riff: {
    path: 'img/musume_2d_2026/bangumi_musume_2026_parts_grouped.model3.json?v3',
    scaleAdjust: 0,
    stageHeight: 312
  },
  black_riff: {
    path: 'img/musume_2d_black_2026/bangumi_black_musume_2026_parts.model3.json?v3',
    scaleAdjust: 0,
    stageHeight: 312
  }
} as const

/** 点击区域动作配置 */
export const HIT_ACTIONS: Record<
  string,
  Record<
    string,
    {
      motion: string
      voice?: number[]
    }
  >
> = {
  default: {
    Body: { motion: 'Tap@Body' },
    Hair: { motion: 'Tap' },
    Face: { motion: 'Flick@Body' },
    Foot: { motion: 'Foot' }
  },
  musume_classic: {
    Body: { motion: 'Tap@Body', voice: [41, 40] },
    Hair: { motion: 'Tap', voice: [39, 53, 29, 30, 31] },
    Face: {
      motion: 'Flick@Body',
      voice: [40, 43, 44, 45, 46, 48, 49, 50, 51, 52, 59]
    }
  }
} as const
