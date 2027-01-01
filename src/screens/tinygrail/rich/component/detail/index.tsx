/*
 * @Author: czy0729
 * @Date: 2026-12-25 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 01:20:00
 *
 * 番市首富计算明细与排名规则弹窗
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { Modal, ScrollView, View } from 'react-native'
import { observer } from 'mobx-react'
import { Text } from '@components'
import { SafeAreaView } from '@components/safe-area-view'
import { useStore, userStore } from '@stores'
import { t } from '@utils/fetch'
import TinygrailAvatar from '@tinygrail/_/avatar'
import {
  GrailChip,
  GrailDivider,
  GrailFoldCard,
  GrailNavigation,
  GrailWealthBar,
  ROW_AVATAR_SIZE
} from '@tinygrail/ui'
import { formatUpdated, fullAmount, wealthParts } from '../../utils'
import { DETAIL_TABS } from '../../ds'
import { EVENT } from '../item/ds'
import Rules from './rules'
import LotsPanel from './lots'
import PartRow from './part-row'
import { memoStyles } from './styles'

import type { ReactNode } from 'react'
import type { UserId } from '@types'
import type { Ctx } from '../../types'
import type { LotsKind, LotsState } from './types'

const FUND_ITEMS: { key: 'bids' | 'ico' | 'auctions'; label: string }[] = [
  { key: 'bids', label: '买入委托' },
  { key: 'ico', label: '进行中的 ICO' },
  { key: 'auctions', label: '本周竞拍' }
]

function Detail() {
  const { $, navigation } = useStore<Ctx>()
  const styles = memoStyles()
  const { detail, rulesVisible } = $.state
  const [fundsOpen, setFundsOpen] = useState(false)
  const [lots, setLots] = useState<LotsState | null>(null)
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})
  const detailKey = detail ? `${detail.item.userId}-${detail.mode}-${detail.updated}` : ''
  const detailIsMe = !!(
    detail &&
    userStore.myId &&
    String(userStore.myId) === String(detail.item.userId)
  )
  const detailKeyRef = useRef(detailKey)
  detailKeyRef.current = detailKey
  const lotsRequestRef = useRef(0)

  const loadLots = useCallback(
    async (kind: LotsKind, page: number) => {
      const key = detailKeyRef.current
      const requestId = ++lotsRequestRef.current
      setLots({
        kind,
        page,
        loading: true,
        data: null,
        error: false
      })
      const data = await $.fetchWealthLots(kind, page)
      if (requestId !== lotsRequestRef.current || detailKeyRef.current !== key) return
      setLots({
        kind,
        page,
        loading: false,
        data,
        error: !data
      })
    },
    [$]
  )

  useEffect(() => {
    setFundsOpen(false)
    setCollapsed({})
    lotsRequestRef.current += 1
    if (detailIsMe) {
      loadLots('stocks', 1)
      return
    }
    setLots(null)
  }, [detailKey, detailIsMe, loadLots])

  const toggleSection = (key: string) => {
    setCollapsed(prev => ({
      ...prev,
      [key]: !prev[key]
    }))
  }

  const toggleLots = (kind: LotsKind) => {
    if (lots && lots.kind === kind) {
      lotsRequestRef.current += 1
      setLots(null)
      return
    }
    loadLots(kind, 1)
  }

  if (!detail && !rulesVisible) return null

  const rulesMode = rulesVisible || !!detail?.rules
  const navSections: readonly string[] = detail ? DETAIL_TABS : [DETAIL_TABS[1]]
  const handleBack = () => {
    if (rulesVisible) {
      $.closeRules()
      return
    }
    if (detail?.rules) {
      $.backDetail()
      return
    }
    $.closeDetail()
  }

  const handleNavSelect = (section: string) => {
    if (section === '规则') {
      if (detail) $.showDetailRules()
      else $.showRules()
      return
    }
    if (rulesVisible) $.closeRules()
    else if (detail?.rules) $.backDetail()
  }

  const handleOpenProfile = (userId: UserId, nickname: string) => {
    $.closeDetail()
    navigation.push('TinygrailTree', {
      userName: String(userId),
      name: nickname
    })
    t('番市首富.跳转', {
      to: 'TinygrailTree',
      userId
    })
  }

  const renderAssets = () => {
    if (!detail) return null
    const { item } = detail
    const isMe = detailIsMe
    const parts = wealthParts('assets', item)
    return (
      <GrailFoldCard
        title='总资产'
        summary={`资产排名 ${item.assetRank > 0 ? `第 ${item.assetRank} 名` : '未上榜'}`}
        expanded={!collapsed.assets}
        onPress={() => toggleSection('assets')}
      >
        <Text style={styles.big} size={22} lineHeight={28} bold numberOfLines={1}>
          ₵{fullAmount(item.assets)}
        </Text>
        <GrailWealthBar
          parts={parts.map(part => ({ key: part.key, value: part.value, color: part.color }))}
          total={item.assets}
          size='lg'
        />
        <Text style={styles.desc} size={11} lineHeight={18}>
          按参考价汇总，分项显示或有尾差
        </Text>
        <View style={styles.parts}>
          {parts.map(part => {
            const isLock = part.key === 'lock'
            const lotsKind: LotsKind | null =
              part.key === 'stock' ? 'stocks' : part.key === 'temple' ? 'temples' : null
            const open = isLock ? fundsOpen : lotsKind ? lots?.kind === lotsKind : false
            const onPress =
              isMe && isLock
                ? () => setFundsOpen(value => !value)
                : isMe && lotsKind
                  ? () => toggleLots(lotsKind)
                  : undefined
            return (
              <View key={part.key} style={styles.partWrap}>
                <PartRow
                  part={part}
                  total={item.assets}
                  open={open}
                  expandable={!!onPress}
                  onPress={onPress}
                />
                {isMe && isLock && fundsOpen && (
                  <View style={styles.expandBody}>
                    {detail.funds ? (
                      FUND_ITEMS.map(fund => (
                        <View key={fund.key} style={styles.fundRow}>
                          <Text style={styles.desc} size={12} lineHeight={20}>
                            {fund.label}
                          </Text>
                          <Text style={styles.fundValue} size={13} lineHeight={20} numberOfLines={1}>
                            ₵{fullAmount(detail.funds?.[fund.key] || 0)}
                          </Text>
                        </View>
                      ))
                    ) : (
                      <Text style={styles.desc} size={12} lineHeight={20}>
                        暂无冻结资金明细
                      </Text>
                    )}
                  </View>
                )}
                {isMe && lotsKind && lots?.kind === lotsKind && lots && (
                  <View style={styles.expandBody}>
                    <LotsPanel
                      kind={lotsKind}
                      lots={lots}
                      updated={detail.updated}
                      owner={item.userId}
                      onLoad={loadLots}
                      onReloadBoard={() => $.reloadWealth(detail.mode)}
                    />
                  </View>
                )}
              </View>
            )
          })}
        </View>
      </GrailFoldCard>
    )
  }

  const renderDividend = () => {
    if (!detail) return null
    const { item } = detail
    const parts = wealthParts('dividend', item)
    return (
      <GrailFoldCard
        title='税前周股息'
        summary={`股息排名 ${item.dividendRank > 0 ? `第 ${item.dividendRank} 名` : '未上榜'}`}
        expanded={!collapsed.dividend}
        onPress={() => toggleSection('dividend')}
      >
        <Text style={styles.big} size={22} lineHeight={28} bold numberOfLines={1}>
          ₵{fullAmount(item.share)}
        </Text>
        <GrailWealthBar
          parts={parts.map(part => ({ key: part.key, value: part.value, color: part.color }))}
          total={item.share}
          size='lg'
        />
        <Text style={styles.desc} size={11} lineHeight={18}>
          预计收入不计入总资产
        </Text>
        <View style={styles.parts}>
          {parts.map(part => (
            <PartRow key={part.key} part={part} total={item.share} />
          ))}
        </View>
        <View style={styles.taxStrip}>
          <View style={styles.taxItem}>
            <Text style={styles.desc} size={11} lineHeight={16}>
              预计所得税
            </Text>
            <Text style={styles.taxValue} size={13} lineHeight={20} bold numberOfLines={1}>
              ₵{fullAmount(item.tax)}
            </Text>
          </View>
          <GrailDivider />
          <View style={styles.taxItem}>
            <Text style={styles.desc} size={11} lineHeight={16}>
              预计税后收入
            </Text>
            <Text style={styles.taxValue} size={14} lineHeight={20} bold numberOfLines={1}>
              ₵{fullAmount(item.share - item.tax)}
            </Text>
          </View>
        </View>
      </GrailFoldCard>
    )
  }

  let body: ReactNode = <Rules />
  if (!rulesMode && detail) {
    body = (
      <>
        <View style={styles.section}>
          <View style={styles.card}>
            <View style={styles.panel}>
              <View style={styles.playerHead}>
                <TinygrailAvatar
                  navigation={navigation}
                  src={detail.item.avatar}
                  size={ROW_AVATAR_SIZE}
                  userId={detail.item.userId}
                  name={detail.item.nickname}
                  event={EVENT}
                />
                <View style={styles.playerInfo}>
                  <Text style={styles.playerName} size={16} lineHeight={22} bold numberOfLines={1}>
                    {detail.item.nickname || detail.item.userId}
                  </Text>
                  <Text style={styles.playerRank} size={12} lineHeight={18} numberOfLines={1}>
                    资产 {detail.item.assetRank > 0 ? `#${detail.item.assetRank}` : '—'} · 股息{' '}
                    {detail.item.dividendRank > 0 ? `#${detail.item.dividendRank}` : '—'}
                  </Text>
                </View>
                <GrailChip
                  title='玩家主页'
                  onPress={() =>
                    handleOpenProfile(detail.item.userId, detail.item.nickname)
                  }
                />
              </View>
            </View>
          </View>
        </View>
        {detail.mode === 'dividend' ? (
          <>
            {renderDividend()}
            {renderAssets()}
          </>
        ) : (
          <>
            {renderAssets()}
            {renderDividend()}
          </>
        )}
        <View style={styles.section}>
          <Text style={styles.footerText} size={11} lineHeight={16} align='center'>
            更新于 {formatUpdated(detail.updated)}
          </Text>
        </View>
      </>
    )
  }

  return (
    <Modal
      visible
      animationType='slide'
      statusBarTranslucent
      onRequestClose={handleBack}
    >
      <SafeAreaView style={styles.screen} modal>
        <View style={styles.header}>
          <GrailNavigation
            sections={navSections}
            current={rulesMode ? DETAIL_TABS[1] : DETAIL_TABS[0]}
            onSelect={handleNavSelect}
            close
            onBack={handleBack}
          />
        </View>
        <View style={styles.body}>
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps='handled'
          >
            {body}
          </ScrollView>
        </View>
      </SafeAreaView>
    </Modal>
  )
}

export default observer(Detail)
