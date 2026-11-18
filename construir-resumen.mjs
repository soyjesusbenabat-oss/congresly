/**
 * Genera descargas/congresly-resumen-funcional.pdf a partir de fuente/resumen-funcional.html
 * y pone su número de páginas en textos/es.json (descarga.detalle). Después hay que ejecutar construir.mjs.
 * Usa el Playwright instalado en la plataforma: PLAYWRIGHT_DE=/ruta/a/package.json para cambiarlo.
 */
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const require = createRequire(process.env.PLAYWRIGHT_DE || "/Users/jesus/Plataforma Privada/package.json");
const { chromium } = require("playwright");

const SALIDA = "descargas/congresly-resumen-funcional.pdf";
mkdirSync("descargas", { recursive: true });

const navegador = await chromium.launch();
const pagina = await navegador.newPage();
await pagina.goto("file://" + resolve("fuente/resumen-funcional.html"), { waitUntil: "networkidle" });
await pagina.evaluate(() => document.fonts.ready);
const pdf = await pagina.pdf({ format: "A4", printBackground: true, preferCSSPageSize: true });
await navegador.close();
writeFileSync(SALIDA, pdf);

// Número de páginas: cuenta los objetos /Type /Page del PDF
const paginas = (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;
const ruta = "textos/es.json";
const textos = JSON.parse(readFileSync(ruta, "utf8"));
textos.descarga.detalle = `PDF · ${paginas} páginas`;
writeFileSync(ruta, JSON.stringify(textos, null, 2) + "\n");
console.log(`${SALIDA}: ${paginas} páginas, ${Math.round(pdf.length / 1024)} KB`);
