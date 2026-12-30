/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 圣殿对战页面
 */
import { useCallback, useState } from 'react'
import { observer } from 'mobx-react'
import { Component, HeaderV2, Loading, Modal, Page, Text } from '@components'
import { _ } from '@stores'
import { stl } from '@utils'
import { useBackHandler, useInsets, useStableFn } from '@utils/hooks'
import { GrailHeaderIcon } from '@tinygrail/ui'
import DuelArchive from './component/archive'
import Battle from './component/battle'
import HeroPicker from './component/hero-picker'
import Lobby from './component/lobby'
import Rules from './component/rules'
import { useTinygrailDuel } from './hooks'
import { memoStyles } from './styles'

import type { ArchiveTab, DuelRecord } from './types'

function TinygrailDuel() {
  const styles = memoStyles()
  const { headerStyle } = useInsets()
  const duel = useTinygrailDuel()
  const [modal, setModal] = useState<{ mode: 'rules' | 'hero'; visible: boolean }>({
    mode: 'rules',
    visible: false
  })
  const [archive, setArchive] = useState<ArchiveTab | null>(null)
  const [record, setRecord] = useState<DuelRecord | null>(null)
  const openModal = useStableFn((mode: 'rules' | 'hero') => setModal({ mode, visible: true }))
  const closeModal = useStableFn(() => setModal(prev => ({ ...prev, visible: false })))
  const pickHero = useStableFn(() => openModal('hero'))
  const handleBack = useStableFn(() => {
    if (modal.visible) closeModal()
    else if (archive) setArchive(null)
    else if (record) setRecord(null)
    else return false
    return true
  })
  useBackHandler(handleBack)
  const headerRight = useCallback(
    () => (
      <GrailHeaderIcon
        name='md-info-outline'
        accessibilityLabel='对战规则'
        last
        onPress={() => openModal('rules')}
      />
    ),
    [openModal]
  )

  return (
    <Component id='screen-tinygrail-duel'>
      <Page style={stl(_.container.tinygrail, !archive && styles.page, headerStyle)}>
        {archive ? (
          <DuelArchive initialTab={archive} playerId={duel.hero.playerId} />
        ) : !record && duel.status === 'choose' ? (
          <Lobby duel={duel} onPick={pickHero} onOpen={setRecord} onArchive={setArchive} />
        ) : !record && (duel.status === 'loading' || duel.status === 'starting') ? (
          <Loading style={styles.wait} color={_.colorTinygrailIcon} size='small'>
            <Text type='tinygrailText' size={13}>
              {duel.message}
            </Text>
          </Loading>
        ) : (
          <Battle key={record?.id || 'live'} duel={duel} record={record} onClose={handleBack} />
        )}
      </Page>
      <HeaderV2
        backgroundStyle={archive ? _.container.tinygrail : styles.page}
        title={archive ? '对局档案' : record ? '对局回放' : '圣殿对战'}
        headerRight={archive ? undefined : headerRight}
        onBackPress={archive || record ? handleBack : undefined}
      />
      <Modal
        style={styles.modal}
        visible={modal.visible}
        title={modal.mode === 'hero' ? `选择出战圣殿 · ${duel.heroTotal} 座` : '对战规则'}
        type='tinygrailPlain'
        onClose={closeModal}
      >
        {modal.mode === 'hero' ? (
          <HeroPicker
            heroes={duel.heroes}
            hero={duel.hero}
            heroTotal={duel.heroTotal}
            selectHero={duel.selectHero}
            onClose={closeModal}
          />
        ) : (
          <Rules />
        )}
      </Modal>
    </Component>
  )
}

export default observer(TinygrailDuel)
