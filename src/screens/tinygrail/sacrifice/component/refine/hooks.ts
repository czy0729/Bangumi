/*
 * @Author: czy0729
 * @Date: 2026-12-22 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 精炼预览等级
 */
import { useEffect, useState } from 'react'

/** 预览精炼等级，跟随当前圣殿精炼值更新 */
export function useRefine(target?: number) {
  const [refine, setRefine] = useState(target ?? 1)
  useEffect(() => {
    if (target != null) setRefine(target)
  }, [target])
  return {
    /** 当前预览等级 */
    refine,

    /** 更新预览等级 */
    setRefine
  }
}
