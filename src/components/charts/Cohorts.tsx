const STEPS = ['#12305c', '#174379', '#1c5698', '#236bb8', '#2f80d6', '#5a9fe6', '#8fc1f2', '#c4dffa']
const FLOOR = 0.4

const stepFor = (v: number) =>
  Math.min(STEPS.length - 1, Math.max(0, Math.floor(((v - FLOOR) / (1 - FLOOR)) * STEPS.length)))

export function Cohorts({ matrix }: { matrix: (number | null)[][] }) {
  return (
    <div className="table-wrap" tabIndex={0} role="region" aria-label="Retención por cohorte">
      <table className="cohorts">
        <thead>
          <tr><th scope="col">Alta</th>{matrix[0].map((_, i) => <th key={i} scope="col">{i === 0 ? 'Mes 0' : i}</th>)}</tr>
        </thead>
        <tbody>
          {matrix.map((row, i) => (
            <tr key={i}>
              <th scope="row">Cohorte {i + 1}</th>
              {row.map((v, j) => {
                if (v === null) return <td key={j} />
                const step = stepFor(v)
                return <td key={j} style={{ background: STEPS[step], color: step >= 5 ? '#071428' : '#fff' }}>{Math.round(v * 100)}%</td>
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
