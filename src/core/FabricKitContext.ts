import { createContext, useContext } from 'react'
import type { FabricKitContextValue } from './types'

export const FabricKitContext = createContext<FabricKitContextValue>({
    canvas: null,
    selectionType: 'none',
    selectedObjects: [],
    activeObject: null,
    undo: async () => { },
    redo: async () => { },
    canUndo: false,
    canRedo: false,
})

export function useFabricKitContext(): FabricKitContextValue {
    return useContext(FabricKitContext)
}