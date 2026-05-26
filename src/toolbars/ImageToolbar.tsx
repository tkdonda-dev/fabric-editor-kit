import React, { useEffect, useState, useCallback, useRef } from 'react'
import { FabricImage, filters } from 'fabric'
import { useTheme } from '../theme'
import { useFabricKit } from '../hooks'
import {
    ToolbarButton, ToolbarDivider,
    ToolbarNumberInput, ToolbarLabel,
} from './shared'

export function ImageToolbar() {
    const t = useTheme()
    const { canvas, activeObject } = useFabricKit()
    const obj = activeObject as FabricImage | null
    const fileInputRef = useRef<HTMLInputElement>(null)

    const [opacity, setOpacity] = useState(100)
    const [brightness, setBrightness] = useState(0)
    const [contrast, setContrast] = useState(0)
    const [blur, setBlur] = useState(0)
    const [grayscale, setGrayscale] = useState(false)
    const [sepia, setSepia] = useState(false)
    const [invert, setInvert] = useState(false)

    useEffect(() => {
        if (!obj) return
        setOpacity(Math.round((obj.opacity ?? 1) * 100))

        const objFilters = (obj.filters ?? []) as InstanceType<typeof filters.BaseFilter>[]

        const hasFilter = (name: string) =>
            objFilters.some(f => f.type?.toLowerCase() === name.toLowerCase())

        const getFilterValue = (name: string, prop: string): number => {
            const f = objFilters.find(f => f.type?.toLowerCase() === name.toLowerCase())
            return f ? (f as any)[prop] ?? 0 : 0
        }

        setGrayscale(hasFilter('grayscale'))
        setSepia(hasFilter('sepia'))
        setInvert(hasFilter('invert'))
        setBrightness(Math.round(getFilterValue('brightness', 'brightness') * 100))
        setContrast(Math.round(getFilterValue('contrast', 'contrast') * 100))
        setBlur(Math.round(getFilterValue('blur', 'blur') * 100))
    }, [obj])

    const applyFilters = useCallback((updater: (f: any[]) => any[]) => {
        if (!obj || !canvas) return
        const current = [...(obj.filters ?? [])] as any[]
        obj.filters = updater(current)
        obj.applyFilters()
        canvas.renderAll()
    }, [obj, canvas])

    const toggleFilter = useCallback((
        name: string,
        createFilter: () => InstanceType<typeof filters.BaseFilter>,
        active: boolean,
        setActive: (v: boolean) => void
    ) => {
        const next = !active
        setActive(next)
        applyFilters(current => {
            const removed = current.filter((f: any) => f.type?.toLowerCase() !== name.toLowerCase())
            return next ? [...removed, createFilter()] : removed
        })
    }, [applyFilters])

    const setFilterValue = useCallback((
        name: string,
        createFilter: (v: number) => InstanceType<typeof filters.BaseFilter>,
        value: number,
        setter: (v: number) => void
    ) => {
        setter(value)
        applyFilters(current => {
            const removed = current.filter((f: any) => f.type?.toLowerCase() !== name.toLowerCase())
            return value !== 0 ? [...removed, createFilter(value)] : removed
        })
    }, [applyFilters])

    const handleOpacity = (v: number) => {
        setOpacity(v)
        if (!obj || !canvas) return
        obj.set({ opacity: v / 100 })
        canvas.renderAll()
    }

    const handleGrayscale = () => toggleFilter('grayscale', () => new filters.Grayscale(), grayscale, setGrayscale)
    const handleSepia = () => toggleFilter('sepia', () => new filters.Sepia(), sepia, setSepia)
    const handleInvert = () => toggleFilter('invert', () => new filters.Invert(), invert, setInvert)

    const handleBrightness = (v: number) => setFilterValue(
        'brightness',
        val => new filters.Brightness({ brightness: val / 100 }),
        v, setBrightness
    )

    const handleContrast = (v: number) => setFilterValue(
        'contrast',
        val => new filters.Contrast({ contrast: val / 100 }),
        v, setContrast
    )

    const handleBlur = (v: number) => setFilterValue(
        'blur',
        val => new filters.Blur({ blur: val / 100 }),
        v, setBlur
    )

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

    const handleBringToFront = () => { if (!obj || !canvas) return; canvas.bringObjectToFront(obj); canvas.renderAll() }
    const handleBringForward = () => { if (!obj || !canvas) return; canvas.bringObjectForward(obj); canvas.renderAll() }
    const handleSendBackward = () => { if (!obj || !canvas) return; canvas.sendObjectBackwards(obj); canvas.renderAll() }
    const handleSendToBack = () => { if (!obj || !canvas) return; canvas.sendObjectToBack(obj); canvas.renderAll() }

    const handleReplace = () => fileInputRef.current?.click()

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file || !obj || !canvas) return

        const src = await new Promise<string>((resolve) => {
            const reader = new FileReader()
            reader.onload = (ev) => resolve(ev.target?.result as string)
            reader.readAsDataURL(file)
        })

        const newImg = await FabricImage.fromURL(src, { crossOrigin: 'anonymous' })

        newImg.set({
            left: obj.left,
            top: obj.top,
            scaleX: obj.scaleX,
            scaleY: obj.scaleY,
            angle: obj.angle,
            opacity: obj.opacity,
        })

        canvas.remove(obj)
        canvas.add(newImg)
        canvas.setActiveObject(newImg)
        canvas.renderAll()

        setGrayscale(false); setSepia(false); setInvert(false)
        setBrightness(0); setContrast(0); setBlur(0); setOpacity(100)

        e.target.value = ''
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

            {/* Opacity */}
            <ToolbarLabel>Opacity</ToolbarLabel>
            <ToolbarNumberInput
                value={opacity} min={0} max={100} step={1}
                width={52} title="Opacity %"
                onChange={handleOpacity}
            />
            <ToolbarLabel>%</ToolbarLabel>

            <ToolbarDivider />

            {/* Flip */}
            <ToolbarButton title="Flip Horizontal" onClick={handleFlipH}>
                <FlipHIcon />
            </ToolbarButton>
            <ToolbarButton title="Flip Vertical" onClick={handleFlipV}>
                <FlipVIcon />
            </ToolbarButton>

            <ToolbarDivider />

            {/* Toggle Filters */}
            <ToolbarButton title="Grayscale" active={grayscale} onClick={handleGrayscale}>
                <GrayscaleIcon />
            </ToolbarButton>
            <ToolbarButton title="Sepia" active={sepia} onClick={handleSepia}>
                <SepiaIcon />
            </ToolbarButton>
            <ToolbarButton title="Invert" active={invert} onClick={handleInvert}>
                <InvertIcon />
            </ToolbarButton>

            <ToolbarDivider />

            {/* Brightness */}
            <ToolbarLabel>Bright</ToolbarLabel>
            <ToolbarNumberInput
                value={brightness} min={-100} max={100} step={5}
                width={56} title="Brightness"
                onChange={handleBrightness}
            />

            {/* Contrast */}
            <ToolbarLabel>Contrast</ToolbarLabel>
            <ToolbarNumberInput
                value={contrast} min={-100} max={100} step={5}
                width={56} title="Contrast"
                onChange={handleContrast}
            />

            {/* Blur */}
            <ToolbarLabel>Blur</ToolbarLabel>
            <ToolbarNumberInput
                value={blur} min={0} max={100} step={5}
                width={52} title="Blur"
                onChange={handleBlur}
            />

            <ToolbarDivider />

            {/* Replace Image */}
            <ToolbarButton title="Replace Image" onClick={handleReplace}>
                <ReplaceIcon />
            </ToolbarButton>
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                style={{ display: 'none' }}
            />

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

function GrayscaleIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="8" cy="8" r="5" />
            <path d="M8 3v10" />
            <path d="M8 3a5 5 0 0 1 0 10" fill="currentColor" opacity="0.3" stroke="none" />
        </svg>
    )
}

function SepiaIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="2" width="12" height="12" rx="2" />
            <path d="M5 8h6M8 5v6" opacity="0.5" />
        </svg>
    )
}

function InvertIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="8" cy="8" r="5" />
            <path d="M8 3a5 5 0 0 1 0 10V3z" fill="currentColor" stroke="none" />
        </svg>
    )
}

function ReplaceIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="2" width="8" height="8" rx="1.5" />
            <path d="M10 6h3a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v-3" />
            <path d="M12 2l2 2-2 2" />
            <path d="M14 4H9" />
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

function BringForwardIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="5" y="6" width="7" height="7" rx="1" />
            <rect x="3" y="3" width="7" height="7" rx="1" opacity="0.3" />
            <path d="M8 5V2M8 2L6 4M8 2l2 2" />
        </svg>
    )
}

function SendBackwardIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="6" y="6" width="7" height="7" rx="1" opacity="0.3" />
            <path d="M8 11v3M8 14l-2-2M8 14l2-2" />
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