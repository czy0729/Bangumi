/*
 * @Author: czy0729
 * @Date: 2021-03-08 21:36:12
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 21:00:00
 *
 * 道具与角色选择
 */
import { useState } from 'react'
import { observer } from 'mobx-react'
import { useStableFn } from '@utils/hooks'
import List from './list'
import Modal from './modal'

function Items() {
  const [title, setTitle] = useState('')
  const [visible, setVisible] = useState(false)
  const handleOpen = useStableFn((title: string) => {
    setTitle(title)
    setVisible(true)
  })
  const handleClose = useStableFn(() => {
    setTitle('')
    setVisible(false)
  })
  return (
    <>
      <List onOpen={handleOpen} />
      <Modal title={title} visible={visible} onClose={handleClose} />
    </>
  )
}

export default observer(Items)
