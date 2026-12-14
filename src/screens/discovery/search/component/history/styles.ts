/*
 * @Author: czy0729
 * @Date: 2022-07-30 13:41:19
 * @Last Modified by: czy0729
 * @Last Modified time: 2023-03-17 02:16:40
 */
import { _ } from '@stores'

export const memoStyles = _.memoStyles(() => ({
  wrap: {
    paddingHorizontal: _.wind
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: '100%',
    marginRight: _.sm,
    marginBottom: _.sm,
    backgroundColor: _.select(_.colorPlain, _._colorDarkModeLevel1),
    borderWidth: _.hairlineWidth,
    borderColor: _.colorBorder,
    borderRadius: 16,
    overflow: 'hidden'
  },
  chipText: {
    flexShrink: 1,
    paddingVertical: 6,
    paddingLeft: 12,
    paddingRight: 4
  },
  close: {
    paddingVertical: 6,
    paddingRight: 8,
    paddingLeft: 2
  },
  clear: {
    paddingHorizontal: _.wind,
    marginTop: _.xs
  },
  clearBtn: {
    alignSelf: 'flex-start',
    paddingVertical: 10,
    paddingHorizontal: _.sm,
    marginLeft: -_.sm
  }
}))
