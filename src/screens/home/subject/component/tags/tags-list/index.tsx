/*
 * @Author: czy0729
 * @Date: 2024-08-04 04:45:34
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-12 05:46:06
 *
 * 标签列表, 超过阈值折叠
 */
import { useCallback, useEffect, useState } from 'react'
import { observer } from 'mobx-react'
import { Flex, Iconfont, Touchable } from '@components'
import { _, useStore } from '@stores'
import { t } from '@utils/fetch'
import { MODEL_SUBJECT_TYPE } from '@constants'
import { TITLE_TAGS } from '../../../ds'
import Block from '../block'
import { exist, loadTyperankData } from '../utils'
import Item from './item'
import { EXPAND_NUM } from './ds'
import { memoStyles } from './styles'

import type { SubjectType } from '@types'
import type { Ctx } from '../../../types'
import type { Props } from './types'

function TagList({ showTyperank }: Props) {
  const { $, navigation } = useStore<Ctx>()

  const [expand, setExpand] = useState(false)
  const [loaded, setLoaded] = useState(false)

  const subjectTypeLabel = MODEL_SUBJECT_TYPE.getLabel<SubjectType>($.subjectType)

  const handleNavigate = useCallback(
    (name: string, isTyperank: boolean) => {
      const isExist = isTyperank && exist(subjectTypeLabel, name)
      const to = isExist ? 'Typerank' : 'Tag'
      if (isExist) {
        navigation.push('Typerank', {
          type: subjectTypeLabel,
          tag: name,
          subjectId: $.subjectId
        })
      } else {
        navigation.push('Tag', {
          type: subjectTypeLabel,
          tag: name
        })
      }

      t('条目.跳转', {
        from: TITLE_TAGS,
        subjectId: $.subjectId,
        to
      })
    },
    [navigation, subjectTypeLabel, $.subjectId]
  )

  const handleExpand = useCallback(() => setExpand(true), [])

  useEffect(() => {
    if (!showTyperank) return

    let mounted = true
    async function init() {
      setLoaded(false)
      await loadTyperankData($.subjectTypeValue)
      if (mounted) setLoaded(true)
    }
    init()

    return () => {
      mounted = false
    }
  }, [showTyperank, $.subjectTypeValue])

  const styles = memoStyles()
  const tags = expand ? $.tags : $.tags.slice(0, EXPAND_NUM)

  return (
    <>
      {tags.map(({ name, count, meta }) => (
        <Item
          key={name}
          name={name}
          count={count}
          meta={meta}
          isSelected={$.collection?.tag?.includes?.(name)}
          showTyperank={showTyperank}
          loaded={loaded}
          style={styles.item}
          selectedStyle={styles.selected}
          metaStyle={styles.meta}
          onNavigate={handleNavigate}
        />
      ))}

      {!expand && $.tags.length > EXPAND_NUM && (
        <Touchable animate scale={0.9} onPress={handleExpand}>
          <Flex style={styles.item}>
            <Iconfont name='md-more-horiz' size={16} color={_.colorSub} />
          </Flex>
        </Touchable>
      )}

      <Block path='Anime' tags={$.animeTags} />
      <Block path='Game' tags={$.gameTags} />
      <Block path='Manga' tags={$.mangaTags} />
      <Block path='Wenku' tags={$.wenkuTags} />
    </>
  )
}

export default observer(TagList)
