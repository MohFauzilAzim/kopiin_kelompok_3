import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = fs.readFileSync(path.join(root, "database.sql"), "utf8");

const postgresSql = source
  .replace(/^\s*DROP DATABASE IF EXISTS[^\r\n]*\r?\n/gim, "")
  .replace(/^\s*CREATE DATABASE[^\r\n]*\r?\n/gim, "")
  .replace(/^\s*USE\s+[^\r\n]*\r?\n/gim, "")
  .replace(/^\s*SET NAMES[^\r\n]*\r?\n/gim, "")
  .replace(/`/g, "")
  .replace(/MEDIUMTEXT/gi, "TEXT")
  .replace(/DATETIME\(3\)/gi, "TIMESTAMP(3)")
  .replace(/\s+ON UPDATE CURRENT_TIMESTAMP\(3\)/gi, "")
  .replace(/\)\s*ENGINE=InnoDB\s*;/gi, ");");

const header = `-- KOPIIN POS - PostgreSQL untuk Supabase.\n-- Jalankan seluruh file ini di Supabase Dashboard > SQL Editor.\n-- File ini dibuat dari database.sql; data demo dan hash password tetap dipertahankan.\n\n`;
fs.writeFileSync(path.join(root, "supabase.sql"), header + postgresSql, "utf8");
console.log("supabase.sql berhasil dibuat.");
