/** Wordmark provisório "Maturarte", até o logo oficial chegar. Desenho do protótipo V2. */
const LETRAS_INICIO = [
  "M30 12h13v288h-13z",
  "M0 12h66v13h-66z",
  "M2 287h70v13h-70z",
  "M30 12h62l82 196 78-196h20l-104 262h-14z",
  "M252 12h52v288h-52z",
  "M252 12h78v13h-78z",
  "M226 287h104v13h-104z",
  "M346 200a88 104 0 1 1 176 0a88 104 0 1 1 -176 0zM400 200a40 91 0 1 0 80 0a40 91 0 1 0 -80 0z",
  "M472 100h50v158c0 18 6 28 22 29v13h-40c-22 0-32-14-32-36z",
  "M580 44c22-4 36-14 50-30v226c0 30 8 46 24 46 10 0 17-6 22-16l9 6c-9 18-25 28-49 28-38 0-56-20-56-58z",
  "M552 100h120v13h-120z",
  "M688 100h66v124c0 38 8 60 32 60 20 0 34-18 40-44l4 8c-8 34-30 56-64 56-44 0-62-28-62-72V113h-16z",
  "M810 100h66v187h22v13h-72V113h-16z",
  "M910 100h66v187h22v13H910v-13h16V113H910z",
  "M972 178c6-48 30-82 60-82v13c-26 2-46 30-54 78z",
  "M1002 124a28 28 0 1 1 56 0a28 28 0 1 1 -56 0z",
];

/** "arte", desenhado a partir de x = 1086 (com a mancha, o bloco é deslocado 20 para a esquerda). */
const LETRAS_ARTE = [
  "M1106 200a88 104 0 1 1 176 0a88 104 0 1 1 -176 0zM1160 200a40 91 0 1 0 80 0a40 91 0 1 0 -80 0z",
  "M1232 100h50v158c0 18 6 28 22 29v13h-40c-22 0-32-14-32-36z",
  "M1314 100h66v187h22v13H1314v-13h16V113H1314z",
  "M1376 178c6-48 30-82 60-82v13c-26 2-46 30-54 78z",
  "M1406 124a28 28 0 1 1 56 0a28 28 0 1 1 -56 0z",
  "M1502 44c22-4 36-14 50-30v226c0 30 8 46 24 46 10 0 17-6 22-16l9 6c-9 18-25 28-49 28-38 0-56-20-56-58z",
  "M1474 100h120v13h-120z",
  "M1780 196H1657v12c0 48 20 79 56 79 28 0 46-14 57-38l11 5c-13 32-39 50-77 50C1646 304 1608 262 1608 200S1644 96 1700 96c52 0 80 36 80 100zM1657 183h74c0-48-8-74-33-74-27 0-40 26-41 74z",
];

const MANCHA =
  "M1082.9,205C1082 176.7 1079.9 145.5 1088.3 120C1096.7 94.5 1111 61.7 1133.2 52C1155.4 42.3 1192.1 66 1221.6 62C1251.1 58 1278.3 30.7 1310 28C1341.7 25.3 1378 53.7 1412 46C1446 38.3 1478.9 -10.7 1514 -18C1549.1 -25.3 1591.1 -7.7 1622.8 2C1654.5 11.7 1676.1 34.7 1704.4 40C1732.7 45.3 1770.7 20.7 1792.8 34C1814.9 47.3 1832.5 92.3 1837 120C1841.5 147.7 1818.9 173.3 1820 200C1821.1 226.7 1849.5 255 1843.8 280C1838.1 305 1811.5 340.3 1786 350C1760.5 359.7 1722.5 335.3 1690.8 338C1659.1 340.7 1630.7 365.3 1595.6 366C1560.5 366.7 1518.5 342.7 1480 342C1441.5 341.3 1404.1 362.3 1364.4 362C1324.7 361.7 1279.4 340.7 1242 340C1204.6 339.3 1164.7 366.3 1140 358C1115.3 349.7 1103.3 315.5 1093.8 290C1084.2 264.5 1083.8 233.3 1082.9 205zM1853.2 70a11 12 0 1 1 22 0a11 12 0 1 1 -22 0zM1841.2 6a6 6 0 1 1 12 0a6 6 0 1 1 -12 0zM1288.4 396a8 8 0 1 1 16 0a8 8 0 1 1 -16 0z";

const Letras = ({ caminhos }: { caminhos: string[] }) => caminhos.map((d) => <path key={d} fill="#1A1A1A" d={d} />);

/** Com a mancha amarela atrás de "arte" (cabeçalho). */
export function LogoComMancha() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -34 1874.6 448" aria-hidden="true" focusable="false">
      <path fill="#D4D13D" transform="translate(-20 0)" d={MANCHA} />
      <Letras caminhos={LETRAS_INICIO} />
      <g transform="translate(-20 0)">
        <Letras caminhos={LETRAS_ARTE} />
      </g>
    </svg>
  );
}

/** Só as letras, na largura toda (rodapé). */
export function LogoSemMancha() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 0 1770 312" aria-hidden="true" focusable="false">
      <Letras caminhos={LETRAS_INICIO} />
      <g transform="translate(-40 0)">
        <Letras caminhos={LETRAS_ARTE} />
      </g>
    </svg>
  );
}
