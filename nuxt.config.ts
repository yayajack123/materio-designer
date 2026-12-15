import { fileURLToPath } from 'node:url'
import vuetify from 'vite-plugin-vuetify'
import svgLoader from 'vite-svg-loader'
import {
  createDsTemplateNodeTransform,
  shouldEnableDsInspector,
  viteDsComponentMetaPlugin,
} from './plugins/ds-inspector/vite-ds-meta'

const projectRootDir = fileURLToPath(new URL('.', import.meta.url))
const enableDsInspector = shouldEnableDsInspector(process.env)

function shouldEnableKit(env: NodeJS.ProcessEnv = process.env): boolean {
  const explicit = env.NUXT_PUBLIC_SHOW_KIT?.trim().toLowerCase()
  if (explicit === 'false' || explicit === '0')
    return false
  if (explicit === 'true' || explicit === '1')
    return true

  const appEnv = (env.APP_ENV || '').trim().toLowerCase()
  if (['development', 'dev', 'staging', 'preview'].includes(appEnv))
    return true
  if (appEnv === 'production')
    return false

  // Default to true so demo deployments (e.g. Vercel) include /landing and kit docs unless explicitly disabled
  return true
}

const enableKit = shouldEnableKit(process.env)

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  // Agent worktrees live in .claude/worktrees with their own node_modules; watching them hits EMFILE.
  ignore: ['.claude/**'],
  app: {
    head: {
      titleTemplate: '%s',
    },
  },

  devtools: {
    enabled: true,
  },

  css: [
    '@core/scss/template/index.scss',
    '@styles/styles.scss',
    '@/plugins/iconify/icons.css',
  ],

  runtimeConfig: {
    public: {
      appName: 'Admin Starter',
      appLogo: '',
      appFavicon: '/favicon.ico',
      brandPrimary: '#10AF13',
      appEnv: process.env.APP_ENV || '',
      appBaseUrl: process.env.APP_BASE_URL || '',
      apiBaseUrl: process.env.API_BASE_URL || '',
      sanctumBaseUrl: process.env.SANCTUM_BASE_URL || '',
      authEnabled: process.env.AUTH_ENABLED === 'true',
      dsInspector: enableDsInspector,
      showKit: enableKit,
    }
  },

  components: {
    dirs: [{
      path: '@/@core/components',
      pathPrefix: false,
    }, {
      path: '~/components/global',
      global: true,
    }, {
      path: '~/components',
      pathPrefix: false,
    }],
  },

  plugins: ['@/plugins/vuetify/index.ts', '@/plugins/iconify/index.ts', '@/plugins/lordicon.client.ts'],

  imports: {
    dirs: ['./@core/utils', './@core/composable/', './plugins/*/composables/*'],
  },

  hooks: {
    'pages:extend'(pages) {
      if (enableKit)
        return

      const excludedPrefixes = [
        '/design-system',
        '/components',
        '/page-template',
        '/create',
        '/themes',
        '/landing',
        '/daily-journal',
        '/marketing',
        '/meeting-journal',
        '/students',
      ]

      const excludedExactPaths = new Set([
        '/account',
        '/assessments',
        '/attendance',
        '/attendance-detail',
        '/classes',
        '/course',
        '/dashboard-teacher',
        '/event',
        '/my-attendance',
        '/permission',
        '/reports',
        '/role',
        '/schedule',
        '/student-detail',
        '/student-meeting-journal',
        '/student-session-detail',
        '/student-session-history',
        '/user',
        '/user-variant-2',
      ])

      const isExcluded = (path: string) =>
        excludedExactPaths.has(path)
        || excludedPrefixes.some(prefix => path === prefix || path.startsWith(`${prefix}/`))

      const filterPages = (routes: typeof pages) => {
        for (let i = routes.length - 1; i >= 0; i--) {
          const route = routes[i]
          if (isExcluded(route.path)) {
            routes.splice(i, 1)
            continue
          }
          if (route.children?.length)
            filterPages(route.children)
        }
      }

      filterPages(pages)
    },
  },

  experimental: {
    typedPages: true,
  },

  typescript: {
    tsConfig: {
      compilerOptions: {
        paths: {
          '@/*': ['../*'],
          '@themeConfig': ['../themeConfig.ts'],
          '@layouts/*': ['../@layouts/*'],
          '@layouts': ['../@layouts'],
          '@core/*': ['../@core/*'],
          '@core': ['../@core'],
          '@images/*': ['../assets/images/*'],
          '@styles/*': ['../assets/styles/*'],
          '@validators': ['../@core/utils/validators'],
          '@db/*': ['../server/fake-db/*'],
          '@api-utils/*': ['../server/utils/*'],
        },
      },
    },
  },

  // ℹ️ Disable source maps until this is resolved: https://github.com/vuetifyjs/vuetify-loader/issues/290
  sourcemap: {
    server: false,
    client: false,
  },

  vue: {
    compilerOptions: {
      isCustomElement: tag => tag === 'swiper-container' || tag === 'swiper-slide' || tag === 'lord-icon',
      nodeTransforms: enableDsInspector ? [createDsTemplateNodeTransform(projectRootDir)] : [],
    },
  },

  vite: {
    server: { watch: { ignored: ['**/.claude/**'] } },
    define: {
      'process.env': {},
      ...(enableDsInspector ? { __VUE_PROD_DEVTOOLS__: true } : {}),
    },

    resolve: {
      alias: {
        '@': fileURLToPath(new URL('.', import.meta.url)),
        '@themeConfig': fileURLToPath(new URL('./themeConfig.ts', import.meta.url)),
        '@core': fileURLToPath(new URL('./@core', import.meta.url)),
        '@layouts': fileURLToPath(new URL('./@layouts', import.meta.url)),
        '@images': fileURLToPath(new URL('./assets/images/', import.meta.url)),
        '@styles': fileURLToPath(new URL('./assets/styles/', import.meta.url)),
        '@configured-variables': fileURLToPath(new URL('./assets/styles/variables/_template.scss', import.meta.url)),
        '@db': fileURLToPath(new URL('./server/fake-db/', import.meta.url)),
        '@api-utils': fileURLToPath(new URL('./server/utils/', import.meta.url)),
      },
    },

    build: {
      chunkSizeWarningLimit: 5000,
    },

    optimizeDeps: {
      exclude: ['vuetify'],
    },

    plugins: [
      svgLoader(),
      vuetify({
        styles: {
          configFile: 'assets/styles/variables/_vuetify.scss',
        },
      }),
      ...(enableDsInspector ? [viteDsComponentMetaPlugin(projectRootDir)] : []),
    ],
  },
  build: {
    transpile: ['vuetify'],
  },
  modules: ['@vueuse/nuxt', '@nuxtjs/i18n', '@nuxtjs/device', '@pinia/nuxt', '@kgierke/nuxt-basic-auth'],
  basicAuth: {
    enabled: process.env.APP_ENV === 'development', // make sure that bacic auth only active in development mode
    users: [
      {
        username: process.env.BASIC_AUTH_USERNAME || 'admin',
        password: process.env.BASIC_AUTH_PASSWORD || 'change-me',
      },
    ],
    allowedRoutes: ['/api/.*']
}
})
