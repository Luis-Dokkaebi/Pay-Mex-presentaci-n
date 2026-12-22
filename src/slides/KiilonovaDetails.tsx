import { useState } from 'react'
import { DataTable } from '../components/charts/ChartFrame'
import { Segmented, Select } from '../components/controls'
import { options, TECH_STATUS } from '../content/labels'
import { BEFORE_AFTER, IP_PROTECTION, MOAT, TECH_ITEMS } from '../content/kiilonova'
import { useStore } from '../state/store'

type Tab = 'antes' | 'ventaja' | 'estado' | 'ip'

export function KiilonovaDetails() {
  const { state, update } = useStore()
  const [tab, setTab] = useState<Tab>('antes')
  return (
    <section className="details-block">
      <Segmented
        label="Detalles de Kiilonova" value={tab} onChange={setTab}
        options={[
          { value: 'antes', label: 'Antes y después' }, { value: 'ventaja', label: 'Ventaja potencial' },
          { value: 'estado', label: 'Estado técnico' }, { value: 'ip', label: 'Secretos industriales' },
        ]}
      />
      {tab === 'antes' && (
        <DataTable head={['', 'Proceso manual fragmentado', 'Proceso coordinado y verificable']} rows={BEFORE_AFTER.map((r) => [r.topic, r.before, r.after])} />
      )}
      {tab === 'ventaja' && <DataTable head={['Defensa potencial', 'Qué la demostraría']} rows={MOAT.map((m) => [m.name, m.proof])} />}
      {tab === 'estado' && (
        <ul className="tech-status">
          {TECH_ITEMS.map((t) => (
            <li key={t.id}>
              <span>{t.name}</span>
              <Select
                label={`Estado de ${t.name}`} hideLabel value={state.techStatus[t.id]} options={options(TECH_STATUS)}
                onChange={(v) => update((s) => ({ ...s, techStatus: { ...s.techStatus, [t.id]: v } }))}
              />
            </li>
          ))}
        </ul>
      )}
      {tab === 'ip' && <ul className="columns">{IP_PROTECTION.map((p) => <li key={p}>{p}</li>)}</ul>}
    </section>
  )
}
