(() => {
  'use strict';

  const STORAGE_KEY = 'pocketdesk_v1_state';
  const THEME_KEY = 'pocketdesk_theme';

  const DEFAULT_RATES = {
    CNY: 1,
    USD: 7.25,
    JPY: 0.048,
    HKD: 0.93,
    EUR: 7.85
  };

  const CURRENCY_SYMBOL = {
    CNY: '¥',
    USD: '$',
    JPY: 'JP¥',
    HKD: 'HK$',
    EUR: '€'
  };

  const CYCLE_LABELS = {
    monthly: '月',
    quarterly: '季',
    yearly: '年',
    weekly: '周'
  };

  const CATEGORY_COLORS = {
    'AI工具': '#0F766E',
    '云与效率': '#2563EB',
    '影音娱乐': '#D97706',
    '会员服务': '#DC2626',
    '其他': '#64748B'
  };

  const SUB_CATEGORIES = ['全部', 'AI工具', '云与效率', '影音娱乐', '会员服务', '其他'];

  function addDaysIso(days) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + days);
    return formatDateInput(d);
  }

  function formatDateInput(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function createDemoData() {
    return {
      isDemo: true,
      rates: { ...DEFAULT_RATES },
      subscriptions: [
        {
          id: 'demo-sub-1',
          name: 'Google AI Pro',
          category: 'AI工具',
          price: 19.99,
          currency: 'USD',
          cycle: 'monthly',
          nextDate: addDaysIso(4),
          status: 'active',
          url: 'https://one.google.com',
          note: '含 Antigravity 与 2TB 云空间',
          createdAt: Date.now() - 500000
        },
        {
          id: 'demo-sub-2',
          name: 'iCloud+ 200GB',
          category: '云与效率',
          price: 21,
          currency: 'CNY',
          cycle: 'monthly',
          nextDate: addDaysIso(11),
          status: 'active',
          url: 'https://www.icloud.com',
          note: '手机照片与文档自动同步',
          createdAt: Date.now() - 400000
        },
        {
          id: 'demo-sub-3',
          name: '京东 Plus 会员',
          category: '会员服务',
          price: 99,
          currency: 'CNY',
          cycle: 'yearly',
          nextDate: addDaysIso(68),
          status: 'active',
          url: 'https://plus.jd.com',
          note: '年付自动续费前提醒检查',
          createdAt: Date.now() - 300000
        },
        {
          id: 'demo-sub-4',
          name: 'QQ 音乐绿钻',
          category: '影音娱乐',
          price: 15,
          currency: 'CNY',
          cycle: 'monthly',
          nextDate: addDaysIso(19),
          status: 'active',
          url: 'https://y.qq.com',
          note: '通勤听歌',
          createdAt: Date.now() - 200000
        },
        {
          id: 'demo-sub-5',
          name: 'Notion Plus',
          category: '云与效率',
          price: 10,
          currency: 'USD',
          cycle: 'monthly',
          nextDate: addDaysIso(25),
          status: 'paused',
          url: 'https://www.notion.so',
          note: '已暂停，备考期间按需恢复',
          createdAt: Date.now() - 100000
        }
      ],
      bookmarks: [
        {
          id: 'demo-bm-1',
          title: 'GitHub',
          url: 'https://github.com',
          group: '常用工具',
          note: '代码仓库与 GitHub Pages 托管',
          pinned: true,
          createdAt: Date.now() - 600000
        },
        {
          id: 'demo-bm-2',
          title: 'Antigravity',
          url: 'https://antigravity.google',
          group: '常用工具',
          note: '云端 AI 编程与自动化工作台',
          pinned: true,
          createdAt: Date.now() - 500000
        },
        {
          id: 'demo-bm-3',
          title: '中国计算机技术职业资格网',
          url: 'https://www.ruankao.org.cn',
          group: '学习与技术',
          note: '软考报名、准考证与成绩查询入口',
          pinned: true,
          createdAt: Date.now() - 400000
        },
        {
          id: 'demo-bm-4',
          title: '新浪财经行情中心',
          url: 'https://finance.sina.com.cn',
          group: '投研与财经',
          note: '指数与 ETF 行情速查',
          pinned: false,
          createdAt: Date.now() - 300000
        },
        {
          id: 'demo-bm-5',
          title: 'MDN Web Docs',
          url: 'https://developer.mozilla.org/zh-CN/',
          group: '学习与技术',
          note: '前端与 Web 标准文档查询',
          pinned: false,
          createdAt: Date.now() - 200000
        },
        {
          id: 'demo-bm-6',
          title: 'Excalidraw',
          url: 'https://excalidraw.com',
          group: '效率资源',
          note: '免登录极简架构图与流程图白板',
          pinned: false,
          createdAt: Date.now() - 100000
        }
      ],
      updatedAt: new Date().toISOString()
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDemoData();
      const parsed = JSON.parse(raw);
      return {
        isDemo: Boolean(parsed.isDemo),
        rates: { ...DEFAULT_RATES, ...(parsed.rates || {}) },
        subscriptions: Array.isArray(parsed.subscriptions) ? parsed.subscriptions : [],
        bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
        updatedAt: parsed.updatedAt || new Date().toISOString()
      };
    } catch {
      return createDemoData();
    }
  }

  let state = loadState();
  let ui = {
    tab: 'subs',
    search: '',
    subCategory: '全部',
    subSort: 'due',
    showPaused: true,
    bmGroup: '全部',
    pinnedOnly: false
  };
  let undoPayload = null;
  let toastTimer = null;

  function saveState() {
    state.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      showToast('本地存储空间不足，请导出 JSON 备份');
    }
    updateSyncFooter();
  }

  function uid(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  }

  function normalizeUrl(raw) {
    const trimmed = (raw || '').trim();
    if (!trimmed) return '';
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return `https://${trimmed}`;
  }

  function extractHost(url) {
    try {
      return new URL(url).hostname.replace(/^www\./, '');
    } catch {
      return url;
    }
  }

  function monthlyCny(sub) {
    const rate = sub.currency === 'CNY' ? 1 : (Number(state.rates[sub.currency]) || DEFAULT_RATES[sub.currency] || 1);
    const amountCny = (Number(sub.price) || 0) * rate;
    switch (sub.cycle) {
      case 'yearly':
        return amountCny / 12;
      case 'quarterly':
        return amountCny / 3;
      case 'weekly':
        return amountCny * (52 / 12);
      default:
        return amountCny;
    }
  }

  function daysUntil(dateStr) {
    if (!dateStr) return 9999;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const [y, m, d] = dateStr.split('-').map(Number);
    const target = new Date(y, (m || 1) - 1, d || 1);
    return Math.round((target.getTime() - today.getTime()) / 86400000);
  }

  function advanceCycleDate(dateStr, cycle) {
    const [y, m, d] = (dateStr || formatDateInput(new Date())).split('-').map(Number);
    const base = new Date(y, (m || 1) - 1, d || 1, 12, 0, 0);
    if (cycle === 'yearly') base.setFullYear(base.getFullYear() + 1);
    else if (cycle === 'quarterly') base.setMonth(base.getMonth() + 3);
    else if (cycle === 'weekly') base.setDate(base.getDate() + 7);
    else base.setMonth(base.getMonth() + 1);
    return formatDateInput(base);
  }

  function formatMoney(num, digits = 2) {
    return Number(num || 0).toLocaleString('zh-CN', {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits
    });
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function colorForText(str) {
    const palette = ['#0F766E', '#1D4ED8', '#B45309', '#BE123C', '#0369A1', '#4D7C0F', '#334155'];
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash * 31 + str.charCodeAt(i)) % palette.length;
    }
    return palette[Math.abs(hash) % palette.length];
  }

  /* ==================== Toast 提示与撤销 ==================== */
  function showToast(message, undoAction = null) {
    const toast = document.getElementById('toast');
    if (toastTimer) clearTimeout(toastTimer);
    undoPayload = undoAction;
    toast.innerHTML = `<span>${escapeHtml(message)}</span>${undoAction ? '<button type="button" class="toast-undo" id="btn-toast-undo">撤销</button>' : ''}`;
    toast.classList.add('is-visible');

    const undoBtn = document.getElementById('btn-toast-undo');
    if (undoBtn) {
      undoBtn.addEventListener('click', () => {
        if (undoPayload) {
          undoPayload();
          undoPayload = null;
          toast.classList.remove('is-visible');
        }
      });
    }

    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
      undoPayload = null;
    }, undoAction ? 5000 : 2600);
  }

  /* ==================== 主题切换 ==================== */
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    document.getElementById('icon-sun').classList.toggle('is-hidden', theme === 'dark');
    document.getElementById('icon-moon').classList.toggle('is-hidden', theme !== 'dark');
    localStorage.setItem(THEME_KEY, theme);
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') {
      applyTheme(saved);
    } else {
      const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      applyTheme(prefersDark ? 'dark' : 'light');
    }
  }

  /* ==================== 渲染：顶部与页脚 ==================== */
  function updateHeader() {
    const isSubs = ui.tab === 'subs';
    document.getElementById('tab-subs').classList.toggle('is-active', isSubs);
    document.getElementById('tab-subs').setAttribute('aria-selected', String(isSubs));
    document.getElementById('tab-bookmarks').classList.toggle('is-active', !isSubs);
    document.getElementById('tab-bookmarks').setAttribute('aria-selected', String(!isSubs));

    document.getElementById('panel-subs').classList.toggle('is-hidden', !isSubs);
    document.getElementById('panel-bookmarks').classList.toggle('is-hidden', isSubs);

    document.getElementById('page-title').textContent = isSubs ? '订阅费用台账' : '极简书签台';
    document.getElementById('page-subtitle').textContent = isSubs
      ? '自动折合人民币月均支出，提前掌控每一次续费'
      : '常用入口一键直达，置顶优先、随手检索';
    document.getElementById('btn-primary-add-label').textContent = isSubs ? '新增订阅' : '新增书签';
    document.getElementById('demo-banner').classList.toggle('is-hidden', !state.isDemo);
  }

  function updateSyncFooter() {
    const d = new Date(state.updatedAt);
    const label = isNaN(d.getTime())
      ? ''
      : `本地保存 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    document.getElementById('footer-sync-status').textContent = label;
  }

  /* ==================== 渲染：订阅记账 ==================== */
  function renderSubscriptions() {
    const activeSubs = state.subscriptions.filter((s) => s.status !== 'paused');
    const pausedCount = state.subscriptions.length - activeSubs.length;

    const totalMonthly = activeSubs.reduce((sum, s) => sum + monthlyCny(s), 0);
    const totalYearly = totalMonthly * 12;

    document.getElementById('metric-monthly').textContent = `¥${formatMoney(totalMonthly, 2)}`;
    document.getElementById('metric-yearly').textContent = `¥${formatMoney(totalYearly, 0)}`;
    document.getElementById('metric-count').textContent = `${activeSubs.length} 项`;
    document.getElementById('metric-paused').textContent = pausedCount > 0 ? `${pausedCount} 项已暂停` : '全部生效中';

    const upcoming = [...activeSubs].sort((a, b) => daysUntil(a.nextDate) - daysUntil(b.nextDate))[0];
    if (upcoming) {
      const days = daysUntil(upcoming.nextDate);
      document.getElementById('metric-next-name').textContent = upcoming.name;
      const dayText = days < 0 ? `已过 ${Math.abs(days)} 天` : days === 0 ? '今天续费' : `${days} 天后`;
      document.getElementById('metric-next-date').textContent = `${upcoming.nextDate} · ${dayText}`;
    } else {
      document.getElementById('metric-next-name').textContent = '—';
      document.getElementById('metric-next-date').textContent = '暂无待续费项';
    }

    // 分类占比条
    const catTotals = {};
    activeSubs.forEach((s) => {
      const c = s.category || '其他';
      catTotals[c] = (catTotals[c] || 0) + monthlyCny(s);
    });
    const sortedCats = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);
    const trackEl = document.getElementById('breakdown-track');
    const legendEl = document.getElementById('breakdown-legend');
    const breakdownCard = document.getElementById('breakdown-card');

    if (totalMonthly > 0 && sortedCats.length > 0) {
      breakdownCard.classList.remove('is-hidden');
      trackEl.innerHTML = sortedCats
        .map(([cat, val]) => {
          const pct = Math.max((val / totalMonthly) * 100, 1.5);
          const color = CATEGORY_COLORS[cat] || CATEGORY_COLORS['其他'];
          return `<span class="breakdown-seg" style="width:${pct.toFixed(2)}%;background:${color}" title="${escapeHtml(cat)}：¥${formatMoney(val)}/月"></span>`;
        })
        .join('');
      legendEl.innerHTML = sortedCats
        .map(([cat, val]) => {
          const pct = Math.round((val / totalMonthly) * 100);
          const color = CATEGORY_COLORS[cat] || CATEGORY_COLORS['其他'];
          return `<span class="legend-item"><span class="legend-dot" style="background:${color}"></span><span>${escapeHtml(cat)}</span><span class="mono">¥${formatMoney(val, 0)} (${pct}%)</span></span>`;
        })
        .join('');
    } else {
      breakdownCard.classList.add('is-hidden');
    }

    // 分类筛选胶囊
    const pillsEl = document.getElementById('sub-category-filters');
    pillsEl.innerHTML = SUB_CATEGORIES.map((cat) => {
      const active = ui.subCategory === cat ? 'is-active' : '';
      return `<button type="button" class="pill ${active}" data-sub-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`;
    }).join('');

    // 过滤与排序
    const q = ui.search.trim().toLowerCase();
    let list = state.subscriptions.filter((s) => {
      if (!ui.showPaused && s.status === 'paused') return false;
      if (ui.subCategory !== '全部' && s.category !== ui.subCategory) return false;
      if (q) {
        const hay = `${s.name} ${s.category} ${s.note || ''} ${s.currency}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (a.status !== b.status) return a.status === 'paused' ? 1 : -1;
      if (ui.subSort === 'cost') return monthlyCny(b) - monthlyCny(a);
      if (ui.subSort === 'newest') return (b.createdAt || 0) - (a.createdAt || 0);
      return daysUntil(a.nextDate) - daysUntil(b.nextDate);
    });

    const listEl = document.getElementById('sub-list');
    const emptyEl = document.getElementById('sub-empty');

    if (list.length === 0) {
      listEl.innerHTML = '';
      emptyEl.classList.remove('is-hidden');
      return;
    }

    emptyEl.classList.add('is-hidden');
    listEl.innerHTML = list
      .map((s) => {
        const paused = s.status === 'paused';
        const days = daysUntil(s.nextDate);
        const sym = CURRENCY_SYMBOL[s.currency] || s.currency;
        const mCny = monthlyCny(s);
        const catColor = CATEGORY_COLORS[s.category] || CATEGORY_COLORS['其他'];
        const initial = (s.name || '?').trim().slice(0, 1).toUpperCase();

        let badgeClass = '';
        let badgeText = '';
        if (paused) {
          badgeText = '已暂停';
        } else if (days < 0) {
          badgeClass = 'is-urgent';
          badgeText = `已过 ${Math.abs(days)} 天`;
        } else if (days === 0) {
          badgeClass = 'is-urgent';
          badgeText = '今天续费';
        } else if (days <= 7) {
          badgeClass = 'is-soon';
          badgeText = `${days} 天后`;
        } else {
          badgeText = `${days} 天后`;
        }

        const safeUrl = s.url ? normalizeUrl(s.url) : '';
        const nameHtml = safeUrl
          ? `<a class="sub-name" href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.name)} ↗</a>`
          : `<span class="sub-name">${escapeHtml(s.name)}</span>`;

        return `
          <article class="sub-row ${paused ? 'is-paused' : ''}" data-id="${escapeHtml(s.id)}">
            <div class="sub-main">
              <span class="sub-avatar" style="background:${colorForText(s.name)}">${escapeHtml(initial)}</span>
              <div class="sub-title-block">
                <div class="sub-name-line">${nameHtml}</div>
                ${s.note ? `<div class="sub-note">${escapeHtml(s.note)}</div>` : ''}
              </div>
            </div>

            <div class="sub-cat-cell">
              <span class="cat-tag"><span class="legend-dot" style="background:${catColor}"></span>${escapeHtml(s.category || '其他')}</span>
            </div>

            <div class="price-col mono">
              ${escapeHtml(sym)}${formatMoney(s.price, s.currency === 'JPY' ? 0 : 2)}<span class="price-cycle"> /${CYCLE_LABELS[s.cycle] || '月'}</span>
            </div>

            <div class="cny-col mono">¥${formatMoney(mCny, 2)}</div>

            <div class="due-col">
              <span class="due-date mono">${escapeHtml(s.nextDate || '—')}</span>
              <span class="due-badge ${badgeClass}">${badgeText}</span>
            </div>

            <div class="row-actions">
              ${!paused ? `<button type="button" class="mini-btn is-accent" data-action="renew-sub" data-id="${escapeHtml(s.id)}" title="标记已续费，自动顺延到下个周期">顺延</button>` : ''}
              <button type="button" class="mini-btn" data-action="edit-sub" data-id="${escapeHtml(s.id)}">编辑</button>
              <button type="button" class="mini-btn is-danger" data-action="delete-sub" data-id="${escapeHtml(s.id)}">删</button>
            </div>
          </article>
        `;
      })
      .join('');
  }

  /* ==================== 渲染：极简书签 ==================== */
  function renderBookmarks() {
    const groupsSet = new Set(['常用工具', '学习与技术', '投研与财经', '效率资源']);
    state.bookmarks.forEach((b) => {
      if (b.group) groupsSet.add(b.group);
    });
    const groups = ['全部', ...Array.from(groupsSet)];
    if (!groups.includes(ui.bmGroup)) ui.bmGroup = '全部';

    const filtersEl = document.getElementById('bm-group-filters');
    filtersEl.innerHTML = groups
      .map((g) => {
        const active = ui.bmGroup === g ? 'is-active' : '';
        return `<button type="button" class="pill ${active}" data-bm-group="${escapeHtml(g)}">${escapeHtml(g)}</button>`;
      })
      .join('');

    const q = ui.search.trim().toLowerCase();
    const list = state.bookmarks
      .filter((b) => {
        if (ui.pinnedOnly && !b.pinned) return false;
        if (ui.bmGroup !== '全部' && (b.group || '常用工具') !== ui.bmGroup) return false;
        if (q) {
          const hay = `${b.title} ${b.url} ${b.group || ''} ${b.note || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
        return (b.createdAt || 0) - (a.createdAt || 0);
      });

    document.getElementById('bm-total-count').textContent = `${list.length} 个`;
    const gridEl = document.getElementById('bm-grid');
    const emptyEl = document.getElementById('bm-empty');

    if (list.length === 0) {
      gridEl.innerHTML = '';
      emptyEl.classList.remove('is-hidden');
      return;
    }

    emptyEl.classList.add('is-hidden');
    gridEl.innerHTML = list
      .map((b) => {
        const safeUrl = normalizeUrl(b.url);
        const host = extractHost(safeUrl);
        const initial = (b.title || host || '?').trim().slice(0, 1).toUpperCase();
        const badgeBg = colorForText(b.title || host);

        return `
          <article class="bm-card" data-id="${escapeHtml(b.id)}">
            <a class="bm-link-area" href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer">
              <div class="bm-icon-box" style="background:${badgeBg};color:#ffffff;border-color:transparent">
                ${escapeHtml(initial)}
              </div>
              <div class="bm-meta">
                <h3 class="bm-title">${escapeHtml(b.title)}</h3>
                <div class="bm-host mono">${escapeHtml(host)}</div>
              </div>
            </a>
            ${b.note ? `<p class="bm-note">${escapeHtml(b.note)}</p>` : ''}
            <div class="bm-foot">
              <span class="bm-group-tag">${escapeHtml(b.group || '常用工具')}</span>
              <div class="bm-actions">
                <button type="button" class="mini-btn ${b.pinned ? 'pin-active' : ''}" data-action="pin-bm" data-id="${escapeHtml(b.id)}" title="${b.pinned ? '取消置顶' : '置顶'}">${b.pinned ? '★' : '☆'}</button>
                <button type="button" class="mini-btn" data-action="edit-bm" data-id="${escapeHtml(b.id)}">编辑</button>
                <button type="button" class="mini-btn is-danger" data-action="delete-bm" data-id="${escapeHtml(b.id)}">删</button>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function renderAll() {
    updateHeader();
    renderSubscriptions();
    renderBookmarks();
    updateSyncFooter();
  }

  /* ==================== 弹窗打开与提交 ==================== */
  function openSubDialog(sub = null) {
    const dialog = document.getElementById('dialog-sub');
    document.getElementById('dialog-sub-title').textContent = sub ? '编辑订阅' : '新增订阅';
    document.getElementById('sub-id').value = sub ? sub.id : '';
    document.getElementById('sub-name').value = sub ? sub.name : '';
    document.getElementById('sub-category').value = sub ? sub.category : 'AI工具';
    document.getElementById('sub-status').value = sub ? sub.status : 'active';
    document.getElementById('sub-price').value = sub ? sub.price : '';
    document.getElementById('sub-currency').value = sub ? sub.currency : 'CNY';
    document.getElementById('sub-cycle').value = sub ? sub.cycle : 'monthly';
    document.getElementById('sub-next-date').value = sub ? sub.nextDate : addDaysIso(30);
    document.getElementById('sub-url').value = sub ? (sub.url || '') : '';
    document.getElementById('sub-note').value = sub ? (sub.note || '') : '';
    dialog.showModal();
    document.getElementById('sub-name').focus();
  }

  function openBmDialog(bm = null) {
    const dialog = document.getElementById('dialog-bm');
    document.getElementById('dialog-bm-title').textContent = bm ? '编辑书签' : '新增书签';
    document.getElementById('bm-id').value = bm ? bm.id : '';
    document.getElementById('bm-title').value = bm ? bm.title : '';
    document.getElementById('bm-url').value = bm ? bm.url : '';
    document.getElementById('bm-group').value = bm ? (bm.group || '常用工具') : (ui.bmGroup !== '全部' ? ui.bmGroup : '常用工具');
    document.getElementById('bm-pinned').checked = bm ? Boolean(bm.pinned) : false;
    document.getElementById('bm-note').value = bm ? (bm.note || '') : '';
    dialog.showModal();
    document.getElementById('bm-title').focus();
  }

  function openBackupDialog() {
    document.getElementById('rate-USD').value = state.rates.USD;
    document.getElementById('rate-JPY').value = state.rates.JPY;
    document.getElementById('rate-HKD').value = state.rates.HKD;
    document.getElementById('rate-EUR').value = state.rates.EUR;
    document.getElementById('dialog-backup').showModal();
  }

  /* ==================== 事件绑定 ==================== */
  function bindEvents() {
    document.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.tab = btn.dataset.tab;
        renderAll();
      });
    });

    document.getElementById('global-search').addEventListener('input', (e) => {
      ui.search = e.target.value;
      renderAll();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
        e.preventDefault();
        document.getElementById('global-search').focus();
      }
    });

    document.getElementById('btn-theme').addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });

    document.getElementById('btn-primary-add').addEventListener('click', () => {
      if (ui.tab === 'subs') openSubDialog();
      else openBmDialog();
    });

    document.getElementById('btn-empty-add-sub').addEventListener('click', () => openSubDialog());
    document.getElementById('btn-empty-add-bm').addEventListener('click', () => openBmDialog());
    document.getElementById('btn-backup').addEventListener('click', openBackupDialog);
    document.getElementById('btn-open-rates').addEventListener('click', openBackupDialog);

    document.getElementById('btn-clear-demo').addEventListener('click', () => {
      const snapshot = JSON.parse(JSON.stringify(state));
      state.subscriptions = state.subscriptions.filter((s) => !s.id.startsWith('demo-'));
      state.bookmarks = state.bookmarks.filter((b) => !b.id.startsWith('demo-'));
      state.isDemo = false;
      saveState();
      renderAll();
      showToast('已清空示例数据', () => {
        state = snapshot;
        saveState();
        renderAll();
      });
    });

    document.getElementById('chk-show-paused').addEventListener('change', (e) => {
      ui.showPaused = e.target.checked;
      renderSubscriptions();
    });

    document.getElementById('sub-sort').addEventListener('change', (e) => {
      ui.subSort = e.target.value;
      renderSubscriptions();
    });

    document.getElementById('chk-pinned-only').addEventListener('change', (e) => {
      ui.pinnedOnly = e.target.checked;
      renderBookmarks();
    });

    // 委托点击：订阅分类过滤
    document.getElementById('sub-category-filters').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-sub-cat]');
      if (!btn) return;
      ui.subCategory = btn.dataset.subCat;
      renderSubscriptions();
    });

    // 委托点击：书签分组过滤
    document.getElementById('bm-group-filters').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-bm-group]');
      if (!btn) return;
      ui.bmGroup = btn.dataset.bmGroup;
      renderBookmarks();
    });

    // 委托点击：订阅行操作
    document.getElementById('sub-list').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const { action, id } = btn.dataset;
      const idx = state.subscriptions.findIndex((s) => s.id === id);
      if (idx === -1) return;

      if (action === 'edit-sub') {
        openSubDialog(state.subscriptions[idx]);
      } else if (action === 'renew-sub') {
        const prevDate = state.subscriptions[idx].nextDate;
        const nextDate = advanceCycleDate(prevDate, state.subscriptions[idx].cycle);
        state.subscriptions[idx].nextDate = nextDate;
        saveState();
        renderSubscriptions();
        showToast(`已顺延至 ${nextDate}`, () => {
          const target = state.subscriptions.find((s) => s.id === id);
          if (target) {
            target.nextDate = prevDate;
            saveState();
            renderSubscriptions();
          }
        });
      } else if (action === 'delete-sub') {
        const removed = state.subscriptions.splice(idx, 1)[0];
        saveState();
        renderSubscriptions();
        showToast(`已删除「${removed.name}」`, () => {
          state.subscriptions.splice(idx, 0, removed);
          saveState();
          renderSubscriptions();
        });
      }
    });

    // 委托点击：书签操作
    document.getElementById('bm-grid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const { action, id } = btn.dataset;
      const idx = state.bookmarks.findIndex((b) => b.id === id);
      if (idx === -1) return;

      if (action === 'pin-bm') {
        state.bookmarks[idx].pinned = !state.bookmarks[idx].pinned;
        saveState();
        renderBookmarks();
      } else if (action === 'edit-bm') {
        openBmDialog(state.bookmarks[idx]);
      } else if (action === 'delete-bm') {
        const removed = state.bookmarks.splice(idx, 1)[0];
        saveState();
        renderBookmarks();
        showToast(`已删除「${removed.title}」`, () => {
          state.bookmarks.splice(idx, 0, removed);
          saveState();
          renderBookmarks();
        });
      }
    });

    // 关闭弹窗按钮 + 点击遮罩关闭
    document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById(btn.dataset.closeDialog).close();
      });
    });

    document.querySelectorAll('dialog.modal').forEach((dialog) => {
      dialog.addEventListener('click', (e) => {
        if (e.target === dialog) dialog.close();
      });
    });

    // 提交订阅表单
    document.getElementById('form-sub').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('sub-id').value;
      const payload = {
        id: id || uid('sub'),
        name: document.getElementById('sub-name').value.trim(),
        category: document.getElementById('sub-category').value,
        status: document.getElementById('sub-status').value,
        price: Number(document.getElementById('sub-price').value) || 0,
        currency: document.getElementById('sub-currency').value,
        cycle: document.getElementById('sub-cycle').value,
        nextDate: document.getElementById('sub-next-date').value,
        url: document.getElementById('sub-url').value.trim(),
        note: document.getElementById('sub-note').value.trim(),
        createdAt: Date.now()
      };
      if (!payload.name) return;

      if (id) {
        const idx = state.subscriptions.findIndex((s) => s.id === id);
        if (idx !== -1) {
          payload.createdAt = state.subscriptions[idx].createdAt || Date.now();
          state.subscriptions[idx] = payload;
        }
      } else {
        state.subscriptions.unshift(payload);
      }

      saveState();
      renderSubscriptions();
      document.getElementById('dialog-sub').close();
      showToast(id ? '订阅已更新' : '已新增订阅');
    });

    // 提交书签表单
    document.getElementById('form-bm').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('bm-id').value;
      const title = document.getElementById('bm-title').value.trim();
      const url = normalizeUrl(document.getElementById('bm-url').value);
      if (!title || !url) return;

      const payload = {
        id: id || uid('bm'),
        title,
        url,
        group: document.getElementById('bm-group').value.trim() || '常用工具',
        pinned: document.getElementById('bm-pinned').checked,
        note: document.getElementById('bm-note').value.trim(),
        createdAt: Date.now()
      };

      if (id) {
        const idx = state.bookmarks.findIndex((b) => b.id === id);
        if (idx !== -1) {
          payload.createdAt = state.bookmarks[idx].createdAt || Date.now();
          state.bookmarks[idx] = payload;
        }
      } else {
        state.bookmarks.unshift(payload);
      }

      saveState();
      renderBookmarks();
      document.getElementById('dialog-bm').close();
      showToast(id ? '书签已更新' : '已新增书签');
    });

    // 备份：导出 JSON
    document.getElementById('btn-export-json').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pocketdesk-backup-${formatDateInput(new Date())}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('已导出 JSON 备份文件');
    });

    // 备份：复制 JSON
    document.getElementById('btn-copy-json').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(JSON.stringify(state, null, 2));
        showToast('备份 JSON 已复制到剪贴板');
      } catch {
        showToast('复制失败，请改用导出文件');
      }
    });

    // 备份：导入 JSON
    document.getElementById('input-import-json').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const imported = JSON.parse(String(reader.result));
          if (!Array.isArray(imported.subscriptions) && !Array.isArray(imported.bookmarks)) {
            showToast('JSON 格式不匹配，未导入');
            return;
          }
          state = {
            isDemo: Boolean(imported.isDemo),
            rates: { ...DEFAULT_RATES, ...(imported.rates || {}) },
            subscriptions: Array.isArray(imported.subscriptions) ? imported.subscriptions : [],
            bookmarks: Array.isArray(imported.bookmarks) ? imported.bookmarks : [],
            updatedAt: new Date().toISOString()
          };
          saveState();
          renderAll();
          document.getElementById('dialog-backup').close();
          showToast('备份已成功恢复');
        } catch {
          showToast('JSON 解析失败，请检查文件');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    // 保存汇率
    document.getElementById('form-rates').addEventListener('submit', (e) => {
      e.preventDefault();
      state.rates = {
        CNY: 1,
        USD: Number(document.getElementById('rate-USD').value) || DEFAULT_RATES.USD,
        JPY: Number(document.getElementById('rate-JPY').value) || DEFAULT_RATES.JPY,
        HKD: Number(document.getElementById('rate-HKD').value) || DEFAULT_RATES.HKD,
        EUR: Number(document.getElementById('rate-EUR').value) || DEFAULT_RATES.EUR
      };
      saveState();
      renderSubscriptions();
      document.getElementById('dialog-backup').close();
      showToast('参考汇率已更新');
    });

    // 恢复示例数据
    document.getElementById('btn-reset-demo').addEventListener('click', () => {
      state = createDemoData();
      saveState();
      renderAll();
      document.getElementById('dialog-backup').close();
      showToast('已恢复默认示例数据');
    });
  }

  initTheme();
  bindEvents();
  renderAll();
})();
