import { useCallback, useEffect, useState } from 'react'
import type { Canvas, FabricObject } from 'fabric'
import { Group, ActiveSelection } from 'fabric'
import type { ContextMenuItem } from './types'

interface MenuState {
    x: number
    y: number
    items: ContextMenuItem[]
}

interface UseContextMenuOptions {
    canvas: Canvas | null
    onUndo: () => void
    onRedo: () => void
    canUndo: boolean
    canRedo: boolean
}

export function useContextMenu({
    canvas, onUndo, onRedo, canUndo, canRedo,
}: UseContextMenuOptions) {
    const [menu, setMenu] = useState<MenuState | null>(null)

    const close = useCallback(() => setMenu(null), [])

    // ── Keyboard shortcuts ──────────────────────────────────────────────────
    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if (!canvas) return

            const isCtrl = e.ctrlKey || e.metaKey
            const tag = (e.target as HTMLElement)?.tagName
            if (tag === 'INPUT' || tag === 'TEXTAREA') return

            // Ctrl+] → Bring Forward (one step)
            if (isCtrl && !e.shiftKey && e.key === ']') {
                e.preventDefault()
                const selected = canvas.getActiveObject()
                if (!selected) return
                canvas.bringObjectForward(selected)
                canvas.renderAll()
                return
            }

            // Ctrl+[ → Send Backward (one step)
            if (isCtrl && !e.shiftKey && e.key === '[') {
                e.preventDefault()
                const selected = canvas.getActiveObject()
                if (!selected) return
                canvas.sendObjectBackwards(selected)
                canvas.renderAll()
                return
            }

            // Ctrl+G → Group
            if (isCtrl && !e.shiftKey && e.key.toLowerCase() === 'g') {
                e.preventDefault()
                const selected = canvas.getActiveObject()
                if (!selected || selected.type !== 'activeselection') return
                const sel = selected as ActiveSelection
                const objects = sel.getObjects() as FabricObject[]
                canvas.discardActiveObject()
                const group = new Group(objects, { left: sel.left, top: sel.top })
                objects.forEach(obj => canvas.remove(obj))
                canvas.add(group)
                canvas.setActiveObject(group)
                canvas.renderAll()
                return
            }

            // Ctrl+Shift+G → Ungroup
            if (isCtrl && e.shiftKey && e.key.toLowerCase() === 'g') {
                e.preventDefault()
                const selected = canvas.getActiveObject()
                if (!selected || selected.type !== 'group') return
                const group = selected as any
                const objects = group.removeAll() as FabricObject[]
                canvas.remove(group)
                canvas.add(...objects)
                canvas.discardActiveObject()
                const sel = new ActiveSelection(objects, { canvas })
                canvas.setActiveObject(sel)
                canvas.renderAll()
                return
            }
        }

        window.addEventListener('keydown', handler)
        return () => window.removeEventListener('keydown', handler)
    }, [canvas])

    // ── Context menu ────────────────────────────────────────────────────────
    const open = useCallback((e: MouseEvent) => {
        e.preventDefault()
        if (!canvas) return

        const target = canvas.findTarget(e) ?? null
        const active = canvas.getActiveObject() ?? null

        if (!target) canvas.discardActiveObject()
        if (target && target !== active) {
            canvas.setActiveObject(target)
            canvas.renderAll()
        }

        const selected = canvas.getActiveObject() ?? null
        const hasSelection = !!selected
        const isMulti = selected?.type === 'activeselection'
        const isGroup = selected?.type === 'group'

        const items: ContextMenuItem[] = [
            // --- Clipboard ---
            {
                id: 'duplicate',
                label: 'Duplicate',
                shortcut: 'Ctrl+D',
                disabled: !hasSelection,
                icon: (
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="5" y="5" width="8" height="8" rx="1.5" />
                        <path d="M3 11V3h8" />
                    </svg>
                ),
                onClick: () => {
                    if (!selected || !canvas) return
                    selected.clone().then((cloned: FabricObject) => {
                        cloned.set({ left: (selected.left ?? 0) + 20, top: (selected.top ?? 0) + 20 })
                        canvas.add(cloned)
                        canvas.setActiveObject(cloned)
                        canvas.renderAll()
                    })
                },
            },
            {
                id: 'delete',
                label: 'Delete',
                shortcut: 'Del',
                danger: true,
                disabled: !hasSelection,
                icon: (
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 4h10M6 4V3h4v1M5 4l.5 9h5l.5-9" />
                    </svg>
                ),
                onClick: () => {
                    if (!canvas) return
                    canvas.remove(...canvas.getActiveObjects())
                    canvas.discardActiveObject()
                    canvas.renderAll()
                },
            },

            // --- History ---
            {
                id: 'undo',
                label: 'Undo',
                shortcut: 'Ctrl+Z',
                dividerBefore: true,
                disabled: !canUndo,
                icon: (
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 7H10.5a3.5 3.5 0 0 1 0 7H8" />
                        <path d="M5.5 4.5L3 7l2.5 2.5" />
                    </svg>
                ),
                onClick: onUndo,
            },
            {
                id: 'redo',
                label: 'Redo',
                shortcut: 'Ctrl+Y',
                disabled: !canRedo,
                icon: (
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M13 7H5.5a3.5 3.5 0 0 0 0 7H8" />
                        <path d="M10.5 4.5L13 7l-2.5 2.5" />
                    </svg>
                ),
                onClick: onRedo,
            },

            // --- Layer ---
            {
                id: 'bring-forward',
                label: 'Bring Forward',
                shortcut: 'Ctrl+]',
                dividerBefore: true,
                disabled: !hasSelection,
                icon: (
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="5" y="5" width="8" height="8" rx="1" />
                        <rect x="2" y="2" width="8" height="8" rx="1" opacity="0.3" />
                        <path d="M8 7V4M8 4L6 6M8 4l2 2" />
                    </svg>
                ),
                onClick: () => {
                    if (!selected || !canvas) return
                    canvas.bringObjectForward(selected)
                    canvas.renderAll()
                },
            },
            {
                id: 'send-backward',
                label: 'Send Backward',
                shortcut: 'Ctrl+[',
                disabled: !hasSelection,
                icon: (
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="5" y="5" width="8" height="8" rx="1" opacity="0.3" />
                        <rect x="2" y="2" width="8" height="8" rx="1" />
                        <path d="M8 12v3M8 15l-2-2M8 15l2-2" />
                    </svg>
                ),
                onClick: () => {
                    if (!selected || !canvas) return
                    canvas.sendObjectBackwards(selected)
                    canvas.renderAll()
                },
            },
        ]

        // --- Group ---
        if (isMulti) {
            items.push({
                id: 'group',
                label: 'Group',
                shortcut: 'Ctrl+G',
                dividerBefore: true,
                icon: (
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="2" y="2" width="5" height="5" rx="1" />
                        <rect x="9" y="2" width="5" height="5" rx="1" />
                        <rect x="2" y="9" width="5" height="5" rx="1" />
                        <rect x="9" y="9" width="5" height="5" rx="1" />
                        <rect x="1" y="1" width="14" height="14" rx="2" strokeDasharray="2 2" />
                    </svg>
                ),
                onClick: () => {
                    if (!canvas || !selected) return
                    const sel = selected as ActiveSelection
                    const objects = sel.getObjects() as FabricObject[]
                    canvas.discardActiveObject()
                    const group = new Group(objects, { left: sel.left, top: sel.top })
                    objects.forEach(obj => canvas.remove(obj))
                    canvas.add(group)
                    canvas.setActiveObject(group)
                    canvas.renderAll()
                },
            })
        }

        if (isGroup) {
            items.push({
                id: 'ungroup',
                label: 'Ungroup',
                shortcut: 'Ctrl+Shift+G',
                dividerBefore: true,
                icon: (
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="2" y="2" width="5" height="5" rx="1" />
                        <rect x="9" y="2" width="5" height="5" rx="1" />
                        <rect x="2" y="9" width="5" height="5" rx="1" />
                        <rect x="9" y="9" width="5" height="5" rx="1" />
                    </svg>
                ),
                onClick: () => {
                    if (!canvas || !selected) return
                    const group = selected as any
                    const objects = group.removeAll() as FabricObject[]
                    canvas.remove(group)
                    canvas.add(...objects)
                    canvas.discardActiveObject()
                    const sel = new ActiveSelection(objects, { canvas })
                    canvas.setActiveObject(sel)
                    canvas.renderAll()
                },
            })
        }

        // --- Select All ---
        items.push({
            id: 'select-all',
            label: 'Select All',
            shortcut: 'Ctrl+A',
            dividerBefore: true,
            icon: (
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 5V2h3M11 2h3v3M15 11v3h-3M5 14H2v-3" strokeDasharray="3 1.5" />
                    <rect x="4" y="4" width="8" height="8" rx="1" />
                </svg>
            ),
            onClick: () => {
                if (!canvas) return
                const all = canvas.getObjects()
                if (all.length === 0) return
                canvas.discardActiveObject()
                const sel = new ActiveSelection(all, { canvas })
                canvas.setActiveObject(sel)
                canvas.requestRenderAll()
            },
        })

        setMenu({ x: e.clientX, y: e.clientY, items })
    }, [canvas, canUndo, canRedo, onUndo, onRedo])

    return { menu, open, close }
}