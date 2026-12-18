/* GameSentry 用户端交互逻辑 */
(function () {
  'use strict';

  GS.load();

  var view = document.getElementById('view');
  var modalRoot = document.getElementById('modal-root');
  var drawerRoot = document.getElementById('drawer-root');
  var toastRoot = document.getElementById('toast-root');
  var authSlot = document.getElementById('auth-slot');
  var bellBadge = document.getElementById('bell-badge');

  function h(str) { return GS.esc(str); }
  function pad(n) { return String(n).padStart(2, '0'); }
  function now() { return Date.now(); }
  function state() { return GS.state; }

  var ICONS = {
    megaphone: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11v2a1 1 0 001 1h2l5 3V7L6 10H4a1 1 0 00-1 1z"/><path d="M14 9a4 4 0 010 6"/><path d="M17.5 6.5a8 8 0 010 11"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 5.6a5.5 5.5 0 00-7.8 0L12 6.6l-1-1a5.5 5.5 0 00-7.8 7.8l1 1L12 22l7.8-7.6 1-1a5.5 5.5 0 000-7.8z"/></svg>',
    reply: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 016 6v4"/></svg>',
    flag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4"/><path d="M5 4h11l-1.5 4L16 12H5"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg>',
    clock: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    spark: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3z"/><path d="M19 16l.7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7L19 16z"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 10-2.3 6.3"/><path d="M20 4v7h-7"/></svg>',
    chat: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 01-8 8H7l-4 2 1-5a8 8 0 1117-5z"/></svg>',
    doc: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h6"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>'
  };

  var ui = {
    newsGame: 'all',
    subscribedOnly: false,
    articleId: null,
    calendarMonth: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    calendarView: 'month',
    calGame: 'all',
    calType: 'all',
    gachaGame: 'arknights',
    gachaEventId: null,
    gachaMode: 'one',
    gachaCount: 2,
    gachaResult: null,
    replyTarget: null,
    authTab: 'login',
    authNotice: '',
    sentCode: null,
    sentEmail: null
  };

  /* ---------------- 通用工具 ---------------- */
  function toast(msg, type) {
    var el = document.createElement('div');
    el.className = 'toast ' + (type || 'success');
    el.textContent = msg;
    toastRoot.appendChild(el);
    setTimeout(function () {
      el.classList.add('hide');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 260);
    }, 3400);
  }

  function getCurrentUser() {
    var id = GS.getCurrentUserId();
    if (!id) return null;
    var u = GS.getUser(id);
    if (!u) { GS.setCurrentUserId(null); return null; }
    return u;
  }

  function ensureLogin(notice) {
    var u = getCurrentUser();
    if (!u) {
      openAuthModal('login', notice || '请先登录后继续操作');
      return null;
    }
    return u;
  }

  function ensureInteraction(actionName) {
    var u = getCurrentUser();
    if (!u) {
      openAuthModal('login', '请先登录后参与互动');
      return null;
    }
    if (GS.isBanned(u)) {
      toast('账号已被封禁，无法进行该操作', 'error');
      return null;
    }
    if (GS.isMuted(u)) {
      toast('你已被禁言至 ' + GS.fmtDateTime(u.mutedUntil) + '，暂时无法' + actionName, 'error');
      return null;
    }
    return u;
  }

  function gameTag(game) {
    if (!game) return '';
    return '<span class="game-tag" style="--gc:' + game.color + '"><span class="dot"></span>' + h(game.name) + '</span>';
  }

  function typeBadge(type) {
    return '<span class="badge ' + (type === 'activity' ? 'badge-primary' : 'badge-violet') + '">' + (type === 'activity' ? '活动' : '卡池') + '</span>';
  }

  function statusBadge(status) {
    var cls = status.key === 'ongoing' ? 'badge-success' : status.key === 'upcoming' ? 'badge-info' : status.key === 'canceled' ? 'badge-danger' : '';
    return '<span class="badge ' + cls + '">' + status.label + '</span>';
  }

  function findEvent(id) {
    var list = state().events;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function startOfDay(ts) {
    var d = new Date(ts);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }

  function endOfDay(ts) {
    var d = new Date(ts);
    d.setHours(23, 59, 59, 999);
    return d.getTime();
  }

  function dateKey(ts) {
    var d = new Date(ts);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function parseDayKey(key) {
    var p = String(key).split('-');
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }

  function describeReminder(r) {
    var ch = [];
    if (r.inapp) ch.push('站内消息');
    if (r.email) ch.push('邮件');
    var pts = [];
    if (r.start) pts.push('开始时');
    if (r.before24h) pts.push('到期前 24 小时');
    return (ch.join(' + ') || '无渠道') + ' · ' + (pts.join('、') || '无提醒点');
  }

  /* ---------------- 路由与渲染 ---------------- */
  function getRoute() {
    var raw = (location.hash || '#/news').replace(/^#\/?/, '');
    var parts = raw.split('/').filter(Boolean);
    if (!parts.length) return { name: 'news', arg: null };
    if (parts[0] === 'news' && parts[1]) return { name: 'article', arg: parts[1] };
    if (['news', 'calendar', 'gacha', 'characters', 'feedback'].indexOf(parts[0]) === -1) return { name: 'news', arg: null };
    return { name: parts[0], arg: parts[1] || null };
  }

  function renderHeader() {
    var u = getCurrentUser();
    var route = getRoute();
    var active = route.name === 'article' ? 'news' : route.name;
    var links = document.querySelectorAll('.nav-link');
    for (var i = 0; i < links.length; i++) {
      links[i].classList.toggle('active', links[i].getAttribute('data-nav') === active);
    }
    if (u && GS.isBanned(u)) {
      authSlot.innerHTML = '<span class="status-pill danger">已封禁</span><button type="button" class="btn btn-ghost btn-sm" data-action="logout">退出</button>';
    } else if (u) {
      var muted = GS.isMuted(u);
      var name = u.nickname || u.email || '用户';
      authSlot.innerHTML =
        '<div class="user-chip">' +
          '<div class="avatar">' + h(name.slice(0, 1).toUpperCase()) + '</div>' +
          '<div class="user-meta"><strong>' + h(name) + '</strong><span>' + h(u.email) + '</span></div>' +
          (muted ? '<span class="status-pill warn">禁言中</span>' : '') +
        '</div>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-action="logout">退出</button>';
    } else {
      authSlot.innerHTML = '<button type="button" class="btn btn-ghost btn-sm" data-action="open-login">登录</button><button type="button" class="btn btn-primary btn-sm" data-action="open-register">注册</button>';
    }
    updateBellBadge();
  }

  function updateBellBadge() {
    var count = GS.activeAnnouncements().length;
    var u = getCurrentUser();
    if (u && !GS.isBanned(u)) {
      var rems = state().reminders[u.id] || {};
      Object.keys(rems).forEach(function (eid) {
        var e = findEvent(eid);
        var r = rems[eid];
        if (e && !e.canceled && e.endAt > now() && r && (r.inapp || r.email)) count++;
      });
    }
    if (count > 0) {
      bellBadge.textContent = count > 99 ? '99+' : String(count);
      bellBadge.classList.add('show');
    } else {
      bellBadge.classList.remove('show');
    }
  }

  function render(keepScroll) {
    var y = keepScroll ? window.scrollY : null;
    renderHeader();
    var u = getCurrentUser();
    if (u && GS.isBanned(u)) {
      view.innerHTML = bannedHTML(u);
      if (!keepScroll) window.scrollTo(0, 0);
      return;
    }
    var route = getRoute();
    if (route.name === 'news') {
      ui.articleId = null;
      renderNewsList();
    } else if (route.name === 'article') {
      ui.articleId = route.arg;
      renderArticle();
    } else if (route.name === 'calendar') {
      renderCalendar();
    } else if (route.name === 'gacha') {
      renderGacha();
    } else if (route.name === 'characters') {
      renderCharacters();
    } else if (route.name === 'feedback') {
      renderFeedback();
    }
    if (keepScroll && y !== null) {
      requestAnimationFrame(function () { window.scrollTo(0, y); });
    } else if (!keepScroll) {
      window.scrollTo(0, 0);
    }
    var replyInput = view.querySelector('.reply-form textarea');
    if (replyInput) replyInput.focus();
  }

  function bannedHTML(u) {
    return '<div class="banned-screen">' +
      '<div class="wall-icon">' + ICONS.lock + '</div>' +
      '<h2>账号已被封禁</h2>' +
      '<p>你的账号（' + h(u.email) + '）已被运维封禁至 <strong>' + GS.fmtDateTime(u.bannedUntil) + '</strong>。封禁期间禁止登录与全部互动，到期后将自动恢复。</p>' +
      '<div class="wall-actions"><button type="button" class="btn btn-secondary" data-action="logout">退出登录</button></div>' +
    '</div>';
  }

  function renderLoginWall(icon, title, desc) {
    view.innerHTML = '<div class="login-wall">' +
      '<div class="wall-icon">' + icon + '</div>' +
      '<h2>' + h(title) + '</h2>' +
      '<p>' + h(desc) + '</p>' +
      '<div class="wall-actions">' +
        '<button type="button" class="btn btn-primary" data-action="open-login">登录</button>' +
        '<button type="button" class="btn btn-secondary" data-action="open-register">注册账号</button>' +
        '<a class="btn btn-ghost" href="#/news">先浏览公开资讯</a>' +
      '</div>' +
      '<p class="tiny">游客可浏览资讯与日历；登录后可绑定角色、订阅、评论、设置提醒、使用抽卡规划与提交反馈。</p>' +
    '</div>';
  }

  /* ---------------- 弹窗与抽屉 ---------------- */
  function openModal(html, opts) {
    opts = opts || {};
    var size = opts.size === 'lg' ? ' modal-lg' : opts.size === 'sm' ? ' modal-sm' : '';
    modalRoot.innerHTML = '<div class="modal-backdrop" data-action="modal-backdrop"><div class="modal' + size + '" role="dialog" aria-modal="true">' + html + '</div></div>';
    document.body.classList.add('modal-open');
    var first = modalRoot.querySelector('input:not([type=hidden]), textarea, select');
    if (first) {
      setTimeout(function () { try { first.focus(); } catch (e) {} }, 60);
    }
  }

  function closeModal() {
    modalRoot.innerHTML = '';
    document.body.classList.remove('modal-open');
  }

  function closeDrawer() {
    drawerRoot.innerHTML = '';
  }

  function openDrawer() {
    drawerRoot.innerHTML =
      '<div class="drawer-backdrop" data-action="drawer-backdrop"></div>' +
      '<aside class="drawer" role="dialog" aria-label="消息与提醒">' +
        '<div class="drawer-head"><h3>消息与提醒</h3><button type="button" class="modal-close" data-action="close-drawer" aria-label="关闭">&times;</button></div>' +
        '<div class="drawer-body">' + buildNotificationsHTML() + '</div>' +
      '</aside>';
  }

  function buildNotificationsHTML() {
    var s = state();
    var u = getCurrentUser();
    var anns = GS.activeAnnouncements();
    var annHtml = anns.length
      ? anns.map(function (a) {
          var scope = a.scope === 'global' ? '<span class="badge badge-warn">全站</span>' : '<span class="badge badge-info">' + h((GS.getGame(a.gameId) || {}).name || '单游戏') + '</span>';
          return '<div class="notif-item"><h5>' + scope + ' ' + h(a.title) + '</h5><p>' + h(a.content) + '</p>' +
            '<div class="notif-tags"><span class="tiny">有效期至 ' + GS.fmtDateTime(a.expiresAt) + '</span></div></div>';
        }).join('')
      : '<div class="notif-empty">当前没有生效中的公告。</div>';

    var remindHtml;
    if (!u) {
      remindHtml = '<div class="notif-empty">登录后可查看和管理你设置的活动、卡池提醒。<br><button type="button" class="link-btn" data-action="open-login">登录 / 注册</button></div>';
    } else {
      var rems = s.reminders[u.id] || {};
      var items = Object.keys(rems).map(function (eid) {
        var e = findEvent(eid);
        var r = rems[eid];
        if (!e || e.canceled || !r || (!r.inapp && !r.email)) return '';
        var g = GS.getGame(e.gameId);
        var st = GS.eventStatus(e);
        var tags = [];
        if (r.inapp) tags.push('<span class="badge badge-primary">站内消息</span>');
        if (r.email) tags.push('<span class="badge badge-info">邮件</span>');
        if (r.start) tags.push('<span class="badge">开始时</span>');
        if (r.before24h) tags.push('<span class="badge">到期前 24 小时</span>');
        return '<div class="notif-item">' +
          '<h5>' + h(e.title) + '</h5>' +
          '<p>' + (g ? h(g.name) + ' · ' : '') + h(GS.fmtRange(e.startAt, e.endAt)) + ' · ' + st.label + '</p>' +
          '<div class="notif-tags">' + tags.join('') + '</div>' +
          '</div>';
      }).filter(Boolean);
      remindHtml = items.length ? items.join('') : '<div class="notif-empty">还没有开启任何提醒。前往日历为活动或卡池设置提醒。</div>';
      if (items.length) {
        remindHtml += '<div style="margin-top:10px"><a class="link-btn" href="#/calendar" data-action="close-drawer">前往活动与卡池日历 →</a></div>';
      }
    }

    return '<section class="notif-section"><h4>' + ICONS.megaphone + ' 公告</h4>' + annHtml + '</section>' +
      '<section class="notif-section"><h4>' + ICONS.clock + ' 提醒计划</h4>' + remindHtml + '</section>';
  }

  function openAuthModal(tab, notice) {
    if (getCurrentUser()) return;
    closeDrawer();
    ui.authTab = tab || 'login';
    ui.authNotice = notice || '';
    ui.sentCode = null;
    ui.sentEmail = null;
    renderAuthModal();
  }

  function renderAuthModal() {
    var isLogin = ui.authTab === 'login';
    var tabs = '<div class="auth-tabs">' +
      '<button type="button" class="auth-tab' + (isLogin ? ' active' : '') + '" data-action="auth-tab" data-tab="login">登录</button>' +
      '<button type="button" class="auth-tab' + (!isLogin ? ' active' : '') + '" data-action="auth-tab" data-tab="register">注册</button>' +
      '</div>';
    var notice = ui.authNotice ? '<div class="notice notice-info" style="margin-bottom:14px">' + h(ui.authNotice) + '</div>' : '';
    var body;
    if (isLogin) {
      body = '<form data-form="user-login">' +
        '<div class="form-field"><label>邮箱</label><input class="input" type="email" name="email" placeholder="name@example.com" autocomplete="username" required></div>' +
        '<div class="form-field"><label>密码</label><input class="input" type="password" name="password" placeholder="请输入密码" autocomplete="current-password" required></div>' +
        '<div class="form-error" id="auth-error"></div>' +
        '<button type="submit" class="btn btn-primary btn-block btn-lg">登录</button>' +
        '<div class="demo-fill"><span>演示账号：traveler@example.com / 123456</span><button type="button" class="link-btn" data-action="fill-demo">一键填入</button></div>' +
        '</form>';
    } else {
      body = '<form data-form="user-register">' +
        '<div class="form-field"><label>邮箱</label><input class="input" type="email" name="email" placeholder="name@example.com" autocomplete="username" required></div>' +
        '<div class="form-field"><label>验证码</label><div class="code-row"><input class="input" name="code" placeholder="6 位验证码" inputmode="numeric" autocomplete="one-time-code" required><button type="button" class="btn btn-secondary" data-action="send-code">获取验证码</button></div><div class="form-hint" id="code-hint">原型演示：点击获取后显示模拟验证码</div></div>' +
        '<div class="form-field"><label>设置密码</label><input class="input" type="password" name="password" placeholder="至少 6 位字符" autocomplete="new-password" required></div>' +
        '<div class="form-error" id="auth-error"></div>' +
        '<button type="submit" class="btn btn-primary btn-block btn-lg">注册并登录</button>' +
        '<div class="auth-note">注册成功后将自动登录。邮箱用于接收验证码与（用户主动开启的）邮件提醒。</div>' +
        '</form>';
    }
    openModal(
      '<div class="modal-header"><div><h3>' + (isLogin ? '登录 GameSentry' : '注册 GameSentry 账号') + '</h3><div class="modal-sub">邮箱注册并验证登录；游客也可浏览公开资讯与日历。</div></div><button type="button" class="modal-close" data-action="close-modal" aria-label="关闭">&times;</button></div>' +
      '<div class="modal-body">' + notice + tabs + body + '</div>', { size: 'sm' }
    );
  }

  /* ---------------- 首页 / 资讯列表 ---------------- */
  function announcementStripHTML() {
    var anns = GS.activeAnnouncements();
    if (!anns.length) return '';
    var items = anns.map(function (a) {
      var scope = a.scope === 'global' ? '<span class="badge badge-warn">全站</span>' : '<span class="badge badge-info">' + h((GS.getGame(a.gameId) || {}).name || '单游戏') + '</span>';
      return '<div class="announcement-item">' + scope + '<strong>' + h(a.title) + '</strong><span class="ann-snippet">' + h(a.content) + '</span></div>';
    }).join('');
    return '<section class="announcement-strip"><div class="announcement-label">' + ICONS.megaphone + '<span>公告</span></div><div class="announcement-list">' + items + '</div></section>';
  }

  function renderNewsList() {
    var s = state();
    var u = getCurrentUser();
    var subscribed = u ? (u.subscribedGames || []) : [];

    var news = s.news.slice().sort(function (a, b) { return b.publishedAt - a.publishedAt; });
    if (ui.newsGame !== 'all') news = news.filter(function (n) { return n.gameId === ui.newsGame; });
    if (ui.subscribedOnly && u) news = news.filter(function (n) { return subscribed.indexOf(n.gameId) !== -1; });
    if (ui.subscribedOnly && !u) ui.subscribedOnly = false;

    var heroCards = s.games.map(function (g) {
      var sub = u && subscribed.indexOf(g.id) !== -1;
      return '<div class="hero-game-card" style="--gc:' + g.color + '">' +
        '<div class="hero-game-orb">' + h(g.code) + '</div>' +
        '<div class="hg-info"><div class="hg-name">《' + h(g.name) + '》</div><div class="hg-sub">' + h(g.server) + ' · 角色 / 活动 / 卡池</div></div>' +
        '<span class="hg-status">' + (sub ? '已订阅资讯' : '资讯可订阅') + '</span>' +
      '</div>';
    }).join('');

    var chips = '<button type="button" class="chip' + (ui.newsGame === 'all' ? ' active' : '') + '" data-action="filter-news-game" data-game="all">全部游戏</button>' +
      s.games.map(function (g) {
        return '<button type="button" class="chip' + (ui.newsGame === g.id ? ' active' : '') + '" data-action="filter-news-game" data-game="' + g.id + '"><span class="dot" style="--gc:' + g.color + '"></span>' + h(g.name) + '</button>';
      }).join('');

    var subscribedToggle = u
      ? '<label class="switch"><input type="checkbox" data-change="subscribed-only"' + (ui.subscribedOnly ? ' checked' : '') + '><span class="track"></span><span>只看已订阅</span></label>'
      : '';

    var subRow = '<div class="subscribe-row"><span class="subscribe-label">资讯订阅</span>' +
      s.games.map(function (g) {
        var active = u && subscribed.indexOf(g.id) !== -1;
        return '<button type="button" class="sub-pill' + (active ? ' active' : '') + '" data-action="toggle-subscribe" data-game="' + g.id + '" style="--gc:' + g.color + '"><span class="dot"></span>' + (active ? '已订阅《' + h(g.name) + '》' : '订阅《' + h(g.name) + '》') + '</button>';
      }).join('') +
      '<span class="sub-note">' + (u ? '订阅仅用于首页/资讯列表筛选，不会产生额外推送' : '登录后可按游戏订阅，订阅仅用于筛选资讯') + '</span></div>';

    var cards = news.map(function (n) {
      var g = GS.getGame(n.gameId) || { name: '未知游戏', code: 'GAME', color: '#94a3b8' };
      var commentCount = s.comments.filter(function (c) { return c.newsId === n.id && !c.deleted; }).length;
      var coverChars = n.title.replace(/[「」《》：:，,。！？!?\s]/g, '').slice(0, 2);
      return '<a class="news-card" href="#/news/' + n.id + '">' +
        '<div class="news-cover cover-' + n.gameId + '" data-code="' + h(g.code) + '">' +
          '<div class="cover-top">' + gameTag(g) + '<span class="cover-code">' + h(g.code) + ' / ' + h((n.tags && n.tags[0]) || '资讯') + '</span></div>' +
          '<div class="cover-char">' + h(coverChars) + '</div>' +
        '</div>' +
        '<div class="news-body">' +
          '<h3>' + h(n.title) + '</h3>' +
          '<p>' + h(n.summary) + '</p>' +
          '<div class="news-meta">' +
            '<span>' + ICONS.doc + h(n.source) + '</span>' +
            '<span>' + ICONS.clock + GS.timeAgo(n.publishedAt) + '</span>' +
            '<span>' + ICONS.chat + commentCount + '</span>' +
            (n.corrected ? '<span class="badge badge-warn">已人工更正</span>' : '') +
          '</div>' +
        '</div>' +
      '</a>';
    }).join('');

    var emptyMsg = ui.subscribedOnly
      ? (subscribed.length ? '你已订阅的游戏当前没有符合筛选条件的资讯。' : '你还没有订阅任何游戏。点击上方“订阅《游戏名》”后即可使用已订阅筛选。')
      : '当前筛选条件下暂无资讯。';

    view.innerHTML =
      '<section class="hero">' +
        '<div class="hero-copy">' +
          '<div class="eyebrow">GAMESENTRY · 多游戏情报哨站</div>' +
          '<h1>把每个活动与卡池，<span>都放进你的哨站。</span></h1>' +
          '<p>聚合《明日方舟》与《明日方舟：终末地》国服官方资讯、活动日历与卡池提醒，绑定账号同步个人角色与资源，让抽卡规划有据可依。</p>' +
          '<div class="hero-actions"><a class="btn btn-primary" href="#/calendar">' + ICONS.clock + ' 查看活动与卡池日历</a><a class="btn btn-secondary" href="#/gacha">' + ICONS.spark + ' 抽卡规划</a></div>' +
        '</div>' +
        '<div class="hero-games">' + heroCards + '<div class="hero-scope">首期支持 2 款游戏 · 仅国服官方服务器</div></div>' +
      '</section>' +
      announcementStripHTML() +
      '<section>' +
        '<div class="section-head"><div><h2>最新资讯</h2><p>资讯由官方公开渠道自动采集发布，运维在不实信息出现时进行人工更正。</p></div><div class="view-note tiny">共 ' + news.length + ' 条资讯</div></div>' +
        '<div class="filter-bar"><div class="chips">' + chips + '</div><div class="filter-right">' + subscribedToggle + '</div></div>' +
        subRow +
        (news.length ? '<div class="news-grid">' + cards + '</div>' : '<div class="empty-state"><div class="empty-icon">' + ICONS.doc + '</div><h3>暂无符合条件的资讯</h3><p>' + h(emptyMsg) + '</p></div>') +
      '</section>';
  }

  /* ---------------- 资讯详情与评论 ---------------- */
  function visibleThreads(newsId) {
    var all = state().comments.filter(function (c) { return c.newsId === newsId && !c.deleted; });
    var tops = all.filter(function (c) { return !c.parentId; }).sort(function (a, b) { return b.createdAt - a.createdAt; });
    return tops.map(function (t) {
      var replies = all.filter(function (c) { return c.parentId === t.id; }).sort(function (a, b) { return a.createdAt - b.createdAt; });
      return { top: t, replies: replies };
    });
  }

  function commentItemHTML(c, u, threadId, isReply) {
    var author = GS.getUser(c.authorId);
    var name = author ? (author.nickname || author.email) : '已注销用户';
    var liked = !!(u && (c.likedBy || []).indexOf(u.id) !== -1);
    var isMine = !!(u && c.authorId === u.id);
    var html = '<div class="comment' + (isReply ? ' is-reply' : '') + '" data-comment-id="' + c.id + '">';
    html += '<div class="avatar">' + h(name.slice(0, 1).toUpperCase()) + '</div>';
    html += '<div class="comment-main">';
    html += '<div class="comment-head"><strong>' + h(name) + '</strong>' + (isMine ? '<span class="me-tag">我</span>' : '') + '<span class="comment-time">' + GS.timeAgo(c.createdAt) + '</span></div>';
    if (isReply && c.replyToName) html += '<div class="reply-to">回复 <span>@' + h(c.replyToName) + '</span></div>';
    html += '<div class="comment-text">' + h(c.content).replace(/\n/g, '<br>') + '</div>';
    html += '<div class="comment-actions">' +
      '<button type="button" class="text-btn' + (liked ? ' liked' : '') + '" data-action="toggle-like" data-comment="' + c.id + '">' + ICONS.heart + '<span>' + (liked ? '已点赞' : '点赞') + (c.likes > 0 ? ' · ' + c.likes : '') + '</span></button>' +
      '<button type="button" class="text-btn" data-action="start-reply" data-comment="' + c.id + '">' + ICONS.reply + '<span>回复</span></button>' +
      '<button type="button" class="text-btn" data-action="report-comment" data-comment="' + c.id + '">' + ICONS.flag + '<span>举报</span></button>' +
      '</div>';
    if (ui.replyTarget && ui.replyTarget.threadId === threadId && ui.replyTarget.targetId === c.id) {
      html += '<form class="reply-form" data-form="submit-reply" data-thread="' + threadId + '" data-target-id="' + c.id + '" data-target-name="' + h(name) + '">' +
        '<textarea class="textarea" name="content" rows="2" placeholder="回复 @' + h(name) + '："></textarea>' +
        '<div class="reply-form-actions"><button type="button" class="btn btn-ghost btn-sm" data-action="cancel-reply">取消</button><button type="submit" class="btn btn-primary btn-sm">发布回复</button></div>' +
        '</form>';
    }
    html += '</div></div>';
    return html;
  }

  function renderArticle() {
    var s = state();
    var u = getCurrentUser();
    var n = null;
    for (var i = 0; i < s.news.length; i++) if (s.news[i].id === ui.articleId) { n = s.news[i]; break; }
    if (!n) {
      view.innerHTML = '<div class="empty-state"><div class="empty-icon">' + ICONS.doc + '</div><h3>未找到该资讯</h3><p>该资讯可能不存在或已被移除。</p><a class="btn btn-primary" href="#/news">返回资讯列表</a></div>';
      return;
    }
    var g = GS.getGame(n.gameId) || { name: '未知游戏', code: 'GAME', color: '#94a3b8' };
    var paragraphs = n.content.split(/\n{2,}/).map(function (p) { return '<p>' + h(p).replace(/\n/g, '<br>') + '</p>'; }).join('');
    var threads = visibleThreads(n.id);
    var totalComments = threads.reduce(function (sum, t) { return sum + 1 + t.replies.length; }, 0);

    var commentArea;
    if (!u) {
      commentArea = '<div class="comment-login"><span>登录后可以发表评论、回复、点赞与举报。</span><button type="button" class="btn btn-primary btn-sm" data-action="open-login">登录 / 注册</button></div>';
    } else if (GS.isMuted(u)) {
      commentArea = '<div class="notice notice-warn" style="margin-bottom:20px">你已被禁言至 ' + GS.fmtDateTime(u.mutedUntil) + '，暂时无法发表评论、回复、点赞或举报。</div>';
    } else {
      commentArea = '<form class="comment-form" data-form="comment">' +
        '<div class="avatar">' + h((u.nickname || u.email || '用').slice(0, 1).toUpperCase()) + '</div>' +
        '<div class="form-main">' +
          '<textarea class="textarea" name="content" rows="3" placeholder="写下你的评论…（评论先发后管，请文明发言）"></textarea>' +
          '<div class="comment-form-foot"><span class="tiny">评论发布后即时展示（命中敏感词将被拦截）；运维会事后处理违规内容。</span><button type="submit" class="btn btn-primary btn-sm">发布评论</button></div>' +
        '</div>' +
      '</form>';
    }

    var threadsHtml = threads.length
      ? threads.map(function (t) {
          var repliesHtml = t.replies.map(function (r) { return commentItemHTML(r, u, t.top.id, true); }).join('');
          return '<div class="comment-thread">' + commentItemHTML(t.top, u, t.top.id, false) + (repliesHtml ? '<div class="comment-replies">' + repliesHtml + '</div>' : '') + '</div>';
        }).join('')
      : '<div class="empty-state"><p>还没有评论，登录后来说两句吧。</p></div>';

    var coverChars = n.title.replace(/[「」《》：:，,。！？!?\s]/g, '').slice(0, 2);

    view.innerHTML =
      '<div class="article-wrap">' +
        '<a class="back-link" href="#/news">' + ICONS.back + ' 返回资讯列表</a>' +
        '<article>' +
          '<header class="article-header">' +
            '<div class="article-meta">' + gameTag(g) + (n.corrected ? '<span class="badge badge-warn">已人工更正</span>' : '<span class="badge">自动采集</span>') + '</div>' +
            '<h1>' + h(n.title) + '</h1>' +
            '<div class="article-summary">' + h(n.summary) + '</div>' +
            '<div class="article-meta">' +
              '<span>' + ICONS.doc + h(n.source) + '</span>' +
              '<span>' + ICONS.clock + GS.fmtDateTime(n.publishedAt) + '</span>' +
              (n.corrected ? '<span>' + h(n.correctedBy || '运维') + ' · ' + GS.fmtDateTime(n.correctedAt) + ' 更正</span>' : '') +
            '</div>' +
          '</header>' +
          '<div class="article-cover cover-' + n.gameId + '" data-code="' + h(g.code) + '"><div class="cover-char">' + h(coverChars) + '</div></div>' +
          '<div class="article-content">' + paragraphs + '</div>' +
          '<div class="article-tags">' + (n.tags || []).map(function (t) { return '<span class="tag">#' + h(t) + '</span>'; }).join('') + '</div>' +
          '<div class="article-note">本资讯由官方公开渠道自动采集发布；页面出现不实信息时，运维可进行人工更正。</div>' +
        '</article>' +
        '<section class="comments-section">' +
          '<div class="comments-head"><h2>' + ICONS.chat + ' 评论 <span class="muted" style="font-weight:600">' + totalComments + '</span></h2><span class="comments-rule">两级回复结构 · 先发后管 · 支持回复 / 点赞 / 举报</span></div>' +
          commentArea +
          '<div class="comment-list">' + threadsHtml + '</div>' +
        '</section>' +
      '</div>';
  }

  function openReportModal(commentId) {
    var c = null;
    var s = state();
    for (var i = 0; i < s.comments.length; i++) if (s.comments[i].id === commentId) { c = s.comments[i]; break; }
    if (!c) return;
    var author = GS.getUser(c.authorId);
    var name = author ? (author.nickname || author.email) : '已注销用户';
    openModal(
      '<div class="modal-header"><div><h3>举报评论</h3><div class="modal-sub">运维将在管理平台处理你的举报</div></div><button type="button" class="modal-close" data-action="close-modal" aria-label="关闭">&times;</button></div>' +
      '<form data-form="report-comment" data-comment="' + c.id + '">' +
        '<div class="modal-body">' +
          '<div class="event-detail"><div class="ed-row"><strong>' + h(name) + '</strong><span class="tiny">' + GS.timeAgo(c.createdAt) + '</span></div><div class="ed-desc">' + h(c.content) + '</div></div>' +
          '<div class="form-field"><label>举报理由 <em>*</em></label><select class="select" name="reason"><option>引战 / 过激言论</option><option>不实信息</option><option>广告或骚扰</option><option>其他</option></select></div>' +
          '<div class="form-field"><label>补充说明（选填）</label><textarea class="textarea" name="detail" rows="3" placeholder="请补充说明举报原因…"></textarea></div>' +
        '</div>' +
        '<div class="modal-footer"><button type="button" class="btn btn-ghost" data-action="close-modal">取消</button><button type="submit" class="btn btn-danger">提交举报</button></div>' +
      '</form>', { size: 'sm' }
    );
  }

  function openDayModal(dayKey) {
    var d = parseDayKey(dayKey);
    var ds = startOfDay(d.getTime());
    var de = endOfDay(d.getTime());
    var events = getFilteredEvents().filter(function (e) { return e.startAt <= de && e.endAt >= ds; });
    events.sort(eventSort);
    var list = events.map(function (e) {
      var g = GS.getGame(e.gameId);
      var st = GS.eventStatus(e);
      return '<button type="button" class="banner-option" data-action="open-event" data-event="' + e.id + '" style="margin-bottom:8px;width:100%">' +
        '<div class="bo-title"><span>' + h(e.title) + '</span>' + statusBadge(st) + '</div>' +
        '<div class="bo-meta">' + (g ? h(g.name) : '') + ' · ' + (e.type === 'activity' ? '活动' : '卡池') + ' · ' + h(GS.fmtRange(e.startAt, e.endAt)) + '</div>' +
      '</button>';
    }).join('');
    openModal(
      '<div class="modal-header"><div><h3>' + (d.getMonth() + 1) + '月' + d.getDate() + '日 · 日程</h3><div class="modal-sub">共 ' + events.length + ' 个事件</div></div><button type="button" class="modal-close" data-action="close-modal" aria-label="关闭">&times;</button></div>' +
      '<div class="modal-body">' + (list || '<div class="empty-state"><p>当天没有活动或卡池事件。</p></div>') + '</div>', { size: 'sm' }
    );
  }

  /* ---------------- 我的角色 ---------------- */
  function renderCharacterCard(ch, game) {
    var fields = game.fields || [];
    var displayName = ch.name || '未命名角色';
    var extra = fields.filter(function (f) { return f.key !== 'name'; }).map(function (f) {
      var val;
      if (f.key === 'level') val = 'Lv.' + ch.level;
      else if (f.key === 'rarity') val = '★'.repeat(Math.max(0, Math.min(6, Number(ch.rarity) || 0)));
      else if (ch[f.key] !== undefined && ch[f.key] !== null && ch[f.key] !== '') val = String(ch[f.key]);
      else val = '—';
      return '<span>' + h(f.label) + '：<b>' + h(val) + '</b></span>';
    }).join('');
    return '<div class="char-card rarity-' + (ch.rarity || 0) + '">' +
      '<div class="char-avatar"><span>' + h(displayName.slice(0, 1)) + '</span></div>' +
      '<div class="char-info"><div class="char-name">' + h(displayName) + '</div><div class="char-fields">' + extra + '</div></div>' +
    '</div>';
  }

  function renderCharacters() {
    var u = getCurrentUser();
    if (!u) {
      renderLoginWall(ICONS.lock, '登录后查看我的角色', '绑定游戏账号后，系统通过官方开放接口自动同步你的游戏角色与资源快照。');
      return;
    }
    var s = state();
    var bindings = s.bindings[u.id] || {};
    var cards = s.games.map(function (g) {
      var b = bindings[g.id];
      if (b && b.bound) {
        var resources = (b.resources || []).map(function (r) {
          return '<div class="resource-pill"><span>' + h(r.label) + '</span><strong>' + Number(r.amount).toLocaleString() + '</strong></div>';
        }).join('');
        var chars = (b.characters || []).map(function (ch) { return renderCharacterCard(ch, g); }).join('');
        return '<div class="game-profile-card bound" style="--gc:' + g.color + '">' +
          '<div class="gp-head"><div class="game-orb">' + h(g.code) + '</div><div><h3>' + h(g.name) + '</h3><div class="gp-sub">' + h(g.server) + '</div></div><span class="gp-status"><span class="badge badge-success">已绑定</span></span></div>' +
          '<div class="gp-meta"><span>游戏账号：' + h(b.gameAccount) + '</span><span>上次同步：' + GS.fmtDateTime(b.syncedAt) + '</span><button type="button" class="text-btn" data-action="resync-game" data-game="' + g.id + '">' + ICONS.refresh + ' 重新同步</button></div>' +
          '<div class="resource-strip">' + resources + '</div>' +
          '<div class="char-grid">' + chars + '</div>' +
          '<div class="gp-foot"><span>仅展示基础字段与抽卡计算器必需的资源字段</span><a class="btn btn-secondary btn-sm" href="#/gacha">前往抽卡规划 ' + ICONS.arrow + '</a></div>' +
        '</div>';
      }
      return '<div class="game-profile-card unbound" style="--gc:' + g.color + '">' +
        '<div class="gp-head"><div class="game-orb">' + h(g.code) + '</div><div><h3>' + h(g.name) + '</h3><div class="gp-sub">' + h(g.server) + ' · 官方开放接口同步</div></div><span class="gp-status"><span class="badge">未绑定</span></span></div>' +
        '<div class="unbound-body">' +
          '<div class="unbound-illus">' + ICONS.lock + '</div>' +
          '<h4>绑定《' + h(g.name) + '》账号</h4>' +
          '<p>绑定后将通过官方开放接口自动同步你的角色基础信息与抽卡计算器所需的资源快照。</p>' +
          '<button type="button" class="btn btn-primary" data-action="open-bind" data-game="' + g.id + '">绑定游戏账号并同步</button>' +
          '<p class="tiny">原型演示：模拟官方账号授权流程；不提供手动登记、截图识别或其他手动录入方式。</p>' +
        '</div>' +
      '</div>';
    }).join('');

    view.innerHTML =
      '<section class="page-head"><div><h1>我的角色</h1><p>“游戏角色”指你自己的游戏账号角色。绑定游戏账号后，通过官方开放接口自动同步角色与资源；首期仅展示基础字段与抽卡计算器必需的资源字段。</p></div></section>' +
      '<div class="character-games">' + cards + '</div>';
  }

  function openBindModal(gameId) {
    var g = GS.getGame(gameId);
    if (!g) return;
    openModal(
      '<div class="modal-header"><div><h3>绑定《' + h(g.name) + '》账号</h3><div class="modal-sub">' + h(g.server) + ' · 官方开放接口自动同步</div></div><button type="button" class="modal-close" data-action="close-modal" aria-label="关闭">&times;</button></div>' +
      '<form data-form="bind-game" data-game="' + g.id + '">' +
        '<div class="modal-body">' +
          '<div class="form-field"><label>游戏账号 <em>*</em></label><input class="input" name="account" placeholder="例如：Dr.旅行者#0416" autocomplete="off" required></div>' +
          '<div class="notice notice-info">原型演示：此处模拟官方账号授权流程，不会收集真实账号密码。绑定后将同步角色基础信息与资源快照，不提供手动录入。</div>' +
          '<div class="form-error" id="bind-error"></div>' +
        '</div>' +
        '<div class="modal-footer"><button type="button" class="btn btn-ghost" data-action="close-modal">取消</button><button type="submit" class="btn btn-primary">授权并同步</button></div>' +
      '</form>', { size: 'sm' }
    );
  }

  /* ---------------- 日历与提醒 ---------------- */
  function getFilteredEvents() {
    var events = state().events.slice();
    if (ui.calGame !== 'all') events = events.filter(function (e) { return e.gameId === ui.calGame; });
    if (ui.calType !== 'all') events = events.filter(function (e) { return e.type === ui.calType; });
    return events;
  }

  function eventSort(a, b) {
    var rank = { ongoing: 0, upcoming: 1, ended: 2, canceled: 3 };
    var sa = GS.eventStatus(a).key;
    var sb = GS.eventStatus(b).key;
    if (rank[sa] !== rank[sb]) return rank[sa] - rank[sb];
    if (sa === 'ended') return b.endAt - a.endAt;
    return a.startAt - b.startAt;
  }

  function renderCalendar() {
    var s = state();
    var events = getFilteredEvents();

    var gameChips = '<button type="button" class="chip' + (ui.calGame === 'all' ? ' active' : '') + '" data-action="cal-filter-game" data-game="all">全部游戏</button>' +
      s.games.map(function (g) {
        return '<button type="button" class="chip' + (ui.calGame === g.id ? ' active' : '') + '" data-action="cal-filter-game" data-game="' + g.id + '"><span class="dot" style="--gc:' + g.color + '"></span>' + h(g.name) + '</button>';
      }).join('');
    var typeChips = '<button type="button" class="chip' + (ui.calType === 'all' ? ' active' : '') + '" data-action="cal-filter-type" data-type="all">全部</button>' +
      '<button type="button" class="chip' + (ui.calType === 'activity' ? ' active' : '') + '" data-action="cal-filter-type" data-type="activity">活动</button>' +
      '<button type="button" class="chip' + (ui.calType === 'banner' ? ' active' : '') + '" data-action="cal-filter-type" data-type="banner">卡池</button>';

    var bodyHtml = ui.calendarView === 'month' ? renderMonthView(events) : renderEventListView(events);

    view.innerHTML =
      '<section class="page-head"><div><h1>活动与卡池日历</h1><p>聚合《明日方舟》与《明日方舟：终末地》国服官方服务器的活动与卡池信息；活动与卡池为两类独立事件，支持按游戏、类型筛选并设置提醒。</p></div><div class="page-head-actions"><div class="segmented"><button type="button" class="' + (ui.calendarView === 'month' ? 'active' : '') + '" data-action="cal-view" data-view="month">月视图</button><button type="button" class="' + (ui.calendarView === 'list' ? 'active' : '') + '" data-action="cal-view" data-view="list">列表</button></div></div></section>' +
      '<div class="calendar-toolbar">' +
        '<div class="calendar-filters">' +
          '<div class="filter-group"><span class="filter-label">游戏</span><div class="chips">' + gameChips + '</div></div>' +
          '<div class="filter-group"><span class="filter-label">类型</span><div class="chips">' + typeChips + '</div></div>' +
        '</div>' +
        '<div class="calendar-legend"><span class="legend-dot legend-activity"><i></i>活动</span><span class="legend-dot legend-banner"><i></i>卡池</span><span class="legend-dot legend-canceled"><i></i>已取消</span></div>' +
      '</div>' +
      bodyHtml;
  }

  function renderMonthView(events) {
    var month = ui.calendarMonth;
    var y = month.getFullYear();
    var m = month.getMonth();
    var offset = (new Date(y, m, 1).getDay() + 6) % 7;
    var todayKey = dateKey(Date.now());
    var weekdays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
    var cells = [];

    for (var i = 0; i < 42; i++) {
      var d = new Date(y, m, 1 - offset + i);
      var ds = startOfDay(d.getTime());
      var de = endOfDay(d.getTime());
      var dayEvents = events.filter(function (e) { return e.startAt <= de && e.endAt >= ds; }).sort(function (a, b) {
        if (a.type !== b.type) return a.type === 'activity' ? -1 : 1;
        return a.startAt - b.startAt;
      });
      var key = dateKey(d.getTime());
      var isOther = d.getMonth() !== m;
      var isToday = key === todayKey;
      var chips = dayEvents.slice(0, 3).map(function (e) {
        var g = GS.getGame(e.gameId);
        return '<button type="button" class="cal-event ev-' + e.type + (e.canceled ? ' canceled' : '') + '" style="--gc:' + (g ? g.color : '#94a3b8') + '" data-action="open-event" data-event="' + e.id + '" title="' + h(e.title) + '"><span class="ev-dot"></span><span>' + h(e.title) + '</span></button>';
      }).join('');
      if (dayEvents.length > 3) {
        chips += '<button type="button" class="cal-more" data-action="open-day" data-day="' + key + '">+' + (dayEvents.length - 3) + ' 更多</button>';
      }
      cells.push('<div class="cal-cell' + (isOther ? ' other-month' : '') + (isToday ? ' today' : '') + '"><div class="cal-day-top"><span class="cal-day-num">' + d.getDate() + '</span>' + (isToday ? '<span class="cal-today-label">今天</span>' : '') + '</div>' + chips + '</div>');
    }

    return '<div class="calendar-panel">' +
      '<div class="calendar-top">' +
        '<div class="calendar-month-label">' + y + '年' + (m + 1) + '月 <span class="badge badge-info">' + events.length + ' 个事件</span></div>' +
        '<div class="cal-nav">' +
          '<button type="button" class="cal-nav-btn" data-action="cal-prev" aria-label="上个月">‹</button>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-action="cal-today">回到本月</button>' +
          '<button type="button" class="cal-nav-btn" data-action="cal-next" aria-label="下个月">›</button>' +
        '</div>' +
      '</div>' +
      '<div class="calendar-scroll"><div class="calendar-grid">' +
        weekdays.map(function (w) { return '<div class="cal-weekday">' + w + '</div>'; }).join('') +
        cells.join('') +
      '</div></div>' +
    '</div>';
  }

  function renderEventListView(events) {
    var u = getCurrentUser();
    var sorted = events.slice().sort(eventSort);
    if (!sorted.length) {
      return '<div class="empty-state"><div class="empty-icon">' + ICONS.clock + '</div><h3>暂无符合条件的事件</h3><p>可以尝试切换游戏或事件类型筛选。</p></div>';
    }
    var reminderMap = (u && state().reminders[u.id]) || {};
    var cards = sorted.map(function (e) {
      var g = GS.getGame(e.gameId);
      var st = GS.eventStatus(e);
      var hasRem = !!reminderMap[e.id] && !e.canceled;
      var d = new Date(e.startAt);
      return '<div class="event-card' + (e.canceled ? ' is-canceled' : '') + '">' +
        '<div class="event-date-block"><strong>' + d.getDate() + '</strong><span>' + (d.getMonth() + 1) + '月</span></div>' +
        '<div class="event-main">' +
          '<div class="event-tags">' + gameTag(g) + typeBadge(e.type) + statusBadge(st) + (e.corrected ? '<span class="badge badge-warn">已人工更正</span>' : '') + (hasRem ? '<span class="badge badge-success">已开启提醒</span>' : '') + '</div>' +
          '<h3>' + h(e.title) + '</h3>' +
          '<div class="event-time">' + ICONS.clock + '<span>' + h(GS.fmtRange(e.startAt, e.endAt)) + '</span></div>' +
          '<div class="event-desc">' + h(e.description) + '</div>' +
        '</div>' +
        '<div class="event-side"><button type="button" class="btn ' + (hasRem ? 'btn-secondary' : 'btn-primary') + ' btn-sm" data-action="open-event" data-event="' + e.id + '">' + (e.canceled ? '查看详情' : hasRem ? '管理提醒' : '设置提醒') + '</button></div>' +
      '</div>';
    }).join('');
    return '<div class="event-list">' + cards + '</div>';
  }

  function openEventModal(id) {
    var e = findEvent(id);
    if (!e) return;
    var g = GS.getGame(e.gameId);
    var u = getCurrentUser();
    var st = GS.eventStatus(e);
    var rem = u && state().reminders[u.id] ? state().reminders[u.id][e.id] : null;

    var reminderHtml;
    if (e.canceled) {
      reminderHtml = '<div class="notice notice-warn">该事件已被取消，相关提醒已自动取消。</div>';
    } else if (!u) {
      reminderHtml = '<div class="reminder-login"><span>登录后可为该事件设置开始提醒与到期提醒。</span><button type="button" class="btn btn-primary btn-sm" data-action="open-login">登录 / 注册</button></div>';
    } else {
      var r = rem || { inapp: true, email: false, start: true, before24h: true };
      reminderHtml = '<form class="reminder-form" data-form="save-reminder" data-event="' + e.id + '">' +
        '<div class="rem-top">' +
          '<div><h4>提醒设置</h4><p class="tiny">默认提前量为平台固定值（开始时刻、到期前 24 小时），不支持自定义。</p></div>' +
          '<label class="switch"><input type="checkbox" name="enabled"' + (rem ? ' checked' : '') + '><span class="track"></span><span>开启提醒</span></label>' +
        '</div>' +
        '<div class="rem-group"><div class="rem-label">提醒渠道</div><div class="rem-options">' +
          '<label class="check"><input type="checkbox" name="inapp"' + (r.inapp ? ' checked' : '') + '><span>站内消息</span></label>' +
          '<label class="check"><input type="checkbox" name="email"' + (r.email ? ' checked' : '') + '><span>邮件（发送至注册邮箱）</span></label>' +
        '</div></div>' +
        '<div class="rem-group"><div class="rem-label">提醒时间点</div><div class="rem-options">' +
          '<label class="check"><input type="checkbox" name="start"' + (r.start ? ' checked' : '') + '><span>事件开始时</span></label>' +
          '<label class="check"><input type="checkbox" name="before24h"' + (r.before24h ? ' checked' : '') + '><span>到期前 24 小时</span></label>' +
        '</div></div>' +
        '<p class="tiny">' + (rem ? '当前已开启：' + h(describeReminder(rem)) : '首次开启默认：仅站内消息；开始时刻与到期前 24 小时默认包含，邮件需主动勾选。') + ' 事件时间被更正或取消后，提醒会自动更新或取消。</p>' +
        '<div class="modal-footer-inline"><button type="button" class="btn btn-ghost" data-action="close-modal">关闭</button><button type="submit" class="btn btn-primary">保存提醒设置</button></div>' +
      '</form>';
    }

    openModal(
      '<div class="modal-header"><div><div class="eyebrow">' + (e.type === 'activity' ? '活动详情' : '卡池详情') + '</div><h3>' + h(e.title) + '</h3></div><button type="button" class="modal-close" data-action="close-modal" aria-label="关闭">&times;</button></div>' +
      '<div class="modal-body">' +
        '<div class="event-detail">' +
          '<div class="ed-row">' + gameTag(g) + typeBadge(e.type) + statusBadge(st) + (e.corrected ? '<span class="badge badge-warn">已人工更正</span>' : '<span class="badge">自动采集</span>') + '</div>' +
          '<div class="ed-time">' + ICONS.clock + '<span>' + h(GS.fmtRange(e.startAt, e.endAt)) + '</span></div>' +
          '<div class="ed-desc">' + h(e.description) + '</div>' +
          '<div class="tiny">来源：' + h(e.source) + (e.corrected ? ' · 运维 ' + h(e.correctedBy || '') + ' 于 ' + GS.fmtDateTime(e.correctedAt) + ' 更正（仅当次有效）' : '') + '</div>' +
        '</div>' +
        reminderHtml +
      '</div>', { size: 'lg' }
    );
  }

  /* ---------------- 抽卡规划与分析 ---------------- */
  function getGachaBanners(gameId) {
    var nowTs = now();
    var order = { ongoing: 0, upcoming: 1 };
    return state().events.filter(function (e) {
      return e.gameId === gameId && e.type === 'banner' && !e.canceled && e.endAt >= nowTs;
    }).sort(function (a, b) {
      var sa = GS.eventStatus(a).key;
      var sb = GS.eventStatus(b).key;
      if (sa !== sb) return (order[sa] === undefined ? 9 : order[sa]) - (order[sb] === undefined ? 9 : order[sb]);
      return a.startAt - b.startAt;
    });
  }

  function normalizeGacha(rule) {
    var max = rule ? Math.max(1, Number(rule.maxCopies) || 1) : 6;
    if (ui.gachaMode === 'multi' && max <= 2) ui.gachaMode = 'one';
    if (ui.gachaMode === 'max' && max < 2) ui.gachaMode = 'one';
    if (ui.gachaMode === 'multi') {
      if (ui.gachaCount < 2) ui.gachaCount = 2;
      if (ui.gachaCount > max - 1) ui.gachaCount = Math.max(2, max - 1);
    }
    return max;
  }

  function renderGacha() {
    var u = getCurrentUser();
    if (!u) {
      renderLoginWall(ICONS.spark, '登录后使用抽卡规划与分析', '基于同步的个人当前资源快照与管理员配置的卡池规则，进行单卡池概率与资源计算，并由 LLM 生成自然语言解读。');
      return;
    }
    var s = state();
    var bindings = s.bindings[u.id] || {};
    if (ui.gachaGame !== 'arknights' && ui.gachaGame !== 'endfield') ui.gachaGame = s.games[0].id;
    var game = GS.getGame(ui.gachaGame) || s.games[0];
    var binding = bindings[game.id];
    var banners = getGachaBanners(game.id);
    if (!banners.some(function (e) { return e.id === ui.gachaEventId; })) {
      ui.gachaEventId = banners.length ? banners[0].id : null;
      ui.gachaResult = null;
    }
    var selectedEvent = null;
    for (var i = 0; i < banners.length; i++) if (banners[i].id === ui.gachaEventId) { selectedEvent = banners[i]; break; }
    var previewRule = selectedEvent ? (GS.getRule(game, selectedEvent.ruleId) || game.rules[0] || null) : ((game.rules && game.rules[0]) || null);
    var maxCopies = normalizeGacha(previewRule);

    var gameTabs = s.games.map(function (g) {
      var b = bindings[g.id];
      return '<button type="button" class="chip' + (ui.gachaGame === g.id ? ' active' : '') + '" data-action="gacha-game" data-game="' + g.id + '"><span class="dot" style="--gc:' + g.color + '"></span>' + h(g.name) + (b && b.bound ? '' : ' · 未绑定') + '</button>';
    }).join('');

    var head = '<section class="page-head"><div><h1>抽卡规划与分析</h1><p>基于官方接口同步的个人当前资源快照，以及管理员配置的卡池类型、概率与保底规则进行单卡池计算；LLM 仅基于计算结果生成自然语言解读，不参与概率与数值计算。</p></div></section>';

    if (!binding || !binding.bound) {
      view.innerHTML = head +
        '<div class="panel-card"><div class="gacha-step-title"><span class="step-index">1</span>选择游戏</div><div class="chips">' + gameTabs + '</div>' +
          '<div class="empty-state" style="margin-top:16px"><div class="empty-icon">' + ICONS.lock + '</div><h3>尚未绑定《' + h(game.name) + '》账号</h3><p>绑定并同步游戏账号后，系统才能读取你的当前资源快照并进行抽卡概率与资源计算。计算器不提供手动填写资源。</p><a class="btn btn-primary" href="#/characters">前往绑定游戏账号</a></div>' +
        '</div>';
      return;
    }

    var bannerHtml = banners.length
      ? '<div class="banner-options">' + banners.map(function (e) {
          var rule = GS.getRule(game, e.ruleId) || (game.rules && game.rules[0]);
          var st = GS.eventStatus(e);
          return '<button type="button" class="banner-option' + (ui.gachaEventId === e.id ? ' active' : '') + '" data-action="gacha-event" data-event="' + e.id + '">' +
            '<div class="bo-title"><span>' + h(e.title) + '</span>' + statusBadge(st) + '</div>' +
            '<div class="bo-meta"><span>' + h(rule ? rule.name : '未配置规则') + '</span><span>' + h(GS.fmtRange(e.startAt, e.endAt)) + '</span></div>' +
          '</button>';
        }).join('') + '</div>'
      : '<div class="empty-state"><h3>暂无可计算的卡池</h3><p>当前游戏没有进行中或即将开放的卡池事件。</p></div>';

    var targetHtml = '<div class="target-options">' +
      '<button type="button" class="target-option' + (ui.gachaMode === 'one' ? ' active' : '') + '" data-action="gacha-mode" data-mode="one"><span>获得 1 个</span><small>单个目标角色</small></button>' +
      (maxCopies > 2 ? '<button type="button" class="target-option' + (ui.gachaMode === 'multi' ? ' active' : '') + '" data-action="gacha-mode" data-mode="multi"><span>获得多个</span><small>自选数量 2 ~ ' + (maxCopies - 1) + '</small></button>' : '') +
      (maxCopies >= 2 ? '<button type="button" class="target-option' + (ui.gachaMode === 'max' ? ' active' : '') + '" data-action="gacha-mode" data-mode="max"><span>满潜</span><small>共 ' + maxCopies + ' 个</small></button>' : '') +
      (ui.gachaMode === 'multi' ? '<div class="count-picker"><button type="button" class="count-btn" data-action="gacha-count-dec"' + (ui.gachaCount <= 2 ? ' disabled' : '') + ' aria-label="减少">−</button><span class="count-val">' + ui.gachaCount + '</span><button type="button" class="count-btn" data-action="gacha-count-inc"' + (ui.gachaCount >= maxCopies - 1 ? ' disabled' : '') + ' aria-label="增加">＋</button></div>' : '') +
    '</div>';

    var resourceHtml = (binding.resources || []).map(function (r) {
      return '<div class="snapshot-pill"><span>' + h(r.label) + '</span><strong>' + Number(r.amount).toLocaleString() + '</strong></div>';
    }).join('');
    var availPulls = previewRule ? GS.availablePulls(game, binding, previewRule) : 0;
    var snapshotHtml = '<div class="panel-card snapshot-card">' +
      '<h3>当前资源快照</h3>' +
      '<p class="tiny">来自绑定同步的当前快照，仅用于计算，不支持手动修改；接口未提供的字段不展示、不参与计算，也不提供手填。</p>' +
      '<div class="snapshot-resources">' + resourceHtml + '</div>' +
      (previewRule
        ? '<div class="snapshot-available"><span>可用于当前卡池（按单抽消耗 ' + previewRule.pullCost + ' ' + h(previewRule.currency) + ' 折算）</span><strong>' + availPulls + ' 抽</strong></div>'
        : '<div class="notice notice-warn">当前游戏尚未配置可用的卡池规则，请联系管理员维护。</div>') +
    '</div>';

    var actionHtml = '<div class="panel-card gacha-action-card">' +
      '<div>' +
        '<div class="gacha-step-title"><span class="step-index">4</span>开始计算</div>' +
        '<div class="rule-basis">' + (previewRule
          ? '当前规则：' + h(previewRule.name) + ' · 基础概率 ' + previewRule.baseRate + '% · 保底起点 ' + previewRule.softPityStart + ' 抽 · 每抽递增 ' + previewRule.softPityIncrement + '% · 硬保底 ' + previewRule.hardPity + ' 抽 · UP 占比 ' + previewRule.rateUp + '%'
          : '未配置卡池规则') + '</div>' +
      '</div>' +
      '<form data-form="gacha-calc"><button type="submit" class="btn btn-primary btn-lg btn-block"' + ((!banners.length || !previewRule) ? ' disabled' : '') + '>' + ICONS.spark + ' 开始计算</button></form>' +
    '</div>';

    var resultHtml = '';
    if (ui.gachaResult && ui.gachaResult.eventId === ui.gachaEventId && selectedEvent && previewRule) {
      var copies = ui.gachaResult.copies;
      var availNow = GS.availablePulls(game, binding, previewRule);
      var calc = GS.calculateGacha(previewRule, availNow, copies);
      var gap = Math.max(0, Math.ceil(calc.expectedPulls) - availNow);
      var expCost = Math.ceil(calc.expectedPulls * previewRule.pullCost);
      var gapCost = gap * previewRule.pullCost;
      var paras = GS.llmInterpret(game, selectedEvent, previewRule, copies, calc);
      resultHtml = '<section class="result-card">' +
        '<div class="result-head"><div><span class="eyebrow">计算结果</span><h3>' + h(selectedEvent.title) + ' · 目标 ' + copies + ' 个</h3></div><span class="badge badge-info">单卡池计算</span></div>' +
        '<div class="result-stats">' +
          '<div class="stat"><span>达成概率</span><strong>' + (calc.probability * 100).toFixed(1) + '%</strong><small>在 ' + availNow + ' 抽内达成目标</small></div>' +
          '<div class="stat"><span>期望消耗</span><strong>' + Math.ceil(calc.expectedPulls) + ' 抽</strong><small>约 ' + expCost.toLocaleString() + ' ' + h(previewRule.currency) + '</small></div>' +
          '<div class="stat' + (gap > 0 ? ' stat-warn' : '') + '"><span>资源缺口</span><strong>' + (gap > 0 ? gap + ' 抽' : '0 抽') + '</strong><small>' + (gap > 0 ? '折合约 ' + gapCost.toLocaleString() + ' ' + h(previewRule.currency) : '当前资源可覆盖期望消耗') + '</small></div>' +
        '</div>' +
        '<div class="result-meta">当前可用：' + availNow + ' 抽（基于同步快照） · 规则参数：基础概率 ' + previewRule.baseRate + '% / 保底起点 ' + previewRule.softPityStart + ' 抽 / 每抽递增 ' + previewRule.softPityIncrement + '% / 硬保底 ' + previewRule.hardPity + ' 抽 / UP 占比 ' + previewRule.rateUp + '% / 单抽消耗 ' + previewRule.pullCost + ' ' + h(previewRule.currency) + '。仅使用官方接口当前快照中可获得的字段。</div>' +
        '<div class="llm-card">' +
          '<div class="llm-head">' + ICONS.spark + '<strong>AI 解读</strong><span class="badge">原型模拟 · 仅基于计算结果</span></div>' +
          paras.map(function (p) { return '<p>' + h(p) + '</p>'; }).join('') +
          '<p class="tiny">LLM 仅对上述数学计算结果做自然语言解读与抽卡建议，不参与概率与数值计算；期望消耗不代表必然结果。</p>' +
        '</div>' +
      '</section>';
    }

    view.innerHTML = head +
      '<div class="gacha-layout">' +
        '<div class="panel-card"><div class="gacha-step-title"><span class="step-index">1</span>选择游戏<span class="step-hint">首期支持国服官方服务器</span></div><div class="chips">' + gameTabs + '</div></div>' +
        '<div class="panel-card"><div class="gacha-step-title"><span class="step-index">2</span>选择目标卡池<span class="step-hint">仅可选择进行中或即将开放的卡池</span></div>' + bannerHtml + '</div>' +
        '<div class="panel-card"><div class="gacha-step-title"><span class="step-index">3</span>选择目标数量<span class="step-hint">满潜按规则配置的目标数量计算</span></div>' + targetHtml + '</div>' +
        '<div class="gacha-dashboard">' + snapshotHtml + actionHtml + '</div>' +
        resultHtml +
      '</div>';
  }

  /* ---------------- Bug 反馈 ---------------- */
  function feedbackStatusBadge(status) {
    if (status === 'pending') return '<span class="badge badge-warn">待处理</span>';
    if (status === 'progress') return '<span class="badge badge-info">处理中</span>';
    return '<span class="badge badge-success">已解决</span>';
  }

  function renderFeedbackCard(f) {
    var replies = (f.replies || []).map(function (r) {
      return '<div class="feedback-reply"><strong>' + h(r.by || '运维') + '</strong>' + h(r.content).replace(/\n/g, '<br>') + '<span class="reply-time">' + GS.fmtDateTime(r.time) + '</span></div>';
    }).join('');
    return '<div class="feedback-card">' +
      '<div class="feedback-card-top"><h4>' + h(f.page || '其他') + '</h4>' + feedbackStatusBadge(f.status) + '</div>' +
      '<div class="feedback-desc">' + h(f.description) + '</div>' +
      '<div class="feedback-meta"><span>' + ICONS.clock + GS.fmtDateTime(f.createdAt) + '</span>' + (f.screenshotName ? '<span class="tag">截图：' + h(f.screenshotName) + '</span>' : '') + '</div>' +
      (replies ? '<div class="feedback-replies">' + replies + '</div>' : '<div class="tiny" style="padding-top:6px;border-top:1px solid var(--line)">运维暂未回复，请耐心等待。</div>') +
    '</div>';
  }

  function renderFeedback() {
    var u = getCurrentUser();
    if (!u) {
      renderLoginWall(ICONS.chat, '登录后提交 Bug 反馈', '仅登录用户可提交 Bug 反馈，并查看自己提交的反馈处理进度与运维回复。');
      return;
    }
    var mine = state().feedbacks.filter(function (f) { return f.userId === u.id; }).sort(function (a, b) { return b.createdAt - a.createdAt; });
    var pages = ['资讯列表 / 首页', '资讯详情', '活动与卡池日历', '抽卡规划与分析', '我的角色', '其他'];
    view.innerHTML =
      '<section class="page-head"><div><h1>Bug 反馈</h1><p>提交你在使用过程中遇到的问题；运维会在管理平台查看、标记处理状态并回复，你可以在右侧查看处理进度。</p></div></section>' +
      '<div class="feedback-layout">' +
        '<form class="panel-card feedback-form" data-form="submit-feedback">' +
          '<h3>提交 Bug 反馈</h3>' +
          '<p class="form-intro">请尽量描述清楚复现步骤与预期结果，可附上截图文件名与关联页面。</p>' +
          '<div class="form-field"><label>问题描述 <em>*</em></label><textarea class="textarea" name="description" rows="5" placeholder="请描述你遇到的问题或复现步骤…" required></textarea></div>' +
          '<div class="form-field"><label>关联页面</label><select class="select" name="page">' + pages.map(function (p) { return '<option>' + h(p) + '</option>'; }).join('') + '</select></div>' +
          '<div class="form-field"><label>截图（可选）</label><label class="file-drop"><input type="file" name="screenshot" accept="image/*" data-change="feedback-file"><span id="file-name">点击选择图片（原型仅记录文件名）</span></label></div>' +
          '<button type="submit" class="btn btn-primary btn-block">提交反馈</button>' +
        '</form>' +
        '<div class="feedback-list">' +
          '<div class="section-head"><h3>我的反馈</h3><span class="tiny">共 ' + mine.length + ' 条</span></div>' +
          (mine.length ? mine.map(renderFeedbackCard).join('') : '<div class="empty-state"><div class="empty-icon">' + ICONS.chat + '</div><h3>还没有提交过反馈</h3><p>遇到问题时可以通过左侧表单提交，运维处理后状态与回复会展示在这里。</p></div>') +
        '</div>' +
      '</div>';
  }

  /* ---------------- 重置演示数据 ---------------- */
  function openResetConfirm() {
    openModal(
      '<div class="modal-header"><div><h3>重置演示数据</h3><div class="modal-sub">原型工具</div></div><button type="button" class="modal-close" data-action="close-modal" aria-label="关闭">&times;</button></div>' +
      '<div class="modal-body"><p class="confirm-msg">将清空本地保存的所有演示数据（包括账号绑定、订阅、评论、提醒、反馈与后台修改等），并恢复到初始示例状态。当前登录状态也会退出。</p></div>' +
      '<div class="modal-footer"><button type="button" class="btn btn-ghost" data-action="close-modal">取消</button><button type="button" class="btn btn-danger" data-action="confirm-reset-demo">确认重置</button></div>', { size: 'sm' }
    );
  }

  /* ---------------- 点击事件处理 ---------------- */
  function handleClick(e) {
    var el = e.target.closest ? e.target.closest('[data-action]') : null;
    if (!el) return;
    var action = el.getAttribute('data-action');

    if (action === 'modal-backdrop') {
      if (e.target === el) closeModal();
      return;
    }
    if (action === 'drawer-backdrop') {
      if (e.target === el) closeDrawer();
      return;
    }

    switch (action) {
      case 'open-login':
        openAuthModal('login', '');
        break;
      case 'open-register':
        openAuthModal('register', '');
        break;
      case 'auth-tab':
        ui.authNotice = '';
        ui.authTab = el.getAttribute('data-tab') || 'login';
        ui.sentCode = null;
        ui.sentEmail = null;
        renderAuthModal();
        break;
      case 'fill-demo': {
        var emailInput = modalRoot.querySelector('input[name="email"]');
        var passInput = modalRoot.querySelector('input[name="password"]');
        if (emailInput) emailInput.value = 'traveler@example.com';
        if (passInput) passInput.value = '123456';
        var err = modalRoot.querySelector('#auth-error');
        if (err) err.textContent = '';
        break;
      }
      case 'send-code': {
        var em = modalRoot.querySelector('input[name="email"]');
        var errEl = modalRoot.querySelector('#auth-error');
        var email = em ? em.value.trim() : '';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          if (errEl) errEl.textContent = '请先输入正确的邮箱地址';
          if (em) em.focus();
          break;
        }
        if (errEl) errEl.textContent = '';
        var code = String(Math.floor(100000 + Math.random() * 900000));
        ui.sentCode = code;
        ui.sentEmail = email;
        var hint = modalRoot.querySelector('#code-hint');
        if (hint) hint.textContent = '演示验证码：' + code + '（已模拟发送至 ' + email + '）';
        toast('验证码已生成（演示）：' + code, 'info');
        var codeInput = modalRoot.querySelector('input[name="code"]');
        if (codeInput) codeInput.focus();
        break;
      }
      case 'close-modal':
        closeModal();
        break;
      case 'close-drawer':
        closeDrawer();
        break;
      case 'open-drawer':
        openDrawer();
        break;
      case 'logout': {
        GS.setCurrentUserId(null);
        ui.subscribedOnly = false;
        ui.gachaResult = null;
        ui.replyTarget = null;
        closeModal();
        closeDrawer();
        toast('已退出登录', 'info');
        render();
        break;
      }
      case 'reset-demo':
        openResetConfirm();
        break;
      case 'confirm-reset-demo': {
        GS.reset();
        closeModal();
        closeDrawer();
        ui.newsGame = 'all';
        ui.subscribedOnly = false;
        ui.calendarMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
        ui.calendarView = 'month';
        ui.calGame = 'all';
        ui.calType = 'all';
        ui.gachaGame = 'arknights';
        ui.gachaEventId = null;
        ui.gachaMode = 'one';
        ui.gachaCount = 2;
        ui.gachaResult = null;
        ui.replyTarget = null;
        if (location.hash && location.hash !== '#/news') {
          location.hash = '#/news';
        } else {
          render();
        }
        toast('演示数据已重置', 'info');
        break;
      }
      case 'filter-news-game':
        ui.newsGame = el.getAttribute('data-game') || 'all';
        render(true);
        break;
      case 'toggle-subscribe': {
        var u1 = ensureLogin('登录后可按游戏订阅资讯');
        if (!u1) break;
        var gid = el.getAttribute('data-game');
        var g1 = GS.getGame(gid);
        if (!u1.subscribedGames) u1.subscribedGames = [];
        var idx = u1.subscribedGames.indexOf(gid);
        if (idx === -1) {
          u1.subscribedGames.push(gid);
          toast('已订阅《' + (g1 ? g1.name : '') + '》资讯，订阅仅用于筛选，不会额外推送');
        } else {
          u1.subscribedGames.splice(idx, 1);
          toast('已取消订阅《' + (g1 ? g1.name : '') + '》', 'info');
        }
        GS.save();
        render(true);
        break;
      }
      case 'toggle-like': {
        var u2 = ensureInteraction('点赞');
        if (!u2) break;
        var cid = el.getAttribute('data-comment');
        var c1 = null;
        var cs = state().comments;
        for (var ci = 0; ci < cs.length; ci++) if (cs[ci].id === cid) { c1 = cs[ci]; break; }
        if (!c1) break;
        if (!c1.likedBy) c1.likedBy = [];
        var li = c1.likedBy.indexOf(u2.id);
        if (li === -1) c1.likedBy.push(u2.id);
        else c1.likedBy.splice(li, 1);
        c1.likes = c1.likedBy.length;
        GS.save();
        render(true);
        break;
      }
      case 'start-reply': {
        var u3 = ensureInteraction('回复');
        if (!u3) break;
        var rc = null;
        var allC = state().comments;
        for (var ri = 0; ri < allC.length; ri++) if (allC[ri].id === el.getAttribute('data-comment')) { rc = allC[ri]; break; }
        if (!rc) break;
        var author3 = GS.getUser(rc.authorId);
        ui.replyTarget = {
          threadId: rc.parentId || rc.id,
          targetId: rc.id,
          replyToName: author3 ? (author3.nickname || author3.email) : '已注销用户'
        };
        render(true);
        break;
      }
      case 'cancel-reply':
        ui.replyTarget = null;
        render(true);
        break;
      case 'report-comment': {
        var u4 = ensureInteraction('举报');
        if (!u4) break;
        openReportModal(el.getAttribute('data-comment'));
        break;
      }
      case 'open-bind': {
        var u5 = ensureLogin('登录后绑定游戏账号');
        if (!u5) break;
        openBindModal(el.getAttribute('data-game'));
        break;
      }
      case 'resync-game': {
        var u6 = ensureLogin('登录后重新同步角色与资源');
        if (!u6) break;
        var gid6 = el.getAttribute('data-game');
        var g6 = GS.getGame(gid6);
        var b6 = state().bindings[u6.id] && state().bindings[u6.id][gid6];
        if (!b6 || !g6) break;
        b6.syncedAt = now();
        b6.characters = GS.clone(g6.mockSync.characters);
        b6.resources = GS.clone(g6.mockSync.resources);
        GS.save();
        toast('已重新同步角色与资源快照');
        render(true);
        break;
      }
      case 'cal-view':
        ui.calendarView = el.getAttribute('data-view') || 'month';
        render(true);
        break;
      case 'cal-filter-game':
        ui.calGame = el.getAttribute('data-game') || 'all';
        render(true);
        break;
      case 'cal-filter-type':
        ui.calType = el.getAttribute('data-type') || 'all';
        render(true);
        break;
      case 'cal-prev': {
        var cm = ui.calendarMonth;
        ui.calendarMonth = new Date(cm.getFullYear(), cm.getMonth() - 1, 1);
        render(true);
        break;
      }
      case 'cal-next': {
        var cm2 = ui.calendarMonth;
        ui.calendarMonth = new Date(cm2.getFullYear(), cm2.getMonth() + 1, 1);
        render(true);
        break;
      }
      case 'cal-today':
        ui.calendarMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
        render(true);
        break;
      case 'open-event':
        openEventModal(el.getAttribute('data-event'));
        break;
      case 'open-day':
        openDayModal(el.getAttribute('data-day'));
        break;
      case 'gacha-game':
        ui.gachaGame = el.getAttribute('data-game');
        ui.gachaEventId = null;
        ui.gachaMode = 'one';
        ui.gachaResult = null;
        render(true);
        break;
      case 'gacha-event':
        ui.gachaEventId = el.getAttribute('data-event');
        ui.gachaMode = 'one';
        ui.gachaResult = null;
        render(true);
        break;
      case 'gacha-mode':
        ui.gachaMode = el.getAttribute('data-mode') || 'one';
        ui.gachaResult = null;
        render(true);
        break;
      case 'gacha-count-dec':
        if (ui.gachaCount > 2) ui.gachaCount--;
        ui.gachaResult = null;
        render(true);
        break;
      case 'gacha-count-inc':
        ui.gachaCount++;
        ui.gachaResult = null;
        render(true);
        break;
      default:
        break;
    }
  }

  /* ---------------- 表单提交处理 ---------------- */
  function handleSubmit(e) {
    var form = e.target;
    if (!form || !form.getAttribute || !form.getAttribute('data-form')) return;
    e.preventDefault();
    var formName = form.getAttribute('data-form');

    if (formName === 'user-login') {
      var email = form.elements.email.value.trim().toLowerCase();
      var password = form.elements.password.value;
      var errEl = modalRoot.querySelector('#auth-error');
      var users = state().users;
      var matched = null;
      for (var i = 0; i < users.length; i++) if ((users[i].email || '').toLowerCase() === email) { matched = users[i]; break; }
      if (!matched || matched.password !== password) {
        if (errEl) errEl.textContent = '邮箱或密码不正确，请重试';
        return;
      }
      if (GS.isBanned(matched)) {
        if (errEl) errEl.textContent = '该账号已被封禁至 ' + GS.fmtDateTime(matched.bannedUntil) + '，封禁期间无法登录';
        return;
      }
      GS.setCurrentUserId(matched.id);
      closeModal();
      toast('欢迎回来，' + (matched.nickname || matched.email));
      render();
      return;
    }

    if (formName === 'user-register') {
      var rEmail = form.elements.email.value.trim();
      var rPass = form.elements.password.value;
      var rCode = form.elements.code.value.trim();
      var rErr = modalRoot.querySelector('#auth-error');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rEmail)) {
        if (rErr) rErr.textContent = '请输入正确的邮箱地址';
        return;
      }
      if (rPass.length < 6) {
        if (rErr) rErr.textContent = '密码至少需要 6 位字符';
        return;
      }
      if (!ui.sentCode) {
        if (rErr) rErr.textContent = '请先点击“获取验证码”并完成邮箱验证';
        return;
      }
      if (ui.sentEmail && rEmail.toLowerCase() !== ui.sentEmail.toLowerCase()) {
        if (rErr) rErr.textContent = '验证码与当前邮箱不一致，请重新获取验证码';
        return;
      }
      if (rCode !== ui.sentCode) {
        if (rErr) rErr.textContent = '验证码不正确（演示验证码见输入框下方提示）';
        return;
      }
      var exists = state().users.some(function (u) { return (u.email || '').toLowerCase() === rEmail.toLowerCase(); });
      if (exists) {
        if (rErr) rErr.textContent = '该邮箱已注册，请切换到登录';
        return;
      }
      var newUser = {
        id: GS.uid('u'),
        email: rEmail,
        password: rPass,
        nickname: rEmail.split('@')[0],
        role: 'user',
        subscribedGames: [],
        mutedUntil: null,
        bannedUntil: null,
        createdAt: now()
      };
      state().users.push(newUser);
      GS.save();
      GS.setCurrentUserId(newUser.id);
      ui.sentCode = null;
      ui.sentEmail = null;
      closeModal();
      toast('注册成功，已登录');
      render();
      return;
    }

    if (formName === 'bind-game') {
      var uBind = ensureLogin('登录后绑定游戏账号');
      if (!uBind) return;
      var gameId = form.getAttribute('data-game');
      var gBind = GS.getGame(gameId);
      var account = form.elements.account.value.trim();
      var bindErr = modalRoot.querySelector('#bind-error');
      if (!account) {
        if (bindErr) bindErr.textContent = '请输入游戏账号';
        return;
      }
      if (!gBind) return;
      if (!state().bindings[uBind.id]) state().bindings[uBind.id] = {};
      state().bindings[uBind.id][gameId] = {
        bound: true,
        gameAccount: account,
        syncedAt: now(),
        characters: GS.clone(gBind.mockSync.characters),
        resources: GS.clone(gBind.mockSync.resources)
      };
      GS.save();
      closeModal();
      toast('绑定成功，已同步 ' + gBind.mockSync.characters.length + ' 名角色与 ' + gBind.mockSync.resources.length + ' 项资源');
      render(true);
      return;
    }

    if (formName === 'comment') {
      var uC = ensureInteraction('发表评论');
      if (!uC) return;
      var content = form.elements.content.value.trim();
      if (!content) { toast('请填写评论内容', 'error'); return; }
      var hit = GS.checkSensitive(content);
      if (hit) { toast('评论包含敏感词「' + hit + '」，已被拦截，未发布', 'error'); return; }
      state().comments.push({
        id: GS.uid('c'),
        newsId: ui.articleId,
        parentId: null,
        replyToId: null,
        replyToName: null,
        authorId: uC.id,
        content: content,
        createdAt: now(),
        likes: 0,
        likedBy: [],
        deleted: false
      });
      GS.save();
      toast('评论已发布');
      render(true);
      return;
    }

    if (formName === 'submit-reply') {
      var uR = ensureInteraction('回复');
      if (!uR) return;
      var rContent = form.elements.content.value.trim();
      if (!rContent) { toast('请填写回复内容', 'error'); return; }
      var hitR = GS.checkSensitive(rContent);
      if (hitR) { toast('回复包含敏感词「' + hitR + '」，已被拦截，未发布', 'error'); return; }
      state().comments.push({
        id: GS.uid('c'),
        newsId: ui.articleId,
        parentId: form.getAttribute('data-thread'),
        replyToId: form.getAttribute('data-target-id'),
        replyToName: form.getAttribute('data-target-name'),
        authorId: uR.id,
        content: rContent,
        createdAt: now(),
        likes: 0,
        likedBy: [],
        deleted: false
      });
      GS.save();
      ui.replyTarget = null;
      toast('回复已发布');
      render(true);
      return;
    }

    if (formName === 'report-comment') {
      var uRep = ensureInteraction('举报');
      if (!uRep) return;
      var commentId = form.getAttribute('data-comment');
      var already = state().reports.some(function (r) { return r.commentId === commentId && r.reporterId === uRep.id && r.status === 'pending'; });
      if (already) { closeModal(); toast('你已举报过该评论，运维正在处理', 'info'); return; }
      var reason = form.elements.reason.value;
      var detail = form.elements.detail.value.trim();
      state().reports.push({
        id: GS.uid('r'),
        commentId: commentId,
        reporterId: uRep.id,
        reason: reason + (detail ? '：' + detail : ''),
        createdAt: now(),
        status: 'pending',
        resolution: null
      });
      GS.save();
      closeModal();
      toast('举报已提交，运维会尽快处理');
      return;
    }

    if (formName === 'save-reminder') {
      var uRem = ensureLogin('登录后设置提醒');
      if (!uRem) return;
      var eventId = form.getAttribute('data-event');
      if (!state().reminders[uRem.id]) state().reminders[uRem.id] = {};
      if (!form.elements.enabled.checked) {
        delete state().reminders[uRem.id][eventId];
        GS.save();
        closeModal();
        toast('已关闭该事件提醒', 'info');
        render(true);
        return;
      }
      var inapp = form.elements.inapp.checked;
      var emailRem = form.elements.email.checked;
      var startRem = form.elements.start.checked;
      var before24 = form.elements.before24h.checked;
      if (!inapp && !emailRem) { toast('请至少选择一个提醒渠道', 'error'); return; }
      if (!startRem && !before24) { toast('请至少选择一个提醒时间点', 'error'); return; }
      var remObj = { inapp: inapp, email: emailRem, start: startRem, before24h: before24 };
      state().reminders[uRem.id][eventId] = remObj;
      GS.save();
      closeModal();
      toast('提醒设置已保存：' + describeReminder(remObj));
      render(true);
      return;
    }

    if (formName === 'gacha-calc') {
      var uG = getCurrentUser();
      if (!uG) { openAuthModal('login', '请先登录后使用抽卡规划'); return; }
      var sG = state();
      var bindingsG = sG.bindings[uG.id] || {};
      var gameG = GS.getGame(ui.gachaGame);
      var bindingG = bindingsG[ui.gachaGame];
      var evG = findEvent(ui.gachaEventId);
      var ruleG = gameG && evG ? (GS.getRule(gameG, evG.ruleId) || (gameG.rules && gameG.rules[0])) : null;
      if (!gameG || !bindingG || !evG || !ruleG) { toast('请先选择可计算的目标卡池', 'error'); return; }
      var maxG = normalizeGacha(ruleG);
      var copies;
      if (ui.gachaMode === 'one') copies = 1;
      else if (ui.gachaMode === 'multi') copies = Math.max(2, Math.min(maxG - 1, ui.gachaCount));
      else copies = maxG;
      ui.gachaResult = { eventId: ui.gachaEventId, mode: ui.gachaMode, copies: copies };
      render(true);
      setTimeout(function () {
        var card = view.querySelector('.result-card');
        if (card && card.scrollIntoView) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 80);
      return;
    }

    if (formName === 'submit-feedback') {
      var uF = ensureLogin('登录后提交 Bug 反馈');
      if (!uF) return;
      var desc = form.elements.description.value.trim();
      if (desc.length < 5) { toast('请更详细地描述你遇到的问题（至少 5 个字）', 'error'); return; }
      var page = form.elements.page.value;
      var fileInput = form.elements.screenshot;
      var fileName = fileInput && fileInput.files && fileInput.files[0] ? fileInput.files[0].name : '';
      state().feedbacks.push({
        id: GS.uid('f'),
        userId: uF.id,
        page: page,
        description: desc,
        screenshotName: fileName,
        createdAt: now(),
        status: 'pending',
        replies: []
      });
      GS.save();
      toast('反馈已提交，运维会尽快处理');
      render(true);
      return;
    }
  }

  /* ---------------- 输入变化处理 ---------------- */
  function handleChange(e) {
    var el = e.target;
    if (!el || !el.getAttribute) return;
    var change = el.getAttribute('data-change');
    if (change === 'subscribed-only') {
      var u = getCurrentUser();
      if (!u) { openAuthModal('login', '登录后可按游戏订阅资讯'); render(true); return; }
      ui.subscribedOnly = !!el.checked;
      render(true);
      return;
    }
    if (change === 'feedback-file') {
      var span = view.querySelector('#file-name');
      if (span) span.textContent = el.files && el.files[0] ? '已选择：' + el.files[0].name : '点击选择图片（原型仅记录文件名）';
      return;
    }
  }

  /* ---------------- 事件绑定 ---------------- */
  document.addEventListener('click', handleClick);
  document.addEventListener('submit', handleSubmit);
  document.addEventListener('change', handleChange);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (modalRoot.innerHTML) closeModal();
      else if (drawerRoot.innerHTML) closeDrawer();
    }
  });

  window.addEventListener('hashchange', function () {
    ui.replyTarget = null;
    closeDrawer();
    render(false);
  });

  window.addEventListener('storage', function (e) {
    if (e.key === GS.KEY) {
      GS.load(true);
      closeDrawer();
      render(true);
      toast('数据已更新', 'info');
    }
  });

  render();
})();
