import React, {
    useRef,
    useState,
    useEffect,
    useCallback,
    type ReactNode,
    type RefObject,
} from 'react'
import { Canvas, type FabricObject, type ActiveSelection } from 'fabric'
import { FabricKitContext } from './FabricKitContext'
import { getSelectionType } from './utils'
import { HistoryManager, type HistoryState } from './HistoryManager'
import type { SelectionType } from './types'
import { KeyboardManager } from './KeyboardManager'

export interface FabricKitProviderProps {
    canvasRef: RefObject<HTMLCanvasElement | null>
    width?: number
    height?: number
    backgroundColor?: string
    maxHistory?: number
    children: ReactNode
}

export function FabricKitProvider({
    canvasRef,
    width = 1200,
    height = 800,
    backgroundColor = '#ffffff',
    maxHistory = 50,
    children,
}: FabricKitProviderProps) {
    const fabricRef = useRef<Canvas | null>(null)
    const historyRef = useRef<HistoryManager | null>(null)
    const keyboardRef = useRef<KeyboardManager | null>(null)

    const [selectionType, setSelectionType] = useState<SelectionType>('none')
    const [selectedObjects, setSelectedObjects] = useState<FabricObject[]>([])
    const [activeObject, setActiveObject] = useState<FabricObject | ActiveSelection | null>(null)
    const [historyState, setHistoryState] = useState<HistoryState>({
        canUndo: false,
        canRedo: false,
        historySize: 0,
    })

    const handleSelectionUpdate = useCallback((obj: FabricObject | ActiveSelection | null) => {
        setActiveObject(obj)
        setSelectionType(getSelectionType(obj))
        if (!obj) {
            setSelectedObjects([])
        } else if (obj.type?.toLowerCase() === 'activeselection') {
            setSelectedObjects((obj as ActiveSelection).getObjects())
        } else {
            setSelectedObjects([obj as FabricObject])
        }
    }, [])

    useEffect(() => {
        const el = canvasRef.current
        if (!el || fabricRef.current) return

        const canvas = new Canvas(el, {
            width,
            height,
            backgroundColor,
            preserveObjectStacking: true,
            selection: true,
        })

        fabricRef.current = canvas

        // Init history manager
        historyRef.current = new HistoryManager(
            canvas,
            setHistoryState,
            maxHistory
        )

        keyboardRef.current = new KeyboardManager(canvas, historyRef.current)

        // Selection events
        canvas.on('selection:created', (e) => {
            handleSelectionUpdate(
                e.selected?.length === 1
                    ? e.selected[0]
                    : (canvas.getActiveObject() as ActiveSelection)
            )
        })

        canvas.on('selection:updated', (e) => {
            handleSelectionUpdate(
                e.selected?.length === 1
                    ? e.selected[0]
                    : (canvas.getActiveObject() as ActiveSelection)
            )
        })

        canvas.on('selection:cleared', () => {
            handleSelectionUpdate(null)
        })

        canvas.on('object:modified', () => {
            const obj = canvas.getActiveObject()
            handleSelectionUpdate(obj ?? null)
        })

        return () => {
            keyboardRef.current?.destroy()
            keyboardRef.current = null
            historyRef.current?.destroy()
            historyRef.current = null
            canvas.off()
            canvas.dispose()
            fabricRef.current = null
            setSelectionType('none')
            setSelectedObjects([])
            setActiveObject(null)
        }
    }, [canvasRef, width, height, backgroundColor, maxHistory, handleSelectionUpdate])

    const undo = useCallback(async () => {
        await historyRef.current?.undo()
    }, [])

    const redo = useCallback(async () => {
        await historyRef.current?.redo()
    }, [])

    return (
        <FabricKitContext.Provider
            value={{
                canvas: fabricRef.current,
                selectionType,
                selectedObjects,
                activeObject,
                undo,
                redo,
                canUndo: historyState.canUndo,
                canRedo: historyState.canRedo,
            }}
        >
            {children}
        </FabricKitContext.Provider>
    )
}