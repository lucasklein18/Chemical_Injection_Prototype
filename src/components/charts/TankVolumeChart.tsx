import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface Point {
  name: string;
  volume: number;
  capacity: number;
}

export function TankVolumeChart({ data }: { data: Point[] }) {
  return (
    <div style={{ width: '100%', height: 260 }}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="name" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} />
          <Tooltip />
          <Bar dataKey="volume" name="Current Volume" fill="#16355a" radius={[3, 3, 0, 0]} />
          <Bar dataKey="capacity" name="Capacity" fill="#9db0c7" radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
      <p className="illust-note">Illustrative demo data — sample volume units.</p>
    </div>
  );
}
