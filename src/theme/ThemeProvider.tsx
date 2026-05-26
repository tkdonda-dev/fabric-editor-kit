import React, { type ReactNode } from 'react'
import { ThemeContext } from './ThemeContext'
import type { FabricKitThemeTokens } from './tokens'
import { darkTheme } from './tokens'

export interface ThemeProviderProps {
    theme?: FabricKitThemeTokens
    children: ReactNode
}

export function ThemeProvider({ theme = darkTheme, children }: ThemeProviderProps) {
    return (
        <ThemeContext.Provider value={theme}>
            {children}
        </ThemeContext.Provider>
    )
}