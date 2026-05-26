import React, { useEffect, useState, useCallback, useRef } from 'react'
import type { IText, Textbox } from 'fabric'
import { useTheme } from '../theme'
import { useFabricKit } from '../hooks'
import {
    ToolbarButton, ToolbarDivider,
    ToolbarNumberInput, ToolbarColorPicker,
} from './shared'

type TextObject = IText | Textbox

// --- Built-in font list ---
const DEFAULT_FONTS: FontOption[] = [
    { label: 'Arial', value: 'Arial' },
    { label: 'Helvetica', value: 'Helvetica' },
    { label: 'Georgia', value: 'Georgia' },
    { label: 'Times New Roman', value: 'Times New Roman' },
    { label: 'Courier New', value: 'Courier New' },
    { label: 'Verdana', value: 'Verdana' },
    { label: 'Trebuchet MS', value: 'Trebuchet MS' },
    { label: 'Impact', value: 'Impact' },
    { label: 'Tahoma', value: 'Tahoma' },
    { label: 'Inter', value: 'Inter' },
    { label: 'Roboto', value: 'Roboto' },
    { label: 'Open Sans', value: 'Open Sans' },
    { label: 'Lato', value: 'Lato' },
    { label: 'Poppins', value: 'Poppins' },
    { label: 'Montserrat', value: 'Montserrat' },
    { label: 'Nunito', value: 'Nunito' },
    { label: 'Raleway', value: 'Raleway' },
    { label: 'Oswald', value: 'Oswald' },
    { label: 'Playfair Display', value: 'Playfair Display' },
    { label: 'Merriweather', value: 'Merriweather' },
]

const FONT_SIZES = [8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 48, 64, 72, 96]

export interface FontOption {
    label: string   // Display name in dropdown
    value: string   // Actual CSS font-family value
}

function FontSizeInput({
    value,
    onChange,
    sizes,
    toolbarBg,
    toolbarBorder,
}: {
    value: number
    onChange: (v: number) => void
    sizes: number[]
    toolbarBg: string
    toolbarBorder: string
}) {
    const [inputVal, setInputVal] = useState(String(value))
    const [open, setOpen] = useState(false)
    const wrapRef = useRef<HTMLDivElement>(null)

    useEffect(() => { setInputVal(String(value)) }, [value])

    useEffect(() => {
        if (!open) return
        const handler = (e: MouseEvent) => {
            if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
                setOpen(false)
            }
        }
        document.addEventListener('mousedown', handler)
        return () => document.removeEventListener('mousedown', handler)
    }, [open])

    const commit = (raw: string) => {
        const v = parseInt(raw, 10)
        if (!isNaN(v) && v >= 1 && v <= 400) {
            onChange(v)
            setInputVal(String(v))
        } else {
            setInputVal(String(value))
        }
        setOpen(false)
    }

    const pick = (s: number) => {
        setInputVal(String(s))
        onChange(s)
        setOpen(false)
    }

    return (
        <div ref={wrapRef} style={{ position: 'relative', flexShrink: 0 }}>
            <input
                type="text"
                inputMode="numeric"
                value={inputVal}
                title="Font Size"
                onChange={e => setInputVal(e.target.value)}
                onFocus={() => setOpen(true)}
                onBlur={e => {
                    setTimeout(() => commit(e.target.value), 150)
                }}
                onKeyDown={e => {
                    if (e.key === 'Enter') { commit(inputVal); (e.target as HTMLInputElement).blur() }
                    if (e.key === 'Escape') { setInputVal(String(value)); setOpen(false) }
                    if (e.key === 'ArrowDown') { setOpen(true); e.preventDefault() }
                }}
                style={{
                    width: '52px',
                    height: '28px',
                    fontSize: '13px',
                    padding: '0 4px',
                    border: `1px solid ${toolbarBorder}`,
                    borderRadius: '4px',
                    background: toolbarBg,
                    color: 'inherit',
                    outline: 'none',
                    textAlign: 'center',
                    cursor: 'text',
                    fontFamily: 'inherit',
                    boxSizing: 'border-box',
                }}
            />

            {open && (
                <div style={{
                    position: 'absolute',
                    top: '32px',
                    left: 0,
                    zIndex: 9999,
                    background: toolbarBg,
                    border: `1px solid ${toolbarBorder}`,
                    borderRadius: '6px',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
                    maxHeight: '200px',
                    overflowY: 'auto',
                    minWidth: '64px',
                    scrollbarWidth: 'thin',
                }}>
                    {sizes.map(s => (
                        <div
                            key={s}
                            onMouseDown={() => pick(s)}
                            style={{
                                padding: '5px 12px',
                                fontSize: '13px',
                                cursor: 'pointer',
                                textAlign: 'center',
                                fontFamily: 'inherit',
                                background: s === value ? toolbarBorder : 'transparent',
                                fontWeight: s === value ? 600 : 400,
                                transition: 'background 0.1s',
                            }}
                            onMouseEnter={e => (e.currentTarget.style.background = toolbarBorder)}
                            onMouseLeave={e => (e.currentTarget.style.background = s === value ? toolbarBorder : 'transparent')}
                        >
                            {s}
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

export interface TextToolbarProps {
    fonts?: FontOption[]
    replaceDefaultFonts?: boolean
}

export function TextToolbar({ fonts, replaceDefaultFonts = false }: TextToolbarProps) {
    const t = useTheme()
    const { canvas, activeObject } = useFabricKit()
    const obj = activeObject as TextObject | null

    const [fontFamily, setFontFamily] = useState('Arial')
    const [fontSize, setFontSize] = useState(16)
    const [bold, setBold] = useState(false)
    const [italic, setItalic] = useState(false)
    const [underline, setUnderline] = useState(false)
    const [strikethrough, setStrikethrough] = useState(false)
    const [textColor, setTextColor] = useState('#000000')
    const [align, setAlign] = useState<'left' | 'center' | 'right' | 'justify'>('left')
    const [letterSpacing, setLetterSpacing] = useState(0)
    const [lineHeight, setLineHeight] = useState(1.16)

    const allFonts: FontOption[] = (() => {
        if (!fonts?.length) return DEFAULT_FONTS
        if (replaceDefaultFonts) return fonts
        const customValues = new Set(fonts.map(f => f.value))
        const filtered = DEFAULT_FONTS.filter(f => !customValues.has(f.value))
        return [...fonts, ...filtered]
    })()

    useEffect(() => {
        if (!obj) return
        setFontFamily(obj.fontFamily ?? 'Arial')
        setFontSize(obj.fontSize ?? 16)
        setBold(obj.fontWeight === 'bold')
        setItalic(obj.fontStyle === 'italic')
        setUnderline(obj.underline ?? false)
        setStrikethrough(obj.linethrough ?? false)
        setTextColor(typeof obj.fill === 'string' ? obj.fill : '#000000')
        setAlign((obj.textAlign as typeof align) ?? 'left')
        setLetterSpacing(obj.charSpacing ?? 0)
        setLineHeight(obj.lineHeight ?? 1.16)
    }, [obj])

    const apply = useCallback((props: Partial<TextObject>) => {
        if (!obj || !canvas) return
        obj.set(props)
        canvas.renderAll()
    }, [obj, canvas])

    const handleFontFamily = (v: string) => { setFontFamily(v); apply({ fontFamily: v }) }
    const handleFontSize = (v: number) => { setFontSize(v); apply({ fontSize: v }) }
    const handleBold = () => { const n = !bold; setBold(n); apply({ fontWeight: n ? 'bold' : 'normal' }) }
    const handleItalic = () => { const n = !italic; setItalic(n); apply({ fontStyle: n ? 'italic' : 'normal' }) }
    const handleUnderline = () => { const n = !underline; setUnderline(n); apply({ underline: n }) }
    const handleStrike = () => { const n = !strikethrough; setStrikethrough(n); apply({ linethrough: n }) }
    const handleColor = (v: string) => { setTextColor(v); apply({ fill: v }) }
    const handleAlign = (a: typeof align) => { setAlign(a); apply({ textAlign: a }) }
    const handleSpacing = (v: number) => { setLetterSpacing(v); apply({ charSpacing: v }) }
    const handleLineHeight = (v: number) => { setLineHeight(v); apply({ lineHeight: v }) }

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

            {/* Font Family */}
            <select
                value={fontFamily}
                onChange={e => handleFontFamily(e.target.value)}
                title="Font Family"
                size={1}
                style={{
                    width: 148,
                    fontFamily: fontFamily,
                    fontSize: '13px',
                    height: '28px',
                    maxHeight: '28px',
                    padding: '0 4px',
                    border: `1px solid ${t.toolbarBorder}`,
                    borderRadius: '4px',
                    background: t.toolbarBg,
                    color: 'inherit',
                    cursor: 'pointer',
                    outline: 'none',
                    overflowY: 'auto',
                }}
            >
                {allFonts.map(f => (
                    <option key={f.value} value={f.value} style={{ fontFamily: f.value }}>
                        {f.label}
                    </option>
                ))}
            </select>

            <ToolbarDivider />

            <style>{`
            .fek-size-input::-webkit-outer-spin-button,
            .fek-size-input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
            .fek-size-input { -moz-appearance: textfield; }
            `}</style>

            {/* Font Size type OR pick from dropdown */}
            <FontSizeInput
                value={fontSize}
                onChange={handleFontSize}
                sizes={FONT_SIZES}
                toolbarBg={t.toolbarBg}
                toolbarBorder={t.toolbarBorder}
            />
            <ToolbarDivider />

            {/* Bold / Italic / Underline / Strikethrough */}
            <ToolbarButton title="Bold (Ctrl+B)" active={bold} onClick={handleBold}>      <BoldIcon />          </ToolbarButton>
            <ToolbarButton title="Italic (Ctrl+I)" active={italic} onClick={handleItalic}>    <ItalicIcon />        </ToolbarButton>
            <ToolbarButton title="Underline" active={underline} onClick={handleUnderline}> <UnderlineIcon />     </ToolbarButton>
            <ToolbarButton title="Strikethrough" active={strikethrough} onClick={handleStrike}>    <StrikethroughIcon /> </ToolbarButton>

            <ToolbarDivider />

            {/* Text Color */}
            <ToolbarColorPicker value={textColor} onChange={handleColor} title="Text Color" />

            <ToolbarDivider />

            {/* Alignment */}
            <ToolbarButton title="Align Left" active={align === 'left'} onClick={() => handleAlign('left')}>    <AlignLeftIcon />    </ToolbarButton>
            <ToolbarButton title="Align Center" active={align === 'center'} onClick={() => handleAlign('center')}>  <AlignCenterIcon />  </ToolbarButton>
            <ToolbarButton title="Align Right" active={align === 'right'} onClick={() => handleAlign('right')}>   <AlignRightIcon />   </ToolbarButton>
            <ToolbarButton title="Justify" active={align === 'justify'} onClick={() => handleAlign('justify')}> <AlignJustifyIcon /> </ToolbarButton>

            <ToolbarDivider />

            {/* Letter Spacing */}
            <ToolbarNumberInput
                value={letterSpacing} min={-200} max={800} step={10}
                width={60} title="Letter Spacing"
                onChange={handleSpacing}
            />

            <ToolbarDivider />

            {/* Line Height */}
            <ToolbarNumberInput
                value={lineHeight} min={0.5} max={5} step={0.1}
                width={52} title="Line Height"
                onChange={handleLineHeight}
            />

        </div>
    )
}

// --- Icons ---
function BoldIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 8h5a2.5 2.5 0 0 0 0-5H4v5zM4 8h5.5a2.5 2.5 0 0 1 0 5H4V8z" />
        </svg>
    )
}
function ItalicIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10 3H6M10 13H6M9 3L7 13" />
        </svg>
    )
}
function UnderlineIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 3v4.5a4 4 0 0 0 8 0V3" /><path d="M3 13h10" />
        </svg>
    )
}
function StrikethroughIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 8h10" />
            <path d="M5.5 5C5.5 3.9 6.6 3 8 3s2.5.9 2.5 2c0 1.5-1.5 2-2.5 2.5" />
            <path d="M6 11c0 1.1 1 2 2 2s2-.9 2-2" />
        </svg>
    )
}
function AlignLeftIcon() {
    return <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M2 4h12M2 8h8M2 12h10" /></svg>
}
function AlignCenterIcon() {
    return <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M2 4h12M4 8h8M3 12h10" /></svg>
}
function AlignRightIcon() {
    return <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M2 4h12M6 8h8M4 12h10" /></svg>
}
function AlignJustifyIcon() {
    return <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M2 4h12M2 8h12M2 12h12" /></svg>
}