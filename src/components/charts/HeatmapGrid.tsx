import Card from '../ui/Card'

function colorFor(value: number): string {
  if (value === 0) return 'rgba(148,163,184,0.12)'
  if (value <= 25) return 'rgba(16,185,129,0.75)'
  if (value <= 45) return 'rgba(16,185,129,0.4)'
  if (value <= 65) return 'rgba(245,158,11,0.6)'
  if (value <= 80) return 'rgba(239,68,68,0.55)'
  return 'rgba(239,68,68,0.9)'
}

export default function HeatmapGrid({
  title,
  subtitle,
  cities,
  days,
  grid,
}: {
  title: string
  subtitle?: string
  cities: string[]
  days: string[]
  grid: { city: string; day: string; avgRisk: number; count: number }[]
}) {
  const getValue = (city: string, day: string) => grid.find((g) => g.city === city && g.day === day)

  return (
    <Card>
      <div className="mb-4">
        <h3 className="font-semibold text-gray-800 dark:text-gray-100">{title}</h3>
        {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
      </div>
      {cities.length === 0 ? (
        <p className="text-sm text-gray-400 py-8 text-center">Not enough data yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="text-xs border-separate" style={{ borderSpacing: 4 }}>
            <thead>
              <tr>
                <th className="text-left pr-2 text-gray-500 dark:text-gray-400 font-medium">City</th>
                {days.map((d) => (
                  <th key={d} className="text-gray-500 dark:text-gray-400 font-medium px-1">
                    {d}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cities.map((city) => (
                <tr key={city}>
                  <td className="text-gray-600 dark:text-gray-300 pr-2 whitespace-nowrap font-medium">{city}</td>
                  {days.map((day) => {
                    const cell = getValue(city, day)
                    const val = cell?.avgRisk ?? 0
                    return (
                      <td key={day} className="p-0">
                        <div
                          title={`${city} · ${day}: ${val}% avg risk (${cell?.count ?? 0} orders)`}
                          style={{ backgroundColor: colorFor(val) }}
                          className="w-9 h-9 rounded-lg flex items-center justify-center text-[10px] font-semibold text-gray-700 dark:text-gray-100"
                        >
                          {val > 0 ? val : ''}
                        </div>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}
