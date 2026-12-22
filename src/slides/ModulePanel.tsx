import { Select } from '../components/controls'
import { MODULE_STATUS, options } from '../content/labels'
import { MODULES, moduleById } from '../content/modules'
import { useStore } from '../state/store'
import type { Horizon, ModuleStatus } from '../state/types'

const HORIZON_LABEL: Record<Horizon, string> = { hoy: 'Estado hoy', doce: 'Meta a 12 meses', vision: 'Visión de largo plazo' }

export function ModulePanel({ id, horizon, onPick }: { id: string; horizon: Horizon; onPick: (id: string) => void }) {
  const { state, update } = useStore()
  const m = moduleById(id)
  const setStatus = (value: ModuleStatus) =>
    update((s) => ({ ...s, moduleStatus: { ...s.moduleStatus, [id]: { ...s.moduleStatus[id], [horizon]: value } } }))

  return (
    <div className="module-panel" tabIndex={0} role="region" aria-label={`Detalle de ${m.name}`}>
      <Select label="Módulo" hideLabel value={id} options={MODULES.map((x) => ({ value: x.id, label: x.name }))} onChange={onPick} />
      <Select label={`${HORIZON_LABEL[horizon]} (propuesto, por confirmar)`} value={state.moduleStatus[id][horizon]} options={options(MODULE_STATUS)} onChange={setStatus} />
      <dl>
        <div><dt>Usuario</dt><dd>{m.user}</dd></div>
        <div><dt>Problema</dt><dd>{m.problem}</dd></div>
        <div><dt>Flujo del usuario</dt><dd><ol className="mini-flow">{m.flow.map((f) => <li key={f}>{f}</li>)}</ol></dd></div>
        <div><dt>Agentes</dt><dd>{m.agents.map((a) => a.name).join(', ')}, coordinados por Kiilonova.</dd></div>
        <div><dt>Resultado</dt><dd>{m.result}</dd></div>
        <div><dt>Ingreso potencial</dt><dd>{m.income}</dd></div>
        <div><dt>Métricas</dt><dd>{m.metrics}</dd></div>
        <div><dt>Riesgos</dt><dd>{m.risks}</dd></div>
        <div><dt>Dependencia regulatoria</dt><dd>{m.regulation}</dd></div>
      </dl>
      {m.note && <p className="note">{m.note}</p>}
    </div>
  )
}
