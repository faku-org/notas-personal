import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { selfUpdate } from "./self-update.ts";

// NOTAS_RAIZ permite probar sin tocar la carpeta real.
export const RAIZ = process.env.NOTAS_RAIZ ?? join(homedir(), "Documents", "Vaults", "Personal");

// Si el comando se invoca con --update, actualiza la copia global instalada y sale.
export function actualizarSiSePidio(nombre: string): void {
  if (process.argv.includes("--update")) process.exit(selfUpdate(import.meta.dir, nombre));
}

export function fecha(formato: "yyyy" | "dd-MM" | "yyyy-MM-dd" = "yyyy-MM-dd"): string {
  const hoy = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const yyyy = String(hoy.getFullYear());
  const MM = pad(hoy.getMonth() + 1);
  const dd = pad(hoy.getDate());
  if (formato === "yyyy") return yyyy;
  if (formato === "dd-MM") return `${dd}-${MM}`;
  return `${yyyy}-${MM}-${dd}`;
}

// Una sola interfaz y una cola de lineas: si stdin viene redirigido, readline emite todas las lineas
// de golpe y las que llegan antes de una pregunta se perderian.
const rl = createInterface({ input: process.stdin, output: process.stdout });
const pendientes: string[] = [];
let siguiente: ((linea: string) => void) | undefined;

rl.on("line", (linea) => {
  if (siguiente) {
    const resolver = siguiente;
    siguiente = undefined;
    resolver(linea);
  } else {
    pendientes.push(linea);
  }
});

export function preguntar(texto: string): Promise<string> {
  if (pendientes.length > 0) return Promise.resolve(pendientes.shift()!.trim());
  rl.setPrompt(`${texto}: `);
  rl.prompt();
  return new Promise((resolver) => {
    siguiente = (linea) => resolver(linea.trim());
  });
}

// Quita los caracteres que Windows no permite en nombres de archivo.
export async function pedirNombre(texto: string): Promise<string> {
  const limpio = (await preguntar(texto)).replace(/[<>:"/\\|?*\x00-\x1f]/g, "");
  if (!limpio) throw new Error("Nombre vacio");
  return limpio;
}

// Minusculas y espacios a "_" (nombres de archivo y claves de metadatos).
export function normalizar(texto: string): string {
  return texto.trim().toLowerCase().replace(/\s+/g, "_");
}

// Primera letra de cada palabra en mayuscula; el resto queda como se escribio ("MyBooks" se mantiene).
export function capital(texto: string): string {
  return texto.replace(/(^|\s)(\S)/g, (_, sep: string, c: string) => sep + c.toUpperCase());
}

// Escribe en RAIZ/<destino>/<base>.md sin pisar archivos existentes (agrega -2, -3...).
function escribir(destino: string, base: string, texto: string): string {
  const dir = join(RAIZ, destino);
  mkdirSync(dir, { recursive: true });

  const archivo = normalizar(base);
  let ruta = join(dir, `${archivo}.md`);
  for (let n = 2; existsSync(ruta); n++) {
    ruta = join(dir, `${archivo}-${n}.md`);
  }

  writeFileSync(ruta, texto);
  return ruta;
}

// Enter elige la primera opcion; cualquier otra se elige por su inicial.
export async function elegir(texto: string, opciones: string[]): Promise<number> {
  const iniciales = opciones.map((o) => o[0]!.toLowerCase());
  const etiqueta = iniciales.map((c, i) => (i === 0 ? c.toUpperCase() : c)).join("/");
  for (;;) {
    const r = (await preguntar(`${texto} (${etiqueta})`)).toLowerCase();
    if (!r) return 0;
    const n = iniciales.indexOf(r[0]!);
    if (n >= 0) return n;
  }
}

// Informa la ruta, ofrece abrirla en VSCode y cierra stdin.
async function finalizar(ruta: string): Promise<void> {
  console.log(`Creado: ${ruta}`);
  if ((await elegir("Abrir en VSCode?", ["si", "no"])) === 0) {
    spawn("code", [`"${ruta}"`], { shell: true, detached: true, stdio: "ignore" }).unref();
  }
  rl.close();
}

export type Meta = Record<string, string | string[]>;

// Valores como strings YAML validos (comillas, ":" y acentos); fechas y listas sin tratar aparte.
function yaml(valor: string | string[]): string {
  if (Array.isArray(valor)) return `[${valor.map((v) => JSON.stringify(v)).join(", ")}]`;
  return /^\d{4}-\d{2}-\d{2}$/.test(valor) ? valor : JSON.stringify(valor);
}

// Pregunta si escribir rapido (solo metadatos y titulo) o estructurar (con todas las secciones).
export async function estructurar(): Promise<boolean> {
  return (await elegir("Modo: rapido o estructurado", ["rapido", "estructurado"])) === 1;
}

// Metadatos arriba, "# titulo" y, si se pasan, una seccion "## ..." por cada elemento de secciones.
export async function crear(
  destino: string,
  base: string,
  titulo: string,
  meta: Meta,
  secciones: string[] = [],
  contenido = "",
): Promise<void> {
  const cabecera = [
    "---",
    ...Object.entries(meta).map(([k, v]) => `${normalizar(k)}: ${yaml(v)}`),
    "---",
  ].join("\n");
  const cuerpo = [secciones.map((s) => `## ${capital(s)}\n`).join("\n"), contenido]
    .filter(Boolean)
    .join("\n");
  const texto = `${cabecera}\n\n# ${capital(titulo)}\n${cuerpo ? `\n${cuerpo}` : ""}`;
  await finalizar(escribir(destino, base, texto));
}
