import type { Canvas, FabricObject, ActiveSelection } from 'fabric'

export type SelectionType =
    | 'none'
    | 'text'
    | 'image'
    | 'shape'
    | 'multi'
    | 'group'

export interface FabricKitContextValue {
    // Canvas
    canvas: Canvas | null
    // Selection
    selectionType: SelectionType
    selectedObjects: FabricObject[]
    activeObject: FabricObject | ActiveSelection | null
    // History
    undo: () => Promise<void>
    redo: () => Promise<void>
    canUndo: boolean
    canRedo: boolean
}