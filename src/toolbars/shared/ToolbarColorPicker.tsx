import React, { useRef } from 'react'
import { useTheme } from '../../theme'

export interface ToolbarColorPickerProps {
    value: string
    onChange: (color: string) => void
    title?: string
}

export function ToolbarColorPicker({ value, onChange, title }: ToolbarColorPickerProps) {
    const t = useTheme()
    const inputRef = useRef<HTMLInputElement>(null)

    return (
        <div
            title={title}
            onClick={() => inputRef.current?.click()}
            style={{
                width: '28px',
                height: '28px',
                borderRadius: '6px',
                border: `1px solid ${t.borderDefault}`,
                background: value,
                cursor: 'pointer',
                flexShrink: 0,
                position: 'relative',
                overflow: 'hidden',
            }}
        >
            <input
                ref={inputRef}
                type="color"
                value={value}
                onChange={e => onChange(e.target.value)}
                style={{
                    position: 'absolute',
                    opacity: 0,
                    width: '100%',
                    height: '100%',
                    cursor: 'pointer',
                    top: 0,
                    left: 0,
                }}
            />
        </div>
    )
}