import type { ThemeDefinition } from 'vuetify'

// ==========================================
// Primitive Colors
// ==========================================
// Light Mode Primitive Colors (Column 1)
export const lightPrimary100 = '#DBFDDB'
export const lightPrimary200 = '#B8FAB8'
export const lightPrimary300 = '#81F483'
export const lightPrimary400 = '#43E545'
export const lightPrimary500 = '#10AF13'
export const lightPrimary600 = '#108513'
export const lightPrimary700 = '#126915'
export const lightPrimary800 = '#115614'
export const lightPrimary900 = '#033006'

// Dark Mode Primitive Colors (Column 2)
export const darkPrimary100 = '#DBFDDB'
export const darkPrimary200 = '#B8FAB8'
export const darkPrimary300 = '#81F483'
export const darkPrimary400 = '#43E545'
export const darkPrimary500 = '#10AF13'
export const darkPrimary600 = '#108513'
export const darkPrimary700 = '#126915'
export const darkPrimary800 = '#115614'
export const darkPrimary900 = '#10AF13'

// Brand mappings
export const lightPrimaryMain = lightPrimary500
export const lightPrimaryDark = lightPrimary600
export const lightPrimaryLight = lightPrimary400

export const darkPrimaryMain = darkPrimary500
export const darkPrimaryDark = darkPrimary600
export const darkPrimaryLight = darkPrimary400

// Fallbacks used by Vuetify configuration (Default/Light values mapped as static base)
export const staticPrimaryColor = lightPrimaryMain
export const staticPrimaryDarkenColor = lightPrimaryDark

const normalizeHexColor = (value: string, fallback = staticPrimaryColor) => {
  const normalized = value.trim().replace(/^#/, '')
  const expanded = normalized.length === 3
    ? normalized.split('').map(character => `${character}${character}`).join('')
    : normalized

  return /^[\da-f]{6}$/i.test(expanded) ? `#${expanded}` : fallback
}

const mixHexColors = (color: string, target: string, amount: number) => {
  const sourceHex = normalizeHexColor(color).slice(1)
  const targetHex = normalizeHexColor(target).slice(1)
  const channels = [0, 2, 4].map(index => {
    const source = Number.parseInt(sourceHex.slice(index, index + 2), 16)
    const destination = Number.parseInt(targetHex.slice(index, index + 2), 16)

    return Math.round(source + (destination - source) * amount)
      .toString(16)
      .padStart(2, '0')
  })

  return `#${channels.join('')}`
}

const getRelativeLuminance = (hex: string) => {
  const clean = normalizeHexColor(hex).slice(1)
  const [r, g, b] = [0, 2, 4].map(index => {
    const channel = Number.parseInt(clean.slice(index, index + 2), 16) / 255
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })

  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export const getBrandThemeColors = (value: string, isDark = false) => {
  const basePrimary = normalizeHexColor(value)

  // Dark brand colors (e.g. Graphite #27272A) become invisible on dark surfaces;
  // invert to high-contrast zinc-100 primary with dark foreground in dark mode.
  if (isDark && getRelativeLuminance(basePrimary) < 0.12) {
    return {
      'primary': '#F4F4F5',
      'on-primary': '#18181B',
      'primary-darken-1': '#E4E4E7',
      'primary-light': '#FFFFFF',
      'primary-main': '#F4F4F5',
      'primary-dark': '#E4E4E7',
      'primary-400': '#FFFFFF',
      'primary-500': '#F4F4F5',
      'primary-600': '#E4E4E7',
    }
  }

  const primary = basePrimary
  const light = mixHexColors(primary, '#FFFFFF', 0.24)
  const dark = mixHexColors(primary, '#000000', 0.24)

  return {
    primary,
    'on-primary': '#FFFFFF',
    'primary-darken-1': dark,
    'primary-light': light,
    'primary-main': primary,
    'primary-dark': dark,
    'primary-400': light,
    'primary-500': primary,
    'primary-600': dark,
  }
}

export const themes: Record<string, ThemeDefinition> = {
  light: {
    dark: false,
    colors: {
      'primary': lightPrimaryMain,
      'on-primary': '#fff',
      'primary-darken-1': lightPrimaryDark,

      // Primitive Colors
      'primary-100': lightPrimary100,
      'primary-200': lightPrimary200,
      'primary-300': lightPrimary300,
      'primary-400': lightPrimary400,
      'primary-500': lightPrimary500,
      'primary-600': lightPrimary600,
      'primary-700': lightPrimary700,
      'primary-800': lightPrimary800,
      'primary-900': lightPrimary900,

      // Reference Tokens
      'primary-light': lightPrimaryLight,
      'primary-main': lightPrimaryMain,
      'primary-dark': lightPrimaryDark,
      'secondary': '#8A8D93',
      'secondary-darken-1': '#7C7F84',
      'on-secondary': '#fff',
      'success': '#56CA00',
      'success-darken-1': '#4DB600',
      'on-success': '#fff',
      'info': '#16B1FF',
      'info-darken-1': '#149FE6',
      'on-info': '#fff',
      'warning': '#FFB400',
      'warning-darken-1': '#E6A200',
      'on-warning': '#fff',
      'error': '#FF4C51',
      'error-darken-1': '#E64449',
      'on-error': '#fff',
      'background': '#fafafa',
      'on-background': '#2E263D',
      'surface': '#fff',
      'on-surface': '#2E263D',
      'grey-light': '#fafafa',
      'grey-50': '#FAFAFA',
      'grey-100': '#F5F5F5',
      'grey-200': '#EEEEEE',
      'grey-300': '#E0E0E0',
      'grey-400': '#BDBDBD',
      'grey-500': '#9E9E9E',
      'grey-600': '#757575',
      'grey-700': '#616161',
      'grey-800': '#424242',
      'grey-900': '#212121',
      'perfect-scrollbar-thumb': '#dbdade',
      'skin-bordered-background': '#fafafa',
      'skin-bordered-surface': '#fff',
      'expansion-panel-text-custom-bg': '#fafafa',
      'track-bg': '#F0F2F8',
      'chat-bg': '#F7F6FA',
    },

    variables: {
      'code-color': '#d400ff',
      'overlay-scrim-background': '#2E263D',
      'tooltip-background': '#1A0E33',
      'overlay-scrim-opacity': 0.5,
      'hover-opacity': 0.04,
      'focus-opacity': 0.1,
      'selected-opacity': 0.08,
      'activated-opacity': 0.16,
      'pressed-opacity': 0.14,
      'dragged-opacity': 0.1,
      'disabled-opacity': 0.4,
      'border-color': '#2E263D',
      'border-opacity': 0.12,
      'table-header-color': '#F6F7FB',
      'high-emphasis-opacity': 0.9,
      'medium-emphasis-opacity': 0.7,

      // 👉 shadows
      'shadow-key-umbra-color': '#2E263D',
      'shadow-xs-opacity': '0.16',
      'shadow-sm-opacity': '0.18',
      'shadow-md-opacity': '0.20',
      'shadow-lg-opacity': '0.22',
      'shadow-xl-opacity': '0.24',
    },
  },

  dark: {
    dark: true,
    colors: {
      'primary': staticPrimaryColor,
      'on-primary': '#fff',
      'primary-darken-1': staticPrimaryDarkenColor,

      // Primitive Colors
      'primary-100': darkPrimary100,
      'primary-200': darkPrimary200,
      'primary-300': darkPrimary300,
      'primary-400': darkPrimary400,
      'primary-500': darkPrimary500,
      'primary-600': darkPrimary600,
      'primary-700': darkPrimary700,
      'primary-800': darkPrimary800,
      'primary-900': darkPrimary900,

      // Reference Tokens
      'primary-light': darkPrimaryLight,
      'primary-main': darkPrimaryMain,
      'primary-dark': darkPrimaryDark,
      'secondary': '#8A8D93',
      'secondary-darken-1': '#7C7F84',
      'on-secondary': '#fff',
      'success': '#56CA00',
      'success-darken-1': '#4DB600',
      'on-success': '#fff',
      'info': '#16B1FF',
      'info-darken-1': '#149FE6',
      'on-info': '#fff',
      'warning': '#FFB400',
      'warning-darken-1': '#E6A200',
      'on-warning': '#fff',
      'error': '#FF4C51',
      'error-darken-1': '#E64449',
      'on-error': '#fff',
      'background': '#09090B',
      'on-background': '#FAFAFA',
      'surface': '#18181B',
      'on-surface': '#FAFAFA',
      'grey-50': '#18181B',
      'grey-100': '#27272A',
      'grey-200': '#3F3F46',
      'grey-300': '#52525B',
      'grey-400': '#71717A',
      'grey-500': '#A1A1AA',
      'grey-600': '#D4D4D8',
      'grey-700': '#E4E4E7',
      'grey-800': '#F4F4F5',
      'grey-900': '#FAFAFA',
      'perfect-scrollbar-thumb': '#3F3F46',
      'skin-bordered-background': '#18181B',
      'skin-bordered-surface': '#18181B',
      'expansion-panel-text-custom-bg': '#27272A',
      'track-bg': '#3F3F46',
      'chat-bg': '#27272A',
    },

    variables: {
      'code-color': '#d400ff',
      'overlay-scrim-background': '#09090B',
      'tooltip-background': '#FAFAFA',
      'overlay-scrim-opacity': 0.5,
      'hover-opacity': 0.04,
      'focus-opacity': 0.1,
      'selected-opacity': 0.08,
      'activated-opacity': 0.16,
      'pressed-opacity': 0.14,
      'disabled-opacity': 0.4,
      'dragged-opacity': 0.1,
      'border-color': '#FAFAFA',
      'border-opacity': 0.12,
      'table-header-color': '#27272A',
      'high-emphasis-opacity': 0.9,
      'medium-emphasis-opacity': 0.7,

      // 👉 Shadows
      'shadow-key-umbra-color': '#09090B',
      'shadow-xs-opacity': '0.20',
      'shadow-sm-opacity': '0.22',
      'shadow-md-opacity': '0.24',
      'shadow-lg-opacity': '0.26',
      'shadow-xl-opacity': '0.28',
    },
  },
}

export default themes
