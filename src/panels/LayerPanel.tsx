import React, { useEffect, useState, useCallback } from 'react'
import type { FabricObject } from 'fabric'
import { useTheme } from '../theme'
import { useFabricKit } from '../hooks'

interface LayerItem {
    id: string
    object: FabricObject
    name: string
    type: string
    visible: boolean
    locked: boolean
}

function getObjectLabel(obj: FabricObject, index: number): string {
    if ((obj as any).name) return (obj as any).name
    const type = obj.type ?? 'object'
    const labels: Record<string, string> = {
        rect: 'Rectangle',
        circle: 'Circle',
        triangle: 'Triangle',
        ellipse: 'Ellipse',
        polygon: 'Polygon',
        path: 'Path',
        line: 'Line',
        text: 'Text',
        itext: 'Text',
        textbox: 'Text',
        image: 'Image',
        group: 'Group',
    }
    return `${labels[type] ?? 'Object'} ${index + 1}`
}

function getTypeIcon(type: string): React.ReactNode {
    const s = { width: 12, height: 12 } as const
    const props = { ...s, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: '1.5', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

    switch (type) {
        case 'rect':
            return <svg {...props}><rect x="2" y="2" width="12" height="12" rx="1.5" /></svg>
        case 'circle': case 'ellipse':
            return <svg {...props}><circle cx="8" cy="8" r="6" /></svg>
        case 'triangle':
            return <svg {...props}><path d="M8 2l6 12H2L8 2z" /></svg>
        case 'text': case 'itext': case 'textbox':
            return <svg {...props}><path d="M3 4h10M8 4v8M5 12h6" /></svg>
        case 'image':
            return <svg {...props}><rect x="2" y="2" width="12" height="12" rx="1.5" /><circle cx="5.5" cy="5.5" r="1" /><path d="M2 10l3-3 2 2 3-3 4 4" /></svg>
        case 'group':
            return <svg {...props}><rect x="2" y="2" width="5" height="5" rx="0.5" /><rect x="9" y="2" width="5" height="5" rx="0.5" /><rect x="2" y="9" width="5" height="5" rx="0.5" /><rect x="9" y="9" width="5" height="5" rx="0.5" /></svg>
        default:
            return <svg {...props}><circle cx="8" cy="8" r="5" /></svg>
    }
}

export interface LayerPanelProps {
    width?: number
    maxHeight?: number
}

export function LayerPanel({ width = 220, maxHeight = 360 }: LayerPanelProps) {
    const t = useTheme()
    const { canvas, activeObject } = useFabricKit()
    const [layers, setLayers] = useState<LayerItem[]>([])
    const [editingId, setEditingId] = useState<string | null>(null)
    const [editValue, setEditValue] = useState('')
    const [dragOverId, setDragOverId] = useState<string | null>(null)
    const [draggingId, setDraggingId] = useState<string | null>(null)

    // Build layer list from canvas objects (reversed — top layer first)
    const syncLayers = useCallback(() => {
        if (!canvas) return
        const objects = canvas.getObjects().filter(o => !(o as any).__isGrid)
        const reversed = [...objects].reverse()
        setLayers(reversed.map((obj, i) => ({
            id: (obj as any).__id ?? (() => {
                const id = `obj-${Date.now()}-${i}`
                    ; (obj as any).__id = id
                return id
            })(),
            object: obj,
            name: getObjectLabel(obj, objects.length - 1 - i),
            type: obj.type ?? 'object',
            visible: obj.visible ?? true,
            locked: !(obj.selectable ?? true),
        })))
    }, [canvas])

    useEffect(() => {
        if (!canvas) return
        syncLayers()
        canvas.on('object:added', syncLayers)
        canvas.on('object:removed', syncLayers)
        canvas.on('object:modified', syncLayers)
        return () => {
            canvas.off('object:added', syncLayers)
            canvas.off('object:removed', syncLayers)
            canvas.off('object:modified', syncLayers)
        }
    }, [canvas, syncLayers])

    const handleSelect = (obj: FabricObject) => {
        if (!canvas) return
        canvas.setActiveObject(obj)
        canvas.renderAll()
    }

    const handleVisibility = (e: React.MouseEvent, item: LayerItem) => {
        e.stopPropagation()
        if (!canvas) return
        item.object.set({ visible: !item.visible })
        canvas.renderAll()
        syncLayers()
    }

    const handleLock = (e: React.MouseEvent, item: LayerItem) => {
        e.stopPropagation()
        if (!canvas) return
        const locked = !item.locked
        item.object.set({
            selectable: !locked,
            evented: !locked,
        })
        canvas.renderAll()
        syncLayers()
    }

    const handleDelete = (e: React.MouseEvent, item: LayerItem) => {
        e.stopPropagation()
        if (!canvas) return
        canvas.remove(item.object)
        canvas.discardActiveObject()
        canvas.renderAll()
    }

    const startEdit = (e: React.MouseEvent, item: LayerItem) => {
        e.stopPropagation()
        setEditingId(item.id)
        setEditValue(item.name)
    }

    const commitEdit = (item: LayerItem) => {
        if (editValue.trim()) {
            ; (item.object as any).name = editValue.trim()
            syncLayers()
        }
        setEditingId(null)
    }

    // Drag to reorder
    const handleDragStart = (e: React.DragEvent, item: LayerItem) => {
        setDraggingId(item.id)
        e.dataTransfer.effectAllowed = 'move'
    }

    const handleDragOver = (e: React.DragEvent, item: LayerItem) => {
        e.preventDefault()
        e.dataTransfer.dropEffect = 'move'
        setDragOverId(item.id)
    }

    const handleDrop = (e: React.DragEvent, targetItem: LayerItem) => {
        e.preventDefault()
        if (!canvas || !draggingId || draggingId === targetItem.id) {
            setDragOverId(null)
            setDraggingId(null)
            return
        }

        const objects = canvas.getObjects().filter(o => !(o as any).__isGrid)
        const dragObj = layers.find(l => l.id === draggingId)?.object
        const targetObj = targetItem.object

        if (!dragObj) return

        const fromIndex = objects.indexOf(dragObj)
        const toIndex = objects.indexOf(targetObj)

        if (fromIndex === -1 || toIndex === -1) return

        // Move object to target z-index
        canvas.moveObjectTo(dragObj, toIndex)
        canvas.renderAll()
        syncLayers()
        setDragOverId(null)
        setDraggingId(null)
    }

    const handleDragEnd = () => {
        setDragOverId(null)
        setDraggingId(null)
    }

    const isActive = (obj: FabricObject): boolean => {
        if (!activeObject) return false
        if (activeObject === obj) return true
        if (activeObject.type === 'activeselection') {
            return (activeObject as any).getObjects().includes(obj)
        }
        return false
    }

    return (
        <div style={{
            width: `${width}px`,
            background: t.toolbarBg,
            border: `1px solid ${t.toolbarBorder}`,
            borderRadius: t.toolbarRadius,
            boxShadow: t.toolbarShadow,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            userSelect: 'none',
        }}>

            {/* Header */}
            <div style={{
                padding: '8px 12px',
                borderBottom: `1px solid ${t.borderDefault}`,
                fontSize: '12px',
                fontWeight: 600,
                color: t.textSecondary,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
            }}>
                Layers
            </div>

            {/* Layer List */}
            <div style={{
                flex: 1,
                overflowY: 'auto',
                height: `${maxHeight}px`,
                maxHeight: `${maxHeight}px`,
                padding: '4px',
                scrollbarWidth: 'thin',
                scrollbarColor: `${t.borderDefault} transparent`,
            }}>
                {layers.length === 0 && (
                    <div style={{
                        padding: '24px 12px',
                        textAlign: 'center',
                        fontSize: '12px',
                        color: t.textDisabled,
                    }}>
                        No objects on canvas
                    </div>
                )}

                {layers.map((item) => {
                    const active = isActive(item.object)
                    const isDraggingOver = dragOverId === item.id && draggingId !== item.id

                    return (
                        <div
                            key={item.id}
                            draggable
                            onClick={() => handleSelect(item.object)}
                            onDragStart={e => handleDragStart(e, item)}
                            onDragOver={e => handleDragOver(e, item)}
                            onDrop={e => handleDrop(e, item)}
                            onDragEnd={handleDragEnd}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                padding: '5px 8px',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                background: active
                                    ? `${t.accentColor}22`
                                    : isDraggingOver
                                        ? `${t.accentColor}11`
                                        : 'transparent',
                                borderTop: isDraggingOver ? `2px solid ${t.accentColor}` : '2px solid transparent',
                                opacity: item.visible ? 1 : 0.4,
                                transition: 'background 0.1s',
                            }}
                            onMouseEnter={e => {
                                if (!active) e.currentTarget.style.background = t.bgHover
                            }}
                            onMouseLeave={e => {
                                e.currentTarget.style.background = active ? `${t.accentColor}22` : 'transparent'
                            }}
                        >
                            {/* Drag handle */}
                            <span style={{ color: t.textDisabled, flexShrink: 0, cursor: 'grab', lineHeight: 1 }}>
                                <svg width="10" height="14" viewBox="0 0 10 14" fill="currentColor">
                                    <circle cx="3" cy="3" r="1.2" /><circle cx="7" cy="3" r="1.2" />
                                    <circle cx="3" cy="7" r="1.2" /><circle cx="7" cy="7" r="1.2" />
                                    <circle cx="3" cy="11" r="1.2" /><circle cx="7" cy="11" r="1.2" />
                                </svg>
                            </span>

                            {/* Type icon */}
                            <span style={{ color: active ? t.accentColor : t.textSecondary, flexShrink: 0 }}>
                                {getTypeIcon(item.type)}
                            </span>

                            {/* Name — editable on double-click */}
                            {editingId === item.id ? (
                                <input
                                    autoFocus
                                    value={editValue}
                                    onChange={e => setEditValue(e.target.value)}
                                    onBlur={() => commitEdit(item)}
                                    onKeyDown={e => {
                                        if (e.key === 'Enter') commitEdit(item)
                                        if (e.key === 'Escape') setEditingId(null)
                                        e.stopPropagation()
                                    }}
                                    onClick={e => e.stopPropagation()}
                                    style={{
                                        flex: 1,
                                        fontSize: '12px',
                                        background: t.inputBg,
                                        color: t.textPrimary,
                                        border: `1px solid ${t.accentColor}`,
                                        borderRadius: '4px',
                                        padding: '1px 4px',
                                        outline: 'none',
                                        minWidth: 0,
                                    }}
                                />
                            ) : (
                                <span
                                    onDoubleClick={e => startEdit(e, item)}
                                    title="Double-click to rename"
                                    style={{
                                        flex: 1,
                                        fontSize: '12px',
                                        color: active ? t.textPrimary : t.textSecondary,
                                        fontWeight: active ? 500 : 400,
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap',
                                        minWidth: 0,
                                    }}
                                >
                                    {item.name}
                                </span>
                            )}

                            {/* Action buttons — show on hover via group */}
                            <div style={{ display: 'flex', gap: '2px', flexShrink: 0 }}>
                                {/* Visibility */}
                                <button
                                    title={item.visible ? 'Hide' : 'Show'}
                                    onClick={e => handleVisibility(e, item)}
                                    style={{
                                        width: '20px', height: '20px',
                                        border: 'none', background: 'transparent',
                                        borderRadius: '4px', cursor: 'pointer',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        color: item.visible ? t.iconColor : t.textDisabled,
                                        padding: 0,
                                    }}
                                >
                                    {item.visible ? <EyeIcon /> : <EyeOffIcon />}
                                </button>

                                {/* Lock */}
                                <button
                                    title={item.locked ? 'Unlock' : 'Lock'}
                                    onClick={e => handleLock(e, item)}
                                    style={{
                                        width: '20px', height: '20px',
                                        border: 'none', background: 'transparent',
                                        borderRadius: '4px', cursor: 'pointer',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        color: item.locked ? t.accentColor : t.iconColor,
                                        padding: 0,
                                    }}
                                >
                                    {item.locked ? <LockIcon /> : <UnlockIcon />}
                                </button>

                                {/* Delete */}
                                <button
                                    title="Delete"
                                    onClick={e => handleDelete(e, item)}
                                    style={{
                                        width: '20px', height: '20px',
                                        border: 'none', background: 'transparent',
                                        borderRadius: '4px', cursor: 'pointer',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        color: t.dangerColor,
                                        padding: 0,
                                    }}
                                >
                                    <DeleteIcon />
                                </button>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

// --- Icons ---
function EyeIcon() {
    return (
        <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M1 8s3-5 7-5 7 5 7 5-3 5-7 5-7-5-7-5z" />
            <circle cx="8" cy="8" r="2" />
        </svg>
    )
}

function EyeOffIcon() {
    return (
        <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 2l12 12M6.5 6.6A3 3 0 0 0 10.4 10M4.2 4.3C2.5 5.5 1 8 1 8s3 5 7 5c1.4 0 2.7-.5 3.8-1.2M6 3.2C6.6 3.1 7.3 3 8 3c4 0 7 5 7 5s-.8 1.5-2 2.8" />
        </svg>
    )
}

function LockIcon() {
    return (
        <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="7" width="10" height="8" rx="1.5" />
            <path d="M5 7V5a3 3 0 0 1 6 0v2" />
        </svg>
    )
}

function UnlockIcon() {
    return (
        <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="7" width="10" height="8" rx="1.5" />
            <path d="M5 7V5a3 3 0 0 1 6 0" />
        </svg>
    )
}

function DeleteIcon() {
    return (
        <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 4h10M6 4V3h4v1M5 4l.5 9h5l.5-9" />
        </svg>
    )
}