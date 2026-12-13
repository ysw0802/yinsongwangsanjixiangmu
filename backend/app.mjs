/* ============================================================
   Express 应用入口：cors + 静态托管 + /api 路由 + 8802 端口
   姓名：尹松旺 | 学号：24001010802 | 时间：2026-12-10 |
   大模型：DeepSeek-V4.1-Flash
   ============================================================ */
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { yswInitDatabase } from './config/db.mjs';
import yswRouter from './routes/index.routes.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const YSW_ROOT = path.resolve(__dirname, '..');
const YSW_FRONTEND = path.join(YSW_ROOT, 'frontend');
const YSW_PORT = Number(process.env.PORT || 8802);

const yswApp = express();

/* 1. 中间件：开放跨域（仅课程作业使用） + JSON 解析 */
yswApp.use(cors());
yswApp.use(express.json({ limit: '1mb' }));

/* 2. 接口路由：统一 /api 前缀 */
yswApp.use('/api', yswRouter);

/* 3. 前端静态资源 */
yswApp.use(express.static(YSW_FRONTEND));

/* 4. 未匹配的接口返回统一 JSON */
yswApp.use('/api', (req, res) => {
  res.status(404).json({ code: 404, msg: '接口不存在', data: null });
});

/* 5. 其余路径回退到首页（单页式体验） */
yswApp.get('*', (req, res) => {
  res.sendFile(path.join(YSW_FRONTEND, 'index.html'));
});

/* 6. 全局错误处理 */
yswApp.use((err, req, res, next) => {
  console.error('[server]', err);
  if (res.headersSent) return next(err);
  res.status(500).json({ code: 500, msg: err.message || '服务器内部错误', data: null });
});

/* 7. 启动：先初始化数据库，再监听端口 */
yswInitDatabase()
  .then(() => {
    yswApp.listen(YSW_PORT, () => {
      console.log(`[server] 求职直聘已启动：http://localhost:${YSW_PORT}`);
      console.log(`[server] 后台管理：http://localhost:${YSW_PORT}/admin.html（管理员 13800000000 / admin123）`);
      console.log(`[server] 数据库：MySQL ${process.env.DB_HOST || '127.0.0.1'}/${process.env.DB_NAME || 'recruit_db'}`);
    });
  })
  .catch((err) => {
    console.error('[db] 数据库初始化失败：', err.message);
    process.exit(1);
  });
