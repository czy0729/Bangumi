/*
 * @Author: czy0729
 * @Date: 2026-12-29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29
 */
import { _ } from '@stores'

export const styles = _.create({
  host: { position: 'absolute', top: 0, zIndex: 3, justifyContent: 'center' },
  viewport: { flexGrow: 0, height: 48 },
  row: { height: 48, flexDirection: 'row', alignItems: 'center' },
  group: { position: 'absolute', height: 48, flexDirection: 'row', alignItems: 'center' },
  back: { position: 'absolute', top: 4, left: 4, right: 4, height: 40, borderRadius: 20 },
  button: { width: 48, height: 48, justifyContent: 'center', alignItems: 'center' },
  center: { position: 'absolute', top: 0 },
  logo: { height: 48, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' }
})
