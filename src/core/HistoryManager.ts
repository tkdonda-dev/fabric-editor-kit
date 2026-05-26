import type { Canvas } from 'fabric'

export interface HistoryState {
    canUndo: boolean
    canRedo: boolean
    historySize: number
}

export class HistoryManager {
    private canvas: Canvas
    private undoStack: string[] = []
    private redoStack: string[] = []
    private maxSize: number
    private isRestoring = false
    private debounceTimer: ReturnType<typeof setTimeout> | null = null
    private onStateChange: (state: HistoryState) => void

    constructor(
        canvas: Canvas,
        onStateChange: (state: HistoryState) => void,
        maxSize = 50
    ) {
        this.canvas = canvas
        this.onStateChange = onStateChange
        this.maxSize = maxSize

        this.saveSnapshot()

        this.bindEvents()
    }

    private bindEvents(): void {
        const saveDebounced = () => {
            if (this.isRestoring) return

            if (this.debounceTimer) clearTimeout(this.debounceTimer)
            this.debounceTimer = setTimeout(() => {
                this.saveSnapshot()
            }, 100)
        }

        this.canvas.on('object:added', saveDebounced)
        this.canvas.on('object:removed', saveDebounced)
        this.canvas.on('object:modified', saveDebounced)
        this.canvas.on('text:changed', saveDebounced)
    }

    private serialize(): string {
        return JSON.stringify(this.canvas.toJSON())
    }

    saveSnapshot(): void {
        if (this.isRestoring) return

        const json = this.serialize()

        if (this.undoStack.length > 0 && this.undoStack[this.undoStack.length - 1] === json) {
            return
        }

        this.undoStack.push(json)

        if (this.undoStack.length > this.maxSize) {
            this.undoStack.shift()
        }

        this.redoStack = []

        this.notifyStateChange()
    }

    async undo(): Promise<void> {
        if (this.undoStack.length < 2) return

        this.isRestoring = true

        const current = this.undoStack.pop()!
        this.redoStack.push(current)

        const previous = this.undoStack[this.undoStack.length - 1]
        await this.restore(previous)

        this.isRestoring = false
        this.notifyStateChange()
    }

    async redo(): Promise<void> {
        if (this.redoStack.length === 0) return

        this.isRestoring = true

        const next = this.redoStack.pop()!
        this.undoStack.push(next)

        await this.restore(next)

        this.isRestoring = false
        this.notifyStateChange()
    }

    private async restore(json: string): Promise<void> {
        const data = JSON.parse(json)
        await this.canvas.loadFromJSON(data)
        this.canvas.renderAll()
    }

    get canUndo(): boolean {
        return this.undoStack.length > 1
    }

    get canRedo(): boolean {
        return this.redoStack.length > 0
    }

    get historySize(): number {
        return this.undoStack.length
    }

    private notifyStateChange(): void {
        this.onStateChange({
            canUndo: this.canUndo,
            canRedo: this.canRedo,
            historySize: this.historySize,
        })
    }

    destroy(): void {
        if (this.debounceTimer) clearTimeout(this.debounceTimer)
        this.canvas.off('object:added')
        this.canvas.off('object:removed')
        this.canvas.off('object:modified')
        this.canvas.off('text:changed')
        this.undoStack = []
        this.redoStack = []
    }
}