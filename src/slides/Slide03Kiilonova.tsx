import { useState } from 'react'
import type { SlideProps } from '../components/PresentationShell'
import { Segmented } from '../components/controls'
import { EvidenceStatusBadge } from '../components/EvidenceStatusBadge'
import { useStepper } from '../components/hooks'
import { AGENT_CATEGORIES, CASE_STEPS, COLUMNS, EVIDENCE_FIELDS, type AgentCategory } from '../content/kiilonova'
import { KiilonovaDetails } from './KiilonovaDetails'
import { TrustBar } from './TrustBar'

type Mode = 'evidencia' | 'agente'
const STEP_DELAY = 1800
const COLUMN_IDS = Object.keys(COLUMNS) as AgentCategory['column'][]

export function Slide03Kiilonova({ openAnnex }: SlideProps) {
  const run = useStepper(CASE_STEPS.length - 1, () => STEP_DELAY)
  const [mode, setMode] = useState<Mode>('evidencia')
  const [agentId, setAgentId] = useState('razonamiento')
  const step = CASE_STEPS[run.step]
  const agent = AGENT_CATEGORIES.find((a) => a.id === agentId) ?? AGENT_CATEGORIES[0]
  const record = Object.assign({}, ...CASE_STEPS.slice(0, run.step + 1).map((s) => s.record)) as Record<string, string>

  const show = (i: number) => { setMode('evidencia'); run.goTo(i) }

  return (
    <>
      <div className="intro">
        <h1>Pay Mex ejecuta el comercio. Kiilonova coordina la inteligencia y la evidencia.</h1>
        <p className="lead">
          No es un chatbot ni una empresa aparte: es la infraestructura semántica dentro de Pay Mex. Cada módulo reutiliza la
          misma lógica de coordinación.
        </p>
      </div>

      <div className="toolbar">
        <button type="button" className="btn btn-primary" onClick={() => { setMode('evidencia'); run.toggle() }}>
          {run.playing ? 'Pausar' : run.done ? 'Repetir caso' : 'Correr el caso de la lavadora'}
        </button>
        <EvidenceStatusBadge kind="simulacion" label="Caso sintético" />
      </div>

      <ol className="case-steps">
        {CASE_STEPS.map((s, i) => (
          <li key={s.name}>
            <button type="button" aria-current={i === run.step ? 'step' : undefined} className={i <= run.step ? 'passed' : ''} onClick={() => show(i)}>
              <span className="node-box" aria-hidden="true" />{s.name}
            </button>
          </li>
        ))}
      </ol>
      <p className="case-text" aria-live="polite">{step.text}</p>

      <div className="tech-layout">
        <div className="pipeline">
          <div className="io"><h3>Entradas</h3><p>Documentos</p><p>Catálogos</p><p>ERP, PIM, OMS, WMS</p></div>
          {COLUMN_IDS.map((column) => (
            <div key={column} className="pipe-col">
              <h3>{COLUMNS[column]}</h3>
              {AGENT_CATEGORIES.filter((a) => a.column === column).map((a) => (
                <button
                  key={a.id} type="button" aria-pressed={mode === 'agente' && agentId === a.id}
                  className={`agent-card ${step.agents.includes(a.id) ? 'working' : ''}`}
                  onClick={() => { run.goTo(run.step); setAgentId(a.id); setMode('agente') }}
                >{a.name}</button>
              ))}
            </div>
          ))}
          <div className="io"><h3>Salidas</h3><p>Dato corregido</p><p>Propuesta de acción</p><p>Registro de evidencia</p></div>
        </div>

        <aside className="side-panel">
          <Segmented label="Detalle técnico" value={mode} onChange={setMode} options={[{ value: 'evidencia', label: 'Evidencia' }, { value: 'agente', label: 'Agente' }]} />
          {mode === 'evidencia' ? (
            <dl className="record">
              {EVIDENCE_FIELDS.map((f) => (
                <div key={f} className={record[f] ? 'filled' : ''}><dt>{f}</dt><dd>{record[f] ?? 'Aún sin registro'}</dd></div>
              ))}
            </dl>
          ) : (
            <dl className="record">
              <div className="filled"><dt>{agent.name}</dt><dd>Categoría de diseño</dd></div>
              <div className="filled"><dt>Entrada</dt><dd>{agent.input}</dd></div>
              <div className="filled"><dt>Salida</dt><dd>{agent.output}</dd></div>
              <div className="filled"><dt>Permiso</dt><dd>{agent.permission}</dd></div>
              <div className="filled"><dt>Evidencia</dt><dd>{agent.evidence}</dd></div>
              <div><dt>Latencia y precisión</dt><dd>Sin medición</dd></div>
            </dl>
          )}
        </aside>
      </div>

      <KiilonovaDetails />
      <TrustBar onEdit={() => openAnnex('datos')} />
    </>
  )
}
