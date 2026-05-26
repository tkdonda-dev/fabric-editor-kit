import React from 'react'
import { useTheme } from '../../theme'

export interface ToolbarNumberInputProps {
    value: number
    min?: number
    max?: number
    step?: number
    width?: number
    title?: string
    onChange: (value: number) => void
}

export function ToolbarNumberInput({
    value, min = 1, max = 999, step = 1,
    width = 52, title, onChange,
}: ToolbarNumberInputProps) {
    const t = useTheme()
    return (
        <input
            type="number"
            title={title}
            value={value}
            min={min}
            max={max}
            step={step}
            onChange={e => {
                const v = parseFloat(e.target.value)
                if (!isNaN(v)) onChange(v)
            }}
            style={{
                width: `${width}px`,
                height: '28px',
                background: t.inputBg,
                color: t.textPrimary,
                border: `1px solid ${t.inputBorder}`,
                borderRadius: t.inputRadius,
                fontSize: '12px',
                padding: '0 6px',
                outline: 'none',
                flexShrink: 0,
                MozAppearance: 'textfield',
            }}
        />
    )
}