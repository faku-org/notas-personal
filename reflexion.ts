#!/usr/bin/env bun
import { actualizarSiSePidio, crear, estructurar, fecha, pedirNombre, preguntar } from "./lib.ts";

actualizarSiSePidio("reflexion");

const titulo = await pedirNombre("Titulo de la reflexion");
const tema = await preguntar("Tema (de que trata)");
const secciones = (await estructurar())
  ? ["Disparador", "Que pienso", "Que cambiaria", "Preguntas abiertas", "Desarrollo"]
  : [];

await crear(
  `Reflexiones/${fecha("yyyy")}`,
  titulo,
  titulo,
  { Titulo: titulo, Fecha: fecha(), Tema: tema },
  secciones,
);
