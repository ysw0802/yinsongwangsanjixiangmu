/* ============================================================
   数据库导出脚本：把当前 SQLite 结构与测试数据导出为 .sql
   用法：npm run db:export
   输出：项目根目录 / 24001010802-ysw.sql
   作者：24001010802 尹松旺
   时间：2026-11-30
   ============================================================ */
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { yswDb, yswInitDb } from './db.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

yswInitDb();

function yswSqlValue(v) {
  if (v === null || v === undefined) return 'NULL';
  if (typeof v === 'number') return String(v);
  return `'${String(v).replace(/'/g, "''")}'`;
}

const tables = yswDb.prepare(`
  SELECT name, sql FROM sqlite_master
  WHERE type = 'table' AND name NOT LIKE 'sqlite_%'
    AND name NOT IN ('tokens', 'ysw_tokens')
  ORDER BY name
`).all();

let out = `-- 求职直聘 数据库导出
-- 作者：24001010802 尹松旺
-- 导出时间：${new Date().toISOString()}
-- 说明：按顺序执行可重建数据库并写入测试数据（tokens 为运行时登录令牌，不导出）
PRAGMA foreign_keys = OFF;

`;

for (const t of tables) {
  out += `-- ---------- 表：${t.name} ----------\n`;
  out += `DROP TABLE IF EXISTS ${t.name};\n${t.sql};\n\n`;
  const rows = yswDb.prepare(`SELECT * FROM ${t.name}`).all();
  for (const row of rows) {
    const cols = Object.keys(row);
    const vals = cols.map(c => yswSqlValue(row[c])).join(', ');
    out += `INSERT INTO ${t.name} (${cols.join(', ')}) VALUES (${vals});\n`;
  }
  out += '\n';
}

const file = path.join(ROOT, '24001010802-ysw.sql');
writeFileSync(file, out, 'utf8');
console.log(`[db:export] 已导出 ${tables.length} 张表：${file}`);
