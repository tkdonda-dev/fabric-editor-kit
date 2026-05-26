import { useRef, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import type { RefObject } from 'react'
import { Rect, Circle, Textbox, FabricImage, Triangle, Ellipse } from 'fabric'
import {
  FabricKitProvider, useFabricKit,
  ThemeProvider, createTheme,
  CanvasToolbar, TextToolbar, ShapeToolbar,
  ImageToolbar, MultiToolbar,
  ContextMenu, useContextMenu,
  LayerPanel, ExportPanel,
} from 'fabric-editor-kit'

const C = {
  bg: '#0e0e10',
  s1: '#18181b',
  s2: '#1c1c1f',
  s3: '#27272a',
  s4: '#2e2e32',
  bdr: 'rgba(255,255,255,0.06)',
  bdr2: 'rgba(255,255,255,0.10)',
  txt: '#e4e4e7',
  txtM: '#71717a',
  txtF: '#5f5f66ff',
  blue: '#3b82f6',
  blueL: 'rgba(59,130,246,0.13)',
  code: '#09090b',
}

const Ic = {
  rect: <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><rect x="2" y="2" width="12" height="12" rx="2" /></svg>,
  circ: <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="8" cy="8" r="6" /></svg>,
  tri: <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M8 2l6 12H2z" /></svg>,
  ell: <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><ellipse cx="8" cy="8" rx="7" ry="4.5" /></svg>,
  text: <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M3 3h10M8 3v10M5 13h6" /></svg>,
  img: <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><rect x="1" y="1" width="14" height="14" rx="2" /><circle cx="5.5" cy="5.5" r="1.5" /><path d="M1 11l4-4 3 3 2-2 5 5" /></svg>,
  kbd: <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><rect x="1" y="3" width="14" height="10" rx="2" /><path d="M4 7h1M7 7h1M10 7h1M4 10h8" /></svg>,
  chev: <svg width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M4 6l4 4 4-4" /></svg>,
  copy: <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><rect x="5" y="5" width="8" height="9" rx="1.5" /><path d="M4 4V3a1 1 0 011-1h7a1 1 0 011 1v8a1 1 0 01-1 1h-1" /></svg>,
  check: <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M3 8l4 4 6-6" /></svg>,
  gh: <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" /></svg>,
  npm: <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M8 1l7 4v6l-7 4L1 11V5z" /><path d="M8 1v14M1 5l7 4 7-4" /></svg>,
  code: <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><polyline points="4,5 1,8 4,11" /><polyline points="12,5 15,8 12,11" /><line x1="9" y1="2" x2="7" y2="14" /></svg>,
}

// ─── TOP NAV ──────────────────────────────────────────────────────────────────
function TopNav({ isDark, onToggle }: { isDark: boolean; onToggle: () => void }) {
  return (
    <div style={{ height: '42px', flexShrink: 0, background: C.s1, borderBottom: `1px solid ${C.bdr}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 14px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <svg width="20" height="20" viewBox="0 0 32 32" fill="none">
          <rect width="32" height="32" rx="7" fill={C.blue} />
          <rect x="7" y="7" width="7" height="7" rx="1.5" fill="white" />
          <rect x="18" y="7" width="7" height="7" rx="1.5" fill="white" fillOpacity="0.55" />
          <rect x="7" y="18" width="7" height="7" rx="1.5" fill="white" fillOpacity="0.30" />
          <rect x="18" y="18" width="7" height="7" rx="1.5" fill="white" fillOpacity="0.12" />
        </svg>
        <span style={{ fontSize: '13px', fontWeight: 600, color: C.txt }}>fabric-editor-kit</span>
        <span style={{ fontSize: '10px', fontWeight: 600, color: C.blue, background: C.blueL, border: `1px solid rgba(59,130,246,0.22)`, borderRadius: '999px', padding: '1px 7px' }}>v0.1.0</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
        {['Docs', 'npm'].map(l => (
          <a key={l} href="#" style={{ padding: '4px 10px', borderRadius: '6px', color: C.txtM, fontSize: '12px', textDecoration: 'none', transition: 'color 0.12s' }}
            onMouseEnter={e => (e.currentTarget.style.color = C.txt)}
            onMouseLeave={e => (e.currentTarget.style.color = C.txtM)}>{l}</a>
        ))}
        <a href="https://github.com" target="_blank" rel="noopener noreferrer"
          style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '4px 10px', background: C.s3, border: `1px solid ${C.bdr2}`, borderRadius: '6px', color: C.txt, fontSize: '12px', textDecoration: 'none', marginLeft: '4px', transition: 'background 0.12s' }}
          onMouseEnter={e => (e.currentTarget.style.background = C.s4)}
          onMouseLeave={e => (e.currentTarget.style.background = C.s3)}>
          {Ic.gh} GitHub
        </a>
        <a href="#" style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '4px 11px', background: C.blue, borderRadius: '6px', color: '#fff', fontSize: '12px', fontWeight: 600, textDecoration: 'none', marginLeft: '4px', transition: 'opacity 0.12s' }}
          onMouseEnter={e => (e.currentTarget.style.opacity = '0.8')}
          onMouseLeave={e => (e.currentTarget.style.opacity = '1')}>
          {Ic.npm} npm install
        </a>
        {/* Theme toggle button */}
        <button onClick={onToggle} title={isDark ? 'Switch to Light' : 'Switch to Dark'}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '32px', height: '32px', background: C.s3, border: `1px solid ${C.bdr2}`, borderRadius: '6px', color: C.txtM, cursor: 'pointer', marginLeft: '6px', transition: 'all 0.12s', flexShrink: 0 }}
          onMouseEnter={e => { e.currentTarget.style.background = C.s4; e.currentTarget.style.color = C.txt }}
          onMouseLeave={e => { e.currentTarget.style.background = C.s3; e.currentTarget.style.color = C.txtM }}>
          {isDark
            ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5" /><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" /></svg>
            : <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg>
          }
        </button>
      </div>
    </div>
  )
}

// ─── TOOLBAR ROW ──────────────────────────────────────────────────────────────
function ToolbarRow() {
  const { selectionType } = useFabricKit()
  return (
    <div style={{ minHeight: '40px', flexShrink: 0, background: C.s2, borderBottom: `1px solid ${C.bdr}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', padding: '4px 12px', gap: '4px' }}>
      {selectionType === 'none' && <CanvasToolbar />}
      {selectionType === 'text' &&
        <TextToolbar
          // replaceDefaultFonts // Replace all defaults with only your fonts
          fonts={[
            { label: 'Ubuntu', value: 'Ubuntu' },
          ]}
        />
      }
      {selectionType === 'shape' && <ShapeToolbar />}
      {selectionType === 'image' && <ImageToolbar />}
      {(selectionType === 'group' || selectionType === 'multi') && <MultiToolbar />}
    </div>
  )
}

// ─── LEFT SIDEBAR ─────────────────────────────────────────────────────────────
function LeftSidebar() {
  const { canvas } = useFabricKit()
  const [hov, setHov] = useState<number | null>(null)
  const [scOpen, setScOpen] = useState(false)
  const rnd = (max = 250) => Math.random() * max
  const put = (obj: any) => { canvas?.add(obj); canvas?.renderAll() }

  const shapes = [
    { label: 'Rectangle', color: '#818cf8', icon: Ic.rect, fn: () => put(new Rect({ left: 50 + rnd(), top: 40 + rnd(180), width: 140, height: 90, fill: '#6366f1', rx: 8 })) },
    { label: 'Circle', color: '#38bdf8', icon: Ic.circ, fn: () => put(new Circle({ left: 50 + rnd(), top: 40 + rnd(180), radius: 48, fill: '#0ea5e9' })) },
    { label: 'Triangle', color: '#fbbf24', icon: Ic.tri, fn: () => put(new Triangle({ left: 50 + rnd(), top: 40 + rnd(180), width: 110, height: 90, fill: '#f59e0b' })) },
    { label: 'Ellipse', color: '#34d399', icon: Ic.ell, fn: () => put(new Ellipse({ left: 50 + rnd(), top: 40 + rnd(180), rx: 80, ry: 45, fill: '#10b981' })) },
    { label: 'Text', color: '#c084fc', icon: Ic.text, fn: () => put(new Textbox('Edit this text', { left: 50 + rnd(), top: 40 + rnd(180), fontSize: 20, fill: '#1e293b', width: 200, fontFamily: 'Inter,sans-serif' })) },
    {
      label: 'Image', color: '#f472b6', icon: Ic.img, fn: () => {
        if (!canvas) return
        const s = ['forest', 'city', 'mountain', 'ocean', 'abstract'][~~(Math.random() * 5)]
        FabricImage.fromURL(`https://picsum.photos/seed/${s}${Date.now()}/200/140`, { crossOrigin: 'anonymous' })
          .then(img => { img.set({ left: 50 + rnd(), top: 40 + rnd(180) }); canvas.add(img); canvas.renderAll() })
      }
    },
  ]

  const shortcuts = [
    ['Ctrl+Z', 'Undo'], ['Ctrl+Y', 'Redo'], ['Del', 'Delete'],
    ['Ctrl+D', 'Duplicate'], ['Ctrl+A', 'Select All'],
    ['Ctrl+G', 'Group'], ['Ctrl+Shift+G', 'Ungroup'],
    ['Ctrl+]', 'Bring Forward'], ['Ctrl+[', 'Send Backward'],
    ['Esc', 'Deselect'],
  ]

  return (
    <div style={{ width: '160px', flexShrink: 0, background: C.s1, borderRight: `1px solid ${C.bdr}`, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{ padding: '6px 11px 5px', borderBottom: `1px solid ${C.bdr}`, flexShrink: 0 }}>
        <span style={{ fontSize: '9.5px', fontWeight: 700, color: C.txtF, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Add Objects</span>
      </div>
      <div style={{ padding: '4px', display: 'flex', flexDirection: 'column', gap: '1px' }}>
        {shapes.map((s, i) => (
          <button key={s.label} onClick={s.fn}
            onMouseEnter={() => setHov(i)} onMouseLeave={() => setHov(null)}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', padding: '6px 8px', background: hov === i ? C.s3 : 'transparent', border: 'none', borderRadius: '6px', color: hov === i ? C.txt : C.txtM, fontSize: '12.5px', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left', transition: 'all 0.1s' }}>
            <span style={{ color: s.color, display: 'flex', flexShrink: 0 }}>{s.icon}</span>{s.label}
          </button>
        ))}
      </div>
      <div style={{ marginTop: 'auto', borderTop: `1px solid ${C.bdr}`, flexShrink: 0 }}>
        <button onClick={() => setScOpen(v => !v)}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', padding: '7px 11px', background: 'none', border: 'none', color: C.txtM, fontSize: '9.5px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', cursor: 'pointer', fontFamily: 'inherit' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>{Ic.kbd} Shortcuts</span>
          <span style={{ transform: scOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.18s', color: C.txtF, display: 'flex' }}>{Ic.chev}</span>
        </button>
        {scOpen && (
          <div style={{ maxHeight: '300px', overflowY: 'auto', padding: '2px 8px 8px' }}>
            {shortcuts.map(([k, l]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '3px 2px' }}>
                <span style={{ fontSize: '11px', color: C.txtM, whiteSpace: 'nowrap' }}>{l}</span>
                <kbd style={{ fontSize: '9.5px', color: C.txtF, background: C.s3, border: `1px solid ${C.bdr}`, borderRadius: '4px', padding: '1px 5px', fontFamily: 'monospace', flexShrink: 0, marginLeft: '4px' }}>{k}</kbd>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ─── RIGHT SIDEBAR ────────────────────────────────────────────────────────────
function RightSidebar() {
  return (
    <div style={{ width: '210px', flexShrink: 0, background: C.s1, borderLeft: `1px solid ${C.bdr}`, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
        <LayerPanel width={210} maxHeight={9999} />
      </div>
      <div style={{ flexShrink: 0, borderTop: `1px solid ${C.bdr}` }}>
        <ExportPanel width={210} filename="my-design" />
      </div>
    </div>
  )
}

// ─── CANVAS AREA ─────────────────────────────────────────────────────────────
function CanvasArea({ canvasRef }: { canvasRef: RefObject<HTMLCanvasElement | null> }) {
  const { canvas, undo, redo, canUndo, canRedo } = useFabricKit()
  const { menu, open, close } = useContextMenu({ canvas, onUndo: undo, onRedo: redo, canUndo, canRedo })

  useEffect(() => {
    if (!canvas) return
    const el = canvas.getElement().parentElement
    if (!el) return
    el.addEventListener('contextmenu', open)
    return () => el.removeEventListener('contextmenu', open)
  }, [canvas, open])

  useEffect(() => {
    if (!canvas) return
    canvas.add(
      new Rect({ left: 60, top: 50, width: 160, height: 100, fill: '#6366f1', rx: 10 }),
      new Circle({ left: 290, top: 50, radius: 55, fill: '#0ea5e9' }),
      new Textbox('Double-click to edit', { left: 60, top: 210, fontSize: 22, fill: '#1e293b', width: 240, fontFamily: 'Inter,sans-serif' }),
    )
    FabricImage.fromURL('https://picsum.photos/seed/fabricdemo/180/130', { crossOrigin: 'anonymous' })
      .then(img => { img.set({ left: 335, top: 200 }); canvas.add(img); canvas.renderAll() })
    canvas.renderAll()
  }, [canvas])

  return (
    <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0a0c', overflow: 'hidden', position: 'relative' }}>
      <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.032) 1px, transparent 1px)', backgroundSize: '20px 20px', pointerEvents: 'none' }} />
      {menu && createPortal(
        <ContextMenu x={menu.x} y={menu.y} items={menu.items} onClose={close} />,
        document.body
      )}
      <canvas ref={canvasRef} style={{ display: 'block', borderRadius: '3px', boxShadow: '0 8px 48px rgba(0,0,0,0.7)', position: 'relative', zIndex: 1 }} />
    </div>
  )
}

// ─── STATUS BAR ──────────────────────────────────────────────────────────────
function StatusBar() {
  const { canvas, selectionType, activeObject, selectedObjects, canUndo, canRedo, undo, redo } = useFabricKit()
  const [count, setCount] = useState(0)
  const [hU, setHU] = useState(false)
  const [hR, setHR] = useState(false)

  useEffect(() => {
    if (!canvas) return
    const u = () => setCount(canvas.getObjects().length)
    u()
    canvas.on('object:added', u)
    canvas.on('object:removed', u)
    return () => { canvas.off('object:added', u); canvas.off('object:removed', u) }
  }, [canvas])

  const selMap: Record<string, string> = { none: 'No selection', text: 'Text', shape: 'Shape', image: 'Image', group: 'Group', multi: `${selectedObjects.length} objects` }
  const pos = activeObject ? `${Math.round(activeObject.left ?? 0)}, ${Math.round(activeObject.top ?? 0)}` : null
  const size = activeObject ? `${Math.round((activeObject.width ?? 0) * (activeObject.scaleX ?? 1))} × ${Math.round((activeObject.height ?? 0) * (activeObject.scaleY ?? 1))}` : null
  const Sep = () => <span style={{ color: C.bdr2, margin: '0 2px' }}>│</span>
  const P = ({ l, v }: { l: string; v: string }) => (
    <span style={{ display: 'flex', gap: '4px' }}>
      <span style={{ color: C.txtF }}>{l}</span>
      <span style={{ color: C.txtM }}>{v}</span>
    </span>
  )

  return (
    <div style={{ height: '26px', flexShrink: 0, background: C.s1, borderTop: `1px solid ${C.bdr}`, display: 'flex', alignItems: 'center', gap: '10px', padding: '0 12px', fontSize: '11px', fontFamily: "'SF Mono','Fira Code',monospace", overflow: 'hidden' }}>
      <button onClick={undo} disabled={!canUndo} onMouseEnter={() => setHU(true)} onMouseLeave={() => setHU(false)}
        style={{ display: 'flex', alignItems: 'center', gap: '3px', padding: '2px 6px', background: hU && canUndo ? C.s3 : 'transparent', border: 'none', borderRadius: '4px', color: canUndo ? C.txtM : C.txtF, fontSize: '11px', cursor: canUndo ? 'pointer' : 'default', fontFamily: 'inherit', transition: 'all 0.1s' }}>↩ Undo</button>
      <button onClick={redo} disabled={!canRedo} onMouseEnter={() => setHR(true)} onMouseLeave={() => setHR(false)}
        style={{ display: 'flex', alignItems: 'center', gap: '3px', padding: '2px 6px', background: hR && canRedo ? C.s3 : 'transparent', border: 'none', borderRadius: '4px', color: canRedo ? C.txtM : C.txtF, fontSize: '11px', cursor: canRedo ? 'pointer' : 'default', fontFamily: 'inherit', transition: 'all 0.1s' }}>↪ Redo</button>
      <Sep /><P l="Objects" v={String(count)} />
      <Sep /><P l="Selection" v={selMap[selectionType] ?? '—'} />
      {pos && <><Sep /><P l="Pos" v={pos} /></>}
      {size && <><Sep /><P l="Size" v={size} /></>}
      {/* <span style={{ marginLeft: 'auto', fontSize: '10.5px', color: C.txtF }}>Right-click canvas for context menu</span> */}
    </div>
  )
}

// ─── CODE PANEL ──────────────────────────────────────────────────────────────
function CodePanel() {
  const [tab, setTab] = useState(0)
  const [copied, setCopied] = useState(false)
  const tabs = ['Setup', 'Toolbars', 'Theming', 'useExport', 'useFabricKit']

  const snippets = [
    `import { useRef } from 'react'
import { FabricKitProvider, ThemeProvider, createTheme } from 'fabric-editor-kit'

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const theme = createTheme('dark') // or 'light'

  return (
    <ThemeProvider theme={theme}>
      <FabricKitProvider canvasRef={canvasRef} width={800} height={500} backgroundColor="#ffffff">
        <canvas ref={canvasRef} />
      </FabricKitProvider>
    </ThemeProvider>
  )
}`,
    `import { CanvasToolbar, TextToolbar, ShapeToolbar, ImageToolbar, MultiToolbar, useFabricKit } from 'fabric-editor-kit'

function Toolbar() {
  const { selectionType } = useFabricKit()
  return (
    <>
      {selectionType === 'none'  && <CanvasToolbar />}
      {selectionType === 'text'  && <TextToolbar />}
      {selectionType === 'shape' && <ShapeToolbar />}
      {selectionType === 'image' && <ImageToolbar />}
      {selectionType === 'group' && <MultiToolbar />}
      {selectionType === 'multi' && <MultiToolbar />}
    </>
  )
}`,
    `import { createTheme, ThemeProvider } from 'fabric-editor-kit'

const theme = createTheme('light', {
  accentColor:   '#7c3aed',
  accentText:    '#ffffff',
  toolbarBg:     '#ffffff',
  toolbarBorder: '#e2e8f0',
  toolbarRadius: '10px',
  textPrimary:   '#0f172a',
  textSecondary: '#64748b',
  dangerColor:   '#ef4444',
})

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      {/* toolbars + panels inherit the theme */}
    </ThemeProvider>
  )
}`,
    `import { useExport } from 'fabric-editor-kit'

function ExportButtons() {
  const { exportPNG, exportJPEG, exportSVG, exportJSON, importJSON } = useExport('my-design')
  return (
    <div>
      <button onClick={() => exportPNG(2)}>PNG @2x</button>
      <button onClick={() => exportJPEG(0.9, 2)}>JPEG</button>
      <button onClick={exportSVG}>SVG</button>
      <button onClick={exportJSON}>Export JSON</button>
      <button onClick={importJSON}>Import JSON</button>
    </div>
  )
}`,
    `import { useFabricKit } from 'fabric-editor-kit'
import { Rect } from 'fabric'

function MyControls() {
  const {
    canvas,          // Fabric.Canvas instance
    activeObject,    // FabricObject | null
    selectedObjects, // All selected objects
    selectionType,   // 'none'|'text'|'shape'|'image'|'group'|'multi'
    undo, redo, canUndo, canRedo,
  } = useFabricKit()

  const addRect = () => {
    if (!canvas) return
    canvas.add(new Rect({ left: 100, top: 100, width: 200, height: 120, fill: '#6366f1', rx: 8 }))
    canvas.renderAll()
  }
  return <button onClick={addRect}>Add Rectangle</button>
}`,
  ]

  const copy = () => {
    navigator.clipboard.writeText(snippets[tab]).then(() => {
      setCopied(true); setTimeout(() => setCopied(false), 1600)
    })
  }

  return (
    <div style={{ background: C.s1, borderTop: `1px solid ${C.bdr}` }}>
      {/* Tab bar */}
      <div style={{ height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `1px solid ${C.bdr}`, padding: '0 12px' }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <span style={{ color: C.txtF, display: 'flex', marginRight: '8px' }}>{Ic.code}</span>
          {tabs.map((t, i) => (
            <button key={t} onClick={() => setTab(i)}
              style={{ padding: '0 11px', height: '36px', border: 'none', borderBottom: tab === i ? `2px solid ${C.blue}` : '2px solid transparent', background: 'none', color: tab === i ? C.txt : C.txtM, fontSize: '12px', fontWeight: tab === i ? 600 : 400, cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.12s' }}>
              {t}
            </button>
          ))}
        </div>
        <button onClick={copy}
          style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '3px 9px', background: copied ? 'rgba(34,197,94,0.10)' : C.s3, border: `1px solid ${copied ? 'rgba(34,197,94,0.25)' : C.bdr}`, borderRadius: '6px', color: copied ? '#22c55e' : C.txtM, fontSize: '11px', cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s' }}>
          {copied ? Ic.check : Ic.copy}{copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      {/* Code block — minHeight grows downward, page scrolls */}
      <pre style={{ margin: 0, padding: '16px 20px', fontSize: '12.5px', lineHeight: 1.75, color: '#cdd6f4', fontFamily: "'SF Mono','Fira Code','Cascadia Code',monospace", overflowX: 'auto', minHeight: '360px', background: C.code, textAlign: 'left', whiteSpace: 'pre' }}>
        <code style={{ display: 'block', textAlign: 'left' }}>{snippets[tab]}</code>
      </pre>
    </div>
  )
}

// ─── EDITOR AREA ─────────────────────────────────────────────────────────────
function EditorArea({ canvasRef }: { canvasRef: RefObject<HTMLCanvasElement | null> }) {
  return (
    <div style={{ height: 'calc(100vh - 42px)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <ToolbarRow />
      <div style={{ flex: 1, minHeight: 0, display: 'flex', overflow: 'hidden' }}>
        <LeftSidebar />
        <CanvasArea canvasRef={canvasRef} />
        <RightSidebar />
      </div>
      <StatusBar />
    </div>
  )
}

// ─── APP ROOT ─────────────────────────────────────────────────────────────────
export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isDark, setIsDark] = useState(true)
  const theme = createTheme(isDark ? 'dark' : 'light')

  return (
    <ThemeProvider theme={theme}>
      <div style={{ background: isDark ? C.bg : '#f4f4f5', fontFamily: '-apple-system,BlinkMacSystemFont,"SF Pro Text",Inter,system-ui,sans-serif', color: isDark ? C.txt : '#18181b' }}>
        <TopNav isDark={isDark} onToggle={() => setIsDark(v => !v)} />
        <FabricKitProvider canvasRef={canvasRef} width={580} height={380} backgroundColor={isDark ? '#f1f5f9' : '#ffffff'}>
          <EditorArea canvasRef={canvasRef} />
          <CodePanel />
        </FabricKitProvider>
      </div>
    </ThemeProvider>
  )
}