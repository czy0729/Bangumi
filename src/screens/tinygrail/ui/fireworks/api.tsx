/*
 * @Author: czy0729
 * @Date: 2026-12-27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 *
 * 全屏烟花单实例入口
 */
import { Portal } from '@components/portal'
import { systemStore } from '@stores'
import SvgFireworks from './svg'
import { createShow } from './ds'

let key: number | undefined
let previous: number[] = []

export function stopFireworks() {
  if (key === undefined) return
  Portal.remove(key)
  key = undefined
}

function renderFireworks(onFinish: () => void) {
  if (systemStore.setting.tinygrailFireworksMode !== 'webview') {
    return <SvgFireworks onFinish={onFinish} />
  }

  const { default: ParticleFireworks } = require('./fireworks') as typeof import('./fireworks')
  const show = createShow(Math.random, previous)
  previous = show.sequence
  return <ParticleFireworks show={show} onFinish={onFinish} />
}

export function playFireworks() {
  if (key !== undefined) return
  const current = Portal.add(
    renderFireworks(() => {
      if (key === current) stopFireworks()
    }),
    1
  )
  key = current
}
