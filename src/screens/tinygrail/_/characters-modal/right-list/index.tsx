/*
 * @Author: czy0729
 * @Date: 2025-05-02 17:28:51
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 08:35:00
 */
import { useCallback, useMemo, useState } from 'react'
import { observer } from 'mobx-react'
import { formatNumber } from '@utils'
import { GrailSearchToggle, GrailToolBar } from '@tinygrail/ui'
import Item from '../item'
import List from '../list'
import { cover, lv } from '../utils'
import { styles } from './styles'

import type { PickItem } from '../types'
import type { Props } from './types'

const SORT_DATA = [
  { label: '价格', value: 'price' },
  { label: '性价比', value: 'value' }
] as const

const NO_SORT = []

function RightList({
  source,
  variant,
  characterFocus = 'dividend',
  searchable = true,
  text,
  filter,
  selected,
  isDimmed,
  sortType,
  onFilter,
  onChangeText,
  onSelect,
  onSubmitEditing,
  onToggleSort
}: Props) {
  const [searchOpen, setSearchOpen] = useState(false)

  const levelMap = useMemo(() => {
    const map: Record<string, number> = {}
    try {
      ;(source?.list || []).forEach(item => {
        const level = String(lv(item))
        map[level] = (map[level] || 0) + 1
      })
    } catch {}
    return map
  }, [source])

  const memoData = useMemo(() => {
    if (!source?.list?.length) return source

    let list = filter ? source.list.filter(item => String(lv(item)) === filter) : source.list
    if (sortType === 'price') {
      list = [...list].sort((a, b) => (b.current || 0) - (a.current || 0))
    } else if (sortType === 'value') {
      list = [...list].sort(
        (a, b) => (b.current || 0) / (lv(b) || 1) - (a.current || 0) / (lv(a) || 1)
      )
    }

    return { ...source, list }
  }, [filter, sortType, source])

  const handleRenderItem = useCallback(
    (item: PickItem, cardWidth: number) => {
      if (variant === 'character') {
        return (
          <Item
            mode='character'
            type='bid'
            src={cover(item)}
            level={lv(item)}
            name={item.name}
            focus={
              characterFocus === 'starForce'
                ? 'starForce'
                : characterFocus === 'fantasy'
                ? 'stock'
                : 'dividend'
            }
            extra={
              characterFocus === 'fantasy'
                ? `幻想乡 ${formatNumber(item.userAmount || 0, 0)} 股`
                : undefined
            }
            assets={item.assets}
            sacrifices={item.sacrifices}
            selected={selected?.id === item.id}
            dimmed={!!isDimmed?.(item)}
            refine={item.refine}
            item={item}
            onPress={onSelect}
          />
        )
      }

      const gap = (item.sacrifices || 0) - (item.assets || 0)
      return (
        <Item
          width={cardWidth}
          type='bid'
          src={cover(item)}
          level={lv(item)}
          name={item.name}
          extra={gap > 0 ? `缺 ${formatNumber(gap, 0)}` : undefined}
          assets={item.assets}
          sacrifices={item.sacrifices}
          selected={selected?.id === item.id}
          dimmed={!!isDimmed?.(item)}
          refine={item.refine}
          item={item}
          onPress={onSelect}
        />
      )
    },
    [characterFocus, isDimmed, onSelect, selected?.id, variant]
  )

  return (
    <>
      <GrailToolBar
        style={styles.toolbar}
        variant='accent'
        data={searchable && (searchOpen || !!text) ? NO_SORT : SORT_DATA}
        level={filter}
        levelMap={levelMap}
        sort={sortType || ''}
        direction={sortType ? 'down' : ''}
        sortInMenu
        onLevelSelect={onFilter}
        onSortPress={onToggleSort}
        renderRight={
          searchable ? (
            <GrailSearchToggle
              expanded={searchOpen}
              value={text}
              placeholder={variant === 'character' ? '搜索角色/ID' : '搜索圣殿'}
              onExpand={() => setSearchOpen(true)}
              onCollapse={() => setSearchOpen(false)}
              onChangeText={onChangeText}
              onSubmitEditing={onSubmitEditing}
            />
          ) : undefined
        }
      />
      <List
        variant={variant === 'character' ? 'row' : 'grid'}
        data={memoData}
        renderItem={handleRenderItem}
      />
    </>
  )
}

export default observer(RightList)
