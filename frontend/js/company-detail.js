/* ============================================================
   公司详情页逻辑：按 id 拉取公司信息 + 该公司在招职位列表
   姓名：尹松旺 | 学号：24001010802
   时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
   ============================================================ */

document.addEventListener('DOMContentLoaded', async () => {
  yswRenderTabbar('company');
  yswInitBacktop();

  const id = Number(yswQuery('id')) || 1;
  try {
    let c; let jobs;
    try {
      // 公司详情接口：一次返回公司信息与在招职位
      const detail = await yswApiRequest(`/companies/detail?id=${id}`, { redirectOn401: false });
      c = detail.company;
      jobs = detail.jobs || [];
    } catch (apiErr) {
      const [companies, allJobs] = await Promise.all([yswFetch('companies'), yswFetch('jobs')]);
      c = companies.find(x => x.id === id);
      jobs = allJobs.filter(j => j.companyId === id);
    }
    if (!c) throw new Error('公司不存在');

    document.title = `${c.name} - 求职直聘 | 24001010802 尹松旺`;
    document.getElementById('ysw_c_logo').src = c.logo;
    document.getElementById('ysw_c_name').textContent = c.name;
    document.getElementById('ysw_c_meta').textContent = `${c.industry} · ${c.scale} · ${c.stage}`;
    document.getElementById('ysw_c_stats').innerHTML =
      `<span class="ysw-company-hero__stat">${c.jobsCount} 在招职位</span>
       <span class="ysw-company-hero__stat">${c.city}</span>
       <span class="ysw-company-hero__stat">${c.stage}</span>`;
    document.getElementById('ysw_c_intro').textContent = c.intro;
    document.getElementById('ysw_c_addr').textContent = c.address;

    // 该公司在招职位
    const cj = jobs.filter(j => j.companyId === c.id);
    document.getElementById('ysw_c_jobcount').textContent = `共${cj.length}个`;
    document.getElementById('ysw_c_jobs').innerHTML = cj.map(job => `
      <li class="ysw-job-card">
        <a href="job.html?id=${job.id}">
          <div class="ysw-job-card__top">
            <h3 class="ysw-job-card__name">${job.name}</h3>
            <span class="ysw-job-card__salary">${job.salary}</span>
          </div>
          <div class="ysw-job-card__tags">
            <span class="ysw-tag">${job.city}·${job.area}</span>
            <span class="ysw-tag">${job.exp}</span>
            <span class="ysw-tag">${job.edu}</span>
          </div>
        </a>
      </li>`).join('') || `
      <li class="ysw-empty"><svg class="ysw-icon"><use href="#i-empty"></use></svg><br>该公司暂无在招职位</li>`;
  } catch (err) {
    yswToast(err.message || '数据加载失败');
    setTimeout(yswGoBack, 1500);
  }
});
