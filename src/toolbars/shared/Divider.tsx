import React from 'react'
import { useTheme } from '../../theme'

export function ToolbarDivider() {
    const t = useTheme()
    return (
        <div style={{
            width: '1px',
            height: '20px',
            background: t.borderDefault,
            margin: '0 4px',
            flexShrink: 0,
        }} />
    )
}