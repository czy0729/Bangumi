/*
 * @Author: czy0729
 * @Date: 2019-03-26 00:54:51
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 01:23:56
 */
import { useMemo } from 'react'
import { Heatmap, HorizontalList } from '@components'
import { InView } from '@_'
import { _ } from '@stores'
import { desc, stl } from '@utils'
import { memo } from '@utils/decorators'
import { t } from '@utils/fetch'
import { useStableFn } from '@utils/hooks'
import { FROZEN_OBJECT, HOST_BGM_STATIC } from '@constants'
import { TITLE_CHARACTER } from '../../ds'
import IconMore from '../icon/more'
import BlockTitle from '../block-title'
import { getSortValue } from './utils'
import { COMPONENT_MAIN, DEFAULT_PROPS } from './ds'
import { styles } from './styles'

import type { Crt } from '../../types'

const Character = memo(
  ({
    navigation,
    showCharacter = true,
    subjectId = 0,
    crt,
    crtCounts = FROZEN_OBJECT as Record<string, number>,
    subjectName
  }) => {
    // 处理角色图片，避免重复逻辑
    const processedCrt = useMemo(
      () =>
        (crt || [])
          .map(item => {
            try {
              let image = item?.image || ''
              if (typeof image === 'string' && image.includes('/r/')) {
                const parts = image.split('/l/')
                image = parts[1] ? `${HOST_BGM_STATIC}/pic/crt/g/${parts[1]}` : image
              }
              return { ...item, image }
            } catch {
              return item
            }
          })
          .sort((a, b) => desc(getSortValue(a), getSortValue(b))),
      [crt]
    )

    const handleMore = useStableFn(() => {
      navigation.push('Characters', { subjectId, name: subjectName })
      t('条目.跳转', { to: 'Characters', from: TITLE_CHARACTER, subjectId })
    })
    const elRight = useMemo(
      () => (showCharacter ? <IconMore onMore={handleMore} /> : null),
      [handleMore, showCharacter]
    )

    const handleNavigate = useStableFn(({ id, name, nameJP, _image }: Crt) => {
      navigation.push('Mono', {
        monoId: `character/${id}`,
        _name: name,
        _jp: nameJP,
        _image,
        _count: crtCounts[id] || 0,
        _subjectName: subjectName
      })

      t('条目.跳转', {
        to: 'Mono',
        from: TITLE_CHARACTER,
        subjectId
      })
    })

    const handleSubPress = useStableFn(({ actorId, desc }: Crt) => {
      navigation.push('Mono', {
        monoId: `person/${actorId}`,
        _name: desc
      })

      t('条目.跳转', {
        to: 'Mono',
        from: TITLE_CHARACTER,
        subjectId
      })
    })

    return (
      <InView keepMounted style={stl(styles.container, !showCharacter && styles.containerNotShow)}>
        <BlockTitle
          layoutKey='showCharacter'
          style={_.container.wind}
          right={elRight}
          icon={!showCharacter && 'md-navigate-next'}
          splitStyles
        >
          {TITLE_CHARACTER}
        </BlockTitle>

        {showCharacter && (
          <>
            <HorizontalList
              style={_.mt.md}
              contentContainerStyle={_.container.wind}
              data={processedCrt}
              counts={crtCounts}
              typeCn='角色'
              initialRenderNums={_.device(Math.floor(_.window.contentWidth / 56) + 1, 8)}
              onMore={handleMore}
              onPress={handleNavigate}
              onSubPress={handleSubPress}
            />
            <Heatmap id='条目.跳转' from={TITLE_CHARACTER} />
          </>
        )}
      </InView>
    )
  },
  DEFAULT_PROPS,
  COMPONENT_MAIN
)

export default Character
