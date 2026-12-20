#!/usr/bin/env bun
import { crear, estructurar, fecha, pedirNombre, preguntar } from "./lib.ts";

const titulo = await pedirNombre("Titulo");
const area = await preguntar("Area (Salud, relaciones, habitos, objetivos, etc)");
const estado = await preguntar("Estado (como esta esto hoy)");
const tags = (await preguntar("Tags (separados por coma)"))
  .split(",")
  .map((t) => t.trim())
  .filter(Boolean);
const secciones = (await estructurar()) ? ["Contenido"] : [];

await crear(`Yo/${fecha("yyyy")}`, titulo, titulo, { Titulo: titulo, Fecha: fecha(), Area: area, Estado: estado, Tags: tags }, secciones);
