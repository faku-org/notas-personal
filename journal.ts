#!/usr/bin/env bun
import { actualizarSiSePidio, crear, fecha, preguntar } from "./lib.ts";

actualizarSiSePidio("journal");

const ubicacion = await preguntar("Ubicacion");
const sentir = await preguntar("Como me senti");
const atencion = await preguntar("Que cosas me llamaron la atencion");
const hoy = fecha();

await crear(
  `AppleJournal/${fecha("yyyy")}`,
  hoy,
  `Journal ${hoy}`,
  {
    Fecha: hoy,
    Ubicacion: ubicacion,
    "Como me senti": sentir,
    "Que me llamo la atencion": atencion,
  },
  ["Entrada"],
);
