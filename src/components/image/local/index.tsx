/*
 * @Author: czy0729
 * @Date: 2023-04-12 08:22:25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 20:39:36
 */
import { useMemo } from 'react'
import { observer } from 'mobx-react'
import Image from '../image'

import type { ImageSourcePropType } from 'react-native'
import type { Props } from './types'

function Local({ style, headers, overrideHeaders, src, onError, onLoadEnd, ...other }: Props) {
  const source = useMemo<ImageSourcePropType>(() => {
    if (headers && typeof src === 'object') {
      return {
        ...src,
        headers: overrideHeaders
      }
    }

    if (typeof src === 'string') {
      return {
        uri: src,
        headers: overrideHeaders
      }
    }

    return src
  }, [headers, overrideHeaders, src])

  return (
    <Image
      {...other}
      style={style}
      source={source}
      fadeDuration={0}
      onError={onError}
      onLoadEnd={onLoadEnd}
    />
  )
}

export default observer(Local)
