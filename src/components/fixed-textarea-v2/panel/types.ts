/*
 * @Author: czy0729
 * @Date: 2026-12-31
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31
 */
import type { useEditor } from '../hooks/useEditor'
import type { useLibrary } from '../hooks/useLibrary'

export type Props = Pick<ReturnType<typeof useEditor>, 'insert' | 'erase'> &
  Omit<ReturnType<typeof useLibrary>, 'save'> & {
    history: boolean
    focus: () => void
  }
