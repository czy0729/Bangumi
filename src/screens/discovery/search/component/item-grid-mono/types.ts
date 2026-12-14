/*
 * @Author: czy0729
 * @Date: 2026-12-14 08:05:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 08:05:00
 *
 * 搜索人物网格布局条目属性
 */
import type { ItemSearchProps } from '@_'
import type { Props as ItemProps } from '../item/types'

export type Props = ItemProps & Pick<ItemSearchProps, 'highlight' | 'highlightSplit'>
