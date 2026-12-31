/*
 * @Author: czy0729
 * @Date: 2023-06-08 23:44:34
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 22:06:44
 */
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { stl } from '@utils'
import { Bgm } from '../bgm'
import { BGM_MAP } from './ds'
import { styles } from './styles'

export { BGM_MAP }
export {
  BGM_MAP_CATFISH_BLAKE,
  BGM_MAP_CATFISH_DESC,
  BGM_MAP_CATFISH_MUSUME,
  BGM_MAP_CINNAMOR,
  BGM_MAP_DSM,
  BGM_MAP_VICKSCARLET,
  BGM_MAP_WUHANG
} from './ds'
export { getBgmCatfishSerial, getBgmIndex, getBgmMiddleFrame, getBgmFontFamily } from './utils'

import type { ViewStyle } from '@types'
import type { Props as BgmTextProps } from './types'

export type { BgmTextProps }

export const BgmText = observer(
  ({ style, index = 0, size = 14, lineHeight, children, ...other }: BgmTextProps) => {
    const lineHeightValue =
      lineHeight === undefined
        ? undefined
        : lineHeight <= 2
        ? lineHeight * size
        : lineHeight * _.lineHeightRatio

    const _style = stl(
      styles.text,
      lineHeightValue !== undefined ? { lineHeight: lineHeightValue } : undefined,
      style
    )

    return (
      <>
        {!!index && <Bgm style={_style as ViewStyle} index={index} {...other} />}
        {children}
      </>
    )
  }
)

export default BgmText
