/*
 * @Author: czy0729
 * @Date: 2025-10-25 15:32:50
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 */
import type { Override } from '@types'
import type { StaticProps } from '../types'

export type Props = Override<
  Pick<
    StaticProps,
    | 'transparent'
    | 'title'
    | 'headerTitleText'
    | 'color'
    | 'onBackPress'
    | 'headerTitleAlign'
    | 'headerTitleStyle'
    | 'headerTitleSize'
    | 'headerTitlePrepend'
    | 'headerTitleAppend'
    | 'headerTitleTextStyle'
    | 'headerRight'
  >,
  {
    style: StaticProps['backgroundStyle']
  }
>
