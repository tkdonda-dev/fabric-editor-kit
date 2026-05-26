import type { FabricKitThemeTokens } from './tokens'
import { darkTheme, lightTheme } from './tokens'

export type ThemeMode = 'dark' | 'light'

export function createTheme(
    mode: ThemeMode = 'dark',
    overrides: Partial<FabricKitThemeTokens> = {}
): FabricKitThemeTokens {
    const base = mode === 'dark' ? darkTheme : lightTheme
    return { ...base, ...overrides }
}