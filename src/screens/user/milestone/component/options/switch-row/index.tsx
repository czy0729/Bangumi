/*
 * @Author: czy0729
 * @Date: 2026-08-29 04:55:22
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-02 06:25:58
 *
 * 开关设置行
 */
import { observer } from 'mobx-react'
import { Switch } from '@components'
import { ItemSetting } from '@_'
import { styles } from './styles'

import type { Props } from './types'

/** 开关设置行 */
function SwitchRow({ hd, information, checked, onChange, testID, style }: Props) {
  return (
    <ItemSetting
      style={style}
      hd={hd}
      information={information}
      ft={
        <Switch
          style={styles.switch}
          accessibilityLabel={hd}
          testID={testID}
          checked={checked}
          onChange={onChange}
        />
      }
    />
  )
}

export default observer(SwitchRow)
