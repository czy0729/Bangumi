/*
 * @Author: czy0729
 * @Date: 2026-12-27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 *
 * 全屏烟花画布 [WEB]
 */
import { useMemo } from 'react'
import { useStableFn, useTimerBag } from '@utils/hooks'
import { fireworksHTML } from './sparks'

import type { Props } from './types'

export default function Fireworks({ show, onFinish }: Props) {
  const timers = useTimerBag()
  const html = useMemo(() => fireworksHTML(show), [show])
  const handleLoad = useStableFn(() => {
    timers.after(show.duration + 100, onFinish, 'finish')
  })
  return (
    <iframe
      aria-hidden
      tabIndex={-1}
      sandbox='allow-scripts'
      srcDoc={html}
      onLoad={handleLoad}
      onError={onFinish}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        border: 0,
        pointerEvents: 'none'
      }}
    />
  )
}
