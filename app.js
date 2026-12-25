(() => {
  'use strict';

  const USER = 'Poboking';
  const API_USER = `https://api.github.com/users/${USER}`;
  const API_SEARCH = 'https://api.github.com/search/issues';
  const SEARCH_QUERY = `author:${USER} type:pr`;
  const TOKEN_KEY = 'poboking.gh_token';
  const THEME_KEY = 'poboking.theme';
  const CACHE_KEY = 'poboking.cache.v1';
  const FALLBACK_AVATAR = 'assets/avatar.png';
  const MAX_PAGES = 3;
  const HEATMAP_WEEKS = 20;

  const ICONS = {
    checkCircle:
      '<path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>',
    cancel:
      '<path fill="currentColor" d="M12 2C6.47 2 2 6.47 2 12s4.47 10 10 10 10-4.47 10-10S17.53 2 12 2zm5 13.59L15.59 17 12 13.41 8.41 17 7 15.59 10.59 12 7 8.41 8.41 7 12 10.59 15.59 7 17 8.41 13.41 12 17 15.59z"/>',
    comment:
      '<path fill="currentColor" d="M21.99 4c0-1.1-.89-2-1.99-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14l4 4-.01-18z"/>',
    sparkle:
      '<path fill="currentColor" d="M12 2l1.9 5.8L20 9.7l-5.2 3.6L16.7 19 12 15.6 7.3 19l1.9-5.7L4 9.7l6.1-1.9z"/>',
    external:
      '<path fill="currentColor" d="M19 19H5V5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z"/>',
    repo:
      '<path fill="currentColor" d="M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"/>',
    github:
      '<path fill="currentColor" d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.75 2.68 1.24 3.34.95.1-.74.4-1.24.72-1.53-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .96-.31 3.15 1.18a10.9 10.9 0 0 1 2.87-.39c.97 0 1.95.13 2.87.39 2.19-1.49 3.15-1.18 3.15-1.18.62 1.59.23 2.76.11 3.05.73.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14 0 1.54-.01 2.79-.01 3.17 0 .31.21.68.8.56A10.52 10.52 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"/>',
  };

  const MODE_TEXT = {
    loading: '正在连接 GitHub…',
    live: 'GitHub 实时同步',
    cache: '本地缓存数据',
    snapshot: '内置快照数据',
  };

  const $ = (id) => document.getElementById(id);

  const els = {
    syncPill: $('sync-pill'),
    syncText: $('sync-text'),
    refreshBtn: $('refresh-btn'),
    themeBtn: $('theme-btn'),
    tokenBtn: $('token-btn'),
    avatar: $('profile-avatar'),
    name: $('profile-name'),
    login: $('profile-login'),
    bio: $('profile-bio'),
    profileLink: $('profile-link'),
    followers: $('followers-count'),
    repos: $('repos-count'),
    mergeProgress: $('merge-progress'),
    mergeBar: $('merge-bar'),
    activitySub: $('activity-sub'),
    heatmap: $('heatmap'),
    prSummary: $('pr-summary'),
    grid: $('pr-grid'),
    empty: $('empty-state'),
    clearFilters: $('clear-filters'),
    search: $('search-input'),
    sort: $('sort-select'),
    apiDot: $('api-dot'),
    apiStatusText: $('api-status-text'),
    rateRemaining: $('rate-remaining'),
    rateLimit: $('rate-limit'),
    lastSync: $('last-sync'),
    prDialog: $('pr-dialog'),
    prDialogBody: $('pr-dialog-body'),
    prDialogClose: $('pr-dialog-close'),
    tokenDialog: $('token-dialog'),
    tokenInput: $('token-input'),
    tokenState: $('token-state'),
    tokenSave: $('token-save'),
    tokenClear: $('token-clear'),
    tokenClose: $('token-dialog-close'),
    snackbar: $('snackbar'),
  };

  const state = {
    profile: null,
    prs: [],
    totalCount: 0,
    mode: 'loading',
    lastSync: null,
    rate: null,
    filter: 'all',
    query: '',
    sort: 'updated',
    loading: false,
  };

  /* ------------------------------------------------------------------ utils */

  function reducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function getToken() {
    try {
      return (localStorage.getItem(TOKEN_KEY) || '').trim();
    } catch {
      return '';
    }
  }

  function setToken(value) {
    try {
      if (value) localStorage.setItem(TOKEN_KEY, value);
      else localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* storage unavailable */
    }
  }

  function createIcon(name, size = 15) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', String(size));
    svg.setAttribute('height', String(size));
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.innerHTML = ICONS[name] || '';
    return svg;
  }

  function showSnackbar(message) {
    els.snackbar.textContent = message;
    els.snackbar.classList.add('is-show');
    clearTimeout(showSnackbar.timer);
    showSnackbar.timer = setTimeout(() => els.snackbar.classList.remove('is-show'), 3400);
  }

  function formatInt(value) {
    const n = Number(value);
    return Number.isFinite(n) ? n.toLocaleString('zh-CN') : '--';
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function formatDateTime(date) {
    const d = date instanceof Date ? date : new Date(date);
    if (Number.isNaN(d.getTime())) return '时间未知';
    return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  }

  function formatRelative(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '时间未知';
    const diff = Date.now() - d.getTime();
    if (diff < 0) return '刚刚';
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return '刚刚';
    if (minutes < 60) return `${minutes} 分钟前`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} 小时前`;
    const days = Math.floor(hours / 24);
    if (days < 30) return `${days} 天前`;
    return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
  }

  function dayKey(date) {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
  }

  function formatDayKey(key) {
    const parts = String(key).split('-');
    if (parts.length !== 3) return key;
    return `${parts[0]}/${Number(parts[1])}/${Number(parts[2])}`;
  }

  function safeHex(color) {
    return /^[0-9a-fA-F]{6}$/.test(String(color)) ? String(color) : 'cccccc';
  }

  function parseRate(headers) {
    if (!headers || typeof headers.get !== 'function') return null;
    const remaining = headers.get('x-ratelimit-remaining');
    const limit = headers.get('x-ratelimit-limit');
    const reset = headers.get('x-ratelimit-reset');
    if (remaining === null && limit === null) return null;
    return {
      remaining: remaining === null ? '--' : remaining,
      limit: limit === null ? '--' : limit,
      reset: reset ? Number(reset) : null,
    };
  }

  /* ----------------------------------------------------------- normalizing */

  function statusOf(stateName, mergedAt) {
    if (mergedAt) return 'merged';
    return stateName === 'open' ? 'open' : 'closed';
  }

  function normalizeRest(item) {
    const repoUrl = String(item.repository_url || '');
    const repo = repoUrl.replace(/^https:\/\/api\.github\.com\/repos\//, '');
    const [owner = '', repoName = ''] = repo.split('/');
    const mergedAt = item.pull_request && item.pull_request.merged_at ? item.pull_request.merged_at : null;
    const stateName = String(item.state || 'open');
    return {
      key: `${repo}#${item.number}`,
      number: Number(item.number) || 0,
      title: String(item.title || ''),
      url: String(item.html_url || '#'),
      state: stateName,
      draft: Boolean(item.draft),
      status: statusOf(stateName, mergedAt),
      createdAt: String(item.created_at || ''),
      updatedAt: String(item.updated_at || ''),
      closedAt: item.closed_at ? String(item.closed_at) : null,
      mergedAt: mergedAt ? String(mergedAt) : null,
      comments: Number(item.comments) || 0,
      reactions: item.reactions ? Number(item.reactions.total_count) || 0 : 0,
      repo,
      owner,
      repoName,
      labels: Array.isArray(item.labels)
        ? item.labels.map((label) => ({ name: String(label.name || ''), color: String(label.color || 'cccccc') }))
        : [],
      body: typeof item.body === 'string' ? item.body : '',
    };
  }

  function normalizeStored(pr) {
    const repo = String(pr.repo || '');
    let owner = String(pr.owner || '');
    let repoName = String(pr.repo_name || pr.repoName || '');
    if ((!owner || !repoName) && repo.includes('/')) {
      const parts = repo.split('/');
      owner = owner || parts[0];
      repoName = repoName || parts[1];
    }
    const mergedAt = pr.merged_at || pr.mergedAt || null;
    const stateName = String(pr.state || 'open');
    return {
      key: `${repo}#${pr.number}`,
      number: Number(pr.number) || 0,
      title: String(pr.title || ''),
      url: String(pr.html_url || pr.url || '#'),
      state: stateName,
      draft: Boolean(pr.draft),
      status: mergedAt ? 'merged' : pr.status || statusOf(stateName, mergedAt),
      createdAt: String(pr.created_at || pr.createdAt || ''),
      updatedAt: String(pr.updated_at || pr.updatedAt || ''),
      closedAt: pr.closed_at || pr.closedAt || null,
      mergedAt: mergedAt ? String(mergedAt) : null,
      comments: Number(pr.comments) || 0,
      reactions: Number(pr.reactions) || 0,
      repo,
      owner,
      repoName,
      labels: Array.isArray(pr.labels)
        ? pr.labels.map((label) => ({ name: String(label.name || ''), color: String(label.color || 'cccccc') }))
        : [],
      body: typeof pr.body === 'string' ? pr.body : '',
    };
  }

  function toCompact(pr) {
    return {
      number: pr.number,
      title: pr.title,
      html_url: pr.url,
      state: pr.state,
      draft: pr.draft,
      created_at: pr.createdAt,
      updated_at: pr.updatedAt,
      closed_at: pr.closedAt,
      merged_at: pr.mergedAt,
      comments: pr.comments,
      reactions: pr.reactions,
      repo: pr.repo,
      owner: pr.owner,
      repo_name: pr.repoName,
      labels: pr.labels,
      body: pr.body.slice(0, 4000),
    };
  }

  function pickProfile(profile) {
    return {
      login: String(profile.login || USER),
      name: String(profile.name || profile.login || USER),
      avatar_url: String(profile.avatar_url || ''),
      bio: String(profile.bio || ''),
      html_url: String(profile.html_url || `https://github.com/${USER}`),
      followers: Number(profile.followers) || 0,
      following: Number(profile.following) || 0,
      public_repos: Number(profile.public_repos) || 0,
    };
  }

  function loadSnapshot() {
    const snap = window.POBOKING_SNAPSHOT;
    if (!snap || !snap.profile || !Array.isArray(snap.prs)) return null;
    return {
      profile: pickProfile(snap.profile),
      prs: snap.prs.map(normalizeStored),
      totalCount: Number(snap.totalCount) || snap.prs.length,
      fetchedAt: snap.fetchedAt || null,
    };
  }

  function loadCache() {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data || !data.profile || !Array.isArray(data.prs)) return null;
      return data;
    } catch {
      return null;
    }
  }

  function saveCache(payload) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
    } catch {
      /* quota or storage unavailable */
    }
  }

  /* -------------------------------------------------------------- rendering */

  function renderBio(text) {
    els.bio.replaceChildren();
    const content = String(text || '').replace(/\s+/g, ' ').trim();
    if (!content) {
      els.bio.textContent = '热爱开源与二次元的开发者。';
      return;
    }
    const tokens = content.split(/(https?:\/\/[^\s]+)/g);
    for (const token of tokens) {
      if (!token) continue;
      if (/^https?:\/\//.test(token)) {
        const a = document.createElement('a');
        a.href = token;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = token;
        els.bio.append(a);
      } else {
        els.bio.append(document.createTextNode(token));
      }
    }
  }

  function renderProfile(profile) {
    els.name.textContent = profile.name || profile.login || USER;
    els.login.textContent = profile.login || USER;
    renderBio(profile.bio);
    els.followers.textContent = formatInt(profile.followers);
    els.repos.textContent = formatInt(profile.public_repos);
    els.profileLink.href = profile.html_url || `https://github.com/${USER}`;
    if (profile.avatar_url && els.avatar.getAttribute('data-avatar-src') !== profile.avatar_url) {
      const img = els.avatar;
      img.onerror = () => {
        img.onerror = null;
        img.src = FALLBACK_AVATAR;
      };
      img.src = profile.avatar_url;
      img.setAttribute('data-avatar-src', profile.avatar_url);
    }
  }

  function computeStats(prs) {
    let merged = 0;
    let open = 0;
    let closed = 0;
    let drafts = 0;
    let comments = 0;
    const repos = new Set();
    for (const pr of prs) {
      if (pr.status === 'merged') merged += 1;
      else if (pr.status === 'open') open += 1;
      else closed += 1;
      if (pr.draft && pr.status === 'open') drafts += 1;
      comments += pr.comments;
      if (pr.repo) repos.add(pr.repo);
    }
    const total = prs.length;
    const rate = total ? Math.round((merged / total) * 100) : 0;
    return { total, merged, open, closed, drafts, comments, repos: repos.size, rate };
  }

  function animateCount(el, from, to) {
    if (reducedMotion()) {
      el.textContent = String(to);
      return;
    }
    const duration = 640;
    const startedAt = performance.now();
    const previous = Number(el.dataset.raf || 0);
    if (previous) cancelAnimationFrame(previous);
    const step = (now) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(from + (to - from) * eased));
      if (progress < 1) {
        el.dataset.raf = String(requestAnimationFrame(step));
      } else {
        el.textContent = String(to);
        el.dataset.raf = '';
      }
    };
    el.dataset.raf = String(requestAnimationFrame(step));
  }

  function setStatNumber(key, value, animate) {
    const el = document.querySelector(`[data-stat="${key}"]`);
    if (!el) return;
    const previous = el.dataset.value === undefined ? (animate ? 0 : value) : Number(el.dataset.value);
    el.dataset.value = String(value);
    if (!animate || previous === value) {
      el.textContent = formatInt(value);
    } else {
      animateCount(el, previous, value);
    }
  }

  function updateStats(stats, animate) {
    setStatNumber('total', stats.total, animate);
    setStatNumber('merged', stats.merged, animate);
    setStatNumber('open', stats.open, animate);
    setStatNumber('closed', stats.closed, animate);

    const footTotal = document.querySelector('[data-stat-foot="total"]');
    const footMerged = document.querySelector('[data-stat-foot="merged"]');
    const footOpen = document.querySelector('[data-stat-foot="open"]');
    const footClosed = document.querySelector('[data-stat-foot="closed"]');
    if (footTotal) footTotal.textContent = `跨越 ${stats.repos} 个开源仓库`;
    if (footMerged) footMerged.textContent = `合并率 ${stats.rate}%`;
    if (footOpen) footOpen.textContent = stats.drafts > 0 ? `${stats.drafts} 个草稿 · 等待审阅` : '等待维护者审阅';
    if (footClosed) footClosed.textContent = '未合并关闭';

    els.mergeBar.style.width = `${stats.rate}%`;
    els.mergeProgress.setAttribute('aria-valuenow', String(stats.rate));

    const counts = { all: stats.total, open: stats.open, merged: stats.merged, closed: stats.closed };
    document.querySelectorAll('[data-count]').forEach((el) => {
      const key = el.dataset.count;
      el.textContent = key in counts ? String(counts[key]) : '--';
    });
  }

  function renderHeatmap(prs) {
    const counts = new Map();
    for (const pr of prs) {
      const d = new Date(pr.createdAt);
      if (Number.isNaN(d.getTime())) continue;
      const key = dayKey(d);
      counts.set(key, (counts.get(key) || 0) + 1);
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const end = new Date(today);
    end.setDate(end.getDate() + (6 - end.getDay()));
    const start = new Date(end);
    start.setDate(start.getDate() - (HEATMAP_WEEKS * 7 - 1));

    const cells = [];
    let max = 0;
    let inRange = 0;
    for (let i = 0; i < HEATMAP_WEEKS * 7; i += 1) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const key = dayKey(d);
      const count = counts.get(key) || 0;
      const future = d > today;
      if (!future) {
        inRange += count;
        if (count > max) max = count;
      }
      cells.push({ d, key, count, future });
    }

    const frag = document.createDocumentFragment();
    cells.forEach((cell, i) => {
      const span = document.createElement('span');
      let level = 0;
      if (!cell.future && cell.count > 0) {
        level = Math.min(4, Math.max(1, Math.ceil((cell.count / Math.max(1, max)) * 4)));
      }
      span.className = `heat-cell lvl-${level}${cell.future ? ' is-future' : ''}`;
      span.style.setProperty('--i', String(i));
      span.title = cell.future ? '未来' : `${formatDayKey(cell.key)} · ${cell.count} 个 PR`;
      frag.append(span);
    });
    els.heatmap.replaceChildren(frag);
    els.heatmap.setAttribute('aria-label', `最近 ${HEATMAP_WEEKS} 周共创建 ${inRange} 个 PR 的活跃度热力图`);
    els.activitySub.textContent = `${formatDayKey(dayKey(start))} – ${formatDayKey(dayKey(today))} · 共 ${inRange} 个 PR`;
  }

  function stateContent(pr) {
    const frag = document.createDocumentFragment();
    if (pr.status === 'open') {
      const dot = document.createElement('span');
      dot.className = 'state-dot';
      frag.append(dot, document.createTextNode('进行中'));
    } else if (pr.status === 'merged') {
      frag.append(createIcon('checkCircle', 13), document.createTextNode('已合并'));
    } else {
      frag.append(createIcon('cancel', 13), document.createTextNode('已关闭'));
    }
    return frag;
  }

  function buildLabels(pr, className) {
    if (!pr.labels || !pr.labels.length) return null;
    const wrap = document.createElement('div');
    wrap.className = className;
    pr.labels.slice(0, className === 'pr-labels' ? 4 : 8).forEach((label) => {
      const pill = document.createElement('span');
      pill.className = 'label-pill';
      const dot = document.createElement('i');
      dot.className = 'label-dot';
      dot.style.background = `#${safeHex(label.color)}`;
      pill.append(dot, document.createTextNode(label.name));
      wrap.append(pill);
    });
    return wrap;
  }

  function buildCard(pr, index) {
    const card = document.createElement('article');
    card.className = 'pr-card';
    card.dataset.status = pr.status;
    card.dataset.key = pr.key;
    card.style.setProperty('--d', `${Math.min(index, 10) * 34}ms`);

    const top = document.createElement('div');
    top.className = 'pr-top';

    const tags = document.createElement('div');
    tags.className = 'pr-tags';
    const chip = document.createElement('span');
    chip.className = 'state-chip';
    chip.append(stateContent(pr));
    tags.append(chip);
    if (pr.draft && pr.status === 'open') {
      const draft = document.createElement('span');
      draft.className = 'draft-tag';
      draft.textContent = '草稿';
      tags.append(draft);
    }
    top.append(tags);

    const repo = document.createElement('span');
    repo.className = 'pr-repo';
    const repoImg = document.createElement('img');
    repoImg.className = 'repo-avatar';
    repoImg.loading = 'lazy';
    repoImg.alt = '';
    repoImg.width = 18;
    repoImg.height = 18;
    repoImg.src = `https://github.com/${encodeURIComponent(pr.owner || 'github')}.png?size=48`;
    repoImg.addEventListener('error', () => {
      const fallback = document.createElement('span');
      fallback.className = 'repo-fallback';
      fallback.setAttribute('aria-hidden', 'true');
      fallback.textContent = (pr.owner || '?').slice(0, 1).toUpperCase();
      repoImg.replaceWith(fallback);
    }, { once: true });
    const repoName = document.createElement('span');
    repoName.className = 'repo-name';
    repoName.textContent = pr.repo;
    repoName.title = pr.repo;
    repo.append(repoImg, repoName);
    top.append(repo);

    const title = document.createElement('h3');
    title.className = 'pr-title';
    const link = document.createElement('a');
    link.href = pr.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = pr.title;
    link.addEventListener('click', (event) => event.stopPropagation());
    title.append(link);

    card.append(top, title);

    const labels = buildLabels(pr, 'pr-labels');
    if (labels) card.append(labels);

    const meta = document.createElement('div');
    meta.className = 'pr-meta';
    const number = document.createElement('span');
    number.className = 'pr-number';
    number.textContent = `#${pr.number}`;
    const created = document.createElement('span');
    created.title = `创建于 ${formatDateTime(pr.createdAt)}`;
    created.textContent = `创建于 ${formatRelative(pr.createdAt)}`;
    meta.append(number, created);
    if (pr.comments > 0) {
      const comments = document.createElement('span');
      comments.title = `${pr.comments} 条评论`;
      comments.append(createIcon('comment', 13), document.createTextNode(String(pr.comments)));
      meta.append(comments);
    }
    if (pr.reactions > 0) {
      const reactions = document.createElement('span');
      reactions.title = `${pr.reactions} 个回应`;
      reactions.append(createIcon('sparkle', 13), document.createTextNode(String(pr.reactions)));
      meta.append(reactions);
    }
    card.append(meta);

    const foot = document.createElement('div');
    foot.className = 'pr-foot';
    const updated = document.createElement('span');
    updated.className = 'pr-updated';
    updated.title = `最近更新：${formatDateTime(pr.updatedAt)}`;
    updated.textContent = `更新于 ${formatRelative(pr.updatedAt)}`;

    const actions = document.createElement('div');
    actions.className = 'pr-actions';
    const detailBtn = document.createElement('button');
    detailBtn.type = 'button';
    detailBtn.className = 'btn text ripple';
    detailBtn.textContent = '详情';
    detailBtn.setAttribute('aria-label', `查看 PR #${pr.number} 详情`);
    detailBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      openDetail(pr);
    });

    const openLink = document.createElement('a');
    openLink.className = 'icon-btn ghost ripple';
    openLink.href = pr.url;
    openLink.target = '_blank';
    openLink.rel = 'noopener noreferrer';
    openLink.title = '在 GitHub 打开';
    openLink.setAttribute('aria-label', `在 GitHub 打开 PR #${pr.number}`);
    openLink.append(createIcon('external', 17));
    openLink.addEventListener('click', (event) => event.stopPropagation());

    actions.append(detailBtn, openLink);
    foot.append(updated, actions);
    card.append(foot);

    card.addEventListener('click', () => openDetail(pr));
    return card;
  }

  function visiblePRs() {
    const query = state.query.trim().toLowerCase();
    let list = state.prs.filter((pr) => state.filter === 'all' || pr.status === state.filter);
    if (query) {
      list = list.filter((pr) => {
        const labelText = pr.labels.map((label) => label.name).join(' ');
        return `${pr.title} ${pr.repo} #${pr.number} ${labelText}`.toLowerCase().includes(query);
      });
    }
    const sorted = list.slice();
    const byUpdated = (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt);
    switch (state.sort) {
      case 'created':
        sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case 'oldest':
        sorted.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        break;
      case 'comments':
        sorted.sort((a, b) => b.comments - a.comments || byUpdated(a, b));
        break;
      case 'repo':
        sorted.sort((a, b) => a.repo.localeCompare(b.repo) || byUpdated(a, b));
        break;
      default:
        sorted.sort(byUpdated);
    }
    return sorted;
  }

  function renderList() {
    const list = visiblePRs();
    const frag = document.createDocumentFragment();
    list.forEach((pr, index) => frag.append(buildCard(pr, index)));
    els.grid.replaceChildren(frag);
    els.empty.hidden = list.length > 0;

    const total = state.prs.length;
    const filtering = Boolean(state.query.trim()) || state.filter !== 'all';
    if (!total) {
      els.prSummary.textContent = '暂未获取到 PR 数据';
    } else if (filtering) {
      els.prSummary.textContent = `筛选出 ${list.length} / ${total} 个 PR`;
    } else {
      const repos = new Set(state.prs.map((pr) => pr.repo)).size;
      els.prSummary.textContent = `共 ${total} 个 PR · 覆盖 ${repos} 个开源仓库`;
    }
  }

  function renderAll(animate) {
    if (state.profile) renderProfile(state.profile);
    const stats = computeStats(state.prs);
    updateStats(stats, animate);
    renderHeatmap(state.prs);
    renderList();
    updateTokenState();
  }

  /* ----------------------------------------------------------------- dialog */

  function addMeta(grid, label, value) {
    const cell = document.createElement('div');
    const key = document.createElement('span');
    key.textContent = label;
    const val = document.createElement('b');
    val.textContent = value;
    cell.append(key, val);
    grid.append(cell);
  }

  function openDetail(pr) {
    const body = els.prDialogBody;
    body.replaceChildren();

    const chips = document.createElement('div');
    chips.className = 'detail-chips';
    const statusChip = document.createElement('span');
    statusChip.className = 'detail-state-chip';
    statusChip.dataset.status = pr.status;
    statusChip.append(stateContent(pr));
    const repoChip = document.createElement('span');
    repoChip.className = 'detail-repo';
    repoChip.append(createIcon('repo', 15), document.createTextNode(pr.repo));
    chips.append(statusChip, repoChip);
    if (pr.draft) {
      const draft = document.createElement('span');
      draft.className = 'draft-tag';
      draft.textContent = '草稿';
      chips.append(draft);
    }

    const title = document.createElement('h2');
    title.className = 'detail-title';
    title.id = 'pr-dialog-title';
    title.textContent = pr.title;

    body.append(chips, title);

    const labels = buildLabels(pr, 'detail-labels');
    if (labels) body.append(labels);

    const meta = document.createElement('div');
    meta.className = 'detail-meta';
    addMeta(meta, 'PR 编号', `#${pr.number}`);
    addMeta(meta, '创建时间', formatDateTime(pr.createdAt));
    addMeta(meta, '最近更新', formatDateTime(pr.updatedAt));
    if (pr.mergedAt) addMeta(meta, '合并时间', formatDateTime(pr.mergedAt));
    else if (pr.closedAt) addMeta(meta, '关闭时间', formatDateTime(pr.closedAt));
    addMeta(meta, '评论', `${pr.comments} 条`);
    addMeta(meta, '回应', `${pr.reactions} 个`);
    body.append(meta);

    const text = pr.body && pr.body.trim() ? pr.body.trim() : '';
    const bodyText = document.createElement('p');
    bodyText.className = 'detail-body';
    if (text) {
      bodyText.textContent = text.length > 4000 ? `${text.slice(0, 4000)}\n…（正文过长，已截断）` : text;
    } else {
      bodyText.textContent = '这个 PR 没有填写描述正文。';
      bodyText.classList.add('is-empty');
    }
    body.append(bodyText);

    const actions = document.createElement('div');
    actions.className = 'dialog-actions';
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn text ripple';
    closeBtn.textContent = '关闭';
    closeBtn.addEventListener('click', () => els.prDialog.close());
    const openBtn = document.createElement('a');
    openBtn.className = 'btn filled ripple';
    openBtn.href = pr.url;
    openBtn.target = '_blank';
    openBtn.rel = 'noopener noreferrer';
    openBtn.append(createIcon('github', 17), document.createTextNode('在 GitHub 打开'));
    actions.append(closeBtn, openBtn);
    body.append(actions);

    els.prDialog.showModal();
  }

  /* ------------------------------------------------------------ status + api */

  function setMode(mode, detail) {
    state.mode = mode;
    const label = MODE_TEXT[mode] || '未知状态';
    els.syncPill.dataset.mode = mode;
    els.apiDot.dataset.mode = mode;
    els.syncText.textContent = label;
    els.apiStatusText.textContent =
      mode === 'live'
        ? '数据来源：GitHub REST API（实时）'
        : mode === 'cache'
          ? '数据来源：本机缓存（GitHub REST API）'
          : mode === 'snapshot'
            ? '数据来源：页面内置快照（GitHub REST API）'
            : '数据来源：GitHub REST API';
    if (detail) {
      els.syncPill.title = detail;
      els.apiDot.title = detail;
    }
    const loading = mode === 'loading';
    els.refreshBtn.disabled = loading;
    els.refreshBtn.classList.toggle('is-spinning', loading);
    els.refreshBtn.setAttribute('aria-busy', String(loading));
  }

  function updateRate(rate, kind) {
    if (!rate) return;
    state.rate = rate;
    const remaining = rate.remaining;
    const limit = rate.limit;
    els.rateRemaining.textContent = remaining;
    els.rateLimit.textContent = limit;
    const resetText = rate.reset ? ` · 重置于 ${formatDateTime(new Date(rate.reset * 1000))}` : '';
    const label = kind === 'search' ? '搜索接口' : '核心接口';
    const pill = els.rateRemaining.closest('.rate-pill');
    if (pill) pill.title = `${label}配额 ${remaining}/${limit}${resetText}`;
  }

  function updateLastSync(dateLike) {
    const d = dateLike instanceof Date ? dateLike : new Date(dateLike);
    if (Number.isNaN(d.getTime())) return;
    state.lastSync = d;
    els.lastSync.textContent = ` 上次同步：${formatDateTime(d)}`;
  }

  function updateTokenState() {
    const hasToken = Boolean(getToken());
    els.tokenState.textContent = hasToken
      ? '当前：已配置 Token（仅保存在本机浏览器）'
      : '当前：匿名访问（配额较低，必要时可填写 Token）';
  }

  async function ghFetch(url, signal) {
    const headers = { Accept: 'application/vnd.github+json' };
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    let res;
    try {
      res = await fetch(url, { headers, signal, cache: 'no-store' });
    } catch (error) {
      if (error && error.name === 'AbortError') throw error;
      throw new Error('网络请求失败，请检查网络连接');
    }
    const rate = parseRate(res.headers);
    if (!res.ok) {
      let message = `GitHub API 返回 ${res.status}`;
      try {
        const data = await res.json();
        if (data && data.message) message = data.message;
      } catch {
        /* body not json */
      }
      const error = new Error(message);
      error.status = res.status;
      error.rate = rate;
      throw error;
    }
    return { data: await res.json(), rate };
  }

  async function fetchPrs(signal) {
    const items = [];
    let total = 0;
    let rate = null;
    for (let page = 1; page <= MAX_PAGES; page += 1) {
      const url = `${API_SEARCH}?q=${encodeURIComponent(SEARCH_QUERY)}&sort=updated&order=desc&per_page=100&page=${page}`;
      const result = await ghFetch(url, signal);
      if (result.rate) rate = result.rate;
      const data = result.data || {};
      total = Number(data.total_count) || total;
      const pageItems = Array.isArray(data.items) ? data.items : [];
      items.push(...pageItems);
      if (items.length >= total || pageItems.length === 0) break;
    }
    return { items, total, rate };
  }

  async function loadData({ manual = false } = {}) {
    if (state.loading) return;
    state.loading = true;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    setMode('loading');

    try {
      const [profileRes, prsRes] = await Promise.all([
        ghFetch(API_USER, controller.signal),
        fetchPrs(controller.signal),
      ]);
      const profile = pickProfile(profileRes.data);
      const prs = prsRes.items.map(normalizeRest);
      const payload = {
        profile,
        prs: prs.map(toCompact),
        totalCount: prsRes.total || prs.length,
        fetchedAt: new Date().toISOString(),
      };
      state.profile = profile;
      state.prs = prs;
      state.totalCount = payload.totalCount;
      saveCache(payload);
      updateRate(profileRes.rate || prsRes.rate, profileRes.rate ? 'core' : 'search');
      updateLastSync(payload.fetchedAt);
      setMode('live', `已从 GitHub REST API 实时获取 · ${formatDateTime(payload.fetchedAt)}`);
      renderAll(true);
      if (manual) showSnackbar('已实时刷新 GitHub 数据 ✨');
    } catch (error) {
      controller.abort();
      const reason = error && error.name === 'AbortError' ? '请求超时' : (error && error.message) || '未知错误';
      if (error && error.rate) updateRate(error.rate, 'search');

      const cache = loadCache();
      const cachedAt = cache && cache.fetchedAt ? new Date(cache.fetchedAt) : null;
      if (cache && cachedAt && !Number.isNaN(cachedAt.getTime())) {
        state.profile = pickProfile(cache.profile);
        state.prs = cache.prs.map(normalizeStored);
        state.totalCount = Number(cache.totalCount) || state.prs.length;
        updateLastSync(cachedAt);
        setMode('cache', `${reason} · 展示 ${formatDateTime(cachedAt)} 的本地缓存`);
        renderAll(false);
        if (manual) showSnackbar('实时同步失败，已展示本地缓存');
      } else {
        const snapshot = loadSnapshot();
        if (snapshot) {
          state.profile = snapshot.profile;
          state.prs = snapshot.prs;
          state.totalCount = snapshot.totalCount;
          if (snapshot.fetchedAt) updateLastSync(snapshot.fetchedAt);
          renderAll(false);
        }
        setMode('snapshot', `${reason} · 展示页面内置快照`);
        if (manual) showSnackbar(`实时同步失败：${reason}`);
      }
    } finally {
      clearTimeout(timer);
      state.loading = false;
      els.refreshBtn.disabled = false;
      els.refreshBtn.classList.remove('is-spinning');
      els.refreshBtn.setAttribute('aria-busy', 'false');
    }
  }

  /* ----------------------------------------------------------------- theme */

  function initTheme() {
    const theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
    applyThemeLabel(theme);
  }

  function applyThemeLabel(theme) {
    const dark = theme === 'dark';
    els.themeBtn.setAttribute('aria-label', dark ? '切换到浅色主题' : '切换到深色主题');
    els.themeBtn.title = dark ? '切换到浅色主题' : '切换到深色主题';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = dark ? '#1b1116' : '#fff7fa';
  }

  function toggleTheme() {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      /* ignore */
    }
    applyThemeLabel(next);
  }

  /* ---------------------------------------------------------------- binding */

  function bindEvents() {
    els.refreshBtn.addEventListener('click', () => loadData({ manual: true }));
    els.themeBtn.addEventListener('click', toggleTheme);

    els.tokenBtn.addEventListener('click', () => {
      updateTokenState();
      els.tokenInput.value = '';
      els.tokenInput.placeholder = getToken() ? '已保存 Token，输入新值可替换' : 'ghp_… 或 github_pat_…';
      els.tokenDialog.showModal();
      els.tokenInput.focus();
    });
    els.tokenClose.addEventListener('click', () => els.tokenDialog.close());
    els.tokenSave.addEventListener('click', () => {
      const value = els.tokenInput.value.trim().replace(/\s+/g, '');
      if (value) {
        setToken(value);
        showSnackbar('Token 已保存在本机，正在刷新数据…');
      }
      els.tokenDialog.close();
      updateTokenState();
      if (value) loadData({ manual: true });
    });
    els.tokenClear.addEventListener('click', () => {
      setToken('');
      els.tokenInput.value = '';
      updateTokenState();
      showSnackbar('已清除本机保存的 Token');
    });

    document.querySelectorAll('.chip[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.filter = btn.dataset.filter;
        document.querySelectorAll('.chip[data-filter]').forEach((other) => {
          const active = other === btn;
          other.classList.toggle('is-active', active);
          other.setAttribute('aria-pressed', String(active));
        });
        renderList();
      });
    });

    let searchTimer = 0;
    els.search.addEventListener('input', () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        state.query = els.search.value;
        renderList();
      }, 180);
    });

    els.sort.addEventListener('change', () => {
      state.sort = els.sort.value;
      renderList();
    });

    els.clearFilters.addEventListener('click', () => {
      state.filter = 'all';
      state.query = '';
      state.sort = 'updated';
      els.search.value = '';
      els.sort.value = 'updated';
      document.querySelectorAll('.chip[data-filter]').forEach((btn) => {
        const active = btn.dataset.filter === 'all';
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
      renderList();
    });

    els.prDialogClose.addEventListener('click', () => els.prDialog.close());
    [els.prDialog, els.tokenDialog].forEach((dialog) => {
      dialog.addEventListener('click', (event) => {
        if (event.target === dialog) dialog.close();
      });
    });

    document.addEventListener('pointerdown', (event) => {
      if (reducedMotion()) return;
      const origin = event.target instanceof Element ? event.target.closest('.ripple') : null;
      if (!origin) return;
      const rect = origin.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 1.15;
      const wave = document.createElement('span');
      wave.className = 'ripple-wave';
      wave.style.width = `${size}px`;
      wave.style.height = `${size}px`;
      wave.style.left = `${event.clientX - rect.left - size / 2}px`;
      wave.style.top = `${event.clientY - rect.top - size / 2}px`;
      origin.append(wave);
      wave.addEventListener('animationend', () => wave.remove(), { once: true });
    });
  }

  /* -------------------------------------------------------------------- init */

  function init() {
    bindEvents();
    initTheme();

    const snapshot = loadSnapshot();
    if (snapshot) {
      state.profile = snapshot.profile;
      state.prs = snapshot.prs;
      state.totalCount = snapshot.totalCount;
      if (snapshot.fetchedAt) {
        els.lastSync.textContent = ` 内置快照同步于：${formatDateTime(snapshot.fetchedAt)}`;
      }
      renderAll(false);
    } else {
      setMode('loading');
    }

    loadData();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
