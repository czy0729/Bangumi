/*
 * @Author: czy0729
 * @Date: 2022-06-17 20:07:50
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 19:00:00
 */
import { _ } from '@stores'

export const memoStyles = _.memoStyles(() => ({
  /**
   * 上下内边距与 ITEM 行一致 (12)
   *  - 块自带对称内边距后, 调用处不再需要补 `_.mt.*`
   *  - 相邻块间距 = 12 + 12 = 24 (与旧版 16 + 8 相同, 旧版外统一)
   * */
  container: {
    paddingHorizontal: _._wind,
    paddingVertical: 12
  },
  touch: {
    minWidth: 0,
    borderWidth: 1,
    borderColor: _.colorBorder,
    borderRadius: _.radiusMd,
    overflow: 'hidden'
  },
  icon: {
    paddingHorizontal: _.sm
  },
  filters: {
    marginHorizontal: _._wind,
    marginBottom: _.lg,
    gap: _.lg
  },
  filterHeading: {
    minHeight: 28,
    marginBottom: _.xs
  },
  chips: {
    gap: _.sm
  },
  actions: {
    gap: _.lg
  },
  chip: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 36,
    paddingHorizontal: _.xs,
    paddingVertical: _.xs,
    backgroundColor: _.select(_.colorBg, _._colorDarkModeLevel2),
    borderWidth: 1,
    borderColor: 'transparent',
    borderRadius: _.radiusSm
  },
  active: {
    borderColor: _.colorSuccess
  },
  body: {
    minHeight: 80,
    paddingHorizontal: _.xs
  },
  listBody: {
    minHeight: 52,
    paddingHorizontal: _.md
  },
  choices: {
    gap: _.md
  },
  compact: {
    gap: _.sm
  },
  choice: {
    flexGrow: 1
  },
  choiceBody: {
    flexGrow: 1,
    minHeight: 80,
    paddingVertical: _.sm,
    paddingHorizontal: _.xs
  },
  preview: {
    width: 72,
    maxWidth: '100%',
    height: 36
  },
  muted: {
    backgroundColor: _.colorDesc
  },
  entry: {
    height: 8,
    borderRadius: 2,
    backgroundColor: _.colorDisabled
  },
  page: {
    width: 10,
    height: 8,
    borderRadius: 2,
    backgroundColor: _.colorDesc
  },
  cover: {
    width: 12,
    height: 16,
    marginRight: 6,
    borderRadius: 2,
    backgroundColor: _.colorDisabled
  },
  line: {
    height: 4,
    borderRadius: 2,
    backgroundColor: _.colorSub
  },
  subtitle: {
    width: '60%',
    height: 3,
    marginTop: 3,
    borderRadius: 2,
    backgroundColor: _.colorDisabled
  },
  poster: {
    width: 20,
    height: 29,
    borderRadius: 3,
    backgroundColor: _.colorDisabled
  },
  caption: {
    width: 11,
    height: 3,
    marginTop: 4,
    borderRadius: 2,
    backgroundColor: _.colorSub
  },
  sub: {
    paddingTop: 8,
    paddingLeft: 20,
    marginLeft: 20,
    marginBottom: 12,
    borderLeftWidth: 2,
    borderLeftColor: _.colorBorder
  }
}))
