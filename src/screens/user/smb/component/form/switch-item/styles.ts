/*
 * @Author: czy0729
 * @Date: 2023-11-23 13:22:31
 * @Last Modified by: czy0729
 * @Last Modified time: 2023-11-23 13:37:11
 */
import { _ } from '@stores'

export const styles = _.create({
  label: {
    width: 60
  },
  switch: _.web(
    {
      marginLeft: -8,
      transform: [
        {
          scale: 0.72
        }
      ]
    },
    {}
  )
})
