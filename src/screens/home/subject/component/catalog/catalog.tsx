/*
 * @Author: czy0729
 * @Date: 2020-10-28 15:10:21
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-06-07 20:36:33
 */
import { useMemo } from 'react'
import { Heatmap, ScrollViewHorizontal } from '@components'
import { InView, PreventTouchPlaceholder } from '@_'
import { _ } from '@stores'
import { stl } from '@utils'
import { memo } from '@utils/decorators'
import { t } from '@utils/fetch'
import { useHorizontalLazy, useStableFn } from '@utils/hooks'
import { TITLE_CATALOG } from '../../ds'
import BlockTitle from '../block-title'
import IconMore from '../icon/more'
import Item from './item'
import { COMPONENT_MAIN, DEFAULT_PROPS } from './ds'

const Catalog = memo(
  ({ navigation, styles, showCatalog = true, catalog, subjectId = 0, name }) => {
    const { list, onScroll } = useHorizontalLazy(catalog)

    const handleMore = useStableFn(() => {
      navigation.push('SubjectCatalogs', { subjectId, name })
      t('条目.跳转', { to: 'SubjectCatalogs', from: '目录', subjectId })
    })
    const elRight = useMemo(
      () => (showCatalog ? <IconMore onMore={handleMore} /> : null),
      [handleMore, showCatalog]
    )

    return (
      <InView keepMounted style={stl(styles.container, !showCatalog && _.short)}>
        <BlockTitle
          layoutKey='showCatalog'
          style={_.container.wind}
          right={elRight}
          icon={!showCatalog && 'md-navigate-next'}
          splitStyles
        >
          {TITLE_CATALOG}
        </BlockTitle>

        {showCatalog && (
          <>
            <ScrollViewHorizontal
              style={styles.scroll}
              contentContainerStyle={styles.contentContainerStyle}
              onScroll={onScroll}
              onMore={handleMore}
            >
              {list.map(item => (
                <Item key={item.id} item={item} />
              ))}
              <Heatmap id='条目.跳转' from='条目' />
            </ScrollViewHorizontal>
            <Heatmap id='条目.跳转' from='目录' />
          </>
        )}
        <PreventTouchPlaceholder />
      </InView>
    )
  },
  DEFAULT_PROPS,
  COMPONENT_MAIN,
  props => ({
    ...props,

    /** 目录数据每次请求都不一样, 此数据非重要数据, 使判断只认数组长度, 减少重渲染次数 */
    catalog: props.catalog?.length
  })
)

export default Catalog
