<script setup lang="ts">
import { computePosition, flip, offset, shift } from '@floating-ui/dom'
import { useTheme } from 'vuetify'
import { useConfigStore } from '@core/stores/config'
import { hexToRgb } from '@core/utils/colorConverter'
import { DS_STATUS_META } from '@/utils/designSystemAuditRules'
import { useDesignSystemInspector } from '@/composables/useDesignSystemInspector'

const theme = useTheme()
const configStore = useConfigStore()
const summaryPanelId = 'ds-inspector-summary-panel'

const {
  isActive,
  showSummaryPanel,
  includeShellInScan,
  keyboardTriggered,
  dockCorner,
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
} = useDesignSystemInspector()

const hudRef = ref<HTMLElement | null>(null)
const hudCoords = ref({ x: 16, y: 16 })
const isMobileViewport = ref(false)

function syncViewportMode() {
  if (!import.meta.client)
    return

  isMobileViewport.value = window.innerWidth < 600
}

async function updateHudPosition() {
  const result = activeResult.value
  const hudEl = hudRef.value
  if (!result || !hudEl || isMobileViewport.value || showSummaryPanel.value)
    return

  const rect = result.rect
  const virtualAnchor = {
    getBoundingClientRect: () => rect,
  }

  const safePadding = {
    top: dockCorner.value === 'top-end' ? 128 : 16,
    right: 16,
    bottom: dockCorner.value === 'top-end' ? 16 : (hasFloatingChatCollision.value ? 124 : 76),
    left: 16,
  }

  try {
    const { x, y } = await computePosition(virtualAnchor, hudEl, {
      strategy: 'fixed',
      placement: 'bottom-start',
      middleware: [
        offset(({ placement }) => (placement.startsWith('top') ? 32 : 10)),
        flip({ padding: safePadding }),
        shift({ padding: safePadding }),
      ],
    })

    hudCoords.value = {
      x: Math.round(x),
      y: Math.round(y),
    }
  }
  catch {
    hudCoords.value = {
      x: Math.max(16, Math.min(Math.round(rect.left), window.innerWidth - 380)),
      y: Math.max(16, Math.round(rect.bottom + 10)),
    }
  }
}

watch([activeResult, isMobileViewport, dockCorner, showSummaryPanel], () => {
  nextTick(updateHudPosition)
})

onMounted(() => {
  syncViewportMode()
  window.addEventListener('resize', syncViewportMode, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', syncViewportMode)
})

const activeStatusMeta = computed(() => {
  if (!activeResult.value)
    return null

  return DS_STATUS_META[activeResult.value.status]
})

const reticleStyle = computed(() => {
  const r = activeResult.value?.rect
  if (!r)
    return {}

  const statusColorVar = activeStatusMeta.value?.color ?? 'primary'

  return {
    transform: `translate3d(${Math.round(r.left)}px, ${Math.round(r.top)}px, 0)`,
    inlineSize: `${Math.max(4, Math.round(r.width))}px`,
    blockSize: `${Math.max(4, Math.round(r.height))}px`,
    '--ds-reticle-rgb': `var(--v-theme-${statusColorVar})`,
  }
})

const reticleBadgeInside = computed(() => {
  const r = activeResult.value?.rect
  if (!r)
    return false

  return r.top < 30
})

const hudStyle = computed(() => {
  if (isMobileViewport.value)
    return {}

  return {
    transform: `translate3d(${hudCoords.value.x}px, ${hudCoords.value.y}px, 0)`,
  }
})

const dockClasses = computed(() => [
  `ds-dock--${dockCorner.value}`,
  {
    'ds-dock--chat-offset': dockCorner.value === 'bottom-end' && hasFloatingChatCollision.value,
    'ds-no-motion': keyboardTriggered.value,
  },
])

const issueCount = computed(() => {
  if (!pageSummary.value)
    return 0

  return pageSummary.value.penyimpangan + pageSummary.value.perluVerifikasi
})

function handleToggleClick(event: MouseEvent) {
  toggleInspector(undefined, event.detail === 0)
}

function handleSummaryToggle(event: MouseEvent) {
  toggleSummaryPanel(event.detail === 0)
}
</script>

<template>
  <Teleport to="body">
    <div
      :class="['ds-inspector-root', `v-theme--${theme.global.name.value}`, { 'ds-no-motion': keyboardTriggered }]"
      :style="`--v-global-theme-primary: ${hexToRgb(theme.current.value.colors.primary)}`"
      :dir="configStore.isAppRTL ? 'rtl' : 'ltr'"
      data-ds-inspector-ui="true"
    >
      <!-- Polite live region for copy / mode status -->
      <div
        class="ds-sr-only"
        role="status"
        aria-live="polite"
      >
        {{ copyFeedback }}
      </div>

      <!-- Highlight Reticle on Hovered / Pinned Element -->
      <div
        v-if="isActive && !showSummaryPanel && activeResult && activeStatusMeta"
        class="ds-reticle"
        :class="{ 'ds-reticle--pinned': Boolean(pinnedResult) }"
        :style="reticleStyle"
        aria-hidden="true"
      >
        <div
          class="ds-reticle__badge"
          :class="{ 'ds-reticle__badge--inside': reticleBadgeInside }"
        >
          <span class="font-weight-medium">{{ activeResult.displayName }}</span>
          <span class="ds-reticle__sep">·</span>
          <span>{{ activeStatusMeta.label }}</span>
          <span
            v-if="pinnedResult"
            class="ds-reticle__pin-tag"
          >
            Pinned
          </span>
        </div>
      </div>

      <!-- Floating Element Inspection HUD (hidden when Summary Panel is open to avoid overlap) -->
      <Transition name="ds-hud-fade">
        <VCard
          v-if="isActive && !showSummaryPanel && activeResult && activeStatusMeta"
          ref="hudRef"
          variant="outlined"
          class="ds-hud bg-surface"
          :class="{
            'ds-hud--interactive': Boolean(pinnedResult),
            'ds-hud--mobile': isMobileViewport,
          }"
          :style="hudStyle"
          role="region"
          aria-label="Detail inspeksi Design System"
        >
          <div class="ds-card-body">
            <!-- Header: Component Name + Status Chip + Unpin -->
            <div class="ds-section-fixed d-flex align-start justify-space-between gap-2">
              <div class="ds-min-w-0">
                <div class="d-flex align-center flex-wrap gap-2">
                  <span class="text-subtitle-1 font-weight-medium text-high-emphasis">
                    {{ activeResult.displayName }}
                  </span>
                  <VChip
                    size="x-small"
                    :color="activeStatusMeta.color"
                    variant="tonal"
                    class="flex-shrink-0"
                  >
                    <VIcon
                      start
                      size="14"
                      :icon="activeStatusMeta.icon"
                      aria-hidden="true"
                    />
                    {{ activeStatusMeta.label }}
                  </VChip>
                </div>
                <div class="text-caption text-medium-emphasis mt-1 ds-wrap-text">
                  <span>{{ activeResult.categoryLabel }}</span>
                  <template v-if="activeResult.sourceLoc">
                    <span class="mx-1">·</span>
                    <code class="ds-loc-code">{{ activeResult.sourceLoc }}</code>
                  </template>
                </div>
              </div>

              <IconBtn
                v-if="pinnedResult"
                size="x-small"
                class="flex-shrink-0"
                aria-label="Lepas pin elemen (Escape)"
                @click="unpinTarget($event.detail === 0)"
              >
                <VIcon
                  size="18"
                  icon="ri-close-line"
                  aria-hidden="true"
                />
              </IconBtn>
            </div>

            <!-- Ancestor Component Trail (interactive when pinned) -->
            <div
              v-if="activeResult.ancestors.length"
              class="ds-section-fixed d-flex align-center flex-wrap gap-1 text-caption text-medium-emphasis"
            >
              <span>Hirarki:</span>
              <template
                v-for="(anc, idx) in activeResult.ancestors"
                :key="`${anc.label}-${idx}`"
              >
                <button
                  v-if="pinnedResult"
                  type="button"
                  class="ds-ancestor-btn text-caption"
                  @click="focusAndPinElement(anc.element)"
                >
                  {{ anc.label }}
                </button>
                <span v-else>{{ anc.label }}</span>
                <span aria-hidden="true">/</span>
              </template>
              <span class="text-high-emphasis font-weight-medium">{{ activeResult.displayName }}</span>
            </div>

            <VDivider class="ds-section-fixed" />

            <!-- Findings List or Compliant Summary -->
            <div
              v-if="activeResult.findings.length"
              class="ds-findings-scroll"
            >
              <div
                v-for="finding in activeResult.findings"
                :key="finding.id"
                class="ds-finding-item"
                :class="`ds-finding-item--${DS_STATUS_META[finding.status].color}`"
              >
                <div class="d-flex align-start justify-space-between gap-2">
                  <span class="text-body-2 font-weight-medium text-high-emphasis ds-wrap-text">
                    {{ finding.title }}
                  </span>
                  <VChip
                    size="x-small"
                    :color="DS_STATUS_META[finding.status].color"
                    variant="tonal"
                    class="flex-shrink-0"
                  >
                    {{ finding.impact }}
                  </VChip>
                </div>
                <div class="text-caption text-medium-emphasis ds-wrap-text">
                  <code class="ds-loc-code">{{ finding.evidence }}</code>
                  <span class="mx-1">·</span>
                  <span>{{ finding.ruleRef }}</span>
                </div>
                <p class="text-body-2 text-high-emphasis mb-0 ds-wrap-text">
                  {{ finding.recommendation }}
                </p>
              </div>
            </div>

            <div
              v-else
              class="ds-section-fixed text-body-2 text-medium-emphasis ds-wrap-text"
            >
              Komponen dan nilai token runtime sesuai aturan <code class="ds-loc-code">spec/design.md</code>.
            </div>

            <!-- Props & Computed Token Snapshot -->
            <div class="ds-section-fixed ds-token-grid text-caption">
              <div class="ds-wrap-text">
                <span class="text-medium-emphasis">Font:</span>
                <span class="text-high-emphasis ms-1">
                  {{ activeResult.tokens.fontFamily }} {{ activeResult.tokens.fontSize }}/{{ activeResult.tokens.lineHeight }} ({{ activeResult.tokens.fontWeight }})
                </span>
              </div>
              <div class="ds-wrap-text">
                <span class="text-medium-emphasis">Radius & Padding:</span>
                <span class="text-high-emphasis ms-1">
                  r={{ activeResult.tokens.borderRadius }} · px={{ activeResult.tokens.paddingInline }}
                </span>
              </div>
            </div>

            <div
              v-if="activeResult.propsSummary.length"
              class="ds-section-fixed d-flex flex-wrap gap-1"
            >
              <VChip
                v-for="prop in activeResult.propsSummary"
                :key="prop.name"
                size="x-small"
                :color="prop.origin === 'explicit' ? 'primary' : 'secondary'"
                variant="tonal"
              >
                {{ prop.name }}={{ prop.value }}
                <span
                  v-if="prop.origin === 'default'"
                  class="ms-1 opacity-70"
                >(default)</span>
              </VChip>
            </div>

            <!-- Footer Hint / Pinned Actions -->
            <div class="ds-section-fixed d-flex align-center justify-space-between gap-2 pt-1">
              <span
                v-if="!pinnedResult"
                class="text-caption text-medium-emphasis ds-wrap-text"
              >
                Klik elemen untuk pin detail & salin prompt · Esc keluar
              </span>
              <template v-else>
                <VBtn
                  size="small"
                  variant="tonal"
                  color="primary"
                  prepend-icon="ri-file-copy-line"
                  class="flex-shrink-0"
                  @click="copyAuditPrompt(true)"
                >
                  {{ copyFeedback || 'Salin prompt audit' }}
                </VBtn>
                <VBtn
                  size="small"
                  variant="text"
                  color="secondary"
                  class="flex-shrink-0"
                  @click="unpinTarget($event.detail === 0)"
                >
                  Lanjut hover
                </VBtn>
              </template>
            </div>
          </div>
        </VCard>
      </Transition>

      <!-- Docked Floating Control Bar & Page Summary Popover -->
      <div
        class="ds-dock"
        :class="dockClasses"
      >
        <Transition name="ds-hud-fade">
          <VCard
            v-if="showSummaryPanel && pageSummary"
            :id="summaryPanelId"
            variant="outlined"
            class="ds-summary-card bg-surface mb-2"
            role="region"
            aria-label="Ringkasan audit halaman saat ini"
          >
            <div class="ds-card-body">
              <div class="ds-section-fixed d-flex align-start justify-space-between gap-2">
                <div class="ds-min-w-0">
                  <h2 class="text-subtitle-1 font-weight-medium text-high-emphasis mb-0">
                    Audit Design System Halaman
                  </h2>
                  <p class="text-caption text-medium-emphasis mb-0 mt-1">
                    {{ pageSummary.totalInspected }} node diperiksa ({{ includeShellInScan ? 'Halaman + Shell' : 'Konten halaman' }})
                  </p>
                </div>
                <div class="d-flex align-center gap-1 flex-shrink-0">
                  <VChip
                    size="x-small"
                    :color="includeShellInScan ? 'primary' : 'secondary'"
                    :variant="includeShellInScan ? 'flat' : 'tonal'"
                    role="button"
                    tabindex="0"
                    :aria-pressed="includeShellInScan"
                    @click="setIncludeShellInScan(!includeShellInScan)"
                    @keydown.enter.prevent="setIncludeShellInScan(!includeShellInScan)"
                    @keydown.space.prevent="setIncludeShellInScan(!includeShellInScan)"
                  >
                    + Shell
                  </VChip>
                  <IconBtn
                    size="x-small"
                    aria-label="Muat ulang pemindaian halaman"
                    @click="refreshPageScan"
                  >
                    <VIcon
                      size="18"
                      icon="ri-refresh-line"
                      aria-hidden="true"
                    />
                  </IconBtn>
                  <IconBtn
                    size="x-small"
                    aria-label="Tutup ringkasan halaman"
                    @click="showSummaryPanel = false"
                  >
                    <VIcon
                      size="18"
                      icon="ri-close-line"
                      aria-hidden="true"
                    />
                  </IconBtn>
                </div>
              </div>

              <div class="ds-section-fixed d-flex flex-wrap gap-2">
                <VChip
                  size="small"
                  color="success"
                  variant="tonal"
                >
                  Sesuai: {{ pageSummary.sesuai }}
                </VChip>
                <VChip
                  size="small"
                  color="error"
                  variant="tonal"
                >
                  Penyimpangan: {{ pageSummary.penyimpangan }}
                </VChip>
                <VChip
                  size="small"
                  color="warning"
                  variant="tonal"
                >
                  Verifikasi: {{ pageSummary.perluVerifikasi }}
                </VChip>
                <VChip
                  size="small"
                  color="info"
                  variant="tonal"
                >
                  Peluang reuse: {{ pageSummary.peluangReuse }}
                </VChip>
              </div>

              <VDivider class="ds-section-fixed" />

              <div
                v-if="pageSummary.topFindings.length"
                class="ds-summary-list"
              >
                <button
                  v-for="(item, idx) in pageSummary.topFindings"
                  :key="`${item.finding.id}-${idx}`"
                  type="button"
                  class="ds-summary-item"
                  @click="focusAndPinElement(item.element)"
                >
                  <div class="ds-summary-item__header">
                    <span class="text-body-2 font-weight-medium text-high-emphasis text-truncate">
                      {{ item.displayName }}
                    </span>
                    <VChip
                      size="x-small"
                      :color="DS_STATUS_META[item.finding.status].color"
                      variant="tonal"
                      class="flex-shrink-0"
                    >
                      {{ DS_STATUS_META[item.finding.status].label }}
                    </VChip>
                  </div>
                  <div class="text-caption text-medium-emphasis ds-item-desc">
                    {{ item.finding.title }}
                  </div>
                  <div
                    v-if="item.sourceLoc"
                    class="ds-item-loc"
                  >
                    <code class="ds-loc-code">{{ item.sourceLoc }}</code>
                  </div>
                </button>
              </div>
              <p
                v-else
                class="ds-section-fixed text-body-2 text-medium-emphasis mb-0 ds-wrap-text"
              >
                Tidak ditemukan penyimpangan pada elemen yang sedang ter-render di area ini.
              </p>

              <div class="ds-section-fixed d-flex align-center justify-space-between gap-3 pt-1">
                <span class="text-caption text-medium-emphasis ds-min-w-0 ds-wrap-text">
                  Cabang v-if tertutup perlu audit source
                </span>
                <VBtn
                  size="small"
                  variant="outlined"
                  color="primary"
                  prepend-icon="ri-file-copy-line"
                  class="flex-shrink-0"
                  @click="copyAuditPrompt(false)"
                >
                  {{ copyFeedback || 'Prompt halaman' }}
                </VBtn>
              </div>
            </div>
          </VCard>
        </Transition>

        <!-- Floating Pill Toolbar -->
        <div
          class="ds-pill-bar bg-surface d-inline-flex align-center gap-1 pa-1"
          role="toolbar"
          aria-label="Kontrol Design System Inspector"
        >
          <VBtn
            size="small"
            :variant="isActive ? 'flat' : 'text'"
            :color="isActive ? 'primary' : 'default'"
            prepend-icon="ri-focus-3-line"
            class="ds-pressable"
            :aria-pressed="isActive"
            aria-label="Inspect Design System (Alt+Shift+D)"
            @click="handleToggleClick"
          >
            {{ isActive ? 'Inspecting DS' : 'DS Audit' }}
          </VBtn>

          <VBtn
            v-if="isActive"
            size="small"
            :variant="showSummaryPanel ? 'tonal' : 'text'"
            :color="issueCount > 0 ? 'error' : 'success'"
            class="ds-pressable"
            :aria-expanded="showSummaryPanel"
            :aria-controls="summaryPanelId"
            @click="handleSummaryToggle"
          >
            {{ issueCount > 0 ? `${issueCount} temuan` : 'Ringkasan' }}
          </VBtn>

          <IconBtn
            size="x-small"
            class="ds-pressable"
            aria-label="Pindahkan posisi tombol inspector"
            @click="cycleDockCorner"
          >
            <VIcon
              size="16"
              icon="ri-drag-move-2-line"
              aria-hidden="true"
            />
          </IconBtn>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.ds-inspector-root {
  font-family: var(--ds-font, Poppins, sans-serif);
  color: rgba(var(--v-theme-on-surface), var(--v-high-emphasis-opacity));
}

.ds-sr-only {
  position: absolute;
  overflow: hidden;
  clip-path: inset(50%);
  inline-size: 1px;
  block-size: 1px;
  white-space: nowrap;
}

.ds-min-w-0 {
  min-inline-size: 0;
  flex: 1 1 auto;
}

.ds-section-fixed {
  flex: 0 0 auto;
}

.ds-wrap-text {
  overflow-wrap: anywhere;
  word-break: break-word;
  white-space: normal;
}

.ds-card-body {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  min-block-size: 0;
  overflow: hidden;
}

.ds-reticle {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 9991;
  pointer-events: none;
  border: 1.5px solid rgb(var(--ds-reticle-rgb));
  border-radius: 6px;
  background-color: rgba(var(--ds-reticle-rgb), 0.08);
}

.ds-reticle--pinned {
  border-width: 2px;
  background-color: rgba(var(--ds-reticle-rgb), 0.12);
}

.ds-reticle__badge {
  position: absolute;
  inset-block-end: calc(100% + 4px);
  inset-inline-start: -1.5px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding-block: 2px;
  padding-inline: 8px;
  border-radius: 999px;
  background-color: rgb(var(--ds-reticle-rgb));
  color: #fff;
  font-size: 12px;
  line-height: 18px;
  white-space: nowrap;
  max-inline-size: min(320px, 90vw);
  overflow: hidden;
  text-overflow: ellipsis;
}

.ds-reticle__badge--inside {
  inset-block-end: auto;
  inset-block-start: 4px;
  inset-inline-start: 4px;
}

.ds-reticle__sep {
  opacity: 0.8;
}

.ds-reticle__pin-tag {
  padding-inline: 5px;
  border-radius: 999px;
  background-color: rgba(0, 0, 0, 0.22);
  font-size: 11px;
}

.ds-hud {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 9993;
  display: flex;
  flex-direction: column;
  inline-size: min(388px, calc(100vw - 24px));
  max-block-size: min(520px, calc(100dvh - 96px));
  overflow: hidden;
  border-radius: 12px !important;
  border-color: rgba(var(--v-border-color), var(--v-border-opacity)) !important;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.14) !important;
  pointer-events: none;
}

.ds-hud--interactive {
  pointer-events: auto;
}

.ds-hud--mobile {
  transform: none !important;
  top: auto;
  left: 12px;
  right: 12px;
  bottom: 72px;
  inline-size: auto;
  max-block-size: 54dvh;
  pointer-events: auto;
}

.ds-findings-scroll {
  flex: 1 1 auto;
  min-block-size: 0;
  max-block-size: 220px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-inline-end: 2px;
}

.ds-finding-item {
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-block: 10px;
  padding-inline: 12px;
  border-radius: 8px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  background-color: rgba(var(--v-theme-on-surface), 0.02);
}

.ds-finding-item--error {
  border-inline-start: 3px solid rgb(var(--v-theme-error));
}

.ds-finding-item--warning {
  border-inline-start: 3px solid rgb(var(--v-theme-warning));
}

.ds-finding-item--info {
  border-inline-start: 3px solid rgb(var(--v-theme-info));
}

.ds-loc-code {
  display: inline;
  padding-block: 1px;
  padding-inline: 5px;
  border-radius: 4px;
  background-color: rgba(var(--v-theme-on-surface), 0.06);
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11.5px;
  line-height: 1.45;
  overflow-wrap: anywhere;
  word-break: break-all;
  white-space: normal;
}

.ds-token-grid {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.ds-ancestor-btn {
  appearance: none;
  padding-block: 2px;
  padding-inline: 8px;
  min-block-size: 24px;
  border: 0;
  border-radius: 999px;
  color: rgb(var(--v-theme-primary));
  background-color: rgba(var(--v-theme-primary), 0.08);
  cursor: pointer;
}

.ds-ancestor-btn:focus-visible,
.ds-summary-item:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}

.ds-dock {
  position: fixed;
  z-index: 9994;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.ds-dock--bottom-end {
  inset-block-end: 20px;
  inset-inline-end: 20px;
}

.ds-dock--bottom-end.ds-dock--chat-offset {
  inset-block-end: 68px;
}

.ds-dock--bottom-start {
  inset-block-end: 20px;
  inset-inline-start: 20px;
  align-items: flex-start;
}

.ds-dock--top-end {
  inset-block-start: 76px;
  inset-inline-end: 20px;
}

.ds-pill-bar {
  border-radius: 999px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}

.ds-summary-card {
  display: flex;
  flex-direction: column;
  inline-size: min(396px, calc(100vw - 32px));
  max-block-size: min(540px, calc(100dvh - 100px));
  overflow: hidden;
  border-radius: 12px !important;
  border-color: rgba(var(--v-border-color), var(--v-border-opacity)) !important;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.14) !important;
}

.ds-summary-list {
  flex: 1 1 auto;
  min-block-size: 0;
  max-block-size: 260px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-inline-end: 2px;
}

.ds-summary-item {
  appearance: none;
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 4px;
  inline-size: 100%;
  padding-block: 10px;
  padding-inline: 12px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 8px;
  background-color: transparent;
  color: inherit;
  font: inherit;
  line-height: 1.4;
  text-align: start;
  cursor: pointer;
}

.ds-summary-item__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-inline-size: 0;
}

.ds-item-desc {
  line-height: 18px;
  overflow-wrap: anywhere;
  word-break: break-word;
  white-space: normal;
}

.ds-item-loc {
  margin-block-start: 2px;
  line-height: 16px;
}

@media (hover: hover) and (pointer: fine) {
  .ds-summary-item:hover {
    background-color: rgba(var(--v-theme-on-surface), 0.04);
  }

  .ds-ancestor-btn:hover {
    background-color: rgba(var(--v-theme-primary), 0.16);
  }
}

.ds-pressable {
  transition: transform 140ms cubic-bezier(0.23, 1, 0.32, 1);
}

.ds-pressable:active {
  transform: scale(0.97);
}

.ds-hud-fade-enter-active,
.ds-hud-fade-leave-active {
  transition:
    opacity 160ms cubic-bezier(0.23, 1, 0.32, 1),
    transform 160ms cubic-bezier(0.23, 1, 0.32, 1);
  transform-origin: bottom right;
}

.ds-hud-fade-enter-from,
.ds-hud-fade-leave-to {
  opacity: 0;
  transform: scale(0.96);
}

.ds-no-motion .ds-hud-fade-enter-active,
.ds-no-motion .ds-hud-fade-leave-active,
.ds-no-motion .ds-pressable {
  transition: none !important;
}

@media (prefers-reduced-motion: reduce) {
  .ds-pressable,
  .ds-hud-fade-enter-active,
  .ds-hud-fade-leave-active {
    transition: opacity 120ms ease !important;
  }

  .ds-pressable:active,
  .ds-hud-fade-enter-from,
  .ds-hud-fade-leave-to {
    transform: none !important;
  }
}
</style>
