import type { Canvas } from 'fabric'
import { ActiveSelection } from 'fabric'
import type { HistoryManager } from './HistoryManager'

export class KeyboardManager {
    private canvas: Canvas
    private history: HistoryManager
    private handler: (e: KeyboardEvent) => void

    constructor(canvas: Canvas, history: HistoryManager) {
        this.canvas = canvas
        this.history = history
        this.handler = this.handleKeyDown.bind(this)
        window.addEventListener('keydown', this.handler)
    }

    private handleKeyDown(e: KeyboardEvent): void {
        const isCtrl = e.ctrlKey || e.metaKey
        const tag = (e.target as HTMLElement).tagName.toLowerCase()
        if (['input', 'textarea', 'select'].includes(tag)) return

        const canvas = this.canvas
        const active = canvas.getActiveObject()

        // Ctrl+Z — Undo
        if (isCtrl && e.key === 'z' && !e.shiftKey) {
            e.preventDefault()
            this.history.undo()
            return
        }

        // Ctrl+Y / Ctrl+Shift+Z — Redo
        if (isCtrl && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
            e.preventDefault()
            this.history.redo()
            return
        }

        // Delete / Backspace — remove selected
        if (e.key === 'Delete' || e.key === 'Backspace') {
            if (!active) return
            const t = active.type ?? ''
            if (t === 'textbox' || t === 'itext') return
            e.preventDefault()
            canvas.remove(...canvas.getActiveObjects())
            canvas.discardActiveObject()
            canvas.renderAll()
            return
        }

        // Ctrl+A — select all objects
        if (isCtrl && e.key === 'a') {
            e.preventDefault()
            const all = canvas.getObjects()
            if (all.length === 0) return
            canvas.discardActiveObject()
            const sel = new ActiveSelection(all, { canvas })
            canvas.setActiveObject(sel)
            canvas.requestRenderAll()
            return
        }

        // Escape — deselect
        if (e.key === 'Escape') {
            canvas.discardActiveObject()
            canvas.renderAll()
            return
        }

        // Arrow keys — nudge (1px normal, 10px with Shift)
        if (active && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
            e.preventDefault()
            const step = e.shiftKey ? 10 : 1
            if (e.key === 'ArrowUp') active.set({ top: (active.top ?? 0) - step })
            if (e.key === 'ArrowDown') active.set({ top: (active.top ?? 0) + step })
            if (e.key === 'ArrowLeft') active.set({ left: (active.left ?? 0) - step })
            if (e.key === 'ArrowRight') active.set({ left: (active.left ?? 0) + step })
            canvas.renderAll()
            this.history.saveSnapshot()
            return
        }

        // Ctrl+D — duplicate
        if (isCtrl && e.key === 'd' && active) {
            e.preventDefault()
            active.clone().then((cloned) => {
                cloned.set({ left: (active.left ?? 0) + 20, top: (active.top ?? 0) + 20 })
                canvas.add(cloned)
                canvas.setActiveObject(cloned)
                canvas.renderAll()
            })
        }
    }

    destroy(): void {
        window.removeEventListener('keydown', this.handler)
    }
}