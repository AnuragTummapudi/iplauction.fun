// Hand-lettered display capitals. Widths are in the same units as the 96-unit cap height.
const letters = {
  I: [22, 'M0 0H22V96H0Z'],
  P: [58, 'M0 0H44L58 14V51L44 65H22V96H0ZM22 18V47H34L37 44V21L34 18Z'],
  L: [50, 'M0 0H22V77H50V96H0Z'],
  A: [66, 'M0 96L17 0H49L66 96H43L41 79H24L22 96ZM27 61H39L33 17Z'],
  U: [60, 'M0 0H22V74L25 77H35L38 74V0H60V82L46 96H14L0 82Z'],
  C: [59, 'M14 0H45L59 14V37H37V22L34 19H25L22 22V74L25 77H34L37 74V58H59V82L45 96H14L0 82V14Z'],
  T: [56, 'M0 0H56V19H39V96H17V19H0Z'],
  O: [60, 'M14 0H46L60 14V82L46 96H14L0 82V14ZM25 19L22 22V74L25 77H35L38 74V22L35 19Z'],
  N: [64, 'M0 0H22L44 53V0H64V96H43L20 42V96H0Z'],
  E: [52, 'M0 0H52V19H22V38H48V56H22V77H52V96H0Z'],
  G: [61, 'M14 0H47L61 14V32H39V22L36 19H25L22 22V74L25 77H36L39 74V58H30V41H61V82L47 96H14L0 82V14Z'],
  M: [78, 'M0 0H28L39 50L50 0H78V96H58V38L46 96H32L20 38V96H0Z'],
  ' ': [16, ''],
};

function Line({ text, y, color }) {
  let width = 0;
  const paths = [...text].map((letter, index) => {
    const [advance, d] = letters[letter];
    const x = width;
    width += advance + 7;
    return d && <path key={index} transform={`translate(${x})`} d={d} />;
  });
  return (
    <g transform={`translate(16 ${y}) skewX(-9) scale(${600 / (width - 7)} 1)`} fill={color} fillRule="evenodd">
      {paths}
    </g>
  );
}

export default function AuctionTitle() {
  return (
    <svg viewBox="0 0 618 234" aria-hidden="true">
      <Line text="IPL AUCTION" y={0} color="#fff8e8" />
      <Line text="ONLINE GAME" y={106} color="#ff7044" />
      <path fill="#ffbb37" d="M1 225Q244 200 598 216Q278 214 0 233Z" />
      <path fill="#ff7044" d="M102 231Q245 215 472 219Q274 221 102 231Z" />
    </svg>
  );
}
