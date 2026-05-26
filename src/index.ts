export const VERSION = '0.1.0'

export { FabricKitProvider } from './core'
export type { FabricKitContextValue, SelectionType } from './core'

export { useFabricKit, useExport } from './hooks'

export { ThemeProvider, useTheme, createTheme, darkTheme, lightTheme } from './theme'
export type { FabricKitThemeTokens, ThemeMode } from './theme'

export { CanvasToolbar, TextToolbar, ShapeToolbar, ImageToolbar, MultiToolbar } from './toolbars'

export { ContextMenu, useContextMenu } from './context-menu'
export type { ContextMenuItem } from './context-menu'

export { LayerPanel, ExportPanel } from './panels'

export type { FontOption, TextToolbarProps } from './toolbars/TextToolbar'