export interface ContextMenuItem {
    id: string
    label: string
    shortcut?: string
    icon?: React.ReactNode
    danger?: boolean
    disabled?: boolean
    dividerBefore?: boolean
    onClick: () => void
}