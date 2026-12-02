import { SHOWCASE_ROUTE_PREFIXES } from '@/data/uiShowcase'

export const DESIGN_SYSTEM_ROUTE_PREFIXES = [
  '/design-system',
  '/components',
  '/page-template/crud-page',
  '/page-template/detail-page',
  '/page-template/form',
  '/page-template/form-stepper',
  '/page-template/login',
  '/page-template/sidebar',
  '/page-template/signup',
  '/page-template/stat-card',
] as const

export const KIT_ROUTE_PREFIXES = [
  ...DESIGN_SYSTEM_ROUTE_PREFIXES,
  ...SHOWCASE_ROUTE_PREFIXES,
] as const

export type KitSection = 'design-system' | 'showcase' | 'app'

const matchesPrefix = (path: string, prefix: string) => {
  if (prefix.endsWith('/'))
    return path.startsWith(prefix)

  return path === prefix || path.startsWith(`${prefix}/`)
}

export function useKitMode() {
  const route = useRoute()
  const { public: { showKit } } = useRuntimeConfig()

  const isDesignSystemRoute = computed(() =>
    DESIGN_SYSTEM_ROUTE_PREFIXES.some(prefix => matchesPrefix(route.path, prefix)),
  )

  const isShowcaseRoute = computed(() =>
    !isDesignSystemRoute.value
    && SHOWCASE_ROUTE_PREFIXES.some(prefix => matchesPrefix(route.path, prefix)),
  )

  const isKitRoute = computed(() =>
    isDesignSystemRoute.value || isShowcaseRoute.value,
  )

  const kitSection = computed<KitSection>(() => {
    if (isDesignSystemRoute.value)
      return 'design-system'
    if (isShowcaseRoute.value)
      return 'showcase'
    return 'app'
  })

  return {
    showKit: Boolean(showKit),
    isKitRoute,
    isDesignSystemRoute,
    isShowcaseRoute,
    kitSection,
  }
}
