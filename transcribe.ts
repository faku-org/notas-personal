#!/usr/bin/env bun
// transcribe <ruta> [--model phonon|canary|fluid] | transcribe --update
// Mueve el audio a Documents\Audios, lo transcribe con el STT local de VoiceTalk y crea la nota en
// <vault>/Transcripciones/<yyyy>/.
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  unlinkSync,
} from "node:fs";
import { homedir, tmpdir } from "node:os";
import { basename, dirname, extname, join, resolve } from "node:path";
import { actualizarSiSePidio, crear, fecha } from "./lib.ts";

actualizarSiSePidio("transcribe");

const AUDIOS = process.env.AUDIOS_DIR ?? join(homedir(), "Documents", "Audios");
const VOICE = process.env.VT_VOICE_DIR ?? "E:\\Proyectos\\faku-org\\VoiceTalk\\voice";
const SCRIPT = process.env.TRANSCRIBE_PY ?? "E:\\Proyectos\\_tools\\transcribe\\transcribe.py";
const UV = process.env.UV_BIN ?? "uv";

const args = process.argv.slice(2);
const iModelo = args.indexOf("--model");
const modelo = iModelo >= 0 ? args.splice(iModelo, 2)[1] : "phonon";
const entrada = args[0];
if (!entrada || !modelo) {
  console.error("Uso: transcribe <ruta> [--model phonon|canary|fluid]");
  process.exit(1);
}
const origen = resolve(entrada);
if (!existsSync(origen)) {
  console.error(`No existe: ${origen}`);
  process.exit(1);
}

// Mueve a AUDIOS sin pisar (agrega -2, -3...). Si ya esta ahi, no lo toca. Entre discos copia y borra.
function mover(ruta: string): string {
  if (resolve(dirname(ruta)).toLowerCase() === resolve(AUDIOS).toLowerCase()) return ruta;
  mkdirSync(AUDIOS, { recursive: true });
  const ext = extname(ruta);
  const base = basename(ruta, ext);
  let destino = join(AUDIOS, `${base}${ext}`);
  for (let n = 2; existsSync(destino); n++) destino = join(AUDIOS, `${base}-${n}${ext}`);
  try {
    renameSync(ruta, destino);
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== "EXDEV") throw e;
    copyFileSync(ruta, destino);
    unlinkSync(ruta);
  }
  return destino;
}

const audio = mover(origen);
console.log(`Audio: ${audio}`);

const tmp = mkdtempSync(join(tmpdir(), "transcribe-"));
try {
  const proc = Bun.spawnSync(
    [
      UV,
      "run",
      "--quiet",
      "--project",
      VOICE,
      "python",
      SCRIPT,
      audio,
      "--model",
      modelo,
      "--out",
      tmp,
    ],
    {
      stdout: "inherit",
      stderr: "inherit",
    },
  );
  if (proc.exitCode !== 0) {
    console.error(`Fallo la transcripcion (exit ${proc.exitCode}). El audio quedo en ${audio}`);
    process.exit(1);
  }
  const nombre = basename(audio, extname(audio));
  const texto = readFileSync(join(tmp, `${nombre}.txt`), "utf8").trim();
  const parrafos = texto.split(/\r?\n/).filter(Boolean).join("\n\n");

  await crear(
    `Transcripciones/${fecha("yyyy")}`,
    nombre,
    nombre,
    { Titulo: nombre, Fecha: fecha(), Audio: audio, Modelo: modelo, Tags: ["transcripcion"] },
    [],
    `## Transcripcion\n\n${parrafos}\n`,
  );
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
