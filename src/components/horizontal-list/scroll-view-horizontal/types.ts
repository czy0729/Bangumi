/*
 * @Author: czy0729
 * @Date: 2026-08-19 08:01:12
 * @Last Modified by:   czy0729
 * @Last Modified time: 2026-08-19 08:01:12
 */
import type { ScrollViewProps } from '../../scroll-view'
import type { Props as ListProps } from '../types'

/** 横向滚动容器属性（horizontal 已内置） */
export type Props = Omit<ScrollViewProps, 'horizontal'> & Pick<ListProps, 'onMore'>

export type PullMoreProps = ScrollViewProps & Required<Pick<ListProps, 'onMore'>>
