/*
 * @Author: czy0729
 * @Date: 2023-05-31 17:16:43
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-03-19 02:22:45
 */
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { stl } from '@utils'
import { Component } from '../component'
import { ErrorBoundary } from '../error-boundary'
import { Loading } from '../loading'
import './index.scss'

import type { Props as PageProps } from './types'
export type { PageProps }

export const Page = observer(
  ({
    style,
    loaded,
    loadingColor,
    backgroundColor,
    statusBar,
    children,
    ...other
  }: PageProps) => {
    const _style = stl(
      _.container.plain,
      backgroundColor === undefined ? undefined : { backgroundColor },
      style
    )

    return (
      <ErrorBoundary style={_style}>
        <Component id='component-page' style={_.flatten(_style)} {...other}>
          {loaded || loaded === undefined ? (
            children
          ) : (
            <Loading style={_style} color={loadingColor} />
          )}
        </Component>
      </ErrorBoundary>
    )
  }
)

export default Page
