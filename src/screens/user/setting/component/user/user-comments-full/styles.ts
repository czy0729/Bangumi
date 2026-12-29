/*
 * @Author: czy0729
 * @Date: 2026-04-25 21:45:46
 * @Last Modified by:   czy0729
 * @Last Modified time: 2026-04-25 21:45:46
 */
import { _ } from '@stores'

export const styles = _.create({
  switch: _.web(
    {
      marginRight: -4,
      transform: [
        {
          scale: _.device(0.8, 1)
        }
      ]
    },
    {}
  )
})
