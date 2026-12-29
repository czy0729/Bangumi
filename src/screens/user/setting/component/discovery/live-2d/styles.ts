/*
 * @Author: czy0729
 * @Date: 2022-01-21 16:35:16
 * @Last Modified by: czy0729
 * @Last Modified time: 2024-04-23 22:36:43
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
