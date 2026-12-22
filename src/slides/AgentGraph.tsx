import { MARK_PATH } from '../assets/logoPaths'
import type { RunStep } from '../content/agentRun'
import { MODULE_STATUS } from '../content/labels'
import { MODULES } from '../content/modules'
import { useStore } from '../state/store'
import type { Horizon } from '../state/types'

const CX = 350
const CY = 270
const MODULE_R = 128
const AGENT_R = 226
const FAN = 0.31

const polar = (angle: number, r: number) => ({ x: CX + r * Math.sin(angle) * 1.14, y: CY - r * Math.cos(angle) })

const NODES = MODULES.map((m, i) => {
  const angle = (i / MODULES.length) * 2 * Math.PI
  return {
    module: m,
    at: polar(angle, MODULE_R),
    agents: m.agents.map((a, k) => ({ ...a, angle: angle + (k - 1) * FAN, at: polar(angle + (k - 1) * FAN, AGENT_R) })),
  }
})

interface Props {
  steps: RunStep[]
  current?: RunStep
  selected: string | null
  horizon: Horizon
  onSelect: (moduleId: string) => void
}

/** Kiilonova al centro, seis módulos alrededor y tres agentes por módulo. */
export function AgentGraph({ steps, current, selected, horizon, onSelect }: Props) {
  const { state } = useStore()
  const usedAgents = new Set(steps.map((s) => s.agentId))
  const usedModules = new Set(steps.map((s) => s.moduleId))

  return (
    <svg viewBox="0 0 700 540" className="graph" role="group" aria-label="Kiilonova conectada con los seis módulos de Pay Mex y sus agentes">
      {NODES.map(({ module: m, at, agents }) => {
        const lit = usedModules.has(m.id)
        const active = current?.moduleId === m.id
        return (
          <g key={m.id}>
            <line className={`edge ${lit ? 'lit' : ''} ${active ? 'active' : ''}`} x1={CX} y1={CY} x2={at.x} y2={at.y} />
            {agents.map((a) => (
              <line key={a.id} className={`edge ${usedAgents.has(a.id) ? 'lit' : ''} ${current?.agentId === a.id ? 'active' : ''}`} x1={at.x} y1={at.y} x2={a.at.x} y2={a.at.y} />
            ))}
          </g>
        )
      })}
      {NODES.map(({ module: m, at, agents }) => {
        const status = state.moduleStatus[m.id][horizon]
        const wide = m.short.length > 10
        const w = wide ? 146 : 92
        return (
          <g key={m.id}>
            {agents.map((a) => {
              const isCurrent = current?.agentId === a.id
              const right = Math.sin(a.angle) > 0.25
              const left = Math.sin(a.angle) < -0.25
              const dy = right || left ? 4 : Math.cos(a.angle) > 0 ? -16 : 24
              return (
                <g key={a.id} className={`agent ${usedAgents.has(a.id) ? 'lit' : ''} ${isCurrent ? 'current' : ''}`}>
                  {isCurrent && <rect className="halo" x={a.at.x - 16} y={a.at.y - 16} width={32} height={32} rx={9} />}
                  <rect x={a.at.x - 9} y={a.at.y - 9} width={18} height={18} rx={5} />
                  <text x={a.at.x + (right ? 16 : left ? -16 : 0)} y={a.at.y + dy} textAnchor={right ? 'start' : left ? 'end' : 'middle'}>{a.name}</text>
                </g>
              )
            })}
            <g
              className={`module ${wide ? 'wide' : ''} status-${status} ${usedModules.has(m.id) ? 'lit' : ''} ${selected === m.id ? 'selected' : ''}`}
              role="button" tabIndex={0} aria-pressed={selected === m.id} aria-label={`${m.name}. ${MODULE_STATUS[status]}`}
              onClick={() => onSelect(m.id)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(m.id) } }}
            >
              <rect x={at.x - w / 2} y={at.y - 21} width={w} height={42} rx={9} />
              <text x={at.x} y={at.y - 2} textAnchor="middle" className="module-name">{m.short}</text>
              <text x={at.x} y={at.y + 13} textAnchor="middle" className="module-status">{status === 'licencia' ? 'Licencia o alianza' : MODULE_STATUS[status]}</text>
            </g>
          </g>
        )
      })}
      <g className={`core ${steps.length > 0 ? 'lit' : ''}`}>
        <rect x={CX - 54} y={CY - 46} width={108} height={92} rx={16} />
        <path transform={`translate(${CX - 14.5} ${CY - 36}) scale(0.03) translate(-520 -351)`} d={MARK_PATH} fillRule="evenodd" />
        <text x={CX} y={CY + 24} textAnchor="middle" className="core-name">Kiilonova</text>
        <text x={CX} y={CY + 38} textAnchor="middle" className="module-status">motor integrado</text>
      </g>
    </svg>
  )
}
