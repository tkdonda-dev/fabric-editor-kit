export interface FabricKitThemeTokens {
    // Surfaces
    bgPrimary: string
    bgSecondary: string
    bgTertiary: string
    bgHover: string
    bgActive: string

    // Borders
    borderSubtle: string
    borderDefault: string

    // Text
    textPrimary: string
    textSecondary: string
    textDisabled: string
    textInverse: string

    // Accent (used for active/selected states)
    accentColor: string
    accentHover: string
    accentText: string

    // Toolbar specific
    toolbarBg: string
    toolbarBorder: string
    toolbarShadow: string
    toolbarRadius: string

    // Inputs
    inputBg: string
    inputBorder: string
    inputRadius: string

    // Icons
    iconColor: string
    iconHover: string
    iconActive: string

    // Danger
    dangerColor: string
}

// Default: Dark (black/gray/white)
export const darkTheme: FabricKitThemeTokens = {
    bgPrimary: '#1c1c1e',
    bgSecondary: '#2c2c2e',
    bgTertiary: '#3a3a3c',
    bgHover: '#3a3a3c',
    bgActive: '#48484a',

    borderSubtle: 'rgba(255,255,255,0.08)',
    borderDefault: 'rgba(255,255,255,0.14)',

    textPrimary: '#f5f5f7',
    textSecondary: '#a1a1a6',
    textDisabled: '#48484a',
    textInverse: '#1c1c1e',

    accentColor: '#0a84ff',
    accentHover: '#409cff',
    accentText: '#ffffff',

    toolbarBg: '#2c2c2e',
    toolbarBorder: 'rgba(255,255,255,0.10)',
    toolbarShadow: '0 8px 32px rgba(0,0,0,0.48), 0 2px 8px rgba(0,0,0,0.32)',
    toolbarRadius: '10px',

    inputBg: '#1c1c1e',
    inputBorder: 'rgba(255,255,255,0.14)',
    inputRadius: '6px',

    iconColor: '#a1a1a6',
    iconHover: '#f5f5f7',
    iconActive: '#0a84ff',

    dangerColor: '#ff453a',
}

// Light theme
export const lightTheme: FabricKitThemeTokens = {
    bgPrimary: '#ffffff',
    bgSecondary: '#f5f5f7',
    bgTertiary: '#e5e5ea',
    bgHover: '#f0f0f5',
    bgActive: '#e5e5ea',

    borderSubtle: 'rgba(0,0,0,0.06)',
    borderDefault: 'rgba(0,0,0,0.12)',

    textPrimary: '#1d1d1f',
    textSecondary: '#6e6e73',
    textDisabled: '#aeaeb2',
    textInverse: '#ffffff',

    accentColor: '#0071e3',
    accentHover: '#0077ed',
    accentText: '#ffffff',

    toolbarBg: '#ffffff',
    toolbarBorder: 'rgba(0,0,0,0.10)',
    toolbarShadow: '0 8px 32px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.08)',
    toolbarRadius: '10px',

    inputBg: '#f5f5f7',
    inputBorder: 'rgba(0,0,0,0.12)',
    inputRadius: '6px',

    iconColor: '#6e6e73',
    iconHover: '#1d1d1f',
    iconActive: '#0071e3',

    dangerColor: '#ff3b30',
}