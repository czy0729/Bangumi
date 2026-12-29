/*
 * @Author: czy0729
 * @Date: 2026-12-19
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19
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
