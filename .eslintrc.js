/*
 * @Author: czy0729
 * @Date: 2019-03-13 05:15:36
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-12 21:24:19
 */
module.exports = {
  root: true,
  parser: '@typescript-eslint/parser',
  parserOptions: {
    project: './tsconfig.json'
  },
  plugins: ['@typescript-eslint/eslint-plugin', 'react-hooks', 'prettier', 'bangumi'],
  ignorePatterns: [
    '/components/@/*',
    '/eslint-rules',
    '/ext',
    '/node_modules',
    '/src/assets/**/*.web.ts',
    '/src/utils/thirdParty/*',
    '/workers/*',
    'babel.config.js',
    'jsconfig.json'
  ],
  globals: {
    JSX: true,
    Proxy: true,
    React: true,
    Response: true,
    URL: true,
    XMLHttpRequest: true,
    __DEV__: true,
    clearInterval: true,
    clearTimeout: true,
    console: true,
    // check-imports 配置启用了 no-undef, RN 全局 ErrorUtils 需在此登记 (tsc 由 @types/react-native 声明)
    ErrorUtils: true,
    fetch: true,
    global: true,
    globalThis: true,
    log: true,
    performance: true,
    process: true,
    requestAnimationFrame: true,
    require: true,
    rerender: true,
    setInterval: true,
    setTimeout: true,
    warn: true,
    window: true
  },
  overrides: [
    {
      files: [
        'src/screens/{user,rakuen}/setting/component/**/*.tsx',
        'src/screens/{home,discovery,user}/*/component/options/**/*.tsx',
        'src/screens/user/{smb/component/config,origin-setting/component/cloud}/**/*.tsx'
      ],
      excludedFiles: [
        '**/__tests__/**',
        '**/*.stories.tsx',
        '**/setting/component/track/**',
        '**/setting/component/worker/{input-item,log-console,ping-button}/**',
        '**/setting/component/{history,media,lasttime}/**',
        '**/setting/component/home/custom-btn/**',
        '**/setting/component/subject/split-styles/**',
        '**/options/bfs/**'
      ],
      rules: {
        'no-restricted-syntax': [
          'error',
          {
            selector: 'JSXOpeningElement[name.name=/^(Text|Highlight)$/]:not(JSXElement[openingElement.name.object.name="ItemSettingBlock"][openingElement.name.property.name="Item"] JSXOpeningElement)',
            message: '设置文字使用 SettingText 的语义层级，只有效果预览保留自绘文字。'
          },
          {
            selector: 'JSXOpeningElement[name.name="SegmentedControl"]',
            message: '设置行使用 ItemSettingSegmented。'
          },
          {
            selector: 'JSXOpeningElement[name.name="Switch"] > JSXAttribute[name.name="style"]',
            message: '设置开关使用 ItemSetting switchRow 的统一布局。'
          },
          {
            selector: 'JSXOpeningElement[name.name=/^(ItemSetting|ItemSettingBlock|SettingText|ItemSettingSegmented)$/] > JSXAttribute[name.name=/^(hdSize|size|titleSize|informationSize|bold|lineHeight|fontStyle)$/]',
            message: '由设置组件按层级决定排版，不传自定义字号、字重或行高。'
          }
        ]
      }
    },
    {
      files: ['**/__tests__/**', '**/*.test.ts', '**/*.test.tsx', '**/*.spec.ts', '**/*.spec.tsx'],
      env: {
        jest: true,
        node: true
      },
      rules: {
        '@typescript-eslint/no-explicit-any': 0,
        '@typescript-eslint/no-unsafe-argument': 0,
        '@typescript-eslint/no-unsafe-assignment': 0,
        '@typescript-eslint/no-unsafe-call': 0,
        '@typescript-eslint/no-unsafe-member-access': 0,
        '@typescript-eslint/no-unsafe-return': 0
      }
    },
    {
      files: ['src/utils/thirdParty/**', 'src/types/third-party/**', 'src/utils/worklets/**'],
      rules: {
        'no-restricted-imports': 0
      }
    }
  ],
  rules: {
    /** 禁止显式使用 any 类型 */
    '@typescript-eslint/no-explicit-any': 'warn',

    /** 禁止 any 类型赋值 */
    '@typescript-eslint/no-unsafe-assignment': 'warn',

    /** 禁止访问 any 类型的成员 */
    '@typescript-eslint/no-unsafe-member-access': 'warn',

    /** 禁止调用 any 类型 */
    '@typescript-eslint/no-unsafe-call': 'warn',

    /** 禁止返回 any 类型 */
    '@typescript-eslint/no-unsafe-return': 'warn',

    /** 禁止将 any 作为参数传递 */
    '@typescript-eslint/no-unsafe-argument': 'warn',

    /** 要求函数参数有类型注解 */
    '@typescript-eslint/typedef': [
      'warn',
      {
        parameter: true
      }
    ],

    /** 允许变量与外部作用域同名 */
    '@typescript-eslint/no-shadow': 0,

    /** 禁止未使用的变量 */
    '@typescript-eslint/no-unused-vars': [
      2,
      {
        ignoreRestSiblings: true,
        caughtErrors: 'none',

        /** factory 实例仅用于 typeof 导出类型（如 const f = factory(Store)） */
        varsIgnorePattern: '^f$'
      }
    ],

    /** 强制类型使用 import type */
    '@typescript-eslint/consistent-type-imports': [
      'warn',
      {
        prefer: 'type-imports',
        disallowTypeAnnotations: false,
        fixStyle: 'separate-type-imports'
      }
    ],

    /** 单行最大长度 200 */
    'max-len': ['error', 200],

    /** 允许相同变量名 */
    'no-shadow': 0,

    /** 禁止 console，警告级别 */
    'no-console': ['warn'],

    /** 优先使用 const */
    'prefer-const': [
      'error',
      {
        ignoreReadBeforeAssign: true
      }
    ],

    /** 允许在 didMount 中 setState */
    'react/no-did-mount-set-state': 0,

    /** 允许嵌套组件 */
    'react/no-unstable-nested-components': 0,

    /** 允许使用 == */
    eqeqeq: 0,

    /** parseInt 允许不填进制 */
    radix: 0,

    /** 设置最大嵌套深度 */
    'max-depth': ['warn', 5],

    /** useEffect 依赖检查 */
    'react-hooks/exhaustive-deps': 'warn',

    /** memoStyles 中要求使用 computed */
    'bangumi/require-computed-in-memo-styles': 'warn',

    /** create 中禁止使用 computed */
    'bangumi/forbid-computed-in-create': 'warn',

    /** 禁止未使用的样式 key */
    'bangumi/no-unused-style-key': 'warn',

    /** 样式值小数应取整 */
    'bangumi/floor-decimal-in-styles': 'warn',

    /** 禁止绕过封装直接引用 HTML 解析引擎 / worklets */
    'no-restricted-imports': [
      'error',
      {
        paths: [
          {
            name: 'cheerio',
            message: 'HTML 解析统一走 @utils/thirdParty/html 的 cParse / cFind / cMap / cText'
          },
          {
            name: 'cheerio/slim',
            message: 'HTML 解析统一走 @utils/thirdParty/html 的 cParse / cFind / cMap / cText'
          },
          {
            name: 'cheerio-without-node-native',
            message: 'legacy 引擎仅测试对照用, 生产代码不引用'
          },
          {
            name: 'react-native-safe-area-context',
            message: '安全区布局用 @components/safe-area-view，测量用 @utils/thirdParty/safe-area'
          },
          {
            name: 'react-native',
            importNames: ['SafeAreaView'],
            message: '安全区布局统一用 @components/safe-area-view'
          },
          {
            name: 'react-native-worklets',
            message: '跨线程调度统一走 @utils/worklets (Android reanimated 3.6 无此 API)'
          },
          {
            name: 'react',
            importNames: ['MutableRefObject'],
            message: 'ref 类型统一用 @types 的 Ref (React 19 弃用 MutableRefObject)'
          }
        ]
      }
    ]
  }
}
