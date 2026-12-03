// Opslag in IndexedDB via kern/store.js. Alles blijft op het apparaat; er gaat niets naar een server.
import { maakDB, basisStores, maakKV } from "./kern/store.js";
export const DB_NAAM = "slaap";
export const DB = maakDB(DB_NAAM, 1, (d, oud) => { if (oud < 1) basisStores(d); });
export const { kvGet, kvSet } = maakKV(DB);
