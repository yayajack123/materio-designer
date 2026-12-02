import { useEventListener, usePreferredReducedMotion, useStorage } from '@vueuse/core'
import {
  type DsInspectionResult,
  type DsPageScanSummary,
  buildAuditSkillPrompt,
  inspectDomElement,
  resolveInspectableElement,
  scanCurrentPageDom,
} from '@/utils/designSystemAuditRules'

export type DsDockCorner = 'bottom-end' | 'bottom-start' | 'top-end'

export function useDsInspectorState() {
  const isActive = useState<boolean>('materio-ds-inspector-active', () => false)
  const keyboardTriggered = useState<boolean>('materio-ds-inspector-kb', () => false)

  function setInspectorActive(nextState?: boolean, viaKeyboard = false) {
    keyboardTriggered.value = viaKeyboard
    isActive.value = nextState ?? !isActive.value
  }

  return {
    isActive,
    keyboardTriggered,
    setInspectorActive,
  }
}

export function useDesignSystemInspector() {
  const route = useRoute()
  const { activePresetId } = useDesignSystemTheme()
  const prefersReducedMotion = usePreferredReducedMotion()
  const { isActive, keyboardTriggered } = useDsInspectorState()

  const showSummaryPanel = ref(false)
  const includeShellInScan = ref(false)
  const dockCorner = useStorage<DsDockCorner>('materio-ds-inspector-dock', 'bottom-end')

  const hoveredResult = shallowRef<DsInspectionResult | null>(null)
  const pinnedResult = shallowRef<DsInspectionResult | null>(null)
  const pageSummary = shallowRef<DsPageScanSummary | null>(null)
  const copyFeedback = ref('')
  const hasFloatingChatCollision = ref(false)

  const activeResult = computed(() => pinnedResult.value ?? hoveredResult.value)

  let rafId: number | null = null
  let lastHoveredEl: HTMLElement | null = null
  let copyTimer: ReturnType<typeof setTimeout> | null = null

  function checkFloatingCollisions() {
    if (!import.meta.client)
      return

    hasFloatingChatCollision.value = Boolean(document.querySelector('.floating-chat'))
  }

  function refreshPageScan() {
    if (!import.meta.client)
      return

    checkFloatingCollisions()
    pageSummary.value = scanCurrentPageDom(document.body, {
      includeShell: includeShellInScan.value,
    })
  }

  function setIncludeShellInScan(val: boolean) {
    includeShellInScan.value = val
    refreshPageScan()
  }

  function refreshActiveRects() {
    if (pinnedResult.value) {
      if (!document.body.contains(pinnedResult.value.element))
        pinnedResult.value = null
      else
        pinnedResult.value = inspectDomElement(pinnedResult.value.element)
    }
    else if (hoveredResult.value) {
      if (!document.body.contains(hoveredResult.value.element))
        hoveredResult.value = null
      else
        hoveredResult.value = inspectDomElement(hoveredResult.value.element)
    }
  }

  function toggleInspector(nextState?: boolean, viaKeyboard = false) {
    keyboardTriggered.value = viaKeyboard
    const targetState = nextState ?? !isActive.value
    isActive.value = targetState

    if (targetState) {
      refreshPageScan()
    }
    else {
      hoveredResult.value = null
      pinnedResult.value = null
      lastHoveredEl = null
      showSummaryPanel.value = false
    }
  }

  function toggleSummaryPanel(viaKeyboard = false) {
    keyboardTriggered.value = viaKeyboard
    const next = !showSummaryPanel.value
    showSummaryPanel.value = next
    if (next) {
      // Prevent simultaneous HUD + summary card overlap
      pinnedResult.value = null
      hoveredResult.value = null
      lastHoveredEl = null
      refreshPageScan()
    }
  }

  function unpinTarget(viaKeyboard = false) {
    keyboardTriggered.value = viaKeyboard
    pinnedResult.value = null
    lastHoveredEl = null
  }

  function focusAndPinElement(el: HTMLElement) {
    if (!document.body.contains(el))
      return

    // Close summary popover so pinned HUD never overlaps summary card
    showSummaryPanel.value = false
    isActive.value = true

    el.scrollIntoView({
      behavior: prefersReducedMotion.value === 'reduce' ? 'auto' : 'smooth',
      block: 'center',
      inline: 'nearest',
    })

    // Re-measure after scroll settles
    pinnedResult.value = inspectDomElement(el)
    requestAnimationFrame(() => {
      if (document.body.contains(el))
        pinnedResult.value = inspectDomElement(el)
    })
  }

  function cycleDockCorner() {
    const order: DsDockCorner[] = ['bottom-end', 'bottom-start', 'top-end']
    const idx = order.indexOf(dockCorner.value)
    dockCorner.value = order[(idx + 1) % order.length]
  }

  async function copyAuditPrompt(forElement = false) {
    const prompt = buildAuditSkillPrompt(route.fullPath, forElement ? activeResult.value : null)
    try {
      await navigator.clipboard.writeText(prompt)
      copyFeedback.value = forElement ? 'Prompt komponen disalin' : 'Prompt audit halaman disalin'
    }
    catch {
      copyFeedback.value = 'Gagal menyalin otomatis'
    }

    if (copyTimer)
      clearTimeout(copyTimer)

    copyTimer = setTimeout(() => {
      copyFeedback.value = ''
    }, 2200)
  }

  if (import.meta.client) {
    useEventListener(window, 'pointermove', (event: PointerEvent) => {
      if (!isActive.value || pinnedResult.value || showSummaryPanel.value)
        return

      if (rafId !== null)
        return

      const { clientX, clientY } = event
      rafId = requestAnimationFrame(() => {
        rafId = null
        const hit = document.elementFromPoint(clientX, clientY)
        if (hit?.closest('[data-ds-inspector-ui]'))
          return

        const resolved = resolveInspectableElement(hit)
        if (!resolved) {
          hoveredResult.value = null
          lastHoveredEl = null

          return
        }

        if (resolved === lastHoveredEl && hoveredResult.value) {
          const updatedRect = resolved.getBoundingClientRect()
          hoveredResult.value = {
            ...hoveredResult.value,
            rect: updatedRect,
          }

          return
        }

        lastHoveredEl = resolved
        hoveredResult.value = inspectDomElement(resolved)
      })
    }, { passive: true })

    // Capture-phase click handler prevents accidental page actions while picking elements
    useEventListener(window, 'click', (event: MouseEvent) => {
      if (!isActive.value)
        return

      const rawTarget = event.target as Element | null
      if (!rawTarget || rawTarget.closest('[data-ds-inspector-ui], [data-ds-inspector-control]'))
        return

      const resolved = resolveInspectableElement(rawTarget)
      if (!resolved)
        return

      event.preventDefault()
      event.stopPropagation()
      event.stopImmediatePropagation()

      keyboardTriggered.value = event.detail === 0
      showSummaryPanel.value = false
      pinnedResult.value = inspectDomElement(resolved)
    }, { capture: true })

    useEventListener(window, 'scroll', () => {
      if (!isActive.value && !showSummaryPanel.value)
        return

      requestAnimationFrame(refreshActiveRects)
    }, { capture: true, passive: true })

    useEventListener(window, 'resize', () => {
      if (!isActive.value && !showSummaryPanel.value)
        return

      requestAnimationFrame(() => {
        checkFloatingCollisions()
        refreshActiveRects()
      })
    }, { passive: true })

    useEventListener(window, 'keydown', (event: KeyboardEvent) => {
      // Alt + Shift + D toggles Design System Inspector globally (no animation on keyboard toggle)
      if (event.altKey && event.shiftKey && event.code === 'KeyD') {
        event.preventDefault()
        toggleInspector(undefined, true)

        return
      }

      if (event.key === 'Escape') {
        if (pinnedResult.value) {
          event.preventDefault()
          unpinTarget(true)
        }
        else if (showSummaryPanel.value) {
          event.preventDefault()
          showSummaryPanel.value = false
        }
        else if (isActive.value) {
          event.preventDefault()
          toggleInspector(false, true)
        }
      }
    })

    watch(activePresetId, async () => {
      await nextTick()
      if (isActive.value || showSummaryPanel.value) {
        refreshActiveRects()
        refreshPageScan()
      }
    }, { flush: 'post' })

    watch(isActive, active => {
      if (active) {
        refreshPageScan()
      }
      else {
        hoveredResult.value = null
        pinnedResult.value = null
        lastHoveredEl = null
        showSummaryPanel.value = false
      }
    })

    watch(() => route.fullPath, () => {
      hoveredResult.value = null
      pinnedResult.value = null
      lastHoveredEl = null
      nextTick(() => {
        checkFloatingCollisions()
        if (isActive.value || showSummaryPanel.value)
          refreshPageScan()
      })
    }, { immediate: true })
  }

  return {
    isActive,
    showSummaryPanel,
    includeShellInScan,
    keyboardTriggered,
    dockCorner,
    hoveredResult,
    pinnedResult,
    activeResult,
    pageSummary,
    copyFeedback,
    hasFloatingChatCollision,
    toggleInspector,
    toggleSummaryPanel,
    setIncludeShellInScan,
    unpinTarget,
    focusAndPinElement,
    cycleDockCorner,
    refreshPageScan,
    copyAuditPrompt,
  }
}
