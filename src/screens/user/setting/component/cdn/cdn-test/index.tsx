/*
 * @Author: czy0729
 * @Date: 2024-04-21 16:57:11
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 07:33:44
 */
import { useEffect, useState } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex } from '@components'
import { Cover, ItemSettingBlock, SettingText } from '@_'
import { _ } from '@stores'
import { CDN_OSS_MAGMA_POSTER } from '@utils/cdn'
import { ping } from '@utils/fetch'
import { IMG_HEIGHT, IMG_WIDTH, TEXTS, URL_LAIN } from '../ds'
import { IconSignal } from '../../icons'

import type { Pings } from '../types'
import type { WithFilterProps } from '../../../types'

function CDNTest({ filter }: WithFilterProps) {
  const [test, setTest] = useState(false)
  const [pings, setPings] = useState<Pings>({})

  useEffect(() => {
    if (test && !Object.keys(pings).length) {
      const data: Pings = {}
      async function cb() {
        data.lain = await ping(URL_LAIN)
        data.magma = await ping(CDN_OSS_MAGMA_POSTER(URL_LAIN))
        setPings(data)
      }
      cb()
    }
  }, [pings, test])

  return (
    <ItemSettingBlock icon={<IconSignal />} filter={filter} sub {...TEXTS.test}>
      {test ? (
        <>
          <Flex direction='column' justify='center'>
            <Cover size={IMG_WIDTH} height={IMG_HEIGHT} src={URL_LAIN} cdn={false} radius />
            <View style={_.mt.sm}>
              <SettingText role='description' align='center' filter={filter}>
                不使用: {pings.lain || 0} ms
              </SettingText>
            </View>
          </Flex>
          <Flex direction='column' justify='center'>
            <Cover
              size={IMG_WIDTH}
              height={IMG_HEIGHT}
              src={CDN_OSS_MAGMA_POSTER(URL_LAIN)}
              radius
            />
            <View style={_.mt.sm}>
              <SettingText role='description' align='center'>
                Magma: {pings.magma || 0} ms
              </SettingText>
            </View>
          </Flex>
        </>
      ) : (
        <SettingText role='description' onPress={() => setTest(true)}>
          各资源域的图片质量和访问速度，
          <SettingText role='action' tone='warning'>
            点击测试
          </SettingText>
        </SettingText>
      )}
    </ItemSettingBlock>
  )
}

export default observer(CDNTest)
