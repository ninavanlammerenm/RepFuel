import { useWindowDimensions } from 'react-native';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';
import { useColors } from '../lib/theme';

const HEIGHT = 220;
const LEFT = 40;
const PAD = 14;

// Simpele lijngrafiek, oudste punt links.
export function LineChart({ points }: { points: { date: string; weight: number }[] }) {
  const colors = useColors();
  // 24px schermrand en 12px kaartrand aan beide kanten
  const width = useWindowDimensions().width - 72;
  const weights = points.map((point) => point.weight);
  const min = Math.min(...weights);
  const max = Math.max(...weights);
  const x = (i: number) =>
    points.length === 1 ? (LEFT + width) / 2 : LEFT + PAD + (i / (points.length - 1)) * (width - LEFT - 2 * PAD);
  const y = (weight: number) =>
    max === min ? HEIGHT / 2 : PAD + ((max - weight) / (max - min)) * (HEIGHT - 2 * PAD);
  const lines = max === min ? [max] : [max, min];

  return (
    <Svg width={width} height={HEIGHT}>
      {lines.map((weight) => (
        <Line key={`line${weight}`} x1={LEFT} x2={width} y1={y(weight)} y2={y(weight)} stroke={colors.secondary} />
      ))}
      {lines.map((weight) => (
        <SvgText key={`label${weight}`} x={0} y={y(weight) + 4} fill={colors.muted} fontSize={12}>
          {weight}
        </SvgText>
      ))}
      <Polyline
        points={points.map((point, i) => `${x(i)},${y(point.weight)}`).join(' ')}
        fill="none"
        stroke="#22C55E"
        strokeWidth={3}
      />
      {points.map((point, i) => (
        <Circle key={point.date} cx={x(i)} cy={y(point.weight)} r={5} fill="#22C55E" />
      ))}
    </Svg>
  );
}
