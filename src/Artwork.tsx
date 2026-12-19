import {
  Hand,
  Cookie,
  Sailboat,
  MoonStar,
  Crown,
  Ship,
  Cat,
  Radio,
  Popcorn,
  Earth,
  Orbit,
} from "lucide-react";
const palettes = [
  ["#ffedc5", "#ffc04f", "#ec8748", "#c25934", "#7e4028"],
  ["#dbf2ee", "#8ddacf", "#43b2a1", "#167f7f", "#075e67"],
  ["#ece6fe", "#c5b2fd", "#997ce4", "#6952b4", "#493580"],
  ["#def1ff", "#94d2f3", "#56aade", "#347bbc", "#295390"],
  ["#ffe2e7", "#ffb3c2", "#f77792", "#c94668", "#973555"],
  ["#e1f3de", "#9bdd9d", "#66b77d", "#318f64", "#226649"],
];
export function Art({ id }: { id: string }) {
  const i = Number(id.slice(-2));
  const Symbol = (
    {
      6: Hand,
      9: Cookie,
      11: Sailboat,
      12: MoonStar,
      13: Crown,
      14: Ship,
      15: Cat,
      16: Radio,
      17: Popcorn,
      18: Earth,
      19: Orbit,
    } as Record<number, typeof Hand>
  )[i];
  const [bg, a, b, c, d] =
    palettes[
      (
        {
          1: 0,
          2: 1,
          3: 2,
          4: 3,
          5: 4,
          7: 5,
          8: 2,
          10: 3,
          6: 1,
          9: 0,
          11: 3,
          12: 2,
          13: 0,
          14: 1,
          15: 4,
          16: 2,
          17: 0,
          18: 5,
          19: 3,
        } as Record<number, number>
      )[i] ?? 1
    ];
  const star = (x: number, y: number, r: number) => (
    <path
      transform={"translate(" + x + " " + y + ") scale(" + r + ")"}
      d="M0 -1Q.1 -.12 1 0Q.1 .12 0 1Q-.1 .12 -1 0Q-.1 -.12 0 -1"
      fill="#fff"
    />
  );
  const note = (
    <path d="M0 0v-22l20 -4v22a6.6 5 0 1 1-3 -4v-11L3 -16V3a6.6 5 0 1 1-3 -3" />
  );
  return (
    <svg
      viewBox="0 0 360 128"
      preserveAspectRatio="xMidYMid slice"
      style={{ background: bg }}
      aria-hidden="true"
    >
      <circle cx="185" cy="82" r="77" fill="white" opacity=".29" />
      <path
        fill={a}
        opacity=".56"
        d="M0 72 Q48 48 109 88T231 82T360 68V130H0"
      />
      <path
        fill={b}
        opacity=".52"
        d="M0 91Q52 72 146 106T290 91Q336 75 360 83V128H0"
      />
      <path fill={c} opacity=".53" d="M0 102Q52 131 149 108T360 109V130H0" />
      <g fill={c} opacity=".8">
        <g transform="translate(96 58) rotate(-13) scale(.53)">{note}</g>
        <g transform="translate(251 80) rotate(16) scale(.6)">{note}</g>
      </g>
      {star(125, 77, 8)}
      {star(232, 32, 7)}
      {star(73, 86, 5)}
      {star(290, 57, 5)}
      {Symbol ? (
        <g transform="translate(140 26) rotate(-8 40 40)">
          <Symbol
            size={80}
            style={{ width: 80, height: 80, strokeWidth: 1.55 }}
            color={d}
            fill={a}
          />
        </g>
      ) : i === 1 ? (
        <g>
          {Array.from({ length: 13 }, (_, j) => (
            <path
              key={j}
              d="M180 30v-10"
              stroke={b}
              strokeWidth="4"
              strokeLinecap="round"
              transform={"rotate(" + (j - 6) * 15 + " 180 81)"}
            />
          ))}
          <circle cx="180" cy="81" r="44" fill="#ffb331" />
          <path fill="#ffcf55" d="M138 70q42-64 84 0" />
          <path d="M0 101Q80 82 176 95T360 94V130H0" fill="#ea8741" />
          <path d="M0 119Q108 130 183 103T360 118V130H0" fill={c} />
          <path
            d="M190 60q9 -8 18 2 6 -12 16 -9M132 45q5 -3 10 3 2 -7 8 -6"
            fill="none"
            stroke={d}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      ) : i === 2 || i === 8 ? (
        <g transform="rotate(-16 180 70)">
          <circle
            cx="180"
            cy="31"
            r="10"
            stroke={d}
            fill="none"
            strokeWidth="6"
          />
          <circle cx="180" cy="97" r="11" fill={d} />
          <path
            d="M137 94C163 69 136 35 180 33C222 33 200 70 223 94"
            fill="#ffbe40"
          />
          <path d="M180 33Q217 34 203 89H179Q202 62 180 33" fill="#ef9135" />
          <path
            stroke="#fff1ab"
            strokeWidth="6"
            strokeLinecap="round"
            d="M161 64q0-13 10-19"
          />
          <rect x="134" y="87" width="92" height="12" rx="6" fill="#ffca59" />
          <path
            stroke={d}
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
            d="M132 58l-9-5m13-7-6-9m91 17 10-5m-15-6 7-10"
          />
        </g>
      ) : i === 3 ? (
        <g transform="rotate(10 180 64)">
          <path d="M140 47l74 -22v82l-74 -13" fill={d} />
          {Array.from({ length: 8 }, (_, j) => (
            <path
              key={j}
              stroke={b}
              strokeWidth="4"
              d={"M" + (152 + j * 7) + " " + (46 - j * 2) + "v" + (46 + j * 4)}
            />
          ))}
          <rect x="125" y="41" width="25" height="60" rx="6" fill={c} />
          <rect x="205" y="21" width="29" height="90" rx="6" fill={c} />
          {Array.from({ length: 11 }, (_, j) => (
            <g key={j}>
              <rect
                x="208"
                y={26 + j * 7.3}
                width="19"
                height="6.5"
                rx="1"
                fill="white"
              />
              {j % 4 !== 2 && (
                <rect x="207" y={30 + j * 7.3} width="10" height="4" fill={d} />
              )}
              {j < 6 && (
                <circle cx="138" cy={51 + 8 * j} r="2.4" fill="white" />
              )}
            </g>
          ))}
        </g>
      ) : i === 4 ? (
        <g>
          <path
            d="M131 73Q158 76 185 63L208 72C221 123 135 118 131 73"
            fill="#ffbe38"
          />
          <circle cx="193" cy="53" r="26" fill="#ffd24d" />
          <path d="M215 53l20 7-20 8" fill="#ed722c" />
          <circle cx="201" cy="47" r="3.6" fill="#3c3540" />
          <path fill="#ffe075" d="M147 73q41-10 38 7t-38-7" />
          <path
            d="M120 102h36m30 7h40m-85 6h25"
            stroke="white"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </g>
      ) : i === 5 ? (
        <g>
          {[157, 180, 203].map((x) => (
            <g key={x}>
              <path stroke={d} strokeWidth="7" d={"M" + x + " 61v-24"} />
              <path fill="#ff982e" d={"M" + x + " 12q-14 21 0 21t0-21"} />
            </g>
          ))}
          <rect x="133" y="56" width="94" height="52" rx="6" fill={c} />
          <path d="M133 89h94" stroke="#ffb95a" strokeWidth="7" />
          <path
            d="M130 67q0-17 12-17h76q13 0 12 17t-20 0q-10 19-20 0-10 19-20 0-10 19-20 0-20 18-20 0"
            fill="#fff8e4"
          />
          <rect x="121" y="104" width="118" height="7" rx="4" fill={d} />
        </g>
      ) : i === 7 || i === 10 ? (
        <g>
          {[135, 225, 180].map((x, j) => (
            <g
              transform={
                "translate(" + x + " 110) scale(" + (j === 2 ? 1 : 0.6) + ")"
              }
              key={j}
            >
              <path
                d="M0 -88L-24 -50H-15L-35 -22H-23L-46 6H46L23 -22H35L15 -50H24Z"
                fill={j === 2 ? d : c}
              />
              <path d="M0-88L-24-50H-15L-35-22H-23L-46 6H0" fill={b} />
              {star(0, -85, 14)}
              <circle cx="-10" cy="-35" r="4" fill="#ffd35c" />
              <circle cx="14" cy="-13" r="5" fill="#ff9670" />
            </g>
          ))}
        </g>
      ) : (
        <g fill={c} transform="translate(163 88) scale(2)">
          {note}
        </g>
      )}
    </svg>
  );
}
