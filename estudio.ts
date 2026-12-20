#!/usr/bin/env bun
import {
  actualizarSiSePidio,
  capital,
  crear,
  elegir,
  estructurar,
  fecha,
  pedirNombre,
  preguntar,
} from "./lib.ts";

actualizarSiSePidio("estudio");

const nombre = await pedirNombre("Nombre de la nota");
const materia = capital(await pedirNombre("Materia/Tema (agrupa las notas)"));
const parcial = (await elegir("Es para un parcial?", ["no", "si"])) === 1;
const necesario = (await elegir("Se sabe que hay que estudiarlo?", ["si", "no"])) === 0;
const para = await preguntar("Para que (parcial, final, trabajo, curiosidad, etc)");
const objetivo = await preguntar("Que busco aprender");
const tags = (await preguntar("Tags (separados por coma)"))
  .split(",")
  .map((t) => t.trim())
  .filter(Boolean);
const secciones = (await estructurar())
  ? ["Conceptos clave", "Resumen", "Ejemplos", "Dudas", "Preguntas de repaso"]
  : [];

await crear(
  `Estudio/${materia}`,
  nombre,
  nombre,
  {
    Nombre: nombre,
    Fecha: fecha(),
    Materia: materia,
    Parcial: parcial ? "si" : "no",
    Necesario: necesario ? "si" : "no",
    Para: para,
    Objetivo: objetivo,
    Tags: tags,
  },
  secciones,
);
