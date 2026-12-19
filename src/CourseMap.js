// 동문시장 → 칠성로 → 중앙로 → 서문시장 약도 (실제 축척과 다름)
import { memo } from 'react';
import Svg, { Circle, G, Line, Path, Polyline, Rect, Text as SvgText } from 'react-native-svg';
import { STOPS } from './config';
import { C } from './ui';

const TILT = (14 * Math.PI) / 180;
const at = (i, j) => [
  52 + i * 60 * Math.cos(TILT) - j * 48 * Math.sin(TILT),
  285 + i * 60 * Math.sin(TILT) + j * 48 * Math.cos(TILT),
];

// 지점과 지점 사이의 길 (격자 좌표)
const LEGS = [
  [[5, 1], [4, 1], [4, 0], [3, 0]],
  [[3, 0], [2, 0], [2, 1]],
  [[2, 1], [1, 1], [1, 0], [0, 0]],
].map((leg) => leg.map(([i, j]) => at(i, j)));

const LABELS = [[0, 34], [14, -24], [8, 34], [4, -24]]; // 이름표 위치

function walk(leg, f) {
  const len = leg.slice(1).map((p, i) => Math.hypot(p[0] - leg[i][0], p[1] - leg[i][1]));
  let left = len.reduce((a, b) => a + b, 0) * f;
  const passed = [leg[0]];
  for (let i = 0; i < len.length; i++) {
    const [a, b] = [leg[i], leg[i + 1]];
    if (left <= len[i]) {
      const k = left / len[i];
      passed.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]);
      return passed;
    }
    passed.push(b);
    left -= len[i];
  }
  return passed;
}

function progress(meters) {
  const done = [];
  for (let i = 0; i < LEGS.length; i++) {
    const f = Math.min(1, Math.max(0, (meters - STOPS[i].m) / (STOPS[i + 1].m - STOPS[i].m)));
    if (f > 0 || i === 0) done.push(...walk(LEGS[i], f));
    if (f < 1) break;
  }
  return done;
}

const Base = memo(function Base() {
  const items = [];
  for (let i = -3; i < 9; i++) {
    for (let j = -8; j < 8; j++) {
      const n = Math.abs(i * 7 + j * 13 + i * j * 3) % 11;
      const park = n === 4 && (i + j) % 2 === 0;
      if (park) items.push(<Rect key={`${i}.${j}`} x={i * 60 + 5} y={j * 48 + 5} width={50} height={38} rx={3} fill="#D5E8CC" />);
      else {
        const w = 16 + (n % 4) * 5;
        items.push(
          <Path key={`${i}.${j}`} fill="#DADCE2"
            d={`M${i * 60 + 6} ${j * 48 + 6}h${w - 2}v36h-${w - 2}zM${i * 60 + 8 + w} ${j * 48 + 6}h${44 - w}v${14 + (n % 3) * 3}h-${44 - w}zM${i * 60 + 8 + w} ${j * 48 + 25 + (n % 3) * 3}h${44 - w}v${17 - (n % 3) * 3}h-${44 - w}z`} />
        );
      }
    }
  }
  return (
    <G transform="translate(52 285) rotate(14)">
      {items}
      {[-4, 3].map((j) => <Line key={j} x1={-300} x2={600} y1={j * 48} y2={j * 48} stroke="#fff" strokeWidth={13} />)}
      <Line x1={120} x2={120} y1={-500} y2={500} stroke="#fff" strokeWidth={13} />
    </G>
  );
});

const pts = (a) => a.map((p) => p.join(',')).join(' ');

export default function CourseMap({ meters, earned }) {
  const done = progress(meters);
  const me = done[done.length - 1];
  return (
    <Svg width="100%" height="100%" viewBox="-18 -10 426 600" preserveAspectRatio="xMidYMid slice" accessibilityLabel="동문시장에서 서문시장까지 이동 경로 약도">
      <Rect x={-200} y={-200} width={800} height={1000} fill="#F0F1F4" />
      <Base />
      <Polyline points={pts(LEGS.flat())} fill="none" stroke="#fff" strokeWidth={13} strokeLinejoin="round" strokeLinecap="round" />
      <Polyline points={pts(LEGS.flat())} fill="none" stroke="#8ECF9F" strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
      <Polyline points={pts(done)} fill="none" stroke="#1E9E48" strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
      {STOPS.map((st, i) => {
        const [x, y] = i === 0 ? LEGS[0][0] : LEGS[i - 1][LEGS[i - 1].length - 1];
        const got = i > 0 && earned >= i;
        return (
          <G key={st.name}>
            <Circle cx={x} cy={y} r={st.station ? 14 : 10} fill={got ? '#1E9E48' : st.station ? C.orange : '#fff'} stroke={st.station || got ? '#fff' : C.orange} strokeWidth={3} />
            {got ? (
              <Path d={`M${x - 5} ${y}l3.500 4 6.500-7.500`} stroke="#fff" strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            ) : st.station ? (
              <G>
                <Circle cx={x} cy={y + 1} r={5.5} stroke="#fff" strokeWidth={1.8} fill="none" />
                <Path d={`M${x - 8} ${y - 1}h16`} stroke="#fff" strokeWidth={1.8} strokeLinecap="round" />
              </G>
            ) : null}
            {['#fff', C.ink].map((c, k) => (
              <SvgText key={c} x={x + LABELS[i][0]} y={y + LABELS[i][1]} fontSize={15} fontWeight="700" textAnchor="middle"
                fill={c} stroke={k ? 'none' : '#fff'} strokeWidth={k ? 0 : 5} strokeLinejoin="round">{st.name}</SvgText>
            ))}
          </G>
        );
      })}
      <Circle cx={me[0]} cy={me[1]} r={17} fill="#1769FF" opacity={0.18} />
      <Circle cx={me[0]} cy={me[1]} r={8.5} fill="#1769FF" stroke="#fff" strokeWidth={3} />
    </Svg>
  );
}
