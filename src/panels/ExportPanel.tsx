import React, { useState, useCallback } from 'react'
import { useTheme } from '../theme'
import { useFabricKit } from '../hooks'

type ExportFormat = 'png' | 'jpeg' | 'svg' | 'json'
type ExportQuality = 1 | 2 | 3

export interface ExportPanelProps {
    width?: number
    filename?: string
}

export function ExportPanel({ width = 220, filename = 'canvas-export' }: ExportPanelProps) {
    const t = useTheme()
    const { canvas } = useFabricKit()

    const [format, setFormat] = useState<ExportFormat>('png')
    const [quality, setQuality] = useState<ExportQuality>(2)
    const [jpegQ, setJpegQ] = useState(90)
    const [exporting, setExporting] = useState(false)

    const handleExport = useCallback(async () => {
        if (!canvas || exporting) return
        setExporting(true)

        try {
            if (format === 'json') {
                // JSON — serialize canvas state
                const json = JSON.stringify(canvas.toJSON(), null, 2)
                const blob = new Blob([json], { type: 'application/json' })
                downloadBlob(blob, `${filename}.json`)

            } else if (format === 'svg') {
                // SVG — fabric built-in
                const svg = canvas.toSVG()
                const blob = new Blob([svg], { type: 'image/svg+xml' })
                downloadBlob(blob, `${filename}.svg`)

            } else {
                // PNG / JPEG — canvas.toDataURL
                const dataURL = canvas.toDataURL({
                    format,
                    quality: format === 'jpeg' ? jpegQ / 100 : 1,
                    multiplier: quality,
                })
                const blob = dataURLToBlob(dataURL)
                downloadBlob(blob, `${filename}.${format}`)
            }
        } finally {
            setExporting(false)
        }
    }, [canvas, format, quality, jpegQ, filename, exporting])

    const handleImportJSON = useCallback(() => {
        const input = document.createElement('input')
        input.type = 'file'
        input.accept = '.json,application/json'
        input.onchange = async (e) => {
            const file = (e.target as HTMLInputElement).files?.[0]
            if (!file || !canvas) return
            const text = await file.text()
            try {
                const json = JSON.parse(text)
                await canvas.loadFromJSON(json)
                canvas.renderAll()
            } catch {
                alert('Invalid JSON file. Please use a canvas JSON exported from fabric-editor-kit.')
            }
        }
        input.click()
    }, [canvas])

    const buttonBase: React.CSSProperties = {
        width: '100%',
        height: '32px',
        border: 'none',
        borderRadius: '6px',
        fontSize: '12px',
        cursor: 'pointer',
        fontWeight: 500,
        transition: 'background 0.15s, opacity 0.15s',
    }

    return (
        <div style={{
            width: `${width}px`,
            background: t.toolbarBg,
            border: `1px solid ${t.toolbarBorder}`,
            borderRadius: t.toolbarRadius,
            boxShadow: t.toolbarShadow,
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
                Export
            </div>

            <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>

                {/* Format selector */}
                <div>
                    <label style={{ fontSize: '11px', color: t.textSecondary, display: 'block', marginBottom: '6px' }}>
                        Format
                    </label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
                        {(['png', 'jpeg', 'svg', 'json'] as ExportFormat[]).map(f => (
                            <button
                                key={f}
                                onClick={() => setFormat(f)}
                                style={{
                                    ...buttonBase,
                                    background: format === f ? t.accentColor : t.bgTertiary,
                                    color: format === f ? t.accentText : t.textSecondary,
                                    border: `1px solid ${format === f ? t.accentColor : t.borderDefault}`,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.04em',
                                }}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Scale — PNG/JPEG only */}
                {(format === 'png' || format === 'jpeg') && (
                    <div>
                        <label style={{ fontSize: '11px', color: t.textSecondary, display: 'block', marginBottom: '6px' }}>
                            Scale (multiplier)
                        </label>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '4px' }}>
                            {([1, 2, 3] as ExportQuality[]).map(q => (
                                <button
                                    key={q}
                                    onClick={() => setQuality(q)}
                                    style={{
                                        ...buttonBase,
                                        background: quality === q ? t.bgActive : t.bgTertiary,
                                        color: quality === q ? t.textPrimary : t.textSecondary,
                                        border: `1px solid ${quality === q ? t.borderDefault : t.borderSubtle}`,
                                    }}
                                >
                                    {q}×
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* JPEG quality */}
                {format === 'jpeg' && (
                    <div>
                        <label style={{ fontSize: '11px', color: t.textSecondary, display: 'block', marginBottom: '6px' }}>
                            JPEG Quality: {jpegQ}%
                        </label>
                        <input
                            type="range"
                            min={10} max={100} step={5}
                            value={jpegQ}
                            onChange={e => setJpegQ(Number(e.target.value))}
                            style={{ width: '100%', accentColor: t.accentColor }}
                        />
                    </div>
                )}

                {/* SVG info */}
                {format === 'svg' && (
                    <div style={{
                        fontSize: '11px', color: t.textSecondary,
                        background: t.bgTertiary, borderRadius: '6px',
                        padding: '8px', lineHeight: 1.5,
                    }}>
                        Exports full vector SVG. Images are embedded as base64.
                    </div>
                )}

                {/* JSON info */}
                {format === 'json' && (
                    <div style={{
                        fontSize: '11px', color: t.textSecondary,
                        background: t.bgTertiary, borderRadius: '6px',
                        padding: '8px', lineHeight: 1.5,
                    }}>
                        Saves complete canvas state. Use Import to restore.
                    </div>
                )}

                {/* Export button */}
                <button
                    onClick={handleExport}
                    disabled={exporting || !canvas}
                    style={{
                        ...buttonBase,
                        background: exporting ? t.bgActive : t.accentColor,
                        color: t.accentText,
                        opacity: !canvas ? 0.5 : 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                    }}
                >
                    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M8 2v8M5 7l3 3 3-3" />
                        <path d="M3 11v2a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-2" />
                    </svg>
                    {exporting ? 'Exporting...' : `Export ${format.toUpperCase()}`}
                </button>

                {/* Divider */}
                <div style={{ height: '1px', background: t.borderDefault }} />

                {/* Import JSON */}
                <button
                    onClick={handleImportJSON}
                    disabled={!canvas}
                    style={{
                        ...buttonBase,
                        background: t.bgTertiary,
                        color: t.textSecondary,
                        border: `1px solid ${t.borderDefault}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        opacity: !canvas ? 0.5 : 1,
                    }}
                >
                    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M8 11V3M5 6l3-3 3 3" />
                        <path d="M3 11v2a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-2" />
                    </svg>
                    Import JSON
                </button>

            </div>
        </div>
    )
}

// --- Helpers ---
function dataURLToBlob(dataURL: string): Blob {
    const [header, data] = dataURL.split(',')
    const mime = header.match(/:(.*?);/)?.[1] ?? 'image/png'
    const binary = atob(data)
    const array = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) {
        array[i] = binary.charCodeAt(i)
    }
    return new Blob([array], { type: mime })
}

function downloadBlob(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    // Revoke after short delay to ensure download starts
    setTimeout(() => URL.revokeObjectURL(url), 1000)
}