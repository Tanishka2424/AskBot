// Four time-of-day scenes inside the same arch. Pure SVG, no assets.
const SKY = {
  morning: [['0', '#F9DDB8'], ['.55', '#F7E6C4'], ['1', '#DAF1DE']],
  afternoon: [['0', '#BFE3D6'], ['1', '#E9F6EA']],
  evening: [['0', '#0B2B26'], ['.5', '#235347'], ['.82', '#8C7A45'], ['1', '#C9803A']],
  night: [['0', '#051813'], ['1', '#163832']],
};
const HILLS = { morning: ['#8EB69B', '#3A7564', '#235347', 0], afternoon: ['#8EB69B', '#3A7564', '#235347', 30], evening: ['#235347', '#163832', '#0B2B26', 20], night: ['#163832', '#0B2B26', '#051813', 20] };
const STARS = [[60, 70, 1.4], [300, 60, 1.8], [110, 30, 1.2], [250, 120, 1.4], [40, 160, 1.2], [320, 180, 1.6], [200, 70, 1], [150, 150, 1.2], [90, 230, 1], [280, 250, 1.4], [190, 20, 1.2], [340, 110, 1]];
const Cloud = ({ x, y, rx }) => <ellipse cx={x} cy={y} rx={rx} ry={rx * 0.28} fill="#fff" opacity=".85" />;

function Behind({ p }) {
  if (p === 'morning') return <><circle cx="180" cy="445" r="115" fill="#E8A33D" opacity=".22" /><circle cx="180" cy="445" r="72" fill="#E8A33D" /></>;
  if (p === 'afternoon') return <><circle cx="285" cy="335" r="95" fill="#E8A33D" opacity=".14" /><circle cx="285" cy="335" r="62" fill="#E8A33D" opacity=".25" /><circle cx="285" cy="335" r="38" fill="#E8A33D" /><Cloud x={90} y={340} rx={52} /><Cloud x={125} y={324} rx={32} /><Cloud x={70} y={420} rx={40} /></>;
  if (p === 'evening') return <><circle cx="180" cy="470" r="135" fill="#E8A33D" opacity=".2" /><circle cx="180" cy="470" r="82" fill="#E8A33D" /><rect x="40" y="395" width="120" height="5" rx="2.5" fill="#F7E6C4" opacity=".28" /><rect x="210" y="372" width="100" height="5" rx="2.5" fill="#F7E6C4" opacity=".22" /></>;
  return <>{STARS.map(([x, y, r]) => <circle key={x + '-' + y} cx={x} cy={y} r={r} fill="#F7E6C4" opacity=".8" />)}<circle cx="255" cy="385" r="70" fill="#F7E6C4" opacity=".08" /><circle cx="255" cy="385" r="36" fill="#F7E6C4" mask="url(#moon)" /></>;
}
function InFront({ p }) {
  if (p === 'morning') return <path d="M70 330q8-8 16 0q8-8 16 0M110 300q6-6 12 0q6-6 12 0" stroke="#235347" fill="none" strokeWidth="1.6" strokeLinecap="round" />;
  if (p === 'night') return <>{[[60, 470], [120, 455], [250, 480], [300, 500]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2" fill="#E8A33D" opacity=".9" />)}</>;
  return null;
}

export default function SceneArt({ period }) {
  const [a, b, c, y] = HILLS[period];
  return (
    <svg viewBox="0 0 360 560" role="img" aria-label={`${period} sky over hills`}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">{SKY[period].map(([o, col]) => <stop key={o} offset={o} stopColor={col} />)}</linearGradient>
        <clipPath id="arch"><path d="M0 560V180A180 180 0 0 1 360 180V536a24 24 0 0 1-24 24H24A24 24 0 0 1 0 536Z" /></clipPath>
        <mask id="moon"><rect width="360" height="560" fill="#fff" /><circle cx="272" cy="368" r="31" fill="#000" /></mask>
      </defs>
      <g clipPath="url(#arch)">
        <rect width="360" height="560" fill="url(#sky)" />
        <Behind p={period} />
        <path d={`M0 ${440 + y}C70 ${400 + y} 130 ${420 + y} 200 ${450 + y}S320 ${440 + y} 360 ${415 + y}V560H0Z`} fill={a} />
        <path d={`M0 ${485 + y}C80 ${455 + y} 150 ${485 + y} 230 ${498 + y}S330 ${475 + y} 360 ${465 + y}V560H0Z`} fill={b} />
        <path d={`M0 ${525 + y}C90 ${505 + y} 200 ${535 + y} 360 ${510 + y}V560H0Z`} fill={c} />
        <InFront p={period} />
      </g>
    </svg>
  );
}
