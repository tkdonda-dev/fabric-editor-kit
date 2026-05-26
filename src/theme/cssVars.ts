import type { FabricKitThemeTokens } from './tokens'

export function injectCssVars(
    el: HTMLElement,
    tokens: FabricKitThemeTokens
): void {
    const map: Record<keyof FabricKitThemeTokens, string> = {
        bgPrimary: '--fek-bg-primary',
        bgSecondary: '--fek-bg-secondary',
        bgTertiary: '--fek-bg-tertiary',
        bgHover: '--fek-bg-hover',
        bgActive: '--fek-bg-active',
        borderSubtle: '--fek-border-subtle',
        borderDefault: '--fek-border-default',
        textPrimary: '--fek-text-primary',
        textSecondary: '--fek-text-secondary',
        textDisabled: '--fek-text-disabled',
        textInverse: '--fek-text-inverse',
        accentColor: '--fek-accent',
        accentHover: '--fek-accent-hover',
        accentText: '--fek-accent-text',
        toolbarBg: '--fek-toolbar-bg',
        toolbarBorder: '--fek-toolbar-border',
        toolbarShadow: '--fek-toolbar-shadow',
        toolbarRadius: '--fek-toolbar-radius',
        inputBg: '--fek-input-bg',
        inputBorder: '--fek-input-border',
        inputRadius: '--fek-input-radius',
        iconColor: '--fek-icon-color',
        iconHover: '--fek-icon-hover',
        iconActive: '--fek-icon-active',
        dangerColor: '--fek-danger',
    }

    for (const [key, cssVar] of Object.entries(map)) {
        el.style.setProperty(cssVar, tokens[key as keyof FabricKitThemeTokens])
    }
}