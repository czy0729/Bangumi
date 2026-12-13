/*
 * @Author: czy0729
 * @Date: 2023-05-24 11:13:17
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-13 05:47:20
 */
import { useCallback } from 'react'
import { observer } from 'mobx-react'
import { HeaderV2, HeaderV2Popover } from '@components'
import { useNavigation } from '@utils/hooks'
import { WEB } from '@constants'
import { DATA, HM } from './ds'

function Header() {
  const navigation = useNavigation()

  const handleSelect = useCallback(
    (title: string) => {
      if (title === '说明') {
        navigation.push('Tips', {
          key: 'hyrzz32whgurgg6t'
        })
      } else if (title === '帖子讨论') {
        navigation.push('Topic', {
          topicId: 'group/382655'
        })
      }
    },
    [navigation]
  )

  const headerRight = useCallback(() => {
    if (WEB) return null

    return <HeaderV2Popover data={DATA} onSelect={handleSelect} />
  }, [handleSelect])

  return <HeaderV2 title='AI 推荐' hm={HM} headerRight={headerRight} />
}

export default observer(Header)
