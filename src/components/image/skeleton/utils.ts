/*
 * @Author: czy0729
 * @Date: 2026-12-18 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-18 00:00:00
 */
import type { Props, SkeletonEnabledOptions } from './types'

export function getUriKey(uri: Props['uri']): string {
  return uri ? String(uri) : ''
}

export function isSkeletonEnabled(options: SkeletonEnabledOptions): boolean {
  const {
    uriKey,
    hasLayout,
    inViewVisible,
    loaded,
    textOnly,
    placeholder,
    web,
    imageSkeleton,
    cached
  } = options

  return (
    !!uriKey &&
    hasLayout &&
    inViewVisible &&
    !loaded &&
    !textOnly &&
    !!placeholder &&
    !web &&
    imageSkeleton &&
    !cached
  )
}
