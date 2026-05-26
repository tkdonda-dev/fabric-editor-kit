import React from 'react'
import { useTheme } from '../../theme'

export interface ToolbarSelectProps {
    value: string | number
    options: { label: string; value: string | number }[]
    onChange: (value: string) => void
    width?: number
    title?: string
}

export function ToolbarSelect({ value, options, onChange, width = 120, title }: ToolbarSelectProps) {
    const t = useTheme()
    return (
        <select
            title={title}
            value={value}
            onChange={e => onChange(e.target.value)}
            style={{
                width: `${width}px`,
                height: '28px',
                background: t.inputBg,
                color: t.textPrimary,
                border: `1px solid ${t.inputBorder}`,
                borderRadius: t.inputRadius,
                fontSize: '12px',
                padding: '0 6px',
                cursor: 'pointer',
                outline: 'none',
                flexShrink: 0,
            }}
        >
            {options.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
            ))}
        </select>
    )
}