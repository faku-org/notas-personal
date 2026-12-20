#!/usr/bin/env bun
import { actualizarSiSePidio, crear, estructurar, fecha } from "./lib.ts";

actualizarSiSePidio("terapia");

const dia = fecha("dd-MM");
const secciones = (await estructurar())
  ? [
      "Tema principal",
      "Como llegue",
      "Como salgo",
      "Lo que se hablo",
      "Pensamientos o patrones detectados",
      "Acuerdos y tareas",
      "Para la proxima",
      "Notas libres",
    ]
  : [];

await crear(`Terapia/${fecha("yyyy")}`, dia, `Terapia ${dia}`, { Fecha: fecha() }, secciones);
