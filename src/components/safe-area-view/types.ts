/*
 * @Author: czy0729
 * @Date: 2027-01-01
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01
 */
import type { ViewProps } from 'react-native'
import type { Edge } from '@utils/thirdParty/safe-area'

export type Props = ViewProps & {
  /** 留出安全区的方向，默认四边 */
  edges?: readonly Edge[]

  /** 原生 Modal 独立窗口 */
  modal?: boolean
}
