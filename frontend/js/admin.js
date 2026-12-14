/* ============================================================
   后台管理页逻辑：管理员鉴权、仪表盘（接口数据驱动）、
   职位 / 公司 / 用户 三实体 CRUD、搜索与分页
   项目：高级网页设计I 三级项目 · 求职直聘
   姓名：尹松旺 | 学号：24001010802
   时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
   ============================================================ */

const yswAdminState = { view: 'dash', entity: 'jobs', page: 1, size: 5, keyword: '', total: 0, list: [] };
let yswCompaniesCache = [];
let yswAdminCloudMode = false; /* 接口不可用、已切换为 Supabase 云端只读时为 true */

const YSW_ENTITY_META = {
  jobs: {
    title: '职位数据管理', desc: '支持搜索、分页、新增、编辑与删除 · 数据写入 MySQL',
    add: '新增职位', search: '搜索职位 / 公司 / 城市',
    head: ['职位', '薪资', '城市', '状态', '操作']
  },
  companies: {
    title: '公司数据管理', desc: '维护入驻企业信息 · 与前台公司列表联动',
    add: '新增公司', search: '搜索公司 / 行业 / 城市',
    head: ['公司', '行业', '城市', '操作']
  },
  users: {
    title: '用户数据管理', desc: '查看注册用户 · 支持角色与资料维护',
    add: '新增用户', search: '搜索昵称 / 手机号 / 意向',
    head: ['用户', '手机号', '角色', '操作']
  },
  resumes: {
    title: '简历管理', desc: '查看求职者简历 · 支持搜索、状态流转与删除',
    add: '新增简历', search: '搜索姓名 / 意向 / 手机号',
    head: ['姓名', '求职意向', '状态', '操作']
  }
};

/* ---------- 1. 鉴权与退出 ---------- */
function yswAdminGuard() {
  if (!yswIsLoggedIn()) {
    /* 管理员入口不在用户界面暴露：直接访问 admin.html 才进入管理员登录 */
    location.href = 'login.html?mode=admin';
    return false;
  }
  const user = yswGetUser() || {};
  if (user.role !== 'admin') {
    yswClearAuth();
    yswToast('当前账号无后台权限，请使用管理员账号登录');
    setTimeout(() => { location.href = 'login.html?mode=admin'; }, 700);
    return false;
  }
  return true;
}

function yswInitAdminHeader() {
  document.getElementById('ysw_admin_logout').addEventListener('click', async () => {
    try { await yswApiRequest('/auth/logout', { method: 'POST', redirectOn401: false }); } catch (e) { /* 忽略 */ }
    yswClearAuth();
    yswToast('已退出登录');
    setTimeout(() => { location.href = 'login.html'; }, 500);
  });
}

/* ---------- 2. 页内导航 ---------- */
function yswInitAdminNav() {
  document.querySelector('.ysw-admin-nav').addEventListener('click', (e) => {
    const item = e.target.closest('.ysw-admin-nav__item');
    if (!item) return;
    document.querySelectorAll('.ysw-admin-nav__item').forEach(el => el.classList.remove('ysw-admin-nav__item--active'));
    item.classList.add('ysw-admin-nav__item--active');
    const view = item.dataset.view;
    yswAdminState.view = view;
    document.getElementById('ysw_view_dash').style.display = view === 'dash' ? 'block' : 'none';
    document.getElementById('ysw_view_entity').style.display = view === 'dash' ? 'none' : 'block';
    if (view !== 'dash') yswSwitchEntity(view);
    else yswLoadDashboard();
  });
}

/* ---------- 3. 仪表盘 ---------- */
function yswRenderStatCards(overview) {
  document.getElementById('ysw_stat_cards').innerHTML = overview.map((s) => `
    <div class="ysw-stat-card">
      <p class="ysw-stat-card__label">${yswEsc(s.label)}<span class="ysw-stat-card__trend">${yswEsc(s.trend)}</span></p>
      <p class="ysw-stat-card__val"><span data-target="${s.value}">0</span><em>${yswEsc(s.unit)}</em></p>
    </div>`).join('');

  document.querySelectorAll('.ysw-stat-card [data-target]').forEach((el) => {
    const target = Number(el.dataset.target);
    const start = performance.now();
    const dur = 800;
    (function tick(now) {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    })(start);
  });
}

function yswRenderBarChart(chartData) {
  const max = Math.max(1, ...chartData.map(d => d.count));
  document.getElementById('ysw_chart_bars').innerHTML = chartData.map(d => `
    <div class="ysw-chart__row">
      <span class="ysw-chart__label">${yswEsc(d.category)}</span>
      <div class="ysw-chart__track"><div class="ysw-chart__bar" data-w="${(d.count / max * 100).toFixed(1)}"></div></div>
      <span class="ysw-chart__val">${d.count}</span>
    </div>`).join('') || '<p class="ysw-empty">暂无职位数据</p>';

  requestAnimationFrame(() => {
    document.querySelectorAll('.ysw-chart__bar').forEach(bar => { bar.style.width = bar.dataset.w + '%'; });
  });
}

function yswRenderLineChart(weekly) {
  const svg = document.getElementById('ysw_chart_line');
  if (!weekly || weekly.length < 2) {
    svg.innerHTML = '<text x="170" y="80" font-size="12" fill="#9ba1a8" text-anchor="middle">暂无趋势数据</text>';
    return;
  }
  const W = 340, H = 150, PAD = 24;
  const max = Math.max(1, ...weekly.map(d => d.value));
  const stepX = (W - PAD * 2) / (weekly.length - 1);
  const pts = weekly.map((d, i) => [PAD + i * stepX, H - PAD - (d.value / max) * (H - PAD * 2)]);
  const path = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const area = `${path} L${pts[pts.length - 1][0]},${H - PAD} L${pts[0][0]},${H - PAD} Z`;

  svg.innerHTML = `
    <defs>
      <linearGradient id="ysw_line_grad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#00a9e0" stop-opacity="0.28"/>
        <stop offset="100%" stop-color="#00a9e0" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <path d="${area}" fill="url(#ysw_line_grad)"/>
    <path d="${path}" fill="none" stroke="#00a9e0" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"
          stroke-dasharray="900" stroke-dashoffset="900" style="animation:ysw_line_draw 1.2s ease forwards"/>
    ${pts.map((p, i) => `
      <circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="#fff" stroke="#00a9e0" stroke-width="2">
        <title>${yswEsc(weekly[i].day)}：${weekly[i].value}次</title>
      </circle>
      <text x="${p[0]}" y="${H - 8}" font-size="10" fill="#9ba1a8" text-anchor="middle">${yswEsc(weekly[i].day)}</text>
      <text x="${p[0]}" y="${p[1] - 8}" font-size="10" fill="#00a9e0" text-anchor="middle">${weekly[i].value}</text>`).join('')}
  `;
  if (!document.getElementById('ysw_line_anim_style')) {
    const style = document.createElement('style');
    style.id = 'ysw_line_anim_style';
    style.textContent = '@keyframes ysw_line_draw{to{stroke-dashoffset:0}}';
    document.head.appendChild(style);
  }
}

function yswRenderResumes(latestResumes) {
  document.getElementById('ysw_resume_list').innerHTML = (latestResumes || []).map(r => `
    <div class="ysw-cell" style="padding:11px 0">
      ${yswAvatarHtml(r.name, 'ysw-avatar--sm')}
      <span class="ysw-cell__title" style="font-size:13.5px">${yswEsc(r.name)}<span style="font-size:11px;color:var(--ysw-text-light)"> 应聘 ${yswEsc(r.job)}</span></span>
      <span class="ysw-cell__desc">${yswEsc(String(r.time).slice(5))}</span>
      <span class="ysw-status-tag ${r.status === '待查看' ? 'ysw-status-tag--off' : 'ysw-status-tag--on'}">${yswEsc(r.status)}</span>
    </div>`).join('') || '<p class="ysw-empty">暂无简历投递</p>';
}

async function yswLoadDashboard() {
  try {
    const stats = await yswApiRequest('/admin/stats/overview');
    yswRenderStatCards(stats.overview);
    yswRenderBarChart(stats.categoryChart);
    yswRenderLineChart(stats.weeklyLine);
    yswRenderResumes(stats.latestResumes);
  } catch (err) {
    if (err.code === 401) return;
    /* 降级：静态托管（GitHub Pages）没有后端接口，改用 Supabase 云端表生成只读统计 */
    const cloud = await yswCloudStats();
    if (cloud) {
      yswRenderStatCards(cloud.overview);
      yswRenderBarChart(cloud.categoryChart);
      yswRenderLineChart([]);
      yswRenderResumes([]);
      yswToast('本地后端未连接，已切换为云端只读统计');
      return;
    }
    yswToast(err.message || '统计数据加载失败');
  }
}

/* 从 Supabase REST 读取三张云表，拼出与后端 /admin/stats/overview 相同的结构 */
async function yswCloudStats() {
  try {
    const query = (table) => fetch(`${YSW_SUPABASE_URL}/rest/v1/${table}?select=*&order=id.asc`, {
      headers: { apikey: YSW_SUPABASE_KEY, Authorization: `Bearer ${YSW_SUPABASE_KEY}` }
    }).then((res) => {
      if (!res.ok) throw new Error(`云端 ${table} 不可用`);
      return res.json();
    });

    const [jobs, companies, chats] = await Promise.all([
      query('ysw_jobs'), query('ysw_companies'), query('ysw_chats')
    ]);
    const onlineJobs = jobs.filter((job) => Number(job.status) === 1);
    const categories = {};
    onlineJobs.forEach((job) => {
      const key = job.category || '其他';
      categories[key] = (categories[key] || 0) + 1;
    });

    return {
      overview: [
        { label: '在线职位', value: onlineJobs.length, unit: '个', trend: '云端' },
        { label: '入驻企业', value: companies.length, unit: '家', trend: '云端' },
        { label: '沟通会话', value: chats.length, unit: '条', trend: '云端' },
        { label: '岗位分类', value: Object.keys(categories).length, unit: '类', trend: '云端' }
      ],
      categoryChart: Object.keys(categories)
        .map((key) => ({ category: key, count: categories[key] }))
        .sort((a, b) => b.count - a.count)
    };
  } catch (err) {
    console.warn('[admin] 云端降级统计失败：', err.message);
    return null;
  }
}

/* ---------- 4. 实体管理：切换与加载 ---------- */
function yswSwitchEntity(entity) {
  yswAdminState.entity = entity;
  yswAdminState.page = 1;
  yswAdminState.keyword = '';
  const meta = YSW_ENTITY_META[entity];
  document.getElementById('ysw_entity_title').textContent = meta.title;
  document.getElementById('ysw_entity_desc').textContent = meta.desc;
  document.getElementById('ysw_entity_add_text').textContent = meta.add;
  document.getElementById('ysw_entity_add').style.display = entity === 'resumes' ? 'none' : '';
  const input = document.getElementById('ysw_entity_search');
  input.placeholder = meta.search;
  input.value = '';
  yswLoadEntity();
}

async function yswLoadEntity() {
  const { entity, page, size, keyword } = yswAdminState;
  const rows = document.getElementById('ysw_entity_rows');
  rows.innerHTML = '<div class="ysw-loading"><span class="ysw-spinner"></span>加载中...</div>';
  try {
    const data = await yswApiRequest(`/admin/${entity}?page=${page}&size=${size}&keyword=${encodeURIComponent(keyword)}`);
    yswAdminState.total = data.total;
    yswAdminState.list = data.list;
    yswRenderEntityHead();
    yswRenderEntityRows();
    yswRenderPager();
  } catch (err) {
    if (err.code === 401) return;
    /* 降级：静态托管没有后台接口时，职位/公司改读 Supabase 云端表（只读） */
    const cloud = await yswCloudEntity(entity, page, size, keyword);
    if (cloud) {
      yswAdminCloudMode = true;
      yswAdminState.total = cloud.total;
      yswAdminState.list = cloud.list;
      yswRenderEntityHead();
      if (cloud.note) {
        rows.innerHTML = `<div class="ysw-empty">${yswEsc(cloud.note)}</div>`;
        document.getElementById('ysw_entity_pager').innerHTML = '';
        return;
      }
      yswRenderEntityRows();
      yswRenderPager();
      return;
    }
    rows.innerHTML = `<div class="ysw-empty">${yswEsc(err.message || '数据加载失败')}</div>`;
  }
}

/* 云端列表降级：职位 / 企业可读，用户 / 简历含隐私数据不开放 */
async function yswCloudEntity(entity, page, size, keyword) {
  const cloudTables = { jobs: 'ysw_jobs', companies: 'ysw_companies' };
  if (!cloudTables[entity]) {
    return {
      total: 0,
      list: [],
      note: entity === 'users'
        ? '用户数据含手机号与密码哈希，仅存于本地 MySQL；线上为只读演示'
        : '简历数据含个人隐私信息，仅存于本地 MySQL；线上为只读演示'
    };
  }

  try {
    const res = await fetch(`${YSW_SUPABASE_URL}/rest/v1/${cloudTables[entity]}?select=*&order=id.asc`, {
      headers: { apikey: YSW_SUPABASE_KEY, Authorization: `Bearer ${YSW_SUPABASE_KEY}` }
    });
    if (!res.ok) throw new Error(`云端 ${cloudTables[entity]} 不可用`);
    const raw = await res.json();

    let list = raw.map((row) => (entity === 'jobs'
      ? { id: row.id, name: row.name, salary: row.salary, city: row.city, category: row.category, off: Number(row.status) !== 1 }
      : { id: row.id, name: row.name, industry: row.industry, city: row.city }));

    const kw = (keyword || '').toLowerCase();
    if (kw) list = list.filter((item) => Object.values(item).join(' ').toLowerCase().includes(kw));

    const total = list.length;
    const start = (page - 1) * size;
    return { total, list: list.slice(start, start + size) };
  } catch (err) {
    console.warn('[admin] 云端列表降级失败：', err.message);
    return null;
  }
}

function yswRenderEntityHead() {
  const heads = YSW_ENTITY_META[yswAdminState.entity].head;
  document.getElementById('ysw_entity_head').innerHTML = heads.map((h, i) =>
    `<span class="${i === 0 ? 'ysw-col-name' : 'ysw-col-mid'}">${h}</span>`).join('');
}

function yswRenderEntityRows() {
  const entity = yswAdminState.entity;
  const list = yswAdminState.list;
  const rows = document.getElementById('ysw_entity_rows');
  if (!list.length) {
    rows.innerHTML = `<div class="ysw-empty"><svg class="ysw-icon"><use href="#i-empty"></use></svg><br>暂无数据</div>`;
    return;
  }

  rows.innerHTML = list.map((item) => {
    const ops = `
      <span class="ysw-col-ops">
        <button class="ysw-op-btn" type="button" data-act="edit" data-id="${item.id}">编辑</button>
        <button class="ysw-op-btn ysw-op-btn--del" type="button" data-act="del" data-id="${item.id}">删除</button>
      </span>`;

    if (entity === 'jobs') {
      return `<div class="ysw-admin-row">
        <span class="ysw-col-name"><i class="ysw-status-tag ysw-status-tag--on">${yswEsc(item.category)}</i><span>${yswEsc(item.name)}</span></span>
        <span class="ysw-col-mid ysw-col-mid--salary">${yswEsc(item.salary)}</span>
        <span class="ysw-col-mid">${yswEsc(item.city)}</span>
        <span class="ysw-col-mid"><span class="ysw-status-tag ${item.off ? 'ysw-status-tag--off' : 'ysw-status-tag--on'}">${item.off ? '已下架' : '在招'}</span></span>
        ${ops}
      </div>`;
    }
    if (entity === 'companies') {
      return `<div class="ysw-admin-row">
        <span class="ysw-col-name"><span>${yswEsc(item.name)}</span></span>
        <span class="ysw-col-mid">${yswEsc(item.industry)}</span>
        <span class="ysw-col-mid">${yswEsc(item.city)}</span>
        ${ops}
      </div>`;
    }
    if (entity === 'resumes') {
      return `<div class="ysw-admin-row">
        <span class="ysw-col-name"><span>${yswEsc(item.name)}</span></span>
        <span class="ysw-col-mid">${yswEsc(item.job || '')}</span>
        <span class="ysw-col-mid"><span class="ysw-status-tag ${item.status === '待查看' || item.status === '不合适' ? 'ysw-status-tag--off' : 'ysw-status-tag--on'}">${yswEsc(item.status || '待查看')}</span></span>
        ${ops}
      </div>`;
    }
    return `<div class="ysw-admin-row">
      <span class="ysw-col-name"><span>${yswEsc(item.nickname)}</span></span>
      <span class="ysw-col-mid">${yswEsc(item.phone)}</span>
      <span class="ysw-col-mid"><span class="ysw-status-tag ${item.role === 'admin' ? 'ysw-status-tag--on' : 'ysw-status-tag--off'}">${item.role === 'admin' ? '管理员' : '求职者'}</span></span>
      ${ops}
    </div>`;
  }).join('');
}

function yswRenderPager() {
  const { page, size, total } = yswAdminState;
  const pages = Math.max(1, Math.ceil(total / size));
  document.getElementById('ysw_entity_pager').innerHTML = `
    <button class="ysw-pager__btn" type="button" data-page="${page - 1}" ${page <= 1 ? 'disabled' : ''}>上一页</button>
    <span class="ysw-pager__info">第 ${page} / ${pages} 页 · 共 ${total} 条</span>
    <button class="ysw-pager__btn" type="button" data-page="${page + 1}" ${page >= pages ? 'disabled' : ''}>下一页</button>`;
}

/* ---------- 5. 模态框 ---------- */
function yswAdminModalOpen(innerHtml) {
  let mask = document.getElementById('ysw_admin_modal');
  if (!mask) {
    mask = document.createElement('div');
    mask.className = 'ysw-modal-mask';
    mask.id = 'ysw_admin_modal';
    mask.innerHTML = '<div class="ysw-modal"></div>';
    mask.addEventListener('click', (e) => { if (e.target === mask) mask.classList.remove('ysw-modal-mask--show'); });
    document.body.appendChild(mask);
  }
  mask.querySelector('.ysw-modal').innerHTML = innerHtml;
  mask.classList.add('ysw-modal-mask--show');
}

function yswAdminModalClose() {
  const mask = document.getElementById('ysw_admin_modal');
  if (mask) mask.classList.remove('ysw-modal-mask--show');
}

/* ---------- 6. 职位表单 ---------- */
async function yswLoadCompanyOptions() {
  if (yswCompaniesCache.length) return yswCompaniesCache;
  try {
    const data = await yswApiRequest('/admin/companies?page=1&size=200');
    yswCompaniesCache = data.list;
  } catch (e) { yswCompaniesCache = []; }
  return yswCompaniesCache;
}

async function yswOpenJobModal(job) {
  const isAdd = !job;
  const companies = await yswLoadCompanyOptions();
  const data = job || {
    name: '', salary: '', city: '大连', area: '', exp: '1-3年', edu: '本科', category: '技术',
    companyId: companies[0] ? companies[0].id : 1, desc: '', address: '', status: 1,
    tags: [], welfare: [], hr: { name: '王女士', role: 'HR' }
  };
  const statusVal = job ? (job.off ? 0 : 1) : 1;
  const hr = data.hr || { name: '王女士', role: 'HR' };
  yswAdminModalOpen(`
    <p class="ysw-modal__head">${isAdd ? '新增职位' : '编辑职位'}</p>
    <div class="ysw-modal__body">
      <div class="ysw-modal__field"><label class="ysw-modal__label">职位名称</label>
        <input class="ysw-modal__input" id="ysw_f_name" maxlength="24" value="${yswEsc(data.name)}" placeholder="如：前端开发工程师"></div>
      <div class="ysw-modal__field"><label class="ysw-modal__label">薪资</label>
        <input class="ysw-modal__input" id="ysw_f_salary" maxlength="20" value="${yswEsc(data.salary)}" placeholder="如：10-15K"></div>
      <div class="ysw-modal__field"><label class="ysw-modal__label">城市 / 区域</label>
        <input class="ysw-modal__input" id="ysw_f_city" maxlength="20" value="${yswEsc(data.city + (data.area ? ' ' + data.area : ''))}" placeholder="如：大连 高新园区"></div>
      <div class="ysw-modal__field"><label class="ysw-modal__label">所属公司</label>
        <select class="ysw-modal__input" id="ysw_f_company">
          ${companies.map(c => `<option value="${c.id}" ${c.id === data.companyId ? 'selected' : ''}>${yswEsc(c.name)}</option>`).join('')}
        </select></div>
      <div class="ysw-modal__field"><label class="ysw-modal__label">分类</label>
        <select class="ysw-modal__input" id="ysw_f_category">
          ${['技术', '产品', '设计', '运营', '销售', '职能'].map(c => `<option value="${c}" ${c === data.category ? 'selected' : ''}>${c}</option>`).join('')}
        </select></div>
      <div class="ysw-modal__field"><label class="ysw-modal__label">经验 / 学历</label>
        <input class="ysw-modal__input" id="ysw_f_exp" maxlength="20" value="${yswEsc(data.exp)}" placeholder="如：3-5年 / 本科"></div>
      <div class="ysw-modal__field"><label class="ysw-modal__label">职位描述</label>
        <textarea class="ysw-modal__input" id="ysw_f_desc" rows="3" placeholder="岗位职责与要求">${yswEsc(data.desc || '')}</textarea></div>
      <div class="ysw-modal__field"><label class="ysw-modal__label">技能标签（逗号分隔）</label>
        <input class="ysw-modal__input" id="ysw_f_tags" maxlength="80" value="${yswEsc((data.tags || []).join(','))}" placeholder="JavaScript,Vue3,小程序"></div>
      <div class="ysw-modal__field"><label class="ysw-modal__label">福利待遇（逗号分隔）</label>
        <input class="ysw-modal__input" id="ysw_f_welfare" maxlength="80" value="${yswEsc((data.welfare || []).join(','))}" placeholder="五险一金,年终奖,弹性工作"></div>
      <div class="ysw-modal__field"><label class="ysw-modal__label">工作地址</label>
        <input class="ysw-modal__input" id="ysw_f_address" maxlength="60" value="${yswEsc(data.address || '')}" placeholder="大连市高新园区腾飞软件园"></div>
      <div class="ysw-modal__field"><label class="ysw-modal__label">招聘人（姓名 / 身份）</label>
        <input class="ysw-modal__input" id="ysw_f_hr" maxlength="30" value="${yswEsc((hr.name || '') + ' ' + (hr.role || 'HR'))}" placeholder="王女士 HR"></div>
      <div class="ysw-modal__field"><label class="ysw-modal__label">状态</label>
        <select class="ysw-modal__input" id="ysw_f_status">
          <option value="1" ${statusVal === 1 ? 'selected' : ''}>在招</option>
          <option value="0" ${statusVal === 0 ? 'selected' : ''}>下架</option>
        </select></div>
    </div>
    <div class="ysw-modal__foot">
      <button class="ysw-modal__btn" type="button" onclick="yswAdminModalClose()">取消</button>
      <button class="ysw-modal__btn ysw-modal__btn--primary" type="button" id="ysw_f_save">保存</button>
    </div>`);

  document.getElementById('ysw_f_save').addEventListener('click', async () => {
    const name = document.getElementById('ysw_f_name').value.trim();
    const salary = document.getElementById('ysw_f_salary').value.trim();
    const cityRaw = document.getElementById('ysw_f_city').value.trim();
    const [city, area] = cityRaw.split(/\s+/);
    const expRaw = document.getElementById('ysw_f_exp').value.trim();
    const hrRaw = document.getElementById('ysw_f_hr').value.trim().split(/\s+/);
    if (!name) return yswToast('请填写职位名称');
    if (!salary) return yswToast('请填写薪资范围');
    if (!city) return yswToast('请填写城市');
    const payload = {
      name, salary, city, area: area || '',
      companyId: Number(document.getElementById('ysw_f_company').value),
      category: document.getElementById('ysw_f_category').value,
      exp: expRaw || '1-3年', edu: '本科',
      desc: document.getElementById('ysw_f_desc').value.trim(),
      tags: document.getElementById('ysw_f_tags').value.trim(),
      welfare: document.getElementById('ysw_f_welfare').value.trim(),
      address: document.getElementById('ysw_f_address').value.trim(),
      hrName: hrRaw[0] || '王女士', hrRole: hrRaw.slice(1).join(' ') || 'HR',
      status: Number(document.getElementById('ysw_f_status').value)
    };
    try {
      if (isAdd) await yswApiRequest('/admin/jobs', { method: 'POST', body: payload });
      else await yswApiRequest(`/admin/jobs/${job.id}`, { method: 'PUT', body: payload });
      yswAdminModalClose();
      yswToast(isAdd ? '新增职位成功' : '职位已更新');
      yswLoadEntity();
    } catch (err) { yswToast(err.message); }
  });
}

/* ---------- 7. 公司表单 ---------- */
function yswOpenCompanyModal(company) {
  const isAdd = !company;
  const data = company || {
    name: '', industry: '互联网', scale: '100-499人', stage: '未融资',
    city: '大连', address: '', intro: '', tags: []
  };
  yswAdminModalOpen(`
    <p class="ysw-modal__head">${isAdd ? '新增公司' : '编辑公司'}</p>
    <div class="ysw-modal__body">
      <div class="ysw-modal__field"><label class="ysw-modal__label">公司名称</label>
        <input class="ysw-modal__input" id="ysw_c_name" maxlength="24" value="${yswEsc(data.name)}"></div>
      <div class="ysw-modal__field"><label class="ysw-modal__label">行业</label>
        <input class="ysw-modal__input" id="ysw_c_industry" maxlength="16" value="${yswEsc(data.industry)}"></div>
      <div class="ysw-modal__field"><label class="ysw-modal__label">规模</label>
        <input class="ysw-modal__input" id="ysw_c_scale" maxlength="16" value="${yswEsc(data.scale)}"></div>
      <div class="ysw-modal__field"><label class="ysw-modal__label">融资阶段</label>
        <input class="ysw-modal__input" id="ysw_c_stage" maxlength="16" value="${yswEsc(data.stage)}"></div>
      <div class="ysw-modal__field"><label class="ysw-modal__label">城市 / 地址</label>
        <input class="ysw-modal__input" id="ysw_c_city" maxlength="40" value="${yswEsc(data.city + (data.address ? ' ' + data.address : ''))}"></div>
      <div class="ysw-modal__field"><label class="ysw-modal__label">公司简介</label>
        <textarea class="ysw-modal__input" id="ysw_c_intro" rows="3">${yswEsc(data.intro || '')}</textarea></div>
      <div class="ysw-modal__field"><label class="ysw-modal__label">标签（逗号分隔）</label>
        <input class="ysw-modal__input" id="ysw_c_tags" maxlength="60" value="${yswEsc((data.tags || []).join(','))}"></div>
    </div>
    <div class="ysw-modal__foot">
      <button class="ysw-modal__btn" type="button" onclick="yswAdminModalClose()">取消</button>
      <button class="ysw-modal__btn ysw-modal__btn--primary" type="button" id="ysw_c_save">保存</button>
    </div>`);

  document.getElementById('ysw_c_save').addEventListener('click', async () => {
    const name = document.getElementById('ysw_c_name').value.trim();
    if (!name) return yswToast('请填写公司名称');
    const cityRaw = document.getElementById('ysw_c_city').value.trim().split(/\s+/);
    const payload = {
      name,
      industry: document.getElementById('ysw_c_industry').value.trim(),
      scale: document.getElementById('ysw_c_scale').value.trim(),
      stage: document.getElementById('ysw_c_stage').value.trim(),
      city: cityRaw[0] || '',
      address: cityRaw.slice(1).join(' '),
      intro: document.getElementById('ysw_c_intro').value.trim(),
      tags: document.getElementById('ysw_c_tags').value.trim()
    };
    try {
      if (isAdd) await yswApiRequest('/admin/companies', { method: 'POST', body: payload });
      else await yswApiRequest(`/admin/companies/${company.id}`, { method: 'PUT', body: payload });
      yswAdminModalClose();
      yswToast(isAdd ? '新增公司成功' : '公司已更新');
      yswCompaniesCache = [];
      yswLoadEntity();
    } catch (err) { yswToast(err.message); }
  });
}

/* ---------- 8. 用户表单 ---------- */
function yswOpenUserModal(user) {
  const isAdd = !user;
  const data = user || { nickname: '', phone: '', role: 'user', city: '', job: '', salary: '' };
  yswAdminModalOpen(`
    <p class="ysw-modal__head">${isAdd ? '新增用户' : '编辑用户'}</p>
    <div class="ysw-modal__body">
      <div class="ysw-modal__field"><label class="ysw-modal__label">昵称</label>
        <input class="ysw-modal__input" id="ysw_u_nickname" maxlength="12" value="${yswEsc(data.nickname)}"></div>
      <div class="ysw-modal__field"><label class="ysw-modal__label">手机号</label>
        <input class="ysw-modal__input" id="ysw_u_phone" maxlength="11" value="${yswEsc(data.phone)}" ${isAdd ? '' : 'disabled'}></div>
      <div class="ysw-modal__field"><label class="ysw-modal__label">${isAdd ? '初始密码' : '重置密码（留空不修改）'}</label>
        <input class="ysw-modal__input" id="ysw_u_password" maxlength="20" placeholder="6-20位"></div>
      <div class="ysw-modal__field"><label class="ysw-modal__label">角色</label>
        <select class="ysw-modal__input" id="ysw_u_role">
          <option value="user" ${data.role !== 'admin' ? 'selected' : ''}>求职者</option>
          <option value="admin" ${data.role === 'admin' ? 'selected' : ''}>管理员</option>
        </select></div>
      <div class="ysw-modal__field"><label class="ysw-modal__label">意向职位 / 城市</label>
        <input class="ysw-modal__input" id="ysw_u_job" maxlength="40" value="${yswEsc((data.job || '') + (data.city ? ' ' + data.city : ''))}"></div>
    </div>
    <div class="ysw-modal__foot">
      <button class="ysw-modal__btn" type="button" onclick="yswAdminModalClose()">取消</button>
      <button class="ysw-modal__btn ysw-modal__btn--primary" type="button" id="ysw_u_save">保存</button>
    </div>`);

  document.getElementById('ysw_u_save').addEventListener('click', async () => {
    const nickname = document.getElementById('ysw_u_nickname').value.trim();
    const phone = document.getElementById('ysw_u_phone').value.trim();
    const password = document.getElementById('ysw_u_password').value;
    const jobRaw = document.getElementById('ysw_u_job').value.trim().split(/\s+/);
    if (!nickname) return yswToast('请填写昵称');
    if (isAdd && !/^1[3-9]\d{9}$/.test(phone)) return yswToast('请填写正确的手机号');
    if (isAdd && password.length < 6) return yswToast('初始密码至少 6 位');
    const payload = {
      nickname, phone, password,
      role: document.getElementById('ysw_u_role').value,
      job: jobRaw[0] || '', city: jobRaw.slice(1).join(' ')
    };
    try {
      if (isAdd) await yswApiRequest('/admin/users', { method: 'POST', body: payload });
      else await yswApiRequest(`/admin/users/${user.id}`, { method: 'PUT', body: payload });
      yswAdminModalClose();
      yswToast(isAdd ? '新增用户成功' : '用户已更新');
      yswLoadEntity();
    } catch (err) { yswToast(err.message); }
  });
}

/* ---------- 9. 简历查看与状态流转 ---------- */
function yswGotoResumes() {
  const item = document.querySelector('.ysw-admin-nav__item[data-view="resumes"]');
  if (item) item.click();
}

function yswOpenResumeModal(item) {
  const statusList = ['待查看', '已查看', '已邀约', '不合适'];
  const status = item.status || '待查看';
  const tags = String(item.skills || '').split(/[,，、]/).map(s => s.trim()).filter(Boolean);
  const block = (title, text) => text
    ? `<div style="margin-top:10px"><div style="font-size:12px;color:var(--ysw-text-light)">${title}</div>
       <div style="font-size:13px;line-height:1.7;white-space:pre-wrap">${yswEsc(text)}</div></div>`
    : '';
  yswAdminModalOpen(`
    <p class="ysw-modal__head">简历详情</p>
    <div class="ysw-modal__body" style="max-height:50vh;overflow:auto">
      <div style="font-size:17px;font-weight:700">${yswEsc(item.name)}
        <span style="font-size:12px;color:var(--ysw-primary);margin-left:8px">${yswEsc(item.job || '')}</span></div>
      <div style="font-size:12px;color:var(--ysw-text-light);margin-top:4px">
        ${yswEsc(item.phone || '')} ${yswEsc(item.email || '')}</div>
      ${tags.length ? `<div class="ysw-resume-tags" style="margin-top:8px">${tags.map(s => `<span class="ysw-tag">${yswEsc(s)}</span>`).join('')}</div>` : ''}
      ${block('教育经历', item.education)}
      ${block('工作与项目经历', item.experience)}
      ${block('自我评价', item.summary)}
      <div class="ysw-modal__field" style="margin-top:12px"><label class="ysw-modal__label">处理状态</label>
        <select class="ysw-modal__input" id="ysw_resume_status">
          ${statusList.map(s => `<option value="${s}" ${s === status ? 'selected' : ''}>${s}</option>`).join('')}
        </select></div>
    </div>
    <div class="ysw-modal__foot">
      <button class="ysw-modal__btn" type="button" onclick="yswAdminModalClose()">关闭</button>
      <button class="ysw-modal__btn ysw-modal__btn--primary" type="button" id="ysw_resume_save">保存状态</button>
    </div>`);

  document.getElementById('ysw_resume_save').addEventListener('click', async () => {
    const next = document.getElementById('ysw_resume_status').value;
    try {
      await yswApiRequest(`/admin/resumes/${item.id}/status`, { method: 'PUT', body: { status: next } });
      yswAdminModalClose();
      yswToast('简历状态已更新');
      yswLoadEntity();
    } catch (err) { yswToast(err.message); }
  });
}

/* ---------- 10. 删除确认 ---------- */
function yswOpenDeleteModal(entity, item) {
  const label = entity === 'users' ? item.nickname : item.name;
  yswAdminModalOpen(`
    <p class="ysw-modal__confirm-text">确定删除「${yswEsc(label)}」吗？<br>
      <span style="font-size:12px;color:var(--ysw-text-light)">删除后不可恢复</span></p>
    <div class="ysw-modal__foot">
      <button class="ysw-modal__btn" type="button" onclick="yswAdminModalClose()">取消</button>
      <button class="ysw-modal__btn ysw-modal__btn--primary" type="button" style="color:var(--ysw-red)" id="ysw_del_ok">删除</button>
    </div>`);
  document.getElementById('ysw_del_ok').addEventListener('click', async () => {
    try {
      await yswApiRequest(`/admin/${entity}/${item.id}`, { method: 'DELETE' });
      yswAdminModalClose();
      yswToast('删除成功');
      yswLoadEntity();
    } catch (err) { yswToast(err.message); }
  });
}

/* ---------- 10. 事件绑定 ---------- */
function yswInitEntityEvents() {
  document.getElementById('ysw_entity_search').addEventListener('input', (e) => {
    clearTimeout(yswInitEntityEvents._timer);
    yswInitEntityEvents._timer = setTimeout(() => {
      yswAdminState.keyword = e.target.value.trim();
      yswAdminState.page = 1;
      yswLoadEntity();
    }, 300);
  });

  document.getElementById('ysw_entity_add').addEventListener('click', () => {
    const entity = yswAdminState.entity;
    if (yswAdminCloudMode) return yswToast('线上为云端只读模式，增删改请本地启动后端后操作');
    if (entity === 'resumes') return yswToast('简历由求职者提交，不支持后台新增');
    if (entity === 'jobs') yswOpenJobModal(null);
    else if (entity === 'companies') yswOpenCompanyModal(null);
    else yswOpenUserModal(null);
  });

  document.getElementById('ysw_entity_rows').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    if (yswAdminCloudMode) return yswToast('线上为云端只读模式，增删改请本地启动后端后操作');
    const item = yswAdminState.list.find(x => String(x.id) === btn.dataset.id);
    if (!item) return;
    if (btn.dataset.act === 'del') yswOpenDeleteModal(yswAdminState.entity, item);
    else if (yswAdminState.entity === 'resumes') yswOpenResumeModal(item);
    else if (yswAdminState.entity === 'jobs') yswOpenJobModal(item);
    else if (yswAdminState.entity === 'companies') yswOpenCompanyModal(item);
    else yswOpenUserModal(item);
  });

  document.getElementById('ysw_entity_pager').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-page]');
    if (!btn || btn.disabled) return;
    yswAdminState.page = Number(btn.dataset.page);
    yswLoadEntity();
  });
}

/* ---------- 11. 初始化 ---------- */
document.addEventListener('DOMContentLoaded', () => {
  if (!yswAdminGuard()) return;
  yswInitAdminHeader();
  yswInitAdminNav();
  yswInitEntityEvents();
  yswLoadDashboard();
});
