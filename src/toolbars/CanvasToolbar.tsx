import React, { useState, useCallback } from 'react'
import { Line } from 'fabric'
import { useTheme } from '../theme'
import { useFabricKit } from '../hooks'
import { ToolbarButton, ToolbarDivider, ToolbarLabel } from './shared'

export interface CanvasToolbarProps {
    showGrid?: boolean
    showExport?: boolean
    onExport?: () => void
}

export function CanvasToolbar({
    showGrid = true,
    showExport = true,
    onExport,
}: CanvasToolbarProps) {
    const t = useTheme()
    const { canvas, undo, redo, canUndo, canRedo } = useFabricKit()
    const [zoom, setZoom] = useState(100)
    const [gridVisible, setGridVisible] = useState(false)

    const handleZoomIn = useCallback(() => {
        if (!canvas) return
        const next = Math.min(zoom + 10, 300)
        canvas.setZoom(next / 100)
        canvas.renderAll()
        setZoom(next)
    }, [canvas, zoom])

    const handleZoomOut = useCallback(() => {
        if (!canvas) return
        const next = Math.max(zoom - 10, 10)
        canvas.setZoom(next / 100)
        canvas.renderAll()
        setZoom(next)
    }, [canvas, zoom])

    const handleZoomReset = useCallback(() => {
        if (!canvas) return
        canvas.setZoom(1)
        canvas.renderAll()
        setZoom(100)
    }, [canvas])

    const handleGridToggle = useCallback(() => {
        if (!canvas) return
        const next = !gridVisible
        setGridVisible(next)

        const existing = canvas.getObjects().filter(o => (o as any).__isGrid)
        canvas.remove(...existing)

        if (next) {
            const w = canvas.width ?? 800
            const h = canvas.height ?? 600
            const step = 40

            for (let x = 0; x <= w; x += step) {
                const l = new Line([x, 0, x, h], {
                    stroke: 'rgba(150,150,150,0.25)', strokeWidth: 1,
                    selectable: false, evented: false,
                });
                (l as any).__isGrid = true
                canvas.add(l)
                canvas.sendObjectToBack(l)
            }
            for (let y = 0; y <= h; y += step) {
                const l = new Line([0, y, w, y], {
                    stroke: 'rgba(150,150,150,0.25)', strokeWidth: 1,
                    selectable: false, evented: false,
                });
                (l as any).__isGrid = true
                canvas.add(l)
                canvas.sendObjectToBack(l)
            }
        }

        canvas.renderAll()
    }, [canvas, gridVisible])

    const handleExport = useCallback(() => {
        if (onExport) { onExport(); return }
        if (!canvas) return
        const dataURL = canvas.toDataURL({ format: 'png', multiplier: 2 })
        const a = document.createElement('a')
        a.href = dataURL
        a.download = 'canvas-export.png'
        a.click()
    }, [canvas, onExport])

    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '2px',
            padding: '6px 10px',
            background: t.toolbarBg,
            border: `1px solid ${t.toolbarBorder}`,
            borderRadius: t.toolbarRadius,
            boxShadow: t.toolbarShadow,
            userSelect: 'none',
        }}>

            {/* Undo / Redo */}
            <ToolbarButton title="Undo (Ctrl+Z)" onClick={undo} disabled={!canUndo}>
                <UndoIcon />
            </ToolbarButton>
            <ToolbarButton title="Redo (Ctrl+Y)" onClick={redo} disabled={!canRedo}>
                <RedoIcon />
            </ToolbarButton>

            <ToolbarDivider />

            {/* Zoom */}
            <ToolbarButton title="Zoom Out" onClick={handleZoomOut} disabled={zoom <= 10}>
                <ZoomOutIcon />
            </ToolbarButton>
            <ToolbarLabel>{zoom}%</ToolbarLabel>
            <ToolbarButton title="Zoom In" onClick={handleZoomIn} disabled={zoom >= 300}>
                <ZoomInIcon />
            </ToolbarButton>
            <ToolbarButton title="Reset Zoom" onClick={handleZoomReset}>
                <ZoomResetIcon />
            </ToolbarButton>

            {showGrid && (
                <>
                    <ToolbarDivider />
                    <ToolbarButton title="Toggle Grid" onClick={handleGridToggle} active={gridVisible}>
                        <GridIcon />
                    </ToolbarButton>
                </>
            )}

            {showExport && (
                <>
                    <ToolbarDivider />
                    <ToolbarButton title="Export PNG" onClick={handleExport}>
                        <ExportIcon />
                    </ToolbarButton>
                </>
            )}
        </div>
    )
}

function UndoIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 7H10.5a3.5 3.5 0 0 1 0 7H8" />
            <path d="M5.5 4.5L3 7l2.5 2.5" />
        </svg>
    )
}

function RedoIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M13 7H5.5a3.5 3.5 0 0 0 0 7H8" />
            <path d="M10.5 4.5L13 7l-2.5 2.5" />
        </svg>
    )
}

function ZoomInIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="7" cy="7" r="4.5" />
            <path d="M13 13l-2.5-2.5" />
            <path d="M7 5v4M5 7h4" />
        </svg>
    )
}

function ZoomOutIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="7" cy="7" r="4.5" />
            <path d="M13 13l-2.5-2.5" />
            <path d="M5 7h4" />
        </svg>
    )
}

function ZoomResetIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="2" width="12" height="12" rx="2" />
            <path d="M5.5 8h5M8 5.5v5" />
        </svg>
    )
}

function GridIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M1 5.5h14M1 10.5h14M5.5 1v14M10.5 1v14" />
        </svg>
    )
}

function ExportIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8 2v8M5 7l3 3 3-3" />
            <path d="M3 11v2a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-2" />
        </svg>
    )
}