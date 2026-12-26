/*
 * @Author: czy0729
 * @Date: 2025-05-02 05:37:12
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

const NO_SORT = []

function LeftList({
  source,
  variant,
  columns,
  hideExtra,
  searchable = true,
  text,
  filter,
  selected,
  isDimmed,
  onFilter,
  onChangeText,
  onSelect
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
    if (!filter || !source?.list?.length) return source

    return {
      ...source,
      list: source.list.filter(item => String(lv(item)) === filter)
    }
  }, [filter, source])

  const handleRenderItem = useCallback(
    (item: PickItem, cardWidth: number) => {
      if (variant === 'character') {
        return (
          <Item
            mode='character'
            type='ask'
            src={cover(item)}
            level={lv(item)}
            name={item.name}
            focus='stock'
            extra={`活股 ${formatNumber(item.state || 0, 0)} 股`}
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

      return (
        <Item
          width={cardWidth}
          type='ask'
          src={cover(item)}
          level={lv(item)}
          name={item.name}
          extra={hideExtra || !item.current ? undefined : `₵${formatNumber(item.current, 0)}`}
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
    [hideExtra, isDimmed, onSelect, selected?.id, variant]
  )

  return (
    <>
      <GrailToolBar
        style={styles.toolbar}
        variant='accent'
        data={NO_SORT}
        level={filter}
        levelMap={levelMap}
        onLevelSelect={onFilter}
        renderRight={
          searchable ? (
            <GrailSearchToggle
              expanded={searchOpen}
              value={text}
              placeholder={variant === 'character' ? '搜索角色' : '搜索圣殿'}
              onExpand={() => setSearchOpen(true)}
              onCollapse={() => setSearchOpen(false)}
              onChangeText={onChangeText}
            />
          ) : undefined
        }
      />
      <List
        variant={variant === 'character' ? 'row' : 'grid'}
        columns={columns}
        data={memoData}
        renderItem={handleRenderItem}
      />
    </>
  )
}

export default observer(LeftList)
