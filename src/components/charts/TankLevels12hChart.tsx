import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ChemicalProduct, Tank } from '../../types';
import { buildMultiTank12hSeries } from '../../utils/mockHistory';

const FALLBACK_PALETTE = [
  '#2f9e44',
  '#1c7ed6',
  '#e03131',
  '#9c36b5',
  '#e8590c',
  '#0b7285',
  '#5c7cfa',
  '#862e9c',
];

export function TankLevels12hChart({
  tanks,
  products = [],
}: {
  tanks: Tank[];
  products?: ChemicalProduct[];
}) {
  if (tanks.length === 0) {
    return <p className="muted">No tanks in the selected Site filter.</p>;
  }

  const { rows, seriesKeys } = buildMultiTank12hSeries(tanks);
  const colorByTankName = new Map(
    tanks.map((t, idx) => {
      const productColor = products.find((p) => p.id === t.productId)?.color;
      return [t.name, productColor ?? FALLBACK_PALETTE[idx % FALLBACK_PALETTE.length]];
    }),
  );

  return (
    <div>
      <div className="chart-block chart-block-lg">
        <ResponsiveContainer>
          <LineChart data={rows} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="hour" tick={{ fontSize: 11 }} />
            <YAxis
              domain={[0, 100]}
              tick={{ fontSize: 11 }}
              unit="%"
              label={{
                value: 'Fill level %',
                angle: -90,
                position: 'insideLeft',
                style: { fontSize: 11, fill: '#5b6b7c' },
              }}
            />
            <Tooltip formatter={(value, name) => [`${value}%`, String(name)]} />
            <Legend />
            <ReferenceLine
              y={20}
              stroke="#b42318"
              strokeDasharray="6 4"
              strokeWidth={2}
              label={{
                value: '20% threshold',
                position: 'insideTopRight',
                fill: '#b42318',
                fontSize: 11,
              }}
            />
            {seriesKeys.map((key) => (
              <Line
                key={key}
                type="monotone"
                dataKey={key}
                name={key}
                stroke={colorByTankName.get(key) ?? FALLBACK_PALETTE[0]}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <p className="illust-note">
        Mock 12-hour tank fill levels — illustrative demo series. Red dashed line
        marks the 20% capacity threshold.
      </p>
    </div>
  );
}
