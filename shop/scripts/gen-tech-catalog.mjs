// Builds the demo catalogue of the shop: minimalist SVG product cards (public/demo/products/*.svg)
// and src/demo/demo-data.json, the data the demo mode serves instead of an API.
// Edit the PRODUCTS list below and run:  node scripts/gen-tech-catalog.mjs
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const imgDir = fileURLToPath(new URL("public/demo/products/", root));
const dataFile = fileURLToPath(new URL("src/demo/demo-data.json", root));

const INK = "#111111";
const COLORS = {
  grafito: { body: "#2c2c30", dark: "#111111", line: "#111111" },
  blanco: { body: "#f6f6f7", dark: "#2c2c30", line: "#111111" },
  plata: { body: "#c9ccd1", dark: "#2c2c30", line: "#111111" },
  salvia: { body: "#a9c0b0", dark: "#2c2c30", line: "#111111" },
  azul: { body: "#8aa4ff", dark: "#2c2c30", line: "#111111" },
  arena: { body: "#dccfbf", dark: "#2c2c30", line: "#111111" },
};

const CATEGORIES = [
  { id: "c-audio", name: "Audio", code: "AUD" },
  { id: "c-ordenadores", name: "Ordenadores", code: "ORD" },
  { id: "c-moviles", name: "Móviles y tablets", code: "MOV" },
  { id: "c-foto", name: "Foto y vídeo", code: "FOT" },
  { id: "c-energia", name: "Energía", code: "ENE" },
  { id: "c-escritorio", name: "Escritorio", code: "ESC" },
];

// ---- drawings: 400x400, flat colours, no gradients ----
const S = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const body = (c) => `fill="${c.body}" ${S}`;
const dark = (c) => `fill="${c.dark}" ${S}`;

const DRAW = {
  headphones: (c) =>
    `<path d="M112 236V196a88 88 0 0 1 176 0v40" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>` +
    `<rect x="84" y="222" width="52" height="104" rx="26" ${body(c)}/><rect x="264" y="222" width="52" height="104" rx="26" ${body(c)}/>` +
    `<rect x="100" y="246" width="20" height="56" rx="10" ${dark(c)}/><rect x="280" y="246" width="20" height="56" rx="10" ${dark(c)}/>`,
  earbuds: (c) =>
    `<rect x="100" y="170" width="200" height="130" rx="48" ${body(c)}/><path d="M100 228h200" fill="none" ${S}/>` +
    `<circle cx="200" cy="264" r="7" ${dark(c)}/><rect x="170" y="190" width="60" height="10" rx="5" ${dark(c)}/>`,
  speaker: (c) =>
    `<rect x="130" y="80" width="140" height="240" rx="46" ${body(c)}/><circle cx="200" cy="220" r="56" ${dark(c)}/>` +
    `<circle cx="200" cy="220" r="18" fill="${c.body}" ${S}/><circle cx="200" cy="124" r="7" ${dark(c)}/>`,
  microphone: (c) =>
    `<rect x="160" y="72" width="80" height="140" rx="40" ${body(c)}/>` +
    [110, 140, 170].map((y) => `<path d="M172 ${y}h56" fill="none" ${S}/>`).join("") +
    `<path d="M128 180v12a72 72 0 0 0 144 0v-12" fill="none" ${S}/><path d="M200 264v46M150 312h100" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>`,
  keyboard: (c) => {
    const keys = [];
    for (let r = 0; r < 3; r++)
      for (let k = 0; k < 10; k++)
        keys.push(
          `<rect x="${78 + k * 24}" y="${160 + r * 26}" width="18" height="18" rx="4" ${dark(c)}/>`,
        );
    return (
      `<rect x="60" y="140" width="280" height="130" rx="18" ${body(c)}/>` +
      keys.join("") +
      `<rect x="120" y="238" width="160" height="18" rx="5" ${dark(c)}/>`
    );
  },
  mouse: (c) =>
    `<rect x="146" y="96" width="108" height="196" rx="54" ${body(c)}/><path d="M200 96v70M146 166h108" fill="none" ${S}/>` +
    `<rect x="193" y="120" width="14" height="30" rx="7" ${dark(c)}/>`,
  monitor: (c) =>
    `<rect x="64" y="92" width="272" height="176" rx="14" ${body(c)}/><rect x="78" y="106" width="244" height="148" rx="6" ${dark(c)}/>` +
    `<path d="M200 268v38" fill="none" stroke="${INK}" stroke-width="12"/><rect x="140" y="304" width="120" height="12" rx="6" ${body(c)}/>`,
  laptop: (c) =>
    `<rect x="94" y="104" width="212" height="148" rx="12" ${body(c)}/><rect x="106" y="116" width="188" height="124" rx="4" ${dark(c)}/>` +
    `<path d="M56 262h288l-14 30H70z" ${body(c)}/><path d="M172 262h56" fill="none" ${S}/>`,
  phone: (c) =>
    `<rect x="140" y="64" width="120" height="250" rx="28" ${body(c)}/><rect x="150" y="76" width="100" height="226" rx="18" ${dark(c)}/>` +
    `<circle cx="200" cy="90" r="4" fill="${c.body}"/>`,
  tablet: (c) =>
    `<rect x="84" y="86" width="232" height="218" rx="22" ${body(c)}/><rect x="98" y="100" width="204" height="190" rx="8" ${dark(c)}/>`,
  watch: (c) =>
    `<rect x="164" y="56" width="72" height="290" rx="22" ${dark(c)}/><rect x="136" y="136" width="128" height="128" rx="34" ${body(c)}/>` +
    `<rect x="150" y="150" width="100" height="100" rx="24" ${dark(c)}/><path d="M200 176v26l16 10" fill="none" stroke="${c.body}" stroke-width="5" stroke-linecap="round"/>` +
    `<rect x="264" y="180" width="8" height="24" rx="4" ${body(c)}/>`,
  camera: (c) =>
    `<rect x="66" y="132" width="268" height="156" rx="24" ${body(c)}/><rect x="136" y="106" width="76" height="34" rx="8" ${body(c)}/>` +
    `<circle cx="200" cy="212" r="62" ${dark(c)}/><circle cx="200" cy="212" r="40" fill="${c.body}" ${S}/><circle cx="200" cy="212" r="18" ${dark(c)}/>` +
    `<circle cx="302" cy="158" r="7" ${dark(c)}/>`,
  webcam: (c) =>
    `<rect x="170" y="268" width="60" height="44" rx="10" ${body(c)}/><rect x="146" y="304" width="108" height="14" rx="7" ${dark(c)}/>` +
    `<circle cx="200" cy="178" r="84" ${body(c)}/><circle cx="200" cy="178" r="46" ${dark(c)}/><circle cx="200" cy="178" r="16" fill="${c.body}" ${S}/>`,
  charger: (c) =>
    `<rect x="164" y="74" width="12" height="38" rx="3" ${dark(c)}/><rect x="224" y="74" width="12" height="38" rx="3" ${dark(c)}/>` +
    `<rect x="140" y="108" width="120" height="170" rx="22" ${body(c)}/><rect x="180" y="236" width="40" height="12" rx="6" ${dark(c)}/>`,
  powerbank: (c) =>
    `<rect x="124" y="76" width="152" height="248" rx="32" ${body(c)}/>` +
    [0, 1, 2, 3].map((i) => `<circle cx="${166 + i * 22}" cy="124" r="6" ${dark(c)}/>`).join("") +
    `<rect x="176" y="276" width="48" height="12" rx="6" ${dark(c)}/>`,
  ssd: (c) =>
    `<rect x="100" y="126" width="200" height="148" rx="22" ${body(c)}/><rect x="124" y="152" width="84" height="10" rx="5" ${dark(c)}/>` +
    `<rect x="124" y="176" width="52" height="10" rx="5" ${dark(c)}/><circle cx="268" cy="248" r="8" ${dark(c)}/>`,
  hub: (c) =>
    `<rect x="60" y="164" width="280" height="76" rx="24" ${body(c)}/>` +
    [0, 1, 2, 3]
      .map((i) => `<rect x="${92 + i * 54}" y="190" width="38" height="24" rx="6" ${dark(c)}/>`)
      .join(""),
  lamp: (c) =>
    `<rect x="130" y="300" width="130" height="16" rx="8" ${body(c)}/><path d="M196 300V196l76-84" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M252 92l64 52-44 28z" ${body(c)}/>`,
  stand: (c) =>
    `<path d="M104 310h192" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>` +
    `<path d="M120 310l60-118h110l-34 118" fill="none" ${S}/><path d="M156 180h160l18 22H138z" ${body(c)}/>`,
};

function svg(kind, colorway) {
  const c = COLORS[colorway];
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400" role="img">\n` +
    `<ellipse cx="200" cy="336" rx="96" ry="8" fill="#ececec"/>\n${DRAW[kind](c)}\n</svg>\n`
  );
}

// [category, kind, colorway, name, pvp (with 21% VAT), stock, description]
const PRODUCTS = [
  [
    "c-audio",
    "headphones",
    "grafito",
    "Auriculares Nimbo",
    189,
    14,
    "Auriculares inalámbricos con cancelación de ruido y 40 horas de batería.",
  ],
  [
    "c-audio",
    "headphones",
    "blanco",
    "Auriculares Nimbo Air",
    149,
    9,
    "Versión ligera, plegable, con micrófono de seis capas para llamadas claras.",
  ],
  [
    "c-audio",
    "earbuds",
    "blanco",
    "Buds Aura",
    99,
    25,
    "Auriculares intrauditivos con estuche de carga y resistencia al agua.",
  ],
  [
    "c-audio",
    "earbuds",
    "grafito",
    "Buds Aura Pro",
    139,
    0,
    "Cancelación de ruido adaptativa y audio espacial.",
  ],
  [
    "c-audio",
    "speaker",
    "salvia",
    "Altavoz Orbe",
    79,
    32,
    "Altavoz Bluetooth portátil de sonido 360° y 12 horas de autonomía.",
  ],
  [
    "c-audio",
    "speaker",
    "grafito",
    "Altavoz Orbe Max",
    129,
    11,
    "Graves profundos y emparejamiento estéreo con otro Orbe.",
  ],
  [
    "c-audio",
    "microphone",
    "plata",
    "Micrófono Voz",
    119,
    7,
    "Micrófono USB de condensador para podcasts y reuniones.",
  ],
  [
    "c-ordenadores",
    "laptop",
    "plata",
    "Portátil Ligero 14",
    1199,
    6,
    "Pantalla de 14 pulgadas, 16 GB de memoria y 1 kg de peso.",
  ],
  [
    "c-ordenadores",
    "laptop",
    "grafito",
    "Portátil Ligero 16",
    1499,
    4,
    "Pantalla de 16 pulgadas para trabajo creativo, 32 GB de memoria.",
  ],
  [
    "c-ordenadores",
    "monitor",
    "grafito",
    "Monitor Lienzo 27",
    349,
    12,
    "Panel QHD de 27 pulgadas con calibración de color de fábrica.",
  ],
  [
    "c-ordenadores",
    "monitor",
    "blanco",
    "Monitor Lienzo 32 4K",
    549,
    5,
    "Panel 4K de 32 pulgadas con conexión USB-C de 90 W.",
  ],
  [
    "c-ordenadores",
    "keyboard",
    "blanco",
    "Teclado Trazo",
    89,
    40,
    "Teclado mecánico compacto con interruptores silenciosos.",
  ],
  [
    "c-ordenadores",
    "keyboard",
    "grafito",
    "Teclado Trazo Full",
    109,
    18,
    "Formato completo, retroiluminación blanca y conexión triple.",
  ],
  [
    "c-ordenadores",
    "mouse",
    "grafito",
    "Ratón Pulso",
    59,
    50,
    "Ratón ergonómico de 8000 ppp con batería de tres meses.",
  ],
  [
    "c-ordenadores",
    "mouse",
    "blanco",
    "Ratón Pulso Mini",
    49,
    22,
    "Formato de viaje, silencioso y con dos modos de conexión.",
  ],
  [
    "c-moviles",
    "phone",
    "grafito",
    "Teléfono Norte 5",
    699,
    15,
    "Pantalla OLED de 6,3 pulgadas y cámara dual estabilizada.",
  ],
  [
    "c-moviles",
    "phone",
    "salvia",
    "Teléfono Norte 5 Lite",
    449,
    21,
    "Misma pantalla, procesador eficiente y dos días de batería.",
  ],
  [
    "c-moviles",
    "phone",
    "blanco",
    "Teléfono Norte Plus",
    899,
    0,
    "Pantalla de 6,9 pulgadas y carga rápida de 65 W.",
  ],
  [
    "c-moviles",
    "tablet",
    "plata",
    "Tablet Hoja 11",
    429,
    13,
    "Tablet de 11 pulgadas con lápiz magnético incluido.",
  ],
  [
    "c-moviles",
    "tablet",
    "grafito",
    "Tablet Hoja 13",
    649,
    8,
    "Pantalla de 13 pulgadas para dibujar, leer y trabajar.",
  ],
  [
    "c-moviles",
    "watch",
    "azul",
    "Reloj Pauta",
    229,
    17,
    "Reloj con GPS, pulsómetro y diez días de autonomía.",
  ],
  [
    "c-moviles",
    "watch",
    "grafito",
    "Reloj Pauta Titanio",
    349,
    5,
    "Caja de titanio y cristal de zafiro.",
  ],
  [
    "c-foto",
    "camera",
    "grafito",
    "Cámara Visor",
    899,
    6,
    "Sensor de 24 megapíxeles, vídeo 4K y estabilización de cinco ejes.",
  ],
  [
    "c-foto",
    "camera",
    "plata",
    "Cámara Visor Mini",
    599,
    9,
    "Compacta, con objetivo fijo luminoso y conexión inalámbrica.",
  ],
  [
    "c-foto",
    "webcam",
    "grafito",
    "Webcam Claro 4K",
    129,
    27,
    "Webcam 4K con enfoque automático y cubierta de privacidad.",
  ],
  [
    "c-foto",
    "webcam",
    "blanco",
    "Webcam Claro HD",
    69,
    35,
    "Imagen Full HD y micrófono doble para videollamadas.",
  ],
  [
    "c-energia",
    "charger",
    "blanco",
    "Cargador Rayo 65",
    45,
    60,
    "Cargador GaN de 65 W con dos puertos USB-C.",
  ],
  [
    "c-energia",
    "charger",
    "grafito",
    "Cargador Rayo 140",
    85,
    14,
    "Hasta 140 W para portátiles exigentes, tamaño de bolsillo.",
  ],
  [
    "c-energia",
    "powerbank",
    "arena",
    "Batería Reserva 20K",
    59,
    28,
    "Batería externa de 20.000 mAh con carga rápida de 30 W.",
  ],
  [
    "c-energia",
    "powerbank",
    "grafito",
    "Batería Reserva 10K",
    39,
    0,
    "Delgada y ligera, 10.000 mAh, puerto USB-C bidireccional.",
  ],
  [
    "c-escritorio",
    "ssd",
    "plata",
    "Disco Bloque 1 TB",
    99,
    33,
    "SSD externo de 1 TB, 1000 MB/s y carcasa de aluminio.",
  ],
  [
    "c-escritorio",
    "ssd",
    "grafito",
    "Disco Bloque 2 TB",
    169,
    16,
    "SSD externo de 2 TB con cifrado por hardware.",
  ],
  [
    "c-escritorio",
    "hub",
    "plata",
    "Hub Nexo 7 en 1",
    69,
    24,
    "HDMI 4K, lector de tarjetas, USB-A y carga pasante de 100 W.",
  ],
  [
    "c-escritorio",
    "hub",
    "grafito",
    "Hub Nexo Dock",
    189,
    8,
    "Base con doble pantalla, Ethernet y carga de 96 W.",
  ],
  [
    "c-escritorio",
    "lamp",
    "blanco",
    "Lámpara Haz",
    79,
    19,
    "Lámpara de escritorio LED con temperatura de color regulable.",
  ],
  [
    "c-escritorio",
    "stand",
    "plata",
    "Soporte Alto",
    49,
    29,
    "Soporte de aluminio plegable para portátil, regulable en altura.",
  ],
];

rmSync(imgDir, { recursive: true, force: true });
mkdirSync(imgDir, { recursive: true });

const catName = new Map(CATEGORIES.map((c) => [c.id, c.name]));
const catCode = new Map(CATEGORIES.map((c) => [c.id, c.code]));
const counters = new Map();
const slug = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const products = PRODUCTS.map(([categoryId, kind, colorway, title, pvp, stock, description], i) => {
  const n = (counters.get(categoryId) ?? 0) + 1;
  counters.set(categoryId, n);
  const file = `${slug(title)}.svg`;
  writeFileSync(`${imgDir}${file}`, svg(kind, colorway));
  const img = `demo/products/${file}`;
  return {
    id: `p-${String(i + 1).padStart(3, "0")}`,
    categoryId,
    categoryName: catName.get(categoryId),
    title,
    description,
    sku: `ECS-${catCode.get(categoryId)}-${String(n).padStart(3, "0")}`,
    basePrice: Math.round((pvp / 1.21) * 100) / 100,
    taxRate: 21,
    stock,
    imgURL: img,
    images: [img],
  };
});

writeFileSync(
  dataFile,
  JSON.stringify(
    { categories: CATEGORIES.map(({ id, name }) => ({ id, name })), products },
    null,
    2,
  ) + "\n",
);
console.log(
  `categorías: ${CATEGORIES.length}, productos: ${products.length}, fichas SVG: ${products.length}`,
);
