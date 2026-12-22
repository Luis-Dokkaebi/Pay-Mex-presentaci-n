import { useEffect, useId, useState, type ReactNode } from 'react'

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

export function Info({ text, label }: { text: string; label: string }) {
  const id = useId()
  return (
    <span className="info">
      <button type="button" className="info-btn" aria-label={`Qué significa: ${label}`} aria-describedby={id}>?</button>
      <span role="tooltip" id={id} className="info-pop">{text}</span>
    </span>
  )
}

interface NumberInputProps {
  value: number | null
  min: number
  max: number
  step: number
  label: string
  id?: string
  placeholder?: string
  onChange: (v: number | null) => void
}

/** Guarda el texto mientras se escribe y solo confirma números dentro de rango. */
function NumberInput({ value, min, max, step, label, id, placeholder, onChange }: NumberInputProps) {
  const [draft, setDraft] = useState<string | null>(null)
  useEffect(() => setDraft(null), [value])
  const commit = () => {
    if (draft === null) return
    const parsed = Number(draft.replace(',', '.'))
    if (draft.trim() === '') onChange(null)
    else if (Number.isFinite(parsed)) onChange(clamp(parsed, min, max))
    setDraft(null)
  }
  return (
    <input
      id={id} className="num" type="number" inputMode="decimal" aria-label={label} placeholder={placeholder}
      min={min} max={max} step={step} value={draft ?? value ?? ''}
      onChange={(e) => {
        const text = e.target.value
        const parsed = Number(text)
        const usable = text.trim() !== '' && Number.isFinite(parsed) && parsed >= min && parsed <= max
        if (usable) onChange(parsed)
        if (!usable || parsed === value) setDraft(text)
      }}
      onBlur={commit}
      onKeyDown={(e) => e.key === 'Enter' && commit()}
    />
  )
}

interface SliderProps {
  label: string
  value: number
  min: number
  max: number
  step?: number
  unit?: string
  hint?: string
  onChange: (v: number) => void
}

export function Slider({ label, value, min, max, step = 1, unit, hint, onChange }: SliderProps) {
  const id = useId()
  const fill = ((clamp(value, min, max) - min) / (max - min)) * 100
  return (
    <div className="slider">
      <div className="slider-top">
        <label htmlFor={id}>{label}</label>
        {hint && <Info text={hint} label={label} />}
        <span className="slider-value">
          <NumberInput label={`${label}, valor`} value={value} min={min} max={max} step={step} onChange={(v) => v !== null && onChange(v)} />
          {unit && <span className="unit">{unit}</span>}
        </span>
      </div>
      <input
        id={id} type="range" min={min} max={max} step={step} value={value}
        style={{ '--fill': `${fill}%` } as React.CSSProperties}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  )
}

interface NumFieldProps {
  label: string
  value: number | null
  min?: number
  max?: number
  step?: number
  unit?: string
  hideLabel?: boolean
  onChange: (v: number | null) => void
}

export function NumField({ label, value, min = 0, max = 1e10, step = 1, unit, hideLabel, onChange }: NumFieldProps) {
  const id = useId()
  return (
    <div className="field">
      {!hideLabel && <label htmlFor={id}>{label}</label>}
      <span className="field-input">
        <NumberInput id={id} label={label} value={value} min={min} max={max} step={step} placeholder="Sin dato" onChange={onChange} />
        {unit && <span className="unit">{unit}</span>}
      </span>
    </div>
  )
}

interface SelectProps<K extends string> {
  label: string
  value: K
  options: { value: K; label: string }[]
  hideLabel?: boolean
  onChange: (v: K) => void
}

export function Select<K extends string>({ label, value, options, hideLabel, onChange }: SelectProps<K>) {
  const id = useId()
  return (
    <div className="field">
      {!hideLabel && <label htmlFor={id}>{label}</label>}
      <select id={id} aria-label={hideLabel ? label : undefined} value={value} onChange={(e) => onChange(e.target.value as K)}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  )
}

export function Segmented<K extends string>({ label, value, options, onChange }: Omit<SelectProps<K>, 'hideLabel'>) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>{o.label}</button>
      ))}
    </div>
  )
}

export function Toggle({ label, checked, onChange }: { label: ReactNode; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="toggle">
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{label}</span>
    </label>
  )
}

export function TextField({ label, value, type = 'text', placeholder, onChange }: {
  label: string; value: string; type?: 'text' | 'date'; placeholder?: string; onChange: (v: string) => void
}) {
  const id = useId()
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} type={type} value={value} maxLength={300} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}
