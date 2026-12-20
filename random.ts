#!/usr/bin/env bun
import { crear, fecha, pedirNombre, preguntar } from "./lib.ts";

const titulo = await pedirNombre("Titulo");
const descripcion = await preguntar("Descripcion en 3 palabras");

await crear("Random Sin importancia", titulo, titulo, { Titulo: titulo, Fecha: fecha(), Descripcion: descripcion });
