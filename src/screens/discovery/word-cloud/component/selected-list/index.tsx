/*
 * @Author: czy0729
 * @Date: 2024-09-27 03:37:41
 * @Last Modified by: czy0729
 * @Last Modified time: 2025-11-29 17:56:14
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { ActionSheet, Avatar } from '@components'
import { _, useStore } from '@stores'
import { stl } from '@utils'
import { t } from '@utils/fetch'
import Comments from './comments'
import Subjects from './subjects'

import type { ReactNode } from '@types'
import type { Ctx } from '../../types'

function SelectedList() {
  const { $, navigation } = useStore<Ctx>()

  const isCollection = !!$.userId
  let titleLeft: ReactNode
  let handleTitle: () => void
  if (isCollection) {
    if ($.state.cutType === '标签') {
      handleTitle = () => {
        navigation.push('Tag', {
          type: $.state.subjectType,
          tag: $.state.title
        })

        t('词云.跳转', {
          to: 'Tag',
          type: $.state.subjectType,
          tag: $.state.title
        })
      }
    } else if ($.selectedMono) {
      const { image, id, actorId, name, nameJP } = $.selectedMono
      handleTitle = () => {
        const monoId = `person/${actorId || id}` as const
        navigation.push('Mono', {
          monoId,
          _name: name,
          _jp: nameJP,
          _image: image
        })

        t('词云.跳转', {
          to: 'Mono',
          monoId
        })
      }
      if (image && typeof image === 'string') {
        titleLeft = (
          <View style={stl(_.ml._sm, _.mr.sm)}>
            <Avatar
              src={image}
              size={24}
              radius={3}
              skeleton={false}
              placeholder={false}
              onPress={handleTitle}
            />
          </View>
        )
      }
    }
  }

  const length = isCollection ? $.selectedSubjects.length : $.selectedComment.length

  return (
    <ActionSheet
      size='large'
      show={$.state.show}
      title={`${$.state.title} (${length})`}
      titleLeft={titleLeft}
      scrollEnabled={false}
      usePortal={false}
      onTitlePress={handleTitle}
      onClose={$.onClose}
    >
      {isCollection ? <Subjects /> : <Comments />}
    </ActionSheet>
  )
}

export default observer(SelectedList)
