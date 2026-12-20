/*
 * @Author: czy0729
 * @Date: 2026-12-20 12:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 圣殿对战战绩与胜率榜
 */
import { useState } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Iconfont, Loading, Modal, Popover, SafeAreaBottom, Text, Touchable } from '@components'
import { _ } from '@stores'
import TinygrailScrollView from '@tinygrail/_/scroll-view'
import { DUEL_RANKING_MIN_GAMES, DUEL_RANKING_PAGE_SIZE } from '../../utils'
import { useArchive } from './hooks'
import RankRow from './rank-row'
import RecordRow from './record-row'
import Summary from './summary'
import { DAYS, HINTS, MODES, TABS } from './ds'
import { memoStyles } from './styles'

import type { Props } from './types'

function TinygrailDuelArchive({ initialTab, playerId }: Props) {
  const styles = memoStyles()
  const [rules, setRules] = useState(false)
  const {
    tab,
    online,
    period,
    operation,
    page,
    more,
    records,
    rows,
    loading,
    error,
    selectTab,
    selectDays,
    selectMode,
    setPage,
    retry
  } = useArchive(initialTab)
  const empty = tab === 'history' ? !records.length : !rows.length
  return (
    <SafeAreaBottom style={styles.wrap} type='paddingBottom'>
      <View style={styles.tabs}>
        {TABS.map(([key, label]) => (
          <Touchable key={key} style={styles.tab} onPress={() => selectTab(key)}>
            <Text
              type={tab === key ? 'tinygrailPlain' : 'tinygrailText'}
              size={14}
              bold={tab === key}
            >
              {label}
            </Text>
            {tab === key && <View style={styles.indicator} />}
          </Touchable>
        ))}
      </View>
      <View style={styles.filters}>
        <Popover data={DAYS} value={DAYS[period]} activateOn='tap' onSelect={selectDays}>
          <View style={styles.filter}>
            <Text type='tinygrailPlain' size={13}>
              {DAYS[period]}
            </Text>
            <Iconfont name='md-keyboard-arrow-down' size={16} color={_.colorTinygrailText} />
          </View>
        </Popover>
        <Popover data={MODES} value={MODES[operation]} activateOn='tap' onSelect={selectMode}>
          <View style={styles.filter}>
            <Text type='tinygrailPlain' size={13}>
              {MODES[operation]}
            </Text>
            <Iconfont name='md-keyboard-arrow-down' size={16} color={_.colorTinygrailText} />
          </View>
        </Popover>
        <Touchable style={styles.rules} onPress={() => setRules(true)}>
          <Text type='tinygrailText' size={12}>
            {online ? '上榜规则' : '统计说明'}
          </Text>
        </Touchable>
      </View>
      {loading ? (
        <Loading style={_.container.flex} color={_.colorTinygrailText} />
      ) : (
        <TinygrailScrollView
          key={`${tab}-${period}-${operation}-${page}`}
          contentContainerStyle={styles.content}
        >
          {error ? (
            <View style={styles.state}>
              <Text type='tinygrailText' size={13} align='center'>
                {error}
              </Text>
              <Touchable style={styles.filter} onPress={retry}>
                <Text style={styles.link} size={14} bold>
                  重新加载
                </Text>
              </Touchable>
            </View>
          ) : empty ? (
            <Text style={styles.state} type='tinygrailText' size={13} align='center'>
              {online
                ? `当前筛选下暂无满 ${DUEL_RANKING_MIN_GAMES} 场的记录`
                : '当前筛选下没有对局'}
            </Text>
          ) : (
            <>
              {!online && <Summary records={records} />}
              {tab === 'history'
                ? records.map((item, index) => (
                    <RecordRow key={item.id || `${item.time}-${index}`} item={item} />
                  ))
                : rows.map((entry, index) => (
                    <RankRow
                      key={`${entry.player?.Id || entry.hero?.Player?.Id}-${
                        entry.hero?.Id
                      }-${index}`}
                      rank={index + 1 + page * DUEL_RANKING_PAGE_SIZE}
                      entry={entry}
                      playerId={playerId}
                    />
                  ))}
            </>
          )}
          {online && (page > 0 || (more && !error)) && (
            <View style={styles.pager}>
              {page > 0 && (
                <Touchable style={styles.filter} onPress={() => setPage(page - 1)}>
                  <Text style={styles.link} size={14}>
                    上一页
                  </Text>
                </Touchable>
              )}
              <Text type='tinygrailText' size={12}>
                第 {page + 1} 页
              </Text>
              {more && !error && (
                <Touchable style={styles.filter} onPress={() => setPage(page + 1)}>
                  <Text style={styles.link} size={14}>
                    下一页
                  </Text>
                </Touchable>
              )}
            </View>
          )}
        </TinygrailScrollView>
      )}
      <Modal
        visible={rules}
        title={online ? '上榜规则' : '统计说明'}
        type='tinygrailPlain'
        style={styles.modal}
        onClose={() => setRules(false)}
      >
        <Text style={styles.description} type='tinygrailPlain' size={14}>
          {HINTS[tab]}
        </Text>
      </Modal>
    </SafeAreaBottom>
  )
}

export default observer(TinygrailDuelArchive)
