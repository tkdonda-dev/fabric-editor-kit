import React, { useEffect, useState, useCallback } from 'react'
import { ActiveSelection, Group, type FabricObject } from 'fabric'
import { useTheme } from '../theme'
import { useFabricKit } from '../hooks'
import {
    ToolbarButton, ToolbarDivider,
    ToolbarNumberInput, ToolbarLabel,
} from './shared'

export function MultiToolbar() {
    const t = useTheme()
    const { canvas, activeObject, selectedObjects } = useFabricKit()
    const sel = activeObject as ActiveSelection | null

    const [opacity, setOpacity] = useState(100)
    const isGroup = activeObject?.type === 'group'

    useEffect(() => {
        if (!sel) return
        setOpacity(Math.round((sel.opacity ?? 1) * 100))
    }, [sel])

    const apply = useCallback((props: Partial<FabricObject>) => {
        if (!sel || !canvas) return
        sel.set(props)
        canvas.renderAll()
    }, [sel, canvas])

    // --- Align (relative to ActiveSelection bounding box) ---
    const alignLeft = () => {
        if (!sel || !canvas) return
        const left = sel.left ?? 0
        sel.getObjects().forEach(obj => {
            obj.set({ left: left - (sel.width ?? 0) / 2 + (obj.width ?? 0) * (obj.scaleX ?? 1) / 2 })
        })
        sel.setCoords()
        canvas.renderAll()
    }

    const alignCenter = () => {
        if (!sel || !canvas) return
        sel.getObjects().forEach(obj => {
            obj.set({ left: (sel.left ?? 0) })
        })
        sel.setCoords()
        canvas.renderAll()
    }

    const alignRight = () => {
        if (!sel || !canvas) return
        const right = (sel.left ?? 0) + (sel.width ?? 0) / 2
        sel.getObjects().forEach(obj => {
            obj.set({ left: right - (obj.width ?? 0) * (obj.scaleX ?? 1) / 2 })
        })
        sel.setCoords()
        canvas.renderAll()
    }

    const alignTop = () => {
        if (!sel || !canvas) return
        const top = (sel.top ?? 0) - (sel.height ?? 0) / 2
        sel.getObjects().forEach(obj => {
            obj.set({ top: top + (obj.height ?? 0) * (obj.scaleY ?? 1) / 2 })
        })
        sel.setCoords()
        canvas.renderAll()
    }

    const alignMiddle = () => {
        if (!sel || !canvas) return
        sel.getObjects().forEach(obj => {
            obj.set({ top: sel.top ?? 0 })
        })
        sel.setCoords()
        canvas.renderAll()
    }

    const alignBottom = () => {
        if (!sel || !canvas) return
        const bottom = (sel.top ?? 0) + (sel.height ?? 0) / 2
        sel.getObjects().forEach(obj => {
            obj.set({ top: bottom - (obj.height ?? 0) * (obj.scaleY ?? 1) / 2 })
        })
        sel.setCoords()
        canvas.renderAll()
    }

    // --- Distribute ---
    const distributeHorizontal = () => {
        if (!sel || !canvas) return
        const objs = [...sel.getObjects()].sort((a, b) => (a.left ?? 0) - (b.left ?? 0))
        if (objs.length < 3) return
        const first = objs[0].left ?? 0
        const last = objs[objs.length - 1].left ?? 0
        const gap = (last - first) / (objs.length - 1)
        objs.forEach((obj, i) => obj.set({ left: first + gap * i }))
        sel.setCoords()
        canvas.renderAll()
    }

    const distributeVertical = () => {
        if (!sel || !canvas) return
        const objs = [...sel.getObjects()].sort((a, b) => (a.top ?? 0) - (b.top ?? 0))
        if (objs.length < 3) return
        const first = objs[0].top ?? 0
        const last = objs[objs.length - 1].top ?? 0
        const gap = (last - first) / (objs.length - 1)
        objs.forEach((obj, i) => obj.set({ top: first + gap * i }))
        sel.setCoords()
        canvas.renderAll()
    }

    // --- Group / Ungroup ---
    const handleGroup = () => {
        if (!sel || !canvas) return
        const objects = sel.getObjects() as FabricObject[]
        canvas.discardActiveObject()
        const group = new Group(objects, {
            left: sel.left,
            top: sel.top,
        })
        objects.forEach(obj => canvas.remove(obj))
        canvas.add(group)
        canvas.setActiveObject(group)
        canvas.renderAll()
    }

    const handleUngroup = () => {
        if (!activeObject || !canvas || activeObject.type !== 'group') return
        const group = activeObject as any
        const objects = group.removeAll() as FabricObject[]
        canvas.remove(group)
        canvas.add(...objects)
        canvas.discardActiveObject()
        const sel = new ActiveSelection(objects, { canvas })
        canvas.setActiveObject(sel)
        canvas.renderAll()
    }

    const handleOpacity = (v: number) => {
        setOpacity(v)
        apply({ opacity: v / 100 })
    }

    const handleFlipH = () => apply({ flipX: !(sel?.flipX) })
    const handleFlipV = () => apply({ flipY: !(sel?.flipY) })

    const handleBringToFront = () => {
        if (!sel || !canvas) return
        sel.getObjects().forEach(obj => canvas.bringObjectToFront(obj))
        canvas.renderAll()
    }

    const handleSendToBack = () => {
        if (!sel || !canvas) return
        sel.getObjects().forEach(obj => canvas.sendObjectToBack(obj))
        canvas.renderAll()
    }

    if (!sel) return null

    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            padding: '6px 10px',
            background: t.toolbarBg,
            border: `1px solid ${t.toolbarBorder}`,
            borderRadius: t.toolbarRadius,
            boxShadow: t.toolbarShadow,
            flexWrap: 'wrap',
            userSelect: 'none',
        }}>

            {/* Align */}
            <ToolbarButton title="Align Left" onClick={alignLeft}>   <AlignLeftIcon />   </ToolbarButton>
            <ToolbarButton title="Align Center" onClick={alignCenter}> <AlignCenterIcon /> </ToolbarButton>
            <ToolbarButton title="Align Right" onClick={alignRight}>  <AlignRightIcon />  </ToolbarButton>
            <ToolbarButton title="Align Top" onClick={alignTop}>    <AlignTopIcon />    </ToolbarButton>
            <ToolbarButton title="Align Middle" onClick={alignMiddle}> <AlignMiddleIcon /> </ToolbarButton>
            <ToolbarButton title="Align Bottom" onClick={alignBottom}> <AlignBottomIcon /> </ToolbarButton>

            <ToolbarDivider />

            {/* Distribute — needs 3+ objects */}
            <ToolbarButton
                title="Distribute Horizontally"
                onClick={distributeHorizontal}
                disabled={selectedObjects.length < 3}
            >
                <DistributeHIcon />
            </ToolbarButton>
            <ToolbarButton
                title="Distribute Vertically"
                onClick={distributeVertical}
                disabled={selectedObjects.length < 3}
            >
                <DistributeVIcon />
            </ToolbarButton>

            <ToolbarDivider />

            {/* Group / Ungroup */}
            {!isGroup && (
                <ToolbarButton title="Group (Ctrl+G)" onClick={handleGroup}>
                    <GroupIcon />
                </ToolbarButton>
            )}
            {isGroup && (
                <ToolbarButton title="Ungroup (Ctrl+Shift+G)" onClick={handleUngroup}>
                    <UngroupIcon />
                </ToolbarButton>
            )}

            <ToolbarDivider />

            {/* Flip */}
            <ToolbarButton title="Flip Horizontal" onClick={handleFlipH}><FlipHIcon /></ToolbarButton>
            <ToolbarButton title="Flip Vertical" onClick={handleFlipV}><FlipVIcon /></ToolbarButton>

            <ToolbarDivider />

            {/* Opacity */}
            <ToolbarLabel>Opacity</ToolbarLabel>
            <ToolbarNumberInput
                value={opacity} min={0} max={100} step={1}
                width={52} title="Opacity %"
                onChange={handleOpacity}
            />
            <ToolbarLabel>%</ToolbarLabel>

            <ToolbarDivider />

            {/* Layer */}
            <ToolbarButton title="Bring to Front" onClick={handleBringToFront}><BringFrontIcon /></ToolbarButton>
            <ToolbarButton title="Send to Back" onClick={handleSendToBack}>  <SendBackIcon />  </ToolbarButton>

        </div>
    )
}

// --- Icons ---
function AlignLeftIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 2v12" />
            <rect x="4" y="4" width="5" height="3" rx="0.5" />
            <rect x="4" y="9" width="8" height="3" rx="0.5" />
        </svg>
    )
}

function AlignCenterIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8 2v12" />
            <rect x="4" y="4" width="8" height="3" rx="0.5" />
            <rect x="5.5" y="9" width="5" height="3" rx="0.5" />
        </svg>
    )
}

function AlignRightIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2v12" />
            <rect x="7" y="4" width="5" height="3" rx="0.5" />
            <rect x="4" y="9" width="8" height="3" rx="0.5" />
        </svg>
    )
}

function AlignTopIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 2h12" />
            <rect x="4" y="4" width="3" height="5" rx="0.5" />
            <rect x="9" y="4" width="3" height="8" rx="0.5" />
        </svg>
    )
}

function AlignMiddleIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 8h12" />
            <rect x="4" y="4" width="3" height="8" rx="0.5" />
            <rect x="9" y="5.5" width="3" height="5" rx="0.5" />
        </svg>
    )
}

function AlignBottomIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 14h12" />
            <rect x="4" y="4" width="3" height="8" rx="0.5" />
            <rect x="9" y="7" width="3" height="5" rx="0.5" />
        </svg>
    )
}

function DistributeHIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 2v12M14 2v12" />
            <rect x="5.5" y="5" width="5" height="6" rx="0.5" />
        </svg>
    )
}

function DistributeVIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 2h12M2 14h12" />
            <rect x="5" y="5.5" width="6" height="5" rx="0.5" />
        </svg>
    )
}

function GroupIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="2" width="5" height="5" rx="1" />
            <rect x="9" y="2" width="5" height="5" rx="1" />
            <rect x="2" y="9" width="5" height="5" rx="1" />
            <rect x="9" y="9" width="5" height="5" rx="1" />
            <rect x="1" y="1" width="14" height="14" rx="2" strokeDasharray="2 2" />
        </svg>
    )
}

function UngroupIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="2" width="5" height="5" rx="1" />
            <rect x="9" y="2" width="5" height="5" rx="1" />
            <rect x="2" y="9" width="5" height="5" rx="1" />
            <rect x="9" y="9" width="5" height="5" rx="1" />
        </svg>
    )
}

function FlipHIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8 2v12M4 4L2 8l2 4M12 4l2 4-2 4" />
        </svg>
    )
}

function FlipVIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 8h12M4 4l4-2 4 2M4 12l4 2 4-2" />
        </svg>
    )
}

function BringFrontIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="5" y="5" width="8" height="8" rx="1" />
            <rect x="2" y="2" width="8" height="8" rx="1" opacity="0.3" />
            <path d="M8 7V4M8 4L6 6M8 4l2 2" />
        </svg>
    )
}

function SendBackIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="5" y="5" width="8" height="8" rx="1" opacity="0.3" />
            <rect x="2" y="2" width="8" height="8" rx="1" />
            <path d="M8 12v3M8 15l-2-2M8 15l2-2" />
        </svg>
    )
}