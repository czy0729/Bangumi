/*
 * @Author: czy0729
 * @Date: 2026-03-28 23:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-04-02 06:46:08
 */
import { useCallback } from 'react'
import { observer } from 'mobx-react'
import { rakuenStore } from '@stores'
import { info } from '@utils'
import { useActive } from '@utils/hooks'
import { BGM_MAP_CATFISH_DESC, BgmText, getBgmCatfishSerial } from '../../bgm-text'

import type { BgmTextProps } from '../../bgm-text'

function EmojiText({ style, index, children, ...other }: BgmTextProps) {
  const active = useActive()

  const value = Number(index)
  const serial = getBgmCatfishSerial(value)

  const handleLongPress = useCallback(() => {
    const desc = serial === undefined ? undefined : BGM_MAP_CATFISH_DESC[serial]
    if (desc) info(desc)
  }, [serial])

  return (
    <BgmText
      style={style}
      index={index}
      animated={rakuenStore.setting.bigEmojiAnimated && active}
      {...other}
      onLongPress={serial === undefined ? undefined : handleLongPress}
    />
  )
}

export default observer(EmojiText)
