import React from 'react'
import { useTheme } from '../../theme'

export function ToolbarLabel({ children }: { children: React.ReactNode }) {
    const t = useTheme()
    return (
        <span style={{
            fontSize: '12px',
            color: t.textSecondary,
            userSelect: 'none',
            whiteSpace: 'nowrap',
            padding: '0 4px',
        }}>
            {children}
        </span>
    )
}