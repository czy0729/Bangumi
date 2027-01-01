/*
 * @Author: czy0729
 * @Date: 2027-01-01 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 00:00:00
 */
import { useEffect, useState } from 'react'
import { getCoverSrc } from '@components/cover/utils'
import { subjectStore, uiStore } from '@stores'
import { cnjp, navigationReference } from '@utils'
import { t } from '@utils/fetch'
import useStableFn from '@utils/hooks/useStableFn'
import { IMG_WIDTH } from '@constants'

import type { CardProps } from '../types'

export function useCard({ subjectId, visible }: CardProps) {
  const subject = subjectStore.subject(subjectId)
  const { name, name_cn } = subject
  const title = cnjp(name_cn, name)
  const [finished, setFinished] = useState(false)

  useEffect(() => {
    if (!visible || title) return

    let active = true
    const finish = () => {
      if (!active) return
      const latest = subjectStore.subject(subjectId)
      if (!cnjp(latest.name_cn, latest.name)) setFinished(true)
    }
    subjectStore.fetchSubject(subjectId, 'medium').then(finish, finish)
    return () => {
      active = false
      setFinished(false)
    }
  }, [visible, subjectId, title])

  const src = subject.images?.medium
  const handlePress = useStableFn(() => {
    const navigation = navigationReference()
    if (!navigation) return

    uiStore.closePopableSubject()
    setTimeout(() => {
      navigation.push('Subject', {
        subjectId,
        _jp: name,
        _cn: name_cn,
        _image: getCoverSrc(src, IMG_WIDTH)
      })

      t('其他.缩略框跳转', {
        subjectId,
        to: 'Subject'
      })
    }, 40)
  })

  return {
    subject,
    title: title || (finished ? `条目 #${subjectId}` : ''),
    handlePress
  }
}
