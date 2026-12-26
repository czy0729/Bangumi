/*
 * @Author: czy0729
 * @Date: 2019-09-10 20:58:38
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 10:00:00
 */
import { observer } from 'mobx-react'
import { Flex, Text } from '@components'
import { IconBack, StatusBarPlaceholder } from '@_'
import { _, useStore } from '@stores'
import { getVisualLength, HTMLDecode, stl, toFixed } from '@utils'
import { t } from '@utils/fetch'
import { useStableFn } from '@utils/hooks'
import {
  BADGE_CAPTION,
  GrailBadge,
  GrailHeaderIcon,
  GrailKlineButton,
  GrailRow,
  Level,
  Rank
} from '@tinygrail/ui'
import { dividendParts } from '@tinygrail/ui/character-row/utils'
import { memoStyles } from './styles'

import type { Ctx } from '../types'

/** 头部信息 */
function Header() {
  const { $, navigation } = useStore<Ctx>()
  const styles = memoStyles()
  const { icon, fluctuation = 0, rate, level, rank, stars, st } = $.chara
  const name = HTMLDecode($.chara.name || '')
  const quote = fluctuation < 0 ? styles.danger : fluctuation > 0 ? styles.success : styles.plain
  const dividend = dividendParts({ id: $.monoId, rate, rank, stars }, false)

  const handleMono = useStableFn(() => {
    navigation.push('Mono', { monoId: `character/${$.monoId}`, _name: name })
    t('交易.跳转', { to: 'Mono', monoId: $.monoId })
  })

  const handleSacrifice = useStableFn(() => {
    const { form, monoId } = $.params
    if (form === 'sacrifice') navigation.goBack()
    else navigation.push('TinygrailSacrifice', { monoId, form: 'deal' })
    t('交易.跳转', { to: 'TinygrailSacrifice', monoId: $.monoId })
  })

  const handleKline = useStableFn(() => {
    t('交易.跳转', { to: 'GrailKlineModal', monoId: $.monoId })
  })

  return (
    <>
      <StatusBarPlaceholder style={styles.background} />
      <Flex style={styles.container}>
        <IconBack style={styles.back} navigation={navigation} color={_.colorTinygrailPlain} />
        <GrailRow
          style={styles.row}
          id={$.monoId}
          icon={icon}
          name={name}
          onAvatarPress={handleMono}
          title={
            <>
              <Rank value={rank} size={BADGE_CAPTION.size} lineHeight={BADGE_CAPTION.lineHeight} />
              <Text
                style={styles.name}
                type='tinygrailPlain'
                size={getVisualLength(name) > 10 ? 12 : 13}
                lineHeight={15}
                numberOfLines={1}
                bold
              >
                {name}
              </Text>
              <Level style={styles.level} value={level} st={st} />
            </>
          }
          right={
            <Text style={stl(styles.quote, quote)} {...BADGE_CAPTION} bold>
              {`${fluctuation > 0 ? '+' : ''}${toFixed(fluctuation, 2)}%`}
            </Text>
          }
          meta={
            <>
              <GrailBadge style={styles.id}>{`#${$.monoId}`}</GrailBadge>
              {dividend && (
                <GrailBadge
                  tone='gold'
                  items={dividend.sub ? [dividend.main, dividend.sub] : [dividend.main]}
                />
              )}
            </>
          }
        />
        <GrailHeaderIcon name='sacrifice' onPress={handleSacrifice} />
        <GrailKlineButton id={$.monoId} name={name} last onOpen={handleKline} />
      </Flex>
    </>
  )
}

export default observer(Header)
