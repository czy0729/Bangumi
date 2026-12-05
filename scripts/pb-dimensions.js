/*
 * @Author: czy0729
 * @Date: 2026-12-05 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-05 23:07:54
 *
 * 各频道 bin 的数值维度分布: 用于核对 ds 常量的取值范围
 * 只输出取值范围, 不校验编码与常量顺序的对应 (顺序以 yarn tag:verify 为准)
 *  - 1-based 字段 (如 adv.d / album.c / wenku.c) 的 max 应等于常量长度, 且不出现 0
 *  - 0-based 下标数组 (如 game.d / album.t) 的 max 应小于常量长度, 且允许 0
 *
 * 用法: node scripts/pb-dimensions.js [数据集...]   (缺省全量)
 */
const fs = require('fs')
const path = require('path')

const protobuf = require('protobufjs')

const ASSETS_DIR = path.join(__dirname, '..', 'src', 'assets', 'proto')
const NUMERIC_TYPES = ['int32', 'int64', 'uint32', 'sint32', 'float', 'double']

function listDatasets() {
  return fs
    .readdirSync(ASSETS_DIR)
    .filter(name => {
      const protoFile = path.join(ASSETS_DIR, name, 'proto', 'index.proto')
      const binFile = path.join(ASSETS_DIR, name, 'bin', 'index.bin')
      return fs.existsSync(protoFile) && fs.existsSync(binFile)
    })
    .sort()
}

function summarize(name) {
  const protoFile = path.join(ASSETS_DIR, name, 'proto', 'index.proto')
  const binFile = path.join(ASSETS_DIR, name, 'bin', 'index.bin')
  const { root } = protobuf.parse(fs.readFileSync(protoFile, 'utf8'))
  const Message = root.lookupType('Payload')
  const obj = Message.toObject(Message.decode(fs.readFileSync(binFile)), {
    longs: Number,
    enums: Number,
    bytes: String
  })

  const payloadField = Message.fieldsArray.find(field => field.repeated)
  const items = (payloadField && obj[payloadField.name]) || []
  const ItemType = payloadField && payloadField.resolvedType
  if (!ItemType || !items.length) {
    console.log(`[${name}] 无数据`)
    return
  }

  console.log(`[${name}] ${items.length} 条`)

  ItemType.fieldsArray
    .filter(field => NUMERIC_TYPES.includes(field.type))
    .forEach(field => {
      const values = []
      let present = 0

      for (const item of items) {
        const value = item[field.name]
        if (value === undefined) continue

        present += 1
        if (field.repeated) {
          if (Array.isArray(value)) values.push(...value)
        } else {
          values.push(value)
        }
      }

      if (!values.length) return

      let min = Infinity
      let max = -Infinity
      for (const value of values) {
        if (value < min) min = value
        if (value > max) max = value
      }
      const zeros = values.filter(value => value === 0).length
      const distinct = new Set(values).size

      console.log(
        `  ${field.name}${field.repeated ? '[]' : ''}` +
          `  min=${min} max=${max} zero=${zeros} distinct=${distinct}` +
          `  missing=${items.length - present}`
      )
    })
}

const targets = process.argv.slice(2)
const datasets = targets.length ? targets : listDatasets()

datasets.forEach(name => {
  try {
    summarize(name)
  } catch (error) {
    console.log(`[${name}] 解码失败: ${error.message}`)
    process.exitCode = 1
  }
})
