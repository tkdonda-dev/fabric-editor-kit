import type { FabricObject, ActiveSelection } from 'fabric'
import type { SelectionType } from './types'

export function getSelectionType(
    obj: FabricObject | ActiveSelection | null
): SelectionType {
    if (!obj) return 'none'

    const type = obj.type?.toLowerCase() ?? ''

    // Multi-select: ActiveSelection contains multiple objects
    if (type === 'activeselection') return 'multi'

    // Group: explicitly grouped
    if (type === 'group') return 'group'

    // Text variants
    if (['text', 'itext', 'textbox'].includes(type)) return 'text'

    // Image
    if (type === 'image') return 'image'

    // Shapes: rect, circle, triangle, polygon, path, line, ellipse
    if (['rect', 'circle', 'triangle', 'polygon', 'path', 'line', 'ellipse'].includes(type)) {
        return 'shape'
    }

    // Default fallback — treat unknown objects as shapes
    return 'shape'
}