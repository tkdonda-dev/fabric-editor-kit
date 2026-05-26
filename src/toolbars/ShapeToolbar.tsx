import React, { useEffect, useState, useCallback } from 'react'
import type { FabricObject, Rect } from 'fabric'
import { useTheme } from '../theme'
import { useFabricKit } from '../hooks'
import {
    ToolbarButton, ToolbarDivider,
    ToolbarNumberInput, ToolbarColorPicker, ToolbarLabel,
} from './shared'

export function ShapeToolbar() {
    const t = useTheme()
    const { canvas, activeObject } = useFabricKit()
    const obj = activeObject as FabricObject | null

    const [fillColor, setFillColor] = useState('#4f46e5')
    const [strokeColor, setStrokeColor] = useState('#000000')
    const [strokeWidth, setStrokeWidth] = useState(0)
    const [opacity, setOpacity] = useState(100)
    const [radius, setRadius] = useState(0)
    const isRect = obj?.type === 'rect'

    useEffect(() => {
        if (!obj) return
        setFillColor(typeof obj.fill === 'string' ? obj.fill : '#4f46e5')
        const currentStroke = typeof obj.stroke === 'string' && obj.stroke ? obj.stroke : '#000000'
        setStrokeColor(currentStroke)
        setStrokeWidth(obj.strokeWidth ?? 0)
        if (!obj.stroke) {
            obj.set({ stroke: currentStroke, strokeWidth: 0 })
        }
        setOpacity(Math.round((obj.opacity ?? 1) * 100))
        if (isRect) setRadius((obj as Rect).rx ?? 0)
    }, [obj, isRect])

    const apply = useCallback((props: Record<string, unknown>) => {
        if (!obj || !canvas) return
        obj.set(props as Partial<FabricObject>)
        canvas.renderAll()
    }, [obj, canvas])

    const handleFill = (v: string) => { setFillColor(v); apply({ fill: v }) }
    const handleStrokeColor = (v: string) => { setStrokeColor(v); apply({ stroke: v }) }
    const handleStrokeWidth = (v: number) => { setStrokeWidth(v); apply({ strokeWidth: v }) }
    const handleOpacity = (v: number) => { setOpacity(v); apply({ opacity: v / 100 }) }
    const handleRadius = (v: number) => { setRadius(v); apply({ rx: v, ry: v }) }

    const handleFlipH = () => {
        if (!obj || !canvas) return
        obj.set({ flipX: !obj.flipX })
        canvas.renderAll()
    }

    const handleFlipV = () => {
        if (!obj || !canvas) return
        obj.set({ flipY: !obj.flipY })
        canvas.renderAll()
    }

    const handleBringForward = () => {
        if (!obj || !canvas) return
        canvas.bringObjectForward(obj)
        canvas.renderAll()
    }

    const handleSendBackward = () => {
        if (!obj || !canvas) return
        canvas.sendObjectBackwards(obj)
        canvas.renderAll()
    }

    const handleBringToFront = () => {
        if (!obj || !canvas) return
        canvas.bringObjectToFront(obj)
        canvas.renderAll()
    }

    const handleSendToBack = () => {
        if (!obj || !canvas) return
        canvas.sendObjectToBack(obj)
        canvas.renderAll()
    }

    if (!obj) return null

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

            {/* Fill Color */}
            <ToolbarLabel>Fill</ToolbarLabel>
            <ToolbarColorPicker value={fillColor} onChange={handleFill} title="Fill Color" />

            <ToolbarDivider />

            {/* Stroke */}
            <ToolbarLabel>Stroke</ToolbarLabel>
            <ToolbarColorPicker value={strokeColor} onChange={handleStrokeColor} title="Stroke Color" />
            <ToolbarNumberInput
                value={strokeWidth} min={0} max={50} step={1}
                width={48} title="Stroke Width"
                onChange={handleStrokeWidth}
            />

            <ToolbarDivider />

            {/* Opacity */}
            <ToolbarLabel>Opacity</ToolbarLabel>
            <ToolbarNumberInput
                value={opacity} min={0} max={100} step={1}
                width={52} title="Opacity %"
                onChange={handleOpacity}
            />
            <ToolbarLabel>%</ToolbarLabel>

            {/* Corner Radius — rect only */}
            {isRect && (
                <>
                    <ToolbarDivider />
                    <ToolbarLabel>Radius</ToolbarLabel>
                    <ToolbarNumberInput
                        value={radius} min={0} max={200} step={1}
                        width={52} title="Corner Radius"
                        onChange={handleRadius}
                    />
                </>
            )}

            <ToolbarDivider />

            {/* Flip */}
            <ToolbarButton title="Flip Horizontal" onClick={handleFlipH}>
                <FlipHIcon />
            </ToolbarButton>
            <ToolbarButton title="Flip Vertical" onClick={handleFlipV}>
                <FlipVIcon />
            </ToolbarButton>

            <ToolbarDivider />

            {/* Layer Order */}
            <ToolbarButton title="Bring to Front" onClick={handleBringToFront}>
                <BringFrontIcon />
            </ToolbarButton>
            <ToolbarButton title="Bring Forward" onClick={handleBringForward}>
                <BringForwardIcon />
            </ToolbarButton>
            <ToolbarButton title="Send Backward" onClick={handleSendBackward}>
                <SendBackwardIcon />
            </ToolbarButton>
            <ToolbarButton title="Send to Back" onClick={handleSendToBack}>
                <SendBackIcon />
            </ToolbarButton>

        </div>
    )
}

// --- Icons ---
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
            <path d="M3 3h6v2H5v4H3V3z" fill="currentColor" stroke="none" opacity="0.4" />
            <path d="M8 8V3M8 3l-2 2M8 3l2 2" />
        </svg>
    )
}

function BringForwardIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="5" y="6" width="7" height="7" rx="1" />
            <rect x="3" y="3" width="7" height="7" rx="1" opacity="0.4" />
            <path d="M8 5V2M8 2L6 4M8 2l2 2" />
        </svg>
    )
}

function SendBackwardIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="6" y="6" width="7" height="7" rx="1" opacity="0.4" />
            <path d="M8 11v3M8 14l-2-2M8 14l2-2" />
        </svg>
    )
}

function SendBackIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="2" width="8" height="8" rx="1" opacity="0.4" />
            <path d="M3 13h10v-8" />
            <path d="M8 13V8M8 13l-2-2M8 13l2-2" />
        </svg>
    )
}