import { createContext, useContext } from 'react'
import type { FabricKitThemeTokens } from './tokens'
import { darkTheme } from './tokens'

export const ThemeContext = createContext<FabricKitThemeTokens>(darkTheme)

export function useTheme(): FabricKitThemeTokens {
    return useContext(ThemeContext)
}