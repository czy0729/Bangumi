/*
 * @Author: czy0729
 * @Date: 2024-03-10 03:40:51
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-24 00:00:00
 */
import { observer } from 'mobx-react'
import { HeaderV2 } from '@components'
import { _ } from '@stores'
import Label from '../component/label'
import { HM } from './ds'

function Header() {
  return (
    <HeaderV2
      title='通天塔'
      backgroundStyle={_.container.tinygrail}
      hm={HM}
      headerRight={() => <Label />}
    />
  )
}

export default observer(Header)
