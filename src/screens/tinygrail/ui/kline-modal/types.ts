/*
 * @Author: czy0729
 * @Date: 2026-12-27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 */
import type { ModalProps } from '@components'
import type { Id, TinygrailKlineItem } from '@types'
import type { Props as HeaderIconProps } from '../header-icon/types'

export type Props = Pick<ModalProps, 'visible' | 'onClose'> & {
  /** 角色 ID */
  id: Id
  /** 角色名 */
  name?: string
}

export type ButtonProps = Pick<Props, 'id' | 'name'> &
  Pick<HeaderIconProps, 'last'> & {
    /** 打开弹窗 */
    onOpen?: () => void
  }

export type LabelBackgroundProps = {
  /** 指标标签底色 */
  color: string
}

export type ChartProps = {
  /** 按日期升序的日 K */
  data: TinygrailKlineItem[]
}
