/*
 * @Author: czy0729
 * @Date: 2025-05-02 19:59:28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 03:40:00
 */
import { _ } from '@stores'
import { COLOR_SECTION, CONTROL, RADIUS, SEAL_COLOR } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => {
  const text = { ..._.fontSize14, fontWeight: '600' as const }
  return {
  wrap: {
    flexShrink: 0,
    width: 112,
    height: CONTROL.field
  },
  btn: {
    flexShrink: 0,
    width: 112,
    height: CONTROL.field,
    borderRadius: RADIUS.md
  },
  disabled: {
    flexShrink: 0,
    width: 112,
    height: CONTROL.field,
    borderRadius: RADIUS.md,
    opacity: 0.45
  },
  text,
  fishEye: {
    backgroundColor: _.select(...COLOR_SECTION.amber)
  },
  fishEyeText: {
    ...text,
    color: SEAL_COLOR.ink
  },
  loading: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center'
  }
  }
})
