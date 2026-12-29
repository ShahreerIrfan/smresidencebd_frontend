import s from "./property-types.module.css";

type TowerProps = {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  floors: number;
};

function Tower({ x, y, w, h, floors, id }: TowerProps) {
  const rows = Array.from(
    { length: floors },
    (_, i) => y + ((i + 1) * h) / floors,
  );
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={`url(#${id})`} />
      <rect x={x} y={y} width={w} height={h} />
      <rect x={x - 8} y={y - 6} width={w + 16} height={6} />
      {rows.map((ry) => (
        <path key={ry} d={`M${x - 8} ${ry}H${x + w + 8}`} />
      ))}
    </g>
  );
}

export function PropertyTypesDecoration() {
  return (
    <div className={s.decoration} aria-hidden="true">
      <svg
        className={s.towersLeft}
        viewBox="0 0 520 380"
        preserveAspectRatio="xMinYMax meet"
      >
        <Defs id="winL" />
        <g className={s.outline}>
          <Tower id="winL" x={20} y={170} w={130} h={210} floors={6} />
          <Tower id="winL" x={190} y={110} w={150} h={270} floors={8} />
          <Tower id="winL" x={370} y={200} w={110} h={180} floors={5} />
        </g>
      </svg>
      <svg
        className={s.towersRight}
        viewBox="0 0 520 440"
        preserveAspectRatio="xMaxYMax meet"
      >
        <Defs id="winR" />
        <g className={s.outline}>
          <Tower id="winR" x={30} y={150} w={140} h={290} floors={9} />
          <Tower id="winR" x={230} y={40} w={170} h={400} floors={12} />
        </g>
      </svg>
    </div>
  );
}

function Defs({ id }: { id: string }) {
  return (
    <defs>
      <pattern id={id} width="26" height="30" patternUnits="userSpaceOnUse">
        <rect x="6" y="8" width="12" height="16" rx="1" />
      </pattern>
    </defs>
  );
}
