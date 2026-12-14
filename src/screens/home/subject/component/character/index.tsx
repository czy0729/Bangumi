/*
 * @Author: czy0729
 * @Date: 2019-03-26 00:54:51
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-08-25 05:10:58
 */
import { Suspense } from 'react'
import { observer } from 'mobx-react'
import { Component } from '@components'
import { useStore } from '@stores'
import { TITLE_CHARACTER } from '../../ds'
import BlockAnchor from '../block-anchor'
import Split from '../split'
import Character from './character'

/** 区块上间距 */
const CHARACTER_STYLE = { marginTop: 28 } as const

import type { Ctx } from '../../types'
import type { Props } from './types'

function CharacterWrap({ onBlockRef }: Props) {
  const { $, navigation } = useStore<Ctx>()

  if (!$.showCharacter[1]) return null

  return (
    <Suspense fallback={null}>
      <Component id='screen-subject-character'>
        <BlockAnchor title={TITLE_CHARACTER} onBlockRef={onBlockRef} />
        <Character
          navigation={navigation}
          showCharacter={$.showCharacter[0]}
          subjectId={$.subjectId}
          crt={$.crt}
          crtCounts={$.subjectFormHTML.crtCounts}
          subjectName={$.cn}
        />
        <Split style={CHARACTER_STYLE} />
      </Component>
    </Suspense>
  )
}

export default observer(CharacterWrap)
