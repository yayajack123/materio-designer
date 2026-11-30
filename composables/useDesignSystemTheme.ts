import { useTheme } from 'vuetify'
import { getBrandThemeColors } from '@/plugins/vuetify/theme'
import {
  STUDIO_PRESETS,
  getFontOption,
  getNeutralPalette,
  type CreatePresetId,
  type StudioPresetOption,
} from '@/utils/designSystemCreate'

export type DesignSystemPresetId = Exclude<CreatePresetId, 'custom'>

const DEFAULT_PRESET_ID: DesignSystemPresetId = 'materio'

let baselineLightColors: Record<string, string> | null = null
let baselineDarkColors: Record<string, string> | null = null

export function useDesignSystemTheme() {
  const vuetifyTheme = useTheme()
  const activePresetId = useState<DesignSystemPresetId>('ds-active-preset', () => DEFAULT_PRESET_ID)

  const activePreset = computed<StudioPresetOption>(() =>
    STUDIO_PRESETS.find(preset => preset.id === activePresetId.value) ?? STUDIO_PRESETS[0],
  )

  const activeFont = computed(() => getFontOption(activePreset.value.values.font))

  const stageCssVars = computed(() => {
    const { radius, buttonShape } = activePreset.value.values
    return {
      '--ds-font': activeFont.value.stack,
      '--ds-radius': `${radius}px`,
      '--ds-field-radius': `${Math.min(radius, 12)}px`,
      '--ds-btn-radius': buttonShape === 'pill' ? '999px' : `${radius}px`,
    }
  })

  const stageStyleMode = computed(() => activePreset.value.values.style)
  const stageDensityMode = computed(() => activePreset.value.values.density)

  const ensureBaselineSnapshot = () => {
    if (!import.meta.client) return
    if (!baselineLightColors && vuetifyTheme.themes.value.light?.colors) {
      baselineLightColors = structuredClone({ ...vuetifyTheme.themes.value.light.colors })
    }
    if (!baselineDarkColors && vuetifyTheme.themes.value.dark?.colors) {
      baselineDarkColors = structuredClone({ ...vuetifyTheme.themes.value.dark.colors })
    }
  }

  const syncPresetColors = (presetId: DesignSystemPresetId) => {
    if (!import.meta.client) return
    ensureBaselineSnapshot()

    const root = document.documentElement

    if (presetId === DEFAULT_PRESET_ID) {
      root.removeAttribute('data-ds-theme-active')
      root.style.removeProperty('--ds-font')

      if (baselineLightColors && vuetifyTheme.themes.value.light?.colors) {
        Object.assign(vuetifyTheme.themes.value.light.colors, baselineLightColors)
      }
      if (baselineDarkColors && vuetifyTheme.themes.value.dark?.colors) {
        Object.assign(vuetifyTheme.themes.value.dark.colors, baselineDarkColors)
      }
      return
    }

    const preset = STUDIO_PRESETS.find(item => item.id === presetId)
    if (!preset) return

    const font = getFontOption(preset.values.font)
    root.setAttribute('data-ds-theme-active', 'true')
    root.style.setProperty('--ds-font', font.stack)

    const lightBrand = getBrandThemeColors(preset.values.brandHex, false)
    const darkBrand = getBrandThemeColors(preset.values.brandHex, true)
    const neutral = getNeutralPalette(preset.values.baseColor)

    if (vuetifyTheme.themes.value.light?.colors) {
      Object.assign(vuetifyTheme.themes.value.light.colors, neutral.light, lightBrand)
    }
    if (vuetifyTheme.themes.value.dark?.colors) {
      Object.assign(vuetifyTheme.themes.value.dark.colors, neutral.dark, darkBrand)
    }
  }

  const applyPreset = (presetId: DesignSystemPresetId) => {
    activePresetId.value = presetId
    syncPresetColors(presetId)
  }

  const restoreDefaultColors = () => {
    syncPresetColors(DEFAULT_PRESET_ID)
  }

  const getPresetSwatchDots = (preset: StudioPresetOption, isDark: boolean): [string, string, string, string] => {
    const brand = getBrandThemeColors(preset.values.brandHex, isDark)
    const neutral = getNeutralPalette(preset.values.baseColor)
    const mode = isDark ? neutral.dark : neutral.light

    return [
      mode['on-surface'],
      brand.primary,
      brand.secondary || mode['grey-600'],
      mode['grey-400'],
    ]
  }

  const getPresetSurfaceColor = (preset: StudioPresetOption, isDark: boolean): string => {
    const neutral = getNeutralPalette(preset.values.baseColor)
    return isDark ? neutral.dark.surface : neutral.light.surface
  }

  return {
    presets: STUDIO_PRESETS,
    activePresetId,
    activePreset,
    activeFont,
    stageCssVars,
    stageStyleMode,
    stageDensityMode,
    applyPreset,
    syncPresetColors,
    restoreDefaultColors,
    getPresetSwatchDots,
    getPresetSurfaceColor,
  }
}
