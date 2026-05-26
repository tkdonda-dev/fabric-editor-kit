import { useCallback } from 'react'
import { useFabricKit } from './useFabricKit'

export function useExport(filename = 'canvas-export') {
    const { canvas } = useFabricKit()

    const exportPNG = useCallback((multiplier = 2) => {
        if (!canvas) return
        const dataURL = canvas.toDataURL({ format: 'png', multiplier })
        triggerDownload(dataURLToBlob(dataURL), `${filename}.png`)
    }, [canvas, filename])

    const exportJPEG = useCallback((quality = 0.9, multiplier = 2) => {
        if (!canvas) return
        const dataURL = canvas.toDataURL({ format: 'jpeg', quality, multiplier })
        triggerDownload(dataURLToBlob(dataURL), `${filename}.jpeg`)
    }, [canvas, filename])

    const exportSVG = useCallback(() => {
        if (!canvas) return
        const svg = canvas.toSVG()
        const blob = new Blob([svg], { type: 'image/svg+xml' })
        triggerDownload(blob, `${filename}.svg`)
    }, [canvas, filename])

    const exportJSON = useCallback(() => {
        if (!canvas) return
        const json = JSON.stringify(canvas.toJSON(), null, 2)
        const blob = new Blob([json], { type: 'application/json' })
        triggerDownload(blob, `${filename}.json`)
    }, [canvas, filename])

    const importJSON = useCallback(async (jsonString: string) => {
        if (!canvas) return
        const json = JSON.parse(jsonString)
        await canvas.loadFromJSON(json)
        canvas.renderAll()
    }, [canvas])

    return { exportPNG, exportJPEG, exportSVG, exportJSON, importJSON }
}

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

function triggerDownload(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
}