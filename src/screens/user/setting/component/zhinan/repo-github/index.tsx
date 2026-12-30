/*
 * @Author: czy0729
 * @Date: 2024-04-26 04:59:51
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 07:33:44
 */
import { observer } from 'mobx-react'
import { Heatmap } from '@components'
import { ItemSetting } from '@_'
import { appNavigate } from '@utils'
import { GITHUB_PROJECT } from '@constants'
import { IconGithub } from '../../icons'
import { TEXTS } from '../ds'

import type { WithFilterProps } from '../../../types'

/** Github */
function RepoGithub({ filter }: WithFilterProps) {
  return (
    <ItemSetting
      icon={<IconGithub />}
      arrow
      arrowIcon='md-open-in-new'
      highlight
      filter={filter}
      onPress={() => {
        appNavigate(GITHUB_PROJECT, undefined, undefined, {
          id: '设置.跳转'
        })
      }}
      {...TEXTS.github}
    >
      <Heatmap id='设置.跳转' to='WebBrowser' alias='浏览器' />
    </ItemSetting>
  )
}

export default observer(RepoGithub)
