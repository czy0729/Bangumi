/*
 * @Author: czy0729
 * @Date: 2020-11-19 10:51:04
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-15 20:26:57
 */
import { observer } from 'mobx-react'
import { _, subjectStore, systemStore } from '@stores'
import { cnjp, HTMLDecode } from '@utils'
import { useNavigation } from '@utils/hooks'
import CoverXs from './cover-xs'

import type { Props } from './types'

function CoverXsWrap({ title, avatar, data }: Props) {
  const navigation = useNavigation()

  if (!data.cover) return null

  const subjectId = data.id
  const cn = subjectStore.cn(subjectId)
  const jp = subjectStore.jp(subjectId) || data.name

  return (
    <CoverXs
      navigation={navigation}
      imageWidth={Math.floor(_.windowSm.contentWidth * 0.2)}
      avatarRound={systemStore.setting.avatarRound}
      hiRes={systemStore.setting.discoveryHiRes}
      title={title}
      avatar={avatar}
      subjectId={subjectId}
      cover={data.cover}
      cn={cn}
      jp={jp}
      name={HTMLDecode(cnjp(cn, jp))}
      userId={data.userId}
      userName={data.userName}
    />
  )
}

export default observer(CoverXsWrap)
