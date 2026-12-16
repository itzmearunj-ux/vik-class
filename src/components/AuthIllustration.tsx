import React from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Circle, G, Line, Path, Polygon, Rect } from 'react-native-svg';

const WHITE = 'rgba(255,255,255,0.9)';

function sparkle(cx: number, cy: number, r: number) {
  const k = r * 0.18;
  return `${cx},${cy - r} ${cx + k},${cy - k} ${cx + r},${cy} ${cx + k},${cy + k} ${cx},${cy + r} ${cx - k},${cy + k} ${cx - r},${cy} ${cx - k},${cy - k}`;
}

export default function AuthIllustration() {
  return (
    <Svg
      viewBox="0 0 400 800"
      preserveAspectRatio="xMidYMid slice"
      style={StyleSheet.absoluteFill}
    >
      {/* soft orbit rings */}
      <G opacity={0.1} stroke={WHITE} strokeWidth={1.5} fill="none">
        <Circle cx={200} cy={430} r={185} />
        <Circle cx={200} cy={430} r={140} strokeDasharray="4 8" />
        <Circle cx={70} cy={230} r={95} />
        <Circle cx={335} cy={260} r={80} />
      </G>

      {/* graduation cap */}
      <G opacity={0.5} stroke={WHITE} strokeWidth={3} fill="rgba(255,255,255,0.05)">
        <Polygon points="200,168 292,218 200,268 108,218" />
        <Line x1={200} y1={168} x2={200} y2={120} strokeWidth={3} />
        <Circle cx={200} cy={114} r={7} fill={WHITE} stroke="none" />
        <Path d="M146,252 L254,252 L248,292 L152,292 Z" fill="rgba(255,255,255,0.08)" />
        <Line x1={292} y1={218} x2={292} y2={288} />
        <Circle cx={292} cy={296} r={6} fill={WHITE} stroke="none" />
      </G>

      {/* open book */}
      <G opacity={0.55} stroke={WHITE} strokeWidth={3} fill="rgba(255,255,255,0.04)">
        <Path d="M58,596 C118,572 168,572 198,596 L198,724 C168,700 118,700 58,724 Z" />
        <Path d="M342,596 C282,572 232,572 202,596 L202,724 C232,700 282,700 342,724 Z" />
        <Line x1={200} y1={598} x2={200} y2={718} strokeWidth={2.5} />
        {/* text lines */}
        <G strokeWidth={2} opacity={0.7}>
          <Line x1={82} y1={636} x2={140} y2={628} />
          <Line x1={82} y1={662} x2={152} y2={654} />
          <Line x1={82} y1={688} x2={128} y2={682} />
          <Line x1={260} y1={628} x2={318} y2={636} />
          <Line x1={248} y1={654} x2={318} y2={662} />
          <Line x1={272} y1={682} x2={318} y2={688} />
        </G>
        {/* bookmark */}
        <Polygon points="196,596 204,596 204,648 200,640 196,648" fill={WHITE} stroke="none" opacity={0.5} />
      </G>

      {/* pencil */}
      <G opacity={0.45} stroke={WHITE} strokeWidth={2.5} fill="rgba(255,255,255,0.05)">
        <G transform="rotate(38 320 690)">
          <Rect x={285} y={682} width={16} height={18} rx={3} />
          <Rect x={268} y={682} width={17} height={18} rx={3} fill="rgba(255,255,255,0.12)" />
          <Polygon points="285,682 268,691 285,700" fill="rgba(255,255,255,0.15)" />
          <Polygon points="273,686 268,691 273,696" fill={WHITE} stroke="none" opacity={0.6} />
          <Rect x={318} y={682} width={95} height={18} rx={4} />
          <Polygon points="413,682 448,691 413,700" />
          <Polygon points="438,687 448,691 438,695" fill={WHITE} stroke="none" opacity={0.6} />
        </G>
      </G>

      {/* apple */}
      <G opacity={0.4} stroke={WHITE} strokeWidth={2.5} fill="rgba(255,255,255,0.05)">
        <Path d="M88,500 C70,470 78,440 100,438 C112,437 120,448 126,458 C132,448 140,437 152,438 C174,440 182,470 164,500 C150,522 136,540 126,556 C116,540 102,522 88,500 Z" />
        <Path d="M126,440 C126,420 132,408 144,402" fill="none" />
        <Path d="M146,404 C160,396 176,400 180,412 C168,420 152,418 146,404 Z" fill="rgba(255,255,255,0.1)" />
      </G>

      {/* sparkles */}
      <G fill={WHITE}>
        <Polygon points={sparkle(80, 170, 14)} opacity={0.5} />
        <Polygon points={sparkle(335, 140, 11)} opacity={0.4} />
        <Polygon points={sparkle(55, 350, 9)} opacity={0.35} />
        <Polygon points={sparkle(352, 400, 13)} opacity={0.45} />
        <Polygon points={sparkle(105, 560, 8)} opacity={0.35} />
        <Polygon points={sparkle(300, 560, 10)} opacity={0.4} />
        <Circle cx={250} cy={150} r={3.5} opacity={0.4} />
        <Circle cx={60} cy={480} r={3} opacity={0.35} />
        <Circle cx={345} cy={330} r={4} opacity={0.4} />
      </G>
    </Svg>
  );
}
