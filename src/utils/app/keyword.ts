/*
 * @Author: czy0729
 * @Date: 2026-12-08 10:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-08 20:30:00
 *
 * 敏感词命中判定
 */

/**
 * 关键字命中判定
 *  - 纯字母关键字只匹配词首: galgame 命中, legal / Portugal 不命中
 *  - 纯数字关键字两侧都不能紧邻数字: R18 / 18禁 命中, 2018 / 180 不命中
 *  - 其余关键字按子串; 逐位置查找而不是拼正则, 含正则元字符时不会静默失效
 *
 * @param text 已按需统一大小写的待匹配文本
 * @param keyword 关键字
 */
export function matchBlockedKeyword(text: string, keyword: string) {
  if (!/^[a-z0-9]+$/i.test(keyword)) return text.includes(keyword)

  // 纯数字单独判定: 数字出现在字母后 (R18) 仍是敏感词, 出现在数字中 (2018) 不是
  if (/^\d+$/.test(keyword)) {
    let index = text.indexOf(keyword)
    while (index !== -1) {
      const headOk = index === 0 || !/\d/.test(text[index - 1])
      const tailOk =
        index + keyword.length >= text.length || !/\d/.test(text[index + keyword.length])
      if (headOk && tailOk) return true
      index = text.indexOf(keyword, index + 1)
    }

    return false
  }

  let index = text.indexOf(keyword)
  while (index !== -1) {
    // 字母词首沿用 rakuen 原口径: 前一个字符不是字母即可 (数字前缀仍命中)
    if (index === 0 || !/[a-z]/i.test(text[index - 1])) return true
    index = text.indexOf(keyword, index + 1)
  }

  return false
}
