#!/usr/bin/env bun
import { actualizarSiSePidio, crear, estructurar, fecha, pedirNombre, preguntar } from "./lib.ts";

actualizarSiSePidio("idea");

const nombre = await pedirNombre("Nombre de la idea");
const categoria = await preguntar("Categoria (Negocio, PoC, productividad, historia, etc)");
const descripcion = await preguntar("Descripcion en 3 palabras");
const secciones = (await estructurar())
  ? ["De que trata", "Que busca resolver", "Otros campos"]
  : [];

await crear(
  `Ideas/${fecha("yyyy")}`,
  nombre,
  nombre,
  {
    Nombre: nombre,
    Fecha: fecha(),
    Categoria: categoria,
    Descripcion: descripcion,
    Relacionados: [],
  },
  secciones,
);
