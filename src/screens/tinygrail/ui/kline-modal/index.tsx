/*
 * @Author: czy0729
 * @Date: 2026-12-27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 *
 * 角色近月日 K 弹窗与页头入口
 */
import { useState } from 'react'
import { observer } from 'mobx-react'
import { Flex, Loading, Modal, Text, Touchable } from '@components'
import { useStableFn } from '@utils/hooks'
import GrailHeaderIcon from '../header-icon'
import Chart from './chart'
import { useKline } from './hooks'
import { memoStyles } from './styles'

import type { ButtonProps, Props } from './types'

function GrailKlineModal({ id, name, visible, onClose }: Props) {
  const styles = memoStyles()
  const { data, failed, retry } = useKline({ id, visible })

  return (
    <Modal
      style={styles.content}
      visible={visible}
      title={`${name || `#${id}`} · 日 K`}
      maskClosable
      contentPointerEvents='box-none'
      onClose={onClose}
    >
      {data?.length ? (
        <Chart data={data} />
      ) : (
        <Flex style={styles.placeholder} justify='center'>
          {failed ? (
            <Touchable style={styles.retry} onPress={retry}>
              <Text style={styles.accent} size={13}>
                加载失败，点击重试
              </Text>
            </Touchable>
          ) : data ? (
            <Text type='sub' size={13}>
              近一个月暂无成交
            </Text>
          ) : (
            <Loading />
          )}
        </Flex>
      )}
    </Modal>
  )
}

const KlineModal = observer(GrailKlineModal)

export const GrailKlineButton = observer(function GrailKlineButton({
  id,
  name,
  last,
  onOpen
}: ButtonProps) {
  const [visible, setVisible] = useState(false)
  const handleOpen = useStableFn(() => {
    setVisible(true)
    onOpen?.()
  })
  const handleClose = useStableFn(() => setVisible(false))

  return (
    <>
      <GrailHeaderIcon name='kline' last={last} onPress={handleOpen} />
      <KlineModal key={id} id={id} name={name} visible={visible} onClose={handleClose} />
    </>
  )
})

export default KlineModal
