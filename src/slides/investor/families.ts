import { SERIES } from '../../components/charts/scale'
import type { ChannelFamily } from '../../state/types'

/** Tres familias en lugar de nueve tonos: cada canal se identifica por su etiqueta. */
export const FAMILY_COLOR: Record<ChannelFamily, { label: string; color: string }> = {
  directo: { label: 'Directo', color: SERIES.blue },
  alianzas: { label: 'Alianzas', color: SERIES.orange },
  distribucion: { label: 'Distribución y Asia', color: SERIES.aqua },
}
