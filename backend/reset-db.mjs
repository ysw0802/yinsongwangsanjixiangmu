/* ============================================================
   数据库重置脚本：删除本地 app.db 后重新建表并导入种子数据
   用法：npm run db:reset
   作者：24001010802 尹松旺
   时间：2026-11-30
   ============================================================ */
import { existsSync, unlinkSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbFile = path.join(__dirname, 'app.db');
if (existsSync(dbFile)) unlinkSync(dbFile);

const { yswInitDb } = await import('./db.mjs');
yswInitDb();
console.log('[db:reset] 数据库已重建：backend/app.db');
