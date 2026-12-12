/*
 * @Author: czy0729
 * @Date: 2026-12-08
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-12 05:17:20
 *
 * 编译期按文件路径推导组件名, 注入 useRenderTrace / rtProvide
 */
const COMPONENT_FILE = /\.(tsx|jsx)$/
const PLATFORM_SUFFIX = /\.(web|android|ios|native)$/
const NOISE_SEGMENTS = new Set(['index', 'screens', 'components'])
const WRAPPER_CALLEES = new Set(['observer', 'memo', 'forwardRef', 'o'])
const WRAPPER_MEMBERS = new Set(['observer', 'memo', 'forwardRef'])
const IGNORE_MARK = '@rt-ignore'
const IMPORT_SOURCE = '@utils/dev'
const SKIP_PARTS = ['/node_modules/', '/src/utils/dev/', '/components/@/', '.stories.']

function toPascalCase(segment) {
  return segment
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join('')
}

function deriveKey(filename) {
  const marker = '/src/'
  const index = filename.indexOf(marker)
  if (index < 0) return ''

  return filename
    .slice(index + marker.length)
    .replace(COMPONENT_FILE, '')
    .replace(PLATFORM_SUFFIX, '')
    .split('/')
    .filter(segment => segment && !NOISE_SEGMENTS.has(segment))
    .filter(segment => /^[A-Za-z0-9][\w-]*$/.test(segment))
    .map(toPascalCase)
    .join('.')
}

function isComponentName(name) {
  return typeof name === 'string' && /^[A-Z][a-zA-Z0-9]*$/.test(name) && !/^[A-Z]+$/.test(name)
}

/** 按文件路径判定页面/组件: screens 下除共享目录 `_` 外都算页面 (含页面内组件) */
function deriveLayer(relative) {
  if (!relative.startsWith('src/screens/')) return 'component'
  if (relative.startsWith('src/screens/_/')) return 'component'

  return 'page'
}

/** 文件名推导出的末段与组件名一致时不再追加后缀 */
function toKey(baseKey, name, total) {
  if (total <= 1) return baseKey

  const tail = baseKey.split('.').pop()
  if (tail && tail.toLowerCase() === name.toLowerCase()) return baseKey

  return `${baseKey}.${name}`
}

function isFn(node, t) {
  return (
    t.isFunctionExpression(node) ||
    t.isArrowFunctionExpression(node) ||
    t.isFunctionDeclaration(node)
  )
}

function isWrapperCallee(callee, t) {
  if (t.isIdentifier(callee)) return WRAPPER_CALLEES.has(callee.name)
  if (t.isMemberExpression(callee) && !callee.computed && t.isIdentifier(callee.property)) {
    return WRAPPER_MEMBERS.has(callee.property.name)
  }

  return false
}

function unwrapComponentPath(nodePath, t) {
  let current = nodePath
  while (current && current.node) {
    const node = current.node
    if (
      t.isTSAsExpression(node) ||
      t.isTSTypeAssertion(node) ||
      t.isTSNonNullExpression(node) ||
      t.isParenthesizedExpression(node)
    ) {
      current = current.get('expression')
      continue
    }

    if (t.isCallExpression(node) && isWrapperCallee(node.callee, t) && node.arguments.length) {
      current = current.get('arguments.0')
      continue
    }

    break
  }

  return current
}

function hasJSX(fnPath, t) {
  const body = fnPath.node.body
  if (t.isJSXElement(body) || t.isJSXFragment(body)) return true

  let found = false
  fnPath.traverse({
    Function(inner) {
      inner.skip()
    },
    JSXElement(elementPath) {
      found = true
      elementPath.stop()
    },
    JSXFragment(fragmentPath) {
      found = true
      fragmentPath.stop()
    }
  })

  return found
}

function hasIgnoreMark(node) {
  return (node.leadingComments || []).some(comment => comment.value.includes(IGNORE_MARK))
}

/** 忽略标记可能落在包裹组件的外层语句上 */
function isIgnored(fnPath) {
  let current = fnPath
  for (let depth = 0; depth < 4 && current; depth += 1) {
    if (hasIgnoreMark(current.node)) return true
    if (!current.parentPath) return false

    const type = current.parentPath.node.type
    if (
      type !== 'ExportNamedDeclaration' &&
      type !== 'ExportDefaultDeclaration' &&
      type !== 'VariableDeclaration'
    ) {
      return false
    }

    current = current.parentPath
  }

  return false
}

function hasTraceCall(node, t) {
  const body = node.body && node.body.body
  if (!Array.isArray(body)) return false

  return body.some(statement => {
    if (!t.isVariableDeclaration(statement)) return false

    return statement.declarations.some(
      decl =>
        decl.init &&
        t.isCallExpression(decl.init) &&
        t.isIdentifier(decl.init.callee, { name: 'useRenderTrace' })
    )
  })
}

function collectTargets(programPath, t) {
  const targets = []
  const seen = new Set()

  const add = (fnPath, name) => {
    const node = fnPath && fnPath.node
    if (!node || seen.has(node)) return
    if (!isFn(node, t) || node.async || node.generator) return
    if (!hasJSX(fnPath, t)) return

    seen.add(node)
    targets.push({ path: fnPath, name: name || 'Default' })
  }

  programPath.traverse({
    FunctionDeclaration(fnPath) {
      const name = fnPath.node.id ? fnPath.node.id.name : ''
      if (!isComponentName(name)) return

      add(fnPath, name)
    },

    VariableDeclarator(varPath) {
      const name = varPath.node.id && varPath.node.id.name
      if (!isComponentName(name)) return

      const fnPath = unwrapComponentPath(varPath.get('init'), t)
      if (fnPath && isFn(fnPath.node, t)) add(fnPath, name)
    },

    ExpressionStatement(statementPath) {
      const expression = statementPath.node.expression
      if (!t.isCallExpression(expression) || !isWrapperCallee(expression.callee, t)) return

      const fnPath = unwrapComponentPath(statementPath.get('expression'), t)
      if (!fnPath || !isFn(fnPath.node, t)) return

      const id = fnPath.node.id
      if (!id || !isComponentName(id.name)) return

      add(fnPath, id.name)
    },

    ExportDefaultDeclaration(declarationPath) {
      const fnPath = unwrapComponentPath(declarationPath.get('declaration'), t)
      if (!fnPath || !isFn(fnPath.node, t)) return

      const id = fnPath.node.id
      add(fnPath, id && isComponentName(id.name) ? id.name : 'Default')
    }
  })

  return targets
}

function normalizeProps(fnPath, t) {
  const statements = []
  const params = fnPath.node.params
  if (!params.length) return { props: t.nullLiteral(), statements }

  const first = params[0]
  const pattern = t.isAssignmentPattern(first) ? first.left : first
  const fallback = t.isAssignmentPattern(first) ? first.right : null

  if (t.isIdentifier(pattern)) return { props: t.identifier(pattern.name), statements }
  if (!t.isObjectPattern(pattern)) return { props: t.nullLiteral(), statements }

  const id = fnPath.scope.generateUidIdentifier('rtProps')
  if (pattern.typeAnnotation) id.typeAnnotation = pattern.typeAnnotation

  statements.push(
    t.variableDeclaration('let', [
      t.variableDeclarator(t.objectPattern(pattern.properties), t.identifier(id.name))
    ])
  )
  params[0] = fallback ? t.assignmentPattern(id, fallback) : id

  return { props: t.identifier(id.name), statements }
}

/** wrapper: rtProvide(traceId, node) 或 rtMute(node) */
function wrapReturns(fnPath, wrapper, t, traceId) {
  fnPath.traverse({
    Function(inner) {
      inner.skip()
    },
    ReturnStatement(returnPath) {
      const argument = returnPath.get('argument')
      const node = argument.node
      if (!node) return
      if (t.isCallExpression(node) && t.isIdentifier(node.callee, { name: wrapper })) return

      const args = traceId ? [t.cloneNode(traceId), node] : [node]
      argument.replaceWith(t.callExpression(t.identifier(wrapper), args))
    }
  })
}

function injectTrace(target, key, location, layer, t) {
  const fnPath = target.path
  const node = fnPath.node
  if (!node.body) return false
  if (isIgnored(fnPath) || hasTraceCall(node, t)) return false

  if (!t.isBlockStatement(node.body)) {
    node.body = t.blockStatement([t.returnStatement(node.body)])
  }

  const { props, statements } = normalizeProps(fnPath, t)
  const traceId = fnPath.scope.generateUidIdentifier('rtPath')

  node.body.body.unshift(...statements)
  node.body.body.unshift(
    t.variableDeclaration('const', [
      t.variableDeclarator(
        traceId,
        t.callExpression(t.identifier('useRenderTrace'), [
          t.stringLiteral(key),
          props,
          t.stringLiteral(location),
          t.stringLiteral(layer)
        ])
      )
    ])
  )

  wrapReturns(fnPath, 'rtProvide', t, traceId)
  return true
}

function ensureImport(programPath, names, t) {
  let declaration = null
  programPath.node.body.forEach(item => {
    if (declaration) return
    if (!t.isImportDeclaration(item) || item.source.value !== IMPORT_SOURCE) return
    if (item.importKind === 'type') return

    declaration = item
  })

  if (declaration) {
    names.forEach(name => {
      const exists = declaration.specifiers.some(
        spec => t.isImportSpecifier(spec) && spec.imported.name === name
      )
      if (!exists) {
        declaration.specifiers.push(t.importSpecifier(t.identifier(name), t.identifier(name)))
      }
    })
    return
  }

  programPath.unshiftContainer(
    'body',
    t.importDeclaration(
      names.map(name => t.importSpecifier(t.identifier(name), t.identifier(name))),
      t.stringLiteral(IMPORT_SOURCE)
    )
  )
}

module.exports = function ({ types: t }) {
  return {
    name: 'render-trace-inject',
    visitor: {
      Program(programPath, state) {
        const filename = String(
          state.filename || (state.file && state.file.opts.filename) || ''
        ).replace(/\\/g, '/')
        if (!COMPONENT_FILE.test(filename)) return
        if (SKIP_PARTS.some(part => filename.includes(part))) return

        const comments = (state.file && state.file.ast && state.file.ast.comments) || []
        const ignored = comments.some(comment => comment.value.includes(`${IGNORE_MARK}-file`))

        const baseKey = deriveKey(filename)
        if (!baseKey) return

        const targets = collectTargets(programPath, t)
        if (!targets.length) return

        // 被忽略的文件不注入采集, 但仍包裹返回值让整棵子树静默
        if (ignored) {
          targets.forEach(target => {
            const node = target.path.node
            if (!t.isBlockStatement(node.body)) {
              node.body = t.blockStatement([t.returnStatement(node.body)])
            }
            wrapReturns(target.path, 'rtMute', t)
          })
          ensureImport(programPath, ['rtMute'], t)
          return
        }

        const relative = filename.slice(filename.indexOf('/src/') + 1)
        const layer = deriveLayer(relative)
        let injected = false
        targets.forEach(target => {
          const node = target.path.node
          const key = toKey(baseKey, target.name, targets.length)
          const line = node.loc ? node.loc.start.line : 0
          if (injectTrace(target, key, `${relative}:${line}`, layer, t)) injected = true
        })

        if (!injected) return

        ensureImport(programPath, ['useRenderTrace', 'rtProvide'], t)
      }
    }
  }
}
