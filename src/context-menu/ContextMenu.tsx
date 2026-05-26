import React, { useEffect, useRef } from 'react'
import { useTheme } from '../theme'
import type { ContextMenuItem } from './types'

interface ContextMenuProps {
    x: number
    y: number
    items: ContextMenuItem[]
    onClose: () => void
}

export function ContextMenu({ x, y, items, onClose }: ContextMenuProps) {
    const t = useTheme()
    const menuRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
                onClose()
            }
        }
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose()
        }
        const t1 = setTimeout(() => document.addEventListener('mousedown', handleClick), 50)
        document.addEventListener('keydown', handleKey)
        return () => {
            clearTimeout(t1)
            document.removeEventListener('mousedown', handleClick)
            document.removeEventListener('keydown', handleKey)
        }
    }, [onClose])

    const menuWidth = 220
    const menuItemHeight = 32
    const estimatedHeight = items.length * menuItemHeight + 16
    const adjustedX = x + menuWidth > window.innerWidth ? x - menuWidth : x
    const adjustedY = y + estimatedHeight > window.innerHeight ? y - estimatedHeight : y

    return (
        <div
            ref={menuRef}
            style={{
                position: 'fixed',
                top: adjustedY,
                left: adjustedX,
                width: `${menuWidth}px`,
                background: t.toolbarBg,
                border: `1px solid ${t.toolbarBorder}`,
                borderRadius: t.toolbarRadius,
                boxShadow: t.toolbarShadow,
                padding: '4px',
                zIndex: 9999,
                animation: 'fek-menu-in 0.12s cubic-bezier(0.16,1,0.3,1)',
                transformOrigin: 'top left',
                userSelect: 'none',
            }}
        >
            <style>{`
        @keyframes fek-menu-in {
          from { opacity: 0; transform: scale(0.95) translateY(-4px); }
          to   { opacity: 1; transform: scale(1)    translateY(0); }
        }
      `}</style>

            {items.map((item) => (
                <React.Fragment key={item.id}>
                    {item.dividerBefore && (
                        <div style={{
                            height: '1px',
                            background: t.borderDefault,
                            margin: '4px 0',
                        }} />
                    )}
                    <button
                        disabled={item.disabled}
                        onClick={() => { if (!item.disabled) { item.onClick(); onClose() } }}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            width: '100%',
                            padding: '0 8px',
                            height: '30px',
                            border: 'none',
                            borderRadius: '6px',
                            background: 'transparent',
                            color: item.disabled
                                ? t.textDisabled
                                : item.danger
                                    ? t.dangerColor
                                    : t.textPrimary,
                            fontSize: '13px',
                            cursor: item.disabled ? 'not-allowed' : 'pointer',
                            gap: '8px',
                            textAlign: 'left',
                            transition: 'background 0.1s',
                        }}
                        onMouseEnter={e => {
                            if (item.disabled) return
                            e.currentTarget.style.background = item.danger
                                ? `${t.dangerColor}18`
                                : t.bgHover
                        }}
                        onMouseLeave={e => {
                            e.currentTarget.style.background = 'transparent'
                        }}
                    >
                        {/* Icon */}
                        {item.icon && (
                            <span style={{
                                width: '16px', height: '16px',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                flexShrink: 0,
                                color: item.disabled ? t.textDisabled : item.danger ? t.dangerColor : t.iconColor,
                            }}>
                                {item.icon}
                            </span>
                        )}

                        {/* Label */}
                        <span style={{ flex: 1 }}>{item.label}</span>

                        {/* Shortcut hint */}
                        {item.shortcut && (
                            <span style={{
                                fontSize: '11px',
                                color: t.textDisabled,
                                flexShrink: 0,
                            }}>
                                {item.shortcut}
                            </span>
                        )}
                    </button>
                </React.Fragment>
            ))}
        </div>
    )
}