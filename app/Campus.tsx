/** Axonometric projection. Local x and y run along the two street directions.
 * Elevation is in drawing units. Every building uses the same grid. */
const slope = 0.49;
const at = (x: number, y: number, z = 0) =>
  "translate(" + (420 + x - y) + " " + (260 + (x + y) * slope - z) + ")";
const front = "matrix(1 .49 0 1 0 0)";
const side = "matrix(-1 .49 0 1 0 0)";
const plane = "matrix(1 .49 -1 .49 0 0)";
const row = (count: number) => Array.from({ length: count }, (_, i) => i);
function Block({
  x,
  y,
  w,
  d,
  h,
  z = 0,
  left = "var(--wall)",
  right = "var(--side)",
  top = "var(--roof)",
}: {
  x: number;
  y: number;
  w: number;
  d: number;
  h: number;
  z?: number;
  left?: string;
  right?: string;
  top?: string;
}) {
  return (
    <g>
      <g transform={at(x, y + d, z + h)}>
        <rect transform={front} width={w} height={h} fill={left} />
      </g>
      <g transform={at(x + w, y, z + h)}>
        <rect transform={side} width={d} height={h} fill={right} />
      </g>
      <g transform={at(x, y, z + h)}>
        <rect transform={plane} width={w} height={d} fill={top} />
      </g>
    </g>
  );
}
function Glass({ width, level }: { width: number; level: number }) {
  const count = Math.floor((width - 22) / 17);
  return (
    <g transform="translate(10 0)">
      <rect width={width - 20} height="24" rx="1" fill="var(--frame)" />
      {row(count).map((i) => (
        <g
          key={i}
          transform={"translate(" + (2 + i * ((width - 22) / count)) + " 2)"}
        >
          <rect
            width={(width - 22) / count - 2}
            height="20"
            fill={(i + level * 2) % 5 === 0 ? "var(--lit)" : "url(#h-glass)"}
          />
          <path d="M1 3h12" stroke="#d4f4ef" opacity=".44" />
        </g>
      ))}
      <path
        d={"M-2 25h" + (width - 16)}
        stroke="var(--ledge)"
        strokeWidth="3"
      />
    </g>
  );
}
function Wing({
  x,
  y,
  w,
  d,
  floors,
}: {
  x: number;
  y: number;
  w: number;
  d: number;
  floors: number;
}) {
  const h = floors * 37 + 22;
  return (
    <g>
      <Block x={x} y={y} w={w} d={d} h={h} />
      {row(floors).map((i) => (
        <g key={i}>
          <g transform={at(x, y + d, h - 16 - i * 37)}>
            <g transform={front}>
              <Glass width={w} level={i} />
            </g>
          </g>
          <g transform={at(x + w, y, h - 16 - i * 37)}>
            <g transform={side}>
              <Glass width={d} level={i + 3} />
            </g>
          </g>
        </g>
      ))}
      <Block
        x={x - 4}
        y={y - 4}
        w={w + 8}
        d={d + 8}
        z={h}
        h={7}
        left="var(--ledge)"
        right="var(--frame)"
      />
      <Block
        x={x + 7}
        y={y + 7}
        w={w - 14}
        d={d - 14}
        z={h + 7}
        h={1}
        top="var(--inset)"
      />
    </g>
  );
}
function Tree({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return (
    <g transform={at(x, y)}>
      <g transform={"scale(" + size + ")"}>
        <ellipse rx="24" ry="9" cx="5" fill="#193f55" opacity=".19" />
        <path d="M0 1v-44" stroke="#385657" strokeWidth="5" />
        <path
          d="M0-81C-18-81-27-46-22-31S-3-14 0-14C24-14 28-39 18-63Q12-81 0-81"
          fill="url(#h-leaves)"
        />
        <path
          d="M-2-20v-38m0 21L9-48m-11 6-7-8"
          stroke="#184f51"
          strokeWidth="2"
          opacity=".45"
          fill="none"
        />
      </g>
    </g>
  );
}
function Wheel() {
  return (
    <g>
      <circle r="8" fill="#112f42" />
      <circle r="4" fill="#b7d1cf" />
      <circle r="1.8" fill="#345467" />
    </g>
  );
}
function Ambulance() {
  return (
    <g className="van" transform={at(207, 331, 0)}>
      <g transform="translate(-5 0)">
        <g transform={plane}>
          <rect width="80" height="36" rx="6" fill="#122e48" opacity=".28" />
        </g>
        <path d="M-32-23.32 0-39 53-13.03 21 2.65Z" fill="#fff" />
        <path d="M21 2.65 53-13.03v33L21 35.65Z" fill="#c2dad9" />
        <g transform="translate(-32 -23.32)">
          <g transform={front}>
            <path d="M0 22h54v6H0z" fill="#ef6045" />
            <path d="M37 3h6v5h5v6h-5v5h-6v-5h-5V8h5z" fill="#e34c3b" />
            <rect x="5" y="4" width="22" height="12" rx="1.5" fill="#24536b" />
            <path d="M53 5h14l12 13v15H53" fill="#f9fffc" />
            <path d="M56 9h10l8 10H56z" fill="#224e63" />
            <path d="M53 22h26v6H53z" fill="#ef6045" />
            <g transform="translate(12 33)">
              <Wheel />
            </g>
            <g transform="translate(65 33)">
              <Wheel />
            </g>
          </g>
        </g>
        <path d="M21 7.65l32-15.68 14 6.86-32 15.68z" fill="#e5f1ed" />
        <path d="M35 14.51 67-1.17 79 17.71 47 33.39Z" fill="#28566d" />
        <path d="M47 33.39 79 17.71v15l-32 15.68Z" fill="#c2dad9" />
        <path d="M48 42l30-14" stroke="#354c59" strokeWidth="4" />
        <path d="M49 36l6-3m16-7 6-3" stroke="#fff4bb" strokeWidth="4" />
        <path
          d="M25 6 48-5"
          stroke="#f65e4e"
          strokeWidth="6"
          className="beacon"
        />
      </g>
    </g>
  );
}
export default function Campus() {
  return (
    <svg
      className="campus-scene"
      viewBox="0 0 840 697"
      role="img"
      aria-label="Harbour Medical Centre with a rooftop helipad, trees and an arriving ambulance"
    >
      <defs>
        <linearGradient id="h-glass" x2="1" y2="1">
          <stop stopColor="var(--pane)" />
          <stop offset="1" stopColor="var(--glass)" />
        </linearGradient>
        <linearGradient id="h-leaves" x2="1" y2=".35">
          <stop stopColor="var(--leaf)" />
          <stop offset="1" stopColor="var(--pine)" />
        </linearGradient>
        <linearGradient id="h-ground" x2="1" y2="1">
          <stop stopColor="var(--grass)" />
          <stop offset="1" stopColor="var(--lawn)" />
        </linearGradient>
        <g id="h-cloud">
          <path
            d="M0 0q0-14 19-14 9-32 41-17 10 5 11 13Q91-25 99 0Z"
            fill="var(--cloud)"
          />
        </g>
      </defs>
      <circle cx="466" cy="320" r="291" fill="var(--halo)" />
      <circle className="orb" cx="650" cy="144" r="52" fill="var(--sun)" />
      <g className="clouds">
        <use href="#h-cloud" x="95" y="205" />
        <use href="#h-cloud" x="620" y="184" />
        <use href="#h-cloud" transform="translate(209 103)scale(.69)" />
      </g>
      <g
        fill="none"
        stroke="var(--birds)"
        strokeWidth="3.2"
        strokeLinecap="round"
        className="birds"
      >
        <path d="M125 144q12-3 19 7 3-14 17-17m14-22q10-1 13 6 3-9 12-11m30 52q10-1 14 5 5-10 13-12" />
      </g>
      <g className="stars" fill="#f8e9ba">
        {row(23).map((i) => (
          <circle
            key={i}
            cx={134 + ((i * 173) % 620)}
            cy={55 + ((i * 71) % 155)}
            r={i % 3 === 0 ? 2 : 1.2}
          />
        ))}
      </g>
      <path
        d="M30 472 420 280 810 472 420 664Z"
        transform="translate(0 11)"
        fill="var(--base)"
        opacity=".3"
      />
      <Block
        x={0}
        y={0}
        w={390}
        d={390}
        h={17}
        z={-17}
        left="var(--curb)"
        right="var(--base)"
        top="url(#h-ground)"
      />
      <g transform={at(0, 0)}>
        <g transform={plane}>
          <rect x="0" y="291" width="390" height="75" fill="var(--road)" />
          <path
            d="M0 328h390"
            stroke="#fcfcf4"
            strokeDasharray="14 14"
            opacity=".8"
            strokeWidth="2"
          />
          <path
            d="M0 288h390M0 369h390"
            stroke="var(--paving)"
            strokeWidth="6"
          />
          <path
            d="M165 202v89m-89-31h233"
            fill="none"
            stroke="var(--paving)"
            strokeWidth="37"
          />
          <path
            d="M146 291v75m9-75v75m9-75v75m9-75v75m9-75v75"
            stroke="var(--paving)"
            strokeWidth="5"
          />
          <path d="M54 39h278v167H54Z" fill="#11465a" opacity=".17" />
        </g>
      </g>
      <Tree x={23} y={72} />
      <Tree x={45} y={120} size={1.2} />
      <Tree x={354} y={34} size={1.22} />
      <Wing x={49} y={55} w={192} d={136} floors={6} />
      <Block x={65} y={75} w={75} d={58} z={252} h={21} />
      {row(3).map((i) => (
        <Block
          key={i}
          x={166}
          y={70 + i * 32}
          w={40}
          d={21}
          z={252}
          h={11}
          left="var(--frame)"
          right="var(--side)"
        />
      ))}
      <Block
        x={110}
        y={177}
        w={69}
        d={20}
        z={0}
        h={276}
        left="var(--tower)"
        right="#084255"
        top="var(--ledge)"
      />
      <g transform={at(110, 197, 276)}>
        <g transform={front}>
          <path d="M27 15h15v15h15v15H42v15H27V45H12V30h15Z" fill="#fff" />
          {row(8).map((i) => (
            <path
              key={i}
              d={"M" + (10 + i * 7) + " 80v106"}
              stroke="#69bac2"
              strokeWidth="2"
              opacity=".55"
            />
          ))}
        </g>
      </g>
      <Wing x={223} y={86} w={117} d={121} floors={3} />
      <g transform={at(282, 146, 142)}>
        <g transform={plane}>
          <circle r="46" fill="var(--pad)" stroke="#f5f9e7" strokeWidth="3" />
          <path
            d="M-14-20v40m28-40v40M-14 0h28"
            stroke="#fff"
            strokeWidth="9"
          />
        </g>
      </g>
      <Block
        x={99}
        y={199}
        w={126}
        d={40}
        h={76}
        left="var(--pane)"
        right="var(--frame)"
      />
      <g transform={at(99, 239, 76)}>
        <g transform={front}>
          <rect width="126" height="27" fill="var(--wall)" />
          <text
            x="63"
            y="19"
            textAnchor="middle"
            fontFamily="Arial"
            fontSize="14"
            fontWeight="bold"
            letterSpacing="2"
            fill="var(--sign)"
          >
            HARBOUR
          </text>
          <path d="M42 38h42v38H42Z" fill="var(--door)" />
          {row(10).map((i) => (
            <path
              key={i}
              d={"M" + i * 14 + " 28v47"}
              stroke="var(--frame)"
              strokeWidth="2"
            />
          ))}
        </g>
      </g>
      <Block
        x={94}
        y={229}
        w={136}
        d={24}
        z={40}
        h={6}
        left="#176b73"
        right="#164b62"
      />
      <Block x={102} y={248} w={5} d={4} h={40} />
      <Block x={216} y={248} w={5} d={4} h={40} />
      <Tree x={25} y={210} size={1.1} />
      <Tree x={75} y={225} size={0.87} />
      <Tree x={41} y={261} size={0.82} />
      <Tree x={360} y={128} size={1.3} />
      <Tree x={366} y={195} size={0.9} />
      <Tree x={283} y={233} size={0.8} />
      <Tree x={341} y={252} size={1.15} />
      <Ambulance />
      {[55, 280, 357].map((x) => (
        <g key={x} transform={at(x, 378)}>
          <path
            d="M0 0v-46l-11-6"
            stroke="var(--frame)"
            strokeWidth="3"
            fill="none"
          />
          <circle cx="-11" cy="-52" r="4.5" fill="var(--lamp)" />
        </g>
      ))}
    </svg>
  );
}
