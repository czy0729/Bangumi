/*
 * @Author: czy0729
 * @Date: 2024-09-19 20:45:52
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 06:11:14
 *
 * 关联条目更多跳转
 */
import { t } from '@utils/fetch'

import type { OpenRelationOptions } from './types'

export function openRelation({ navigation, subjectId, name, title, list }: OpenRelationOptions) {
  navigation.push('Overview', {
    subjectId,
    title: `${name}的${title}`,
    path: title,
    _list: JSON.stringify(list)
  })
  t('条目.跳转', { to: 'Overview', from: title, subjectId })
}
