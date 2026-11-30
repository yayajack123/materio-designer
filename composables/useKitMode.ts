export const KIT_ROUTE_PREFIXES = ['/design-system', '/components', '/page-template'] as const

export function useKitMode() {
  const route = useRoute()
  const { public: { showKit } } = useRuntimeConfig()

  const isKitRoute = computed(() =>
    KIT_ROUTE_PREFIXES.some(prefix => route.path === prefix || route.path.startsWith(`${prefix}/`)),
  )

  return {
    showKit: Boolean(showKit),
    isKitRoute,
  }
}
