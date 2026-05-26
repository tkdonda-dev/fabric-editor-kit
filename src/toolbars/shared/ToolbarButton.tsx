import React from 'react'
import { useTheme } from '../../theme'

export interface ToolbarButtonProps {
    onClick?: () => void
    disabled?: boolean
    active?: boolean
    title?: string
    danger?: boolean
    children: React.ReactNode
}

export function ToolbarButton({
    onClick,
    disabled = false,
    active = false,
    title,
    danger = false,
    children,
}: ToolbarButtonProps) {
    const t = useTheme()

    return (
        <button
            title={title}
            onClick={onClick}
            disabled={disabled}
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '32px',
                height: '32px',
                borderRadius: '6px',
                border: 'none',
                cursor: disabled ? 'not-allowed' : 'pointer',
                background: active ? t.accentColor : 'transparent',
                color: disabled
                    ? t.textDisabled
                    : danger
                        ? t.dangerColor
                        : active
                            ? t.accentText
                            : t.iconColor,
                transition: 'background 0.15s, color 0.15s',
                flexShrink: 0,
            }}
            onMouseEnter={e => {
                if (disabled || active) return
                const el = e.currentTarget
                el.style.background = t.bgHover
                el.style.color = danger ? t.dangerColor : t.iconHover
            }}
            onMouseLeave={e => {
                if (disabled || active) return
                const el = e.currentTarget
                el.style.background = 'transparent'
                el.style.color = disabled ? t.textDisabled : danger ? t.dangerColor : t.iconColor
            }}
        >
            {children}
        </button>
    )
}