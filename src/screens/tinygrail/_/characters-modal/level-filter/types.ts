/*
 * @Author: czy0729
 * @Date: 2025-05-02 16:38:33
 * @Last Modified by:   czy0729
 * @Last Modified time: 2025-05-02 16:38:33
 */
import type { ListEmpty } from '@types'
import type { PickItem } from '../types'

export type Props = {
  source: ListEmpty<PickItem>
  value: string
  sortType?: 'price' | 'value' | ''
  onSelect: (title: string) => void
  onToggleSort?: (type: string) => void
}
