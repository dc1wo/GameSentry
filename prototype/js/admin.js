/* GameSentry 管理平台交互逻辑 */
(function () {
  'use strict';

  GS.load();

  var root = document.getElementById('admin-root');
  var modalRoot = document.getElementById('modal-root');
  var toastRoot = document.getElementById('toast-root');

  var DAY = 24 * 60 * 60 * 1000;

  function h(str) { return GS.esc(str); }
  function now() { return Date.now(); }
  function state() { return GS.state; }
  function pad(n) { return String(n).padStart(2, '0'); }

  var LOGO_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 4v5c0 4.2-2.8 7.5-7 9-4.2-1.5-7-4.8-7-9V7l7-4z"></path><path d="M9 12l2 2 4-4"></path></svg>';

  var ICONS = {
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 20v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 20v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>',
    sliders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3"/><path d="M1 14h6M9 8h6M17 16h6"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>',
    log: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>',
    megaphone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11v2a1 1 0 001 1h2l5 3V7L6 10H4a1 1 0 00-1 1z"/><path d="M14 9a4 4 0 010 6"/><path d="M17.5 6.5a8 8 0 010 11"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 01-8 8H7l-4 2 1-5a8 8 0 1117-5z"/></svg>',
    ban: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M5.7 5.7l12.6 12.6"/></svg>',
    bug: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="7" width="10" height="13" rx="5"/><path d="M9 7V5a3 3 0 016 0v2"/><path d="M3 13h4M17 13h4M4 8l3 2M20 8l-3 2M4 19l3-2M20 19l-3-2"/></svg>',
    logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>',
    external: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><path d="M15 3h6v6"/><path d="M10 14L21 3"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg>',
    clock: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    lock: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg>',
    spark: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3z"/></svg>'
  };

  var MENUS = {
    accounts: { label: '后台账号管理', icon: 'users', roles: ['super', 'admin'] },
    rules: { label: '游戏信息与规则', icon: 'sliders', roles: ['super', 'admin'] },
    sensitive: { label: '敏感词库', icon: 'shield', roles: ['super', 'admin'] },
    audit: { label: '审计日志', icon: 'log', roles: ['super', 'admin'] },
    corrections: { label: '信息纠错', icon: 'edit', roles: ['ops'] },
    announcements: { label: '公告管理', icon: 'megaphone', roles: ['ops'] },
    comments: { label: '评论与举报', icon: 'chat', roles: ['ops'] },
    users: { label: '用户处罚', icon: 'ban', roles: ['ops'] },
    bugs: { label: 'Bug 反馈处理', icon: 'bug', roles: ['ops'] }
  };

  var AUDIT_ACTIONS = {
    login: { label: '登录后台', cls: 'badge-info' },
    accounts: { label: '后台账号管理', cls: 'badge-violet' },
    data: { label: '数据修改/纠错', cls: 'badge-primary' },
    announcement: { label: '公告发布', cls: 'badge-warn' },
    comment: { label: '评论删除', cls: 'badge-danger' },
    punish: { label: '用户禁言/封禁', cls: 'badge-danger' },
    sensitive: { label: '敏感词变更', cls: '' }
  };

  var ROLE_DESC = {
    super: '创建 / 停用管理员与运维账号，维护游戏与规则',
    admin: '维护游戏信息、卡池规则与敏感词库，查看审计日志',
    ops: '信息纠错、公告发布、评论举报、用户处罚、Bug 反馈'
  };

  var ui = {
    view: null,
    gameId: 'arknights',
    correctionsTab: 'events',
    commentsTab: 'reports',
    bugFilter: 'all',
    auditAction: 'all',
    auditQuery: '',
    loginError: ''
  };

  var confirmCallback = null;

  /* ---------------- 工具 ---------------- */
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

  function openModal(html, opts) {
    opts = opts || {};
    var size = opts.size === 'lg' ? ' modal-lg' : opts.size === 'sm' ? ' modal-sm' : '';
    modalRoot.innerHTML = '<div class="modal-backdrop" data-action="modal-backdrop"><div class="modal' + size + '" role="dialog" aria-modal="true">' + html + '</div></div>';
    document.body.classList.add('modal-open');
    var first = modalRoot.querySelector('input:not([type=hidden]), textarea, select');
    if (first) setTimeout(function () { try { first.focus(); } catch (e) {} }, 60);
  }

  function closeModal() {
    modalRoot.innerHTML = '';
    document.body.classList.remove('modal-open');
    confirmCallback = null;
  }

  function openConfirm(opts) {
    confirmCallback = opts.onConfirm || null;
    openModal(
      '<div class="modal-header"><div><h3>' + h(opts.title || '确认操作') + '</h3></div><button type="button" class="modal-close" data-action="close-modal" aria-label="关闭">&times;</button></div>' +
      '<div class="modal-body"><p class="confirm-msg">' + h(opts.message || '') + '</p></div>' +
      '<div class="modal-footer"><button type="button" class="btn btn-ghost" data-action="close-modal">取消</button><button type="button" class="btn ' + (opts.danger ? 'btn-danger' : 'btn-primary') + '" data-action="confirm-yes">' + h(opts.confirmText || '确认') + '</button></div>',
      { size: 'sm' }
    );
  }

  function trunc(str, max) {
    var s = String(str == null ? '' : str);
    return s.length > max ? s.slice(0, max) + '…' : s;
  }

  function findEvent(id) {
    var list = state().events;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function findNews(id) {
    var list = state().news;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function findComment(id) {
    var list = state().comments;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function findReport(id) {
    var list = state().reports;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function findFeedback(id) {
    var list = state().feedbacks;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function activeAuditCount() { return 0; }

  function currentAccount() {
    var id = GS.getCurrentAdminId();
    if (!id) return null;
    var acc = GS.getAccount(id);
    if (!acc) { GS.setCurrentAdminId(null); return null; }
    if (acc.status !== 'active') { GS.setCurrentAdminId(null); return null; }
    return acc;
  }

  function menuListFor(role) {
    return Object.keys(MENUS).filter(function (k) { return MENUS[k].roles.indexOf(role) !== -1; });
  }

  function defaultView(role) {
    if (role === 'super') return 'accounts';
    if (role === 'admin') return 'rules';
    return 'corrections';
  }

  function roleBadge(role) {
    return '<span class="role-badge role-' + h(role) + '">' + h(GS.roleLabel(role)) + '</span>';
  }

  function gameTagLight(g) {
    if (!g) return '';
    return '<span class="badge"><i style="width:6px;height:6px;border-radius:50%;background:' + g.color + ';display:inline-block"></i> ' + h(g.name) + '</span>';
  }

  function eventStatusBadge(e) {
    var st = GS.eventStatus(e);
    var cls = st.key === 'ongoing' ? 'badge-success' : st.key === 'upcoming' ? 'badge-info' : st.key === 'canceled' ? 'badge-danger' : '';
    return '<span class="badge ' + cls + '">' + st.label + '</span>';
  }

  function userStatusList(user) {
    var t = now();
    var active = [];
    if (user.bannedUntil && user.bannedUntil > t) active.push({ type: 'ban', label: '封禁中', cls: 'badge-danger', until: user.bannedUntil });
    if (user.mutedUntil && user.mutedUntil > t) active.push({ type: 'mute', label: '禁言中', cls: 'badge-warn', until: user.mutedUntil });
    if (!active.length) return '<div class="user-status-list"><span class="badge badge-success">正常</span></div>';
    return '<div class="user-status-list">' + active.map(function (a) {
      return '<span class="badge ' + a.cls + '">' + a.label + ' · 至 ' + GS.fmtDateTime(a.until) + '</span>';
    }).join('') + '</div>';
  }

  function userStatusText(user) {
    var t = now();
    var parts = [];
    if (user.bannedUntil && user.bannedUntil > t) parts.push('封禁中（至 ' + GS.fmtDateTime(user.bannedUntil) + '）');
    if (user.mutedUntil && user.mutedUntil > t) parts.push('禁言中（至 ' + GS.fmtDateTime(user.mutedUntil) + '）');
    return parts.length ? parts.join('；') : '正常';
  }

  function announcementStatus(a) {
    var t = now();
    if (t < a.publishAt) return { key: 'scheduled', label: '待生效', cls: 'badge-info' };
    if (t > a.expiresAt) return { key: 'expired', label: '已过期', cls: '' };
    return { key: 'active', label: '生效中', cls: 'badge-success' };
  }

  function logData(acc, action, target, before, after) {
    GS.addAudit(acc.name, acc.role, action, target, before, after);
  }

  /* ---------------- 入口渲染 ---------------- */
  function render(keepScroll) {
    var y = keepScroll ? window.scrollY : null;
    var acc = currentAccount();
    if (!acc) {
      ui.view = null;
      renderLogin();
      if (!keepScroll) window.scrollTo(0, 0);
      return;
    }
    var menus = menuListFor(acc.role);
    if (!ui.view || menus.indexOf(ui.view) === -1) ui.view = defaultView(acc.role);
    var menuItems = menus.map(function (id) {
      var m = MENUS[id];
      return '<button type="button" class="sidebar-link' + (ui.view === id ? ' active' : '') + '" data-action="nav" data-view="' + id + '">' + ICONS[m.icon] + '<span>' + h(m.label) + '</span></button>';
    }).join('');

    root.innerHTML =
      '<div class="admin-shell">' +
        '<aside class="admin-sidebar">' +
          '<div class="sidebar-brand"><span class="brand-mark">' + LOGO_SVG + '</span><span class="brand-text"><strong>GameSentry</strong><span>管理平台</span></span></div>' +
          '<div><div class="sidebar-section-title">工作菜单</div><nav class="sidebar-nav">' + menuItems + '</nav></div>' +
          '<div class="sidebar-role-box">' +
            '<div class="sidebar-op"><div class="sidebar-avatar">' + h((acc.name || acc.username).slice(0, 1)) + '</div><div><strong>' + h(acc.name) + '</strong><small>' + h(acc.username) + '</small></div></div>' +
            roleBadge(acc.role) +
            '<div style="display:flex;flex-direction:column;gap:2px">' +
              '<a class="sidebar-mini" href="../index.html">' + ICONS.external + ' 返回用户端</a>' +
              '<button type="button" class="sidebar-mini danger" data-action="admin-logout">' + ICONS.logout + ' 退出登录</button>' +
            '</div>' +
          '</div>' +
        '</aside>' +
        '<div class="admin-main">' +
          '<header class="admin-topbar">' +
            '<div class="topbar-crumb">管理平台 <span>/</span> <b>' + h(MENUS[ui.view].label) + '</b></div>' +
            '<div class="topbar-right"><span class="topbar-op">当前登录：' + h(acc.name) + '</span>' + roleBadge(acc.role) + '</div>' +
          '</header>' +
          '<main class="admin-content">' + renderView(acc) + '</main>' +
        '</div>' +
      '</div>';

    if (keepScroll && y !== null) {
      requestAnimationFrame(function () { window.scrollTo(0, y); });
    } else if (!keepScroll) {
      window.scrollTo(0, 0);
    }
  }

  function renderLogin() {
    var s = state();
    var demo = s.accounts.filter(function (a) { return a.status === 'active'; }).slice(0, 3).map(function (a) {
      return '<button type="button" class="demo-account" data-action="quick-login" data-account="' + a.id + '">' +
        '<span class="role-badge role-' + a.role + '">' + h(GS.roleLabel(a.role)) + '</span>' +
        '<div><strong>' + h(a.name) + '</strong><small>' + h(a.username) + ' / demo123 · ' + h(ROLE_DESC[a.role] || '') + '</small></div>' +
        ICONS.arrow +
      '</button>';
    }).join('');

    root.innerHTML =
      '<div class="login-page">' +
        '<section class="login-brand">' +
          '<div class="brand"><span class="brand-mark">' + LOGO_SVG + '</span><span class="brand-text"><strong>GameSentry</strong><span>管理平台 · Management Console</span></span></div>' +
          '<div class="login-brand-main">' +
            '<div class="eyebrow">MANAGEMENT CONSOLE</div>' +
            '<h1>让内容准确，<br>让规则可控。</h1>' +
            '<p>管理员与运维共用统一登录入口，登录后按后台账号身份显示对应菜单；与普通用户端入口完全独立。</p>' +
            '<div class="brand-points">' +
              '<div class="brand-point"><span class="bp-icon">' + ICONS.sliders + '</span><div><strong>游戏信息与规则维护</strong><span>维护角色字段模板、卡池类型与概率 / 保底规则参数</span></div></div>' +
              '<div class="brand-point"><span class="bp-icon">' + ICONS.edit + '</span><div><strong>内容纠错与公告</strong><span>自动采集发布后纠错，支持全站 / 单游戏公告与有效期</span></div></div>' +
              '<div class="brand-point"><span class="bp-icon">' + ICONS.chat + '</span><div><strong>社区与反馈运营</strong><span>评论与举报处理、用户禁言 / 封禁、Bug 反馈处理</span></div></div>' +
            '</div>' +
          '</div>' +
          '<div class="login-brand-foot"><i></i> 独立管理入口 · 与普通用户端隔离 · 操作记录审计日志</div>' +
        '</section>' +
        '<section class="login-panel">' +
          '<div class="login-card">' +
            '<div class="login-card-head">' +
              '<div class="eyebrow">MANAGEMENT CONSOLE</div>' +
              '<h2>登录管理平台</h2>' +
              '<p>管理员与运维使用独立后台账号登录；普通用户账号无法登录本平台。</p>' +
            '</div>' +
            '<form class="login-form" data-form="admin-login">' +
              '<div class="form-field"><label>后台账号</label><input class="input" name="username" autocomplete="username" placeholder="请输入后台账号" required></div>' +
              '<div class="form-field"><label>密码</label><input class="input" type="password" name="password" autocomplete="current-password" placeholder="请输入密码" required></div>' +
              '<div class="form-error" id="admin-login-error">' + h(ui.loginError || '') + '</div>' +
              '<button type="submit" class="btn btn-primary btn-block btn-lg">登录管理平台</button>' +
            '</form>' +
            '<div class="demo-accounts">' +
              '<div class="demo-title"><span>演示账号</span><span>点击卡片直接登录（密码均为 demo123）</span></div>' +
              demo +
            '</div>' +
            '<div class="login-foot">原型演示环境 · 数据仅保存在本地浏览器 · <button type="button" class="link-btn" data-action="reset-demo">重置演示数据</button></div>' +
          '</div>' +
        '</section>' +
      '</div>';
  }

  function renderView(acc) {
    switch (ui.view) {
      case 'accounts': return renderAccounts(acc);
      case 'rules': return renderRules(acc);
      case 'sensitive': return renderSensitive(acc);
      case 'audit': return renderAudit(acc);
      case 'corrections': return renderCorrections(acc);
      case 'announcements': return renderAnnouncements(acc);
      case 'comments': return renderComments(acc);
      case 'users': return renderUsers(acc);
      case 'bugs': return renderBugs(acc);
      default: return '';
    }
  }

  /* ---------------- 后台账号管理 ---------------- */
  function renderAccounts(acc) {
    var isSuper = acc.role === 'super';
    var list = state().accounts.slice().sort(function (a, b) {
      var order = { super: 0, admin: 1, ops: 2 };
      if (order[a.role] !== order[b.role]) return order[a.role] - order[b.role];
      return a.createdAt - b.createdAt;
    });
    var rows = list.map(function (a) {
      var isSelf = a.id === acc.id;
      var canManage = isSuper ? a.role !== 'super' : a.role === 'ops';
      var actions = '';
      if (canManage && !isSelf) {
        actions += '<button type="button" class="btn btn-secondary btn-sm" data-action="toggle-account" data-account="' + a.id + '">' + (a.status === 'active' ? '停用' : '启用') + '</button>';
        if (isSuper) actions += '<button type="button" class="btn btn-secondary btn-sm" data-action="change-role" data-account="' + a.id + '">调整角色</button>';
      } else if (a.role === 'super') {
        actions = '<span class="tiny">' + (isSelf ? '当前登录账号' : '超级管理员账号') + '</span>';
      } else if (!isSelf) {
        actions = '<span class="tiny">仅超级管理员可调整管理员账号</span>';
      } else {
        actions = '<span class="tiny">当前登录账号</span>';
      }
      return '<tr>' +
        '<td><div class="user-cell"><div class="avatar-sm">' + h((a.name || a.username).slice(0, 1)) + '</div><div><div class="cell-main">' + h(a.name) + '</div><div class="cell-sub">@' + h(a.username) + '</div></div></div></td>' +
        '<td>' + roleBadge(a.role) + '</td>' +
        '<td>' + (a.status === 'active' ? '<span class="badge badge-success">启用中</span>' : '<span class="badge badge-danger">已停用</span>') + '</td>' +
        '<td><div class="cell-sub">创建：' + GS.fmtDate(a.createdAt) + '</div><div class="cell-sub">最近登录：' + (a.lastLoginAt ? GS.fmtDateTime(a.lastLoginAt) : '—') + '</div></td>' +
        '<td><div class="cell-actions">' + actions + '</div></td>' +
      '</tr>';
    }).join('');

    return '<div class="page-header"><div><h1>后台账号管理</h1><p>管理员与运维使用独立后台账号，与普通用户账号体系隔离。超级管理员可创建 / 停用管理员与运维账号并分配角色；管理员可管理运维账号，管理员账号仅超级管理员可调整。</p></div><div class="page-header-actions"><button type="button" class="btn btn-primary" data-action="open-create-account">新建后台账号</button></div></div>' +
      '<div class="notice notice-info">' + ICONS.lock + ' 权限边界：管理员仅管理后台账号与后台配置，不直接管理普通用户；普通用户的禁言、封禁由运维在「用户处罚」中执行。</div>' +
      '<div class="table-wrap"><table class="data-table">' +
        '<thead><tr><th>后台账号</th><th>角色</th><th>状态</th><th>创建 / 最近登录</th><th>操作</th></tr></thead>' +
        '<tbody>' + rows + '</tbody>' +
      '</table></div>';
  }

  function openCreateAccountModal(acc) {
    var isSuper = acc.role === 'super';
    var roleOptions = isSuper
      ? '<option value="admin">管理员</option><option value="ops">运维</option>'
      : '<option value="ops">运维</option>';
    openModal(
      '<div class="modal-header"><div><h3>新建后台账号</h3><div class="modal-sub">' + (isSuper ? '可创建管理员或运维账号' : '管理员仅可创建运维账号') + '</div></div><button type="button" class="modal-close" data-action="close-modal" aria-label="关闭">&times;</button></div>' +
      '<form data-form="create-account">' +
        '<div class="modal-body">' +
          '<div class="field-row">' +
            '<div class="form-field"><label>登录账号 <em>*</em></label><input class="input" name="username" placeholder="例如：ops_lin" autocomplete="off" required></div>' +
            '<div class="form-field"><label>显示名称 <em>*</em></label><input class="input" name="name" placeholder="例如：林运维" autocomplete="off" required></div>' +
          '</div>' +
          '<div class="field-row">' +
            '<div class="form-field"><label>初始密码 <em>*</em></label><input class="input" name="password" type="password" placeholder="至少 6 位" autocomplete="new-password" required></div>' +
            '<div class="form-field"><label>角色 <em>*</em></label><select class="select" name="role">' + roleOptions + '</select></div>' +
          '</div>' +
          '<div class="inline-note">创建后账号立即启用，可在此页面停用、启用或（超级管理员）调整角色。操作将记入审计日志。</div>' +
        '</div>' +
        '<div class="modal-footer"><button type="button" class="btn btn-ghost" data-action="close-modal">取消</button><button type="submit" class="btn btn-primary">创建账号</button></div>' +
      '</form>', { size: 'sm' }
    );
  }

  function openChangeRoleModal(acc, targetId) {
    var target = GS.getAccount(targetId);
    if (!target) return;
    openModal(
      '<div class="modal-header"><div><h3>调整后台账号角色</h3><div class="modal-sub">' + h(target.name) + '（@' + h(target.username) + '）</div></div><button type="button" class="modal-close" data-action="close-modal" aria-label="关闭">&times;</button></div>' +
      '<form data-form="change-role" data-account="' + target.id + '">' +
        '<div class="modal-body">' +
          '<div class="form-field"><label>角色</label><select class="select" name="role"><option value="admin"' + (target.role === 'admin' ? ' selected' : '') + '>管理员</option><option value="ops"' + (target.role === 'ops' ? ' selected' : '') + '>运维</option></select></div>' +
          '<div class="inline-note">当前角色：' + GS.roleLabel(target.role) + '。角色调整后，对方下次登录将按新角色显示菜单；本次调整记入审计日志。</div>' +
        '</div>' +
        '<div class="modal-footer"><button type="button" class="btn btn-ghost" data-action="close-modal">取消</button><button type="submit" class="btn btn-primary">保存角色</button></div>' +
      '</form>', { size: 'sm' }
    );
  }

  /* ---------------- 游戏信息与规则 ---------------- */
  function renderRules(acc) {
    var s = state();
    var game = GS.getGame(ui.gameId) || s.games[0];
    if (!game) return '<div class="empty-state"><p>暂无游戏数据。</p></div>';
    ui.gameId = game.id;

    var tabs = s.games.map(function (g) {
      return '<button type="button" class="game-tab' + (g.id === game.id ? ' active' : '') + '" data-action="select-game" data-game="' + g.id + '" style="--gc:' + g.color + '"><span class="g-dot"></span>' + h(g.name) + '</button>';
    }).join('');

    var fieldsHtml = (game.fields || []).map(function (f) {
      return '<div class="field-def-item">' +
        '<div class="fd-main"><span class="fd-label">' + h(f.label) + '</span><span class="badge">' + h(f.type || '文本') + '</span><span class="fd-key">' + h(f.key) + '</span></div>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-action="remove-field" data-field="' + h(f.key) + '">移除</button>' +
      '</div>';
    }).join('') || '<div class="inline-note">当前没有角色字段定义。</div>';

    var rulesHtml = (game.rules || []).map(function (r) {
      return '<form class="rule-card" data-form="save-rule" data-game="' + game.id + '" data-rule="' + r.id + '">' +
        '<div class="rule-head"><h3>' + h(r.name) + ' <span class="badge">规则 ID：' + h(r.id) + '</span></h3><span class="tiny">保存后用户端抽卡计算器立即使用新参数</span></div>' +
        '<div class="rule-grid">' +
          '<div class="form-field"><label>类型名称</label><input class="input" name="name" value="' + h(r.name) + '" required></div>' +
          '<div class="form-field"><label>基础概率 (%)</label><input class="input" type="number" name="baseRate" step="0.1" min="0.1" max="100" value="' + h(r.baseRate) + '" required></div>' +
          '<div class="form-field"><label>保底起点 (抽)</label><input class="input" type="number" name="softPityStart" step="1" min="1" value="' + h(r.softPityStart) + '" required></div>' +
          '<div class="form-field"><label>每抽递增 (%)</label><input class="input" type="number" name="softPityIncrement" step="0.1" min="0" value="' + h(r.softPityIncrement) + '" required></div>' +
          '<div class="form-field"><label>硬保底 (抽)</label><input class="input" type="number" name="hardPity" step="1" min="1" value="' + h(r.hardPity) + '" required></div>' +
          '<div class="form-field"><label>UP 占最高稀有度比例 (%)</label><input class="input" type="number" name="rateUp" step="1" min="0" max="100" value="' + h(r.rateUp) + '" required></div>' +
          '<div class="form-field"><label>单抽消耗</label><input class="input" type="number" name="pullCost" step="1" min="1" value="' + h(r.pullCost) + '" required></div>' +
          '<div class="form-field"><label>货币名称</label><input class="input" name="currency" value="' + h(r.currency) + '" required></div>' +
          '<div class="form-field"><label>满潜目标数量 (个)</label><input class="input" type="number" name="maxCopies" step="1" min="1" value="' + h(r.maxCopies) + '" required></div>' +
        '</div>' +
        '<div class="rule-foot"><button type="submit" class="btn btn-primary btn-sm">保存规则</button></div>' +
      '</form>';
    }).join('') || '<div class="inline-note">该游戏尚未配置卡池类型与概率 / 保底规则。</div>';

    return '<div class="page-header"><div><h1>游戏信息与规则</h1><p>首期按指定游戏定制：平台内置《明日方舟》《明日方舟：终末地》的角色字段、卡池类型与概率 / 保底规则模板，由管理员在后台维护具体数据与参数。</p></div></div>' +
      '<div class="notice notice-info">规则参数会直接影响用户端「抽卡规划与分析」的计算结果；游戏信息、角色字段与卡池规则由管理员人工配置与维护，不经自动采集。</div>' +
      '<div class="game-tabs">' + tabs + '</div>' +
      '<div class="stack">' +
        '<div class="admin-card">' +
          '<div class="card-title">游戏信息 <span class="badge">' + h(game.server) + '</span></div>' +
          '<p class="card-desc">维护游戏名称、支持区服、官方公开采集渠道与简介。</p>' +
          '<form data-form="save-game-info" data-game="' + game.id + '">' +
            '<div class="admin-form-grid">' +
              '<div class="form-field"><label>游戏名称</label><input class="input" name="name" value="' + h(game.name) + '" required></div>' +
              '<div class="form-field"><label>支持区服</label><input class="input" name="server" value="' + h(game.server) + '" required></div>' +
              '<div class="form-field span-2"><label>官方采集渠道</label><input class="input" name="channels" value="' + h(game.channels) + '"></div>' +
              '<div class="form-field span-2"><label>游戏简介</label><textarea class="textarea" name="description" rows="2">' + h(game.description) + '</textarea></div>' +
            '</div>' +
            '<div class="form-actions"><button type="submit" class="btn btn-primary btn-sm">保存游戏信息</button></div>' +
          '</form>' +
        '</div>' +

        '<div class="admin-card">' +
          '<div class="card-title">角色字段模板 <span class="badge">' + (game.fields || []).length + ' 个字段</span></div>' +
          '<p class="card-desc">首期用户端仅展示基础字段与计算器必需资源字段；模板字段对应官方接口同步返回的数据。新增字段在接口提供对应数据后才会显示具体值，否则显示为“—”。</p>' +
          '<div>' + fieldsHtml + '</div>' +
          '<form class="add-field-form" data-form="add-field" data-game="' + game.id + '">' +
            '<input class="input" name="label" placeholder="新增字段名称（如：精英化）" required>' +
            '<select class="select" name="type"><option>文本</option><option>数值</option><option>枚举</option></select>' +
            '<button type="submit" class="btn btn-secondary btn-sm">添加字段</button>' +
          '</form>' +
        '</div>' +

        '<div class="admin-card">' +
          '<div class="toolbar"><div><div class="card-title">卡池类型与概率 / 保底规则</div><p class="card-desc" style="margin-bottom:0">维护各游戏卡池类型对应的基础概率、保底起点、每抽递增、硬保底、UP 占比、单抽消耗与满潜目标数量。</p></div><button type="button" class="btn btn-secondary btn-sm" data-action="add-rule" data-game="' + game.id + '">新增卡池类型</button></div>' +
          rulesHtml +
        '</div>' +
      '</div>';
  }

  /* ---------------- 敏感词库 ---------------- */
  function renderSensitive(acc) {
    var words = state().sensitiveWords || [];
    var rows = words.map(function (w) {
      return '<tr><td><span class="cell-main">' + h(w) + '</span></td><td><span class="cell-sub">评论包含该词时直接拦截、不发布</span></td><td><button type="button" class="btn btn-ghost btn-sm" data-action="remove-sensitive" data-word="' + h(w) + '">移除</button></td></tr>';
    }).join('');
    return '<div class="page-header"><div><h1>敏感词库</h1><p>平台提供基础敏感词库，管理员在此维护。用户发布评论或回复时命中敏感词将直接拦截、不发布；敏感词变更会记入审计日志。</p></div></div>' +
      '<div class="admin-card">' +
        '<div class="card-title">添加敏感词</div>' +
        '<form class="add-field-form" data-form="add-sensitive" style="margin-top:0;margin-bottom:16px"><input class="input" name="word" placeholder="输入敏感词" required><button type="submit" class="btn btn-primary btn-sm">添加敏感词</button></form>' +
        (words.length
          ? '<div class="table-wrap"><table class="data-table"><thead><tr><th>敏感词</th><th>拦截说明</th><th>操作</th></tr></thead><tbody>' + rows + '</tbody></table></div>'
          : '<div class="inline-note">敏感词库为空，所有评论将不会被敏感词拦截。</div>') +
      '</div>';
  }

  /* ---------------- 审计日志 ---------------- */
  function renderAudit(acc) {
    var actionOptions = '<option value="all"' + (ui.auditAction === 'all' ? ' selected' : '') + '>全部操作类型</option>' +
      Object.keys(AUDIT_ACTIONS).map(function (key) {
        return '<option value="' + key + '"' + (ui.auditAction === key ? ' selected' : '') + '>' + h(AUDIT_ACTIONS[key].label) + '</option>';
      }).join('');
    var q = (ui.auditQuery || '').trim().toLowerCase();
    var logs = state().auditLogs.slice().sort(function (a, b) { return b.time - a.time; }).filter(function (log) {
      if (ui.auditAction !== 'all' && log.action !== ui.auditAction) return false;
      if (!q) return true;
      var actionLabel = (AUDIT_ACTIONS[log.action] && AUDIT_ACTIONS[log.action].label) || log.action;
      return [log.operator, log.target, log.before, log.after, actionLabel].join(' ').toLowerCase().indexOf(q) !== -1;
    });
    var rows = logs.map(function (log) {
      var a = AUDIT_ACTIONS[log.action] || { label: log.action, cls: '' };
      return '<tr>' +
        '<td style="white-space:nowrap"><div class="cell-main" style="font-weight:600;font-family:var(--font-mono);font-size:12px">' + GS.fmtDateTime(log.time) + '</div></td>' +
        '<td><div class="cell-main">' + h(log.operator) + '</div><div class="cell-sub">' + roleBadge(log.role) + '</div></td>' +
        '<td><span class="badge ' + a.cls + '">' + h(a.label) + '</span></td>' +
        '<td><div class="cell-main" style="font-weight:600">' + h(log.target) + '</div></td>' +
        '<td><div class="diff-cell"><span class="diff-before">' + h(log.before || '—') + '</span><span class="diff-arrow">→</span><span class="diff-after">' + h(log.after || '—') + '</span></div></td>' +
      '</tr>';
    }).join('');

    return '<div class="page-header"><div><h1>审计日志</h1><p>记录管理平台的关键写操作，包含操作人、时间、操作对象及修改前后内容；审计日志只增不删，管理员可查看。</p></div></div>' +
      '<div class="admin-card">' +
        '<form class="filter-form" data-form="audit-filter">' +
          '<div class="form-field"><label>操作类型</label><select class="select" name="action">' + actionOptions + '</select></div>' +
          '<div class="form-field grow"><label>关键词</label><input class="input" name="query" value="' + h(ui.auditQuery) + '" placeholder="搜索操作人、对象或变更内容"></div>' +
          '<button type="submit" class="btn btn-primary btn-sm">筛选</button>' +
          '<span class="tiny" style="padding-bottom:6px">共 ' + logs.length + ' 条记录</span>' +
        '</form>' +
        (logs.length
          ? '<div class="table-wrap"><table class="data-table" style="min-width:860px"><thead><tr><th>时间</th><th>操作人</th><th>操作类型</th><th>操作对象</th><th>变更内容（修改前 → 修改后）</th></tr></thead><tbody>' + rows + '</tbody></table></div>'
          : '<div class="empty-state"><h3>没有符合条件的审计日志</h3><p>可以调整操作类型或关键词后重新筛选。</p></div>') +
      '</div>';
  }

  /* ---------------- 信息纠错（运维） ---------------- */
  function renderCorrections(acc) {
    var s = state();
    var tab = ui.correctionsTab;
    var tabs = '<div class="tabs">' +
      '<button type="button" class="tab-btn' + (tab === 'events' ? ' active' : '') + '" data-action="correction-tab" data-tab="events">活动 / 卡池 <span>' + s.events.length + '</span></button>' +
      '<button type="button" class="tab-btn' + (tab === 'news' ? ' active' : '') + '" data-action="correction-tab" data-tab="news">资讯 <span>' + s.news.length + '</span></button>' +
    '</div>';

    var listHtml;
    if (tab === 'events') {
      var events = s.events.slice().sort(function (a, b) { return a.startAt - b.startAt; });
      listHtml = events.map(function (e) {
        var g = GS.getGame(e.gameId);
        return '<div class="correction-card">' +
          '<div class="correction-head"><h3>' + h(e.title) + '</h3><div class="cell-actions">' +
            '<button type="button" class="btn btn-secondary btn-sm" data-action="correct-event" data-event="' + e.id + '">更正</button>' +
            (e.corrected ? '<button type="button" class="btn btn-ghost btn-sm" data-action="restore-event" data-event="' + e.id + '">模拟采集覆盖</button>' : '') +
          '</div></div>' +
          '<div class="correction-meta">' + gameTagLight(g) + '<span class="badge ' + (e.type === 'activity' ? 'badge-primary' : 'badge-violet') + '">' + (e.type === 'activity' ? '活动' : '卡池') + '</span>' + eventStatusBadge(e) + (e.corrected ? '<span class="badge badge-warn">已人工更正</span>' : '<span class="badge">自动采集</span>') + '<span>' + GS.fmtRange(e.startAt, e.endAt) + '</span></div>' +
          '<div class="correction-desc">' + h(e.description || '（无描述）') + '</div>' +
          '<div class="cell-sub">来源：' + h(e.source || '官方公开渠道自动采集') + (e.corrected ? ' · 由 ' + h(e.correctedBy || '运维') + ' 于 ' + GS.fmtDateTime(e.correctedAt) + ' 更正（仅当次有效）' : '') + '</div>' +
        '</div>';
      }).join('');
    } else {
      var news = s.news.slice().sort(function (a, b) { return b.publishedAt - a.publishedAt; });
      listHtml = news.map(function (n) {
        var g = GS.getGame(n.gameId);
        return '<div class="correction-card">' +
          '<div class="correction-head"><h3>' + h(n.title) + '</h3><div class="cell-actions">' +
            '<button type="button" class="btn btn-secondary btn-sm" data-action="correct-news" data-news="' + n.id + '">更正</button>' +
            (n.corrected ? '<button type="button" class="btn btn-ghost btn-sm" data-action="restore-news" data-news="' + n.id + '">模拟采集覆盖</button>' : '') +
          '</div></div>' +
          '<div class="correction-meta">' + gameTagLight(g) + '<span class="badge">' + h(n.source) + '</span>' + (n.corrected ? '<span class="badge badge-warn">已人工更正</span>' : '<span class="badge">自动采集</span>') + '<span>' + GS.fmtDateTime(n.publishedAt) + '</span></div>' +
          '<div class="correction-desc">' + h(n.summary) + '</div>' +
          '<div class="cell-sub">' + (n.corrected ? '由 ' + h(n.correctedBy || '运维') + ' 于 ' + GS.fmtDateTime(n.correctedAt) + ' 更正（仅当次有效）' : '来源：官方公开渠道自动采集并直接发布') + '</div>' +
        '</div>';
      }).join('');
    }

    return '<div class="page-header"><div><h1>信息纠错</h1><p>资讯、活动、卡池信息从官方公开渠道定时自动采集并直接发布；当页面出现不实信息时，运维可在此人工更正。</p></div></div>' +
      '<div class="notice notice-warn">纠错仅对当次数据生效，后续自动采集结果仍可覆盖；如再次被覆盖，需要重新更正。活动 / 卡池时间被更正或取消后，用户已有的提醒会按最新时间自动更新或自动取消。</div>' +
      '<div class="toolbar">' + tabs + '<span class="tiny">共 ' + (tab === 'events' ? s.events.length : s.news.length) + ' 条自动采集内容</span></div>' +
      '<div>' + (listHtml || '<div class="empty-state"><p>暂无可纠错的内容。</p></div>') + '</div>';
  }

  function openCorrectEventModal(eventId) {
    var e = findEvent(eventId);
    if (!e) return;
    var g = GS.getGame(e.gameId);
    openModal(
      '<div class="modal-header"><div><h3>更正活动 / 卡池信息</h3><div class="modal-sub">' + h(g ? g.name : '') + ' · ' + (e.type === 'activity' ? '活动' : '卡池') + ' · ' + h(e.id) + '</div></div><button type="button" class="modal-close" data-action="close-modal" aria-label="关闭">&times;</button></div>' +
      '<form data-form="correct-event" data-event="' + e.id + '">' +
        '<div class="modal-body">' +
          '<div class="form-field"><label>标题 <em>*</em></label><input class="input" name="title" value="' + h(e.title) + '" required></div>' +
          '<div class="field-row">' +
            '<div class="form-field"><label>开始时间 <em>*</em></label><input class="input" type="datetime-local" name="startAt" value="' + GS.toLocalInput(e.startAt) + '" required></div>' +
            '<div class="form-field"><label>结束时间 <em>*</em></label><input class="input" type="datetime-local" name="endAt" value="' + GS.toLocalInput(e.endAt) + '" required></div>' +
          '</div>' +
          '<div class="form-field"><label>事件描述</label><textarea class="textarea" name="description" rows="3">' + h(e.description || '') + '</textarea></div>' +
          '<div class="form-field"><label class="check"><input type="checkbox" name="canceled"' + (e.canceled ? ' checked' : '') + '><span>取消该事件（用户端将标记为已取消，并自动取消所有用户的相关提醒）</span></label></div>' +
          '<div class="inline-note">保存后将标记为「已人工更正」；若修改时间，已有提醒会按新时间自动更新。纠错仅当次有效，后续自动采集可能覆盖。</div>' +
        '</div>' +
        '<div class="modal-footer"><button type="button" class="btn btn-ghost" data-action="close-modal">取消</button><button type="submit" class="btn btn-primary">保存更正</button></div>' +
      '</form>', { size: 'lg' }
    );
  }

  function openCorrectNewsModal(newsId) {
    var n = findNews(newsId);
    if (!n) return;
    var g = GS.getGame(n.gameId);
    openModal(
      '<div class="modal-header"><div><h3>更正资讯内容</h3><div class="modal-sub">' + h(g ? g.name : '') + ' · ' + h(n.id) + '</div></div><button type="button" class="modal-close" data-action="close-modal" aria-label="关闭">&times;</button></div>' +
      '<form data-form="correct-news" data-news="' + n.id + '">' +
        '<div class="modal-body">' +
          '<div class="form-field"><label>标题 <em>*</em></label><input class="input" name="title" value="' + h(n.title) + '" required></div>' +
          '<div class="form-field"><label>摘要 <em>*</em></label><textarea class="textarea" name="summary" rows="2" required>' + h(n.summary) + '</textarea></div>' +
          '<div class="form-field"><label>正文（段落之间空一行）</label><textarea class="textarea" name="content" rows="9">' + h(n.content) + '</textarea></div>' +
          '<div class="inline-note">保存后将标记为「已人工更正」；纠错仅当次有效，后续自动采集可能覆盖。</div>' +
        '</div>' +
        '<div class="modal-footer"><button type="button" class="btn btn-ghost" data-action="close-modal">取消</button><button type="submit" class="btn btn-primary">保存更正</button></div>' +
      '</form>', { size: 'lg' }
    );
  }

  /* ---------------- 公告管理（运维） ---------------- */
  function renderAnnouncements(acc) {
    var s = state();
    var list = s.announcements.slice().sort(function (a, b) { return b.createdAt - a.createdAt; });
    var nowInput = GS.toLocalInput(now());
    var endInput = GS.toLocalInput(now() + 7 * DAY);
    var gameOptions = s.games.map(function (g) { return '<option value="' + g.id + '">' + h(g.name) + '</option>'; }).join('');

    var cards = list.map(function (a) {
      var st = announcementStatus(a);
      var g = a.gameId ? GS.getGame(a.gameId) : null;
      var scopeBadge = a.scope === 'global' ? '<span class="badge badge-warn">全站公告</span>' : '<span class="badge badge-info">单游戏 · ' + h(g ? g.name : '') + '</span>';
      return '<div class="announcement-card">' +
        '<div class="correction-head"><h3>' + h(a.title) + '</h3><div class="cell-actions">' + scopeBadge + '<span class="badge ' + st.cls + '">' + st.label + '</span></div></div>' +
        '<p>' + h(a.content) + '</p>' +
        '<div class="cell-sub">发布人：' + h(a.publisher || '运维') + ' · 有效期：' + GS.fmtDateTime(a.publishAt) + ' ~ ' + GS.fmtDateTime(a.expiresAt) + '</div>' +
      '</div>';
    }).join('');

    return '<div class="page-header"><div><h1>公告管理</h1><p>运维可发布全站公告或单游戏公告并设置有效期；用户端仅展示处于有效期内的公告。</p></div></div>' +
      '<div class="stack">' +
        '<div class="admin-card">' +
          '<div class="card-title">发布公告</div>' +
          '<form data-form="publish-announcement">' +
            '<div class="admin-form-grid">' +
              '<div class="form-field"><label>公告标题 <em>*</em></label><input class="input" name="title" placeholder="请输入公告标题" required></div>' +
              '<div class="form-field"><label>公告范围 <em>*</em></label><select class="select" name="scope" data-change="announcement-scope"><option value="global">全站公告</option><option value="game">单游戏公告</option></select></div>' +
              '<div class="form-field" id="ann-game-wrap" style="display:none"><label>所属游戏</label><select class="select" name="gameId">' + gameOptions + '</select></div>' +
              '<div class="form-field"><label>生效时间 <em>*</em></label><input class="input" type="datetime-local" name="publishAt" value="' + nowInput + '" required></div>' +
              '<div class="form-field"><label>失效时间 <em>*</em></label><input class="input" type="datetime-local" name="expiresAt" value="' + endInput + '" required></div>' +
              '<div class="form-field span-2"><label>公告内容 <em>*</em></label><textarea class="textarea" name="content" rows="4" placeholder="请输入公告内容" required></textarea></div>' +
            '</div>' +
            '<div class="form-actions"><button type="submit" class="btn btn-primary">发布公告</button></div>' +
          '</form>' +
        '</div>' +
        '<div class="admin-card">' +
          '<div class="card-title">公告列表 <span class="badge">' + list.length + ' 条</span></div>' +
          (list.length ? cards : '<div class="empty-state"><p>还没有发布过公告。</p></div>') +
        '</div>' +
      '</div>';
  }

  /* ---------------- 评论与举报（运维） ---------------- */
  function renderComments(acc) {
    var s = state();
    var tab = ui.commentsTab;
    var pendingCount = s.reports.filter(function (r) { return r.status === 'pending'; }).length;
    var tabs = '<div class="tabs">' +
      '<button type="button" class="tab-btn' + (tab === 'reports' ? ' active' : '') + '" data-action="comments-tab" data-tab="reports">举报处理' + (pendingCount ? ' <span class="badge badge-danger">' + pendingCount + '</span>' : '') + '</button>' +
      '<button type="button" class="tab-btn' + (tab === 'comments' ? ' active' : '') + '" data-action="comments-tab" data-tab="comments">评论管理 <span>' + s.comments.filter(function (c) { return !c.deleted; }).length + '</span></button>' +
    '</div>';

    var body;
    if (tab === 'reports') {
      var reports = s.reports.slice().sort(function (a, b) {
        if (a.status !== b.status) return a.status === 'pending' ? -1 : 1;
        return b.createdAt - a.createdAt;
      });
      body = reports.map(function (r) {
        var c = findComment(r.commentId);
        var reporter = GS.getUser(r.reporterId);
        var reporterName = reporter ? (reporter.nickname || reporter.email) : '未知用户';
        var author = c ? GS.getUser(c.authorId) : null;
        var news = c ? findNews(c.newsId) : null;
        var quote = c && !c.deleted ? h(c.content) : '评论已删除或不存在';
        var actions = '';
        if (r.status === 'pending') {
          if (c && !c.deleted) {
            actions = '<button type="button" class="btn btn-danger btn-sm" data-action="delete-comment" data-comment="' + c.id + '">删除评论并处理</button>' +
              '<button type="button" class="btn btn-secondary btn-sm" data-action="dismiss-report" data-report="' + r.id + '">忽略举报</button>';
          } else {
            actions = '<button type="button" class="btn btn-secondary btn-sm" data-action="dismiss-report" data-report="' + r.id + '">标记已处理</button>';
          }
        }
        return '<div class="report-card">' +
          '<div class="report-head"><div class="report-meta">' +
            '<span>举报人：' + h(reporterName) + '</span><span>' + GS.fmtDateTime(r.createdAt) + '</span><span>理由：' + h(r.reason) + '</span>' +
          '</div>' + (r.status === 'pending' ? '<span class="badge badge-warn">待处理</span>' : '<span class="badge badge-success">' + (r.resolution === 'ignored' ? '已忽略' : '已处理') + '</span>') + '</div>' +
          '<blockquote class="report-quote">' + quote + '</blockquote>' +
          (c ? '<div class="report-meta"><span>评论作者：' + h(author ? (author.nickname || author.email) : '已注销用户') + '</span><span>所属资讯：《' + h(news ? news.title : '未知') + '》</span><span>' + (c.deleted ? '评论状态：已删除' : '评论状态：展示中') + '</span></div>' : '') +
          (actions ? '<div class="report-actions">' + actions + '</div>' : '') +
        '</div>';
      }).join('');
      if (!reports.length) body = '<div class="empty-state"><h3>暂无举报记录</h3><p>用户对评论提交举报后会显示在这里。</p></div>';
    } else {
      var comments = s.comments.slice().sort(function (a, b) { return b.createdAt - a.createdAt; });
      var rows = comments.map(function (c) {
        var author = GS.getUser(c.authorId);
        var news = findNews(c.newsId);
        return '<tr>' +
          '<td style="max-width:360px"><div class="' + (c.deleted ? 'cell-sub' : 'cell-main') + '" style="font-weight:500;line-height:1.65">' + h(c.content) + (c.deleted ? ' <span class="badge badge-danger">已删除</span>' : '') + '</div>' + (c.parentId ? '<div class="cell-sub">回复评论</div>' : '') + '</td>' +
          '<td><div class="cell-main" style="font-weight:600">' + h(author ? (author.nickname || author.email) : '已注销用户') + '</div><div class="cell-sub">' + GS.timeAgo(c.createdAt) + '</div></td>' +
          '<td style="max-width:180px"><div class="cell-sub">' + h(news ? news.title : '—') + '</div></td>' +
          '<td>' + (c.likes || 0) + '</td>' +
          '<td>' + (c.deleted ? '<span class="cell-sub">不可操作</span>' : '<button type="button" class="btn btn-ghost btn-sm" data-action="delete-comment" data-comment="' + c.id + '">删除</button>') + '</td>' +
        '</tr>';
      }).join('');
      body = comments.length
        ? '<div class="table-wrap"><table class="data-table" style="min-width:780px"><thead><tr><th>评论内容</th><th>作者 / 时间</th><th>所属资讯</th><th>点赞</th><th>操作</th></tr></thead><tbody>' + rows + '</tbody></table></div>'
        : '<div class="empty-state"><h3>暂无评论</h3><p>用户发布评论后会展示在这里。</p></div>';
    }

    return '<div class="page-header"><div><h1>评论与举报</h1><p>评论先发后管：发布即展示，运维可删除违规评论并处理用户举报。删除评论后将不在用户端展示，相关待处理举报将标记为已处理。</p></div></div>' +
      '<div class="toolbar">' + tabs + '</div>' + body;
  }

  /* ---------------- 用户处罚（运维） ---------------- */
  function renderUsers(acc) {
    var users = state().users.slice().sort(function (a, b) { return b.createdAt - a.createdAt; });
    var rows = users.map(function (u) {
      var activeMute = u.mutedUntil && u.mutedUntil > now();
      var activeBan = u.bannedUntil && u.bannedUntil > now();
      var name = u.nickname || u.email;
      var actions = '<button type="button" class="btn btn-secondary btn-sm" data-action="punish-user" data-user="' + u.id + '" data-type="mute">禁言</button>' +
        '<button type="button" class="btn btn-danger btn-sm" data-action="punish-user" data-user="' + u.id + '" data-type="ban">封禁</button>';
      if (activeMute) actions += '<button type="button" class="btn btn-ghost btn-sm" data-action="lift-punishment" data-user="' + u.id + '" data-type="mute">提前解除禁言</button>';
      if (activeBan) actions += '<button type="button" class="btn btn-ghost btn-sm" data-action="lift-punishment" data-user="' + u.id + '" data-type="ban">提前解除封禁</button>';
      return '<tr>' +
        '<td><div class="user-cell"><div class="avatar-sm">' + h(name.slice(0, 1).toUpperCase()) + '</div><div><div class="cell-main">' + h(name) + '</div><div class="cell-sub">' + h(u.email) + '</div></div></div></td>' +
        '<td><div class="cell-sub">' + GS.fmtDate(u.createdAt) + '</div></td>' +
        '<td>' + userStatusList(u) + '</td>' +
        '<td><div class="cell-actions">' + actions + '</div></td>' +
      '</tr>';
    }).join('');

    return '<div class="page-header"><div><h1>用户处罚</h1><p>运维可对违规用户执行禁言或封禁。支持 1 天、7 天、30 天预设档位及自定义到期时间；支持提前解除，到期自动恢复。</p></div></div>' +
      '<div class="notice notice-warn">禁言仅限制评论、回复、点赞、举报等互动功能；封禁禁止登录与全部互动。管理员不直接管理普通用户，普通用户的禁言、封禁由运维在此执行。</div>' +
      '<div class="table-wrap"><table class="data-table" style="min-width:860px"><thead><tr><th>用户</th><th>注册时间</th><th>当前状态</th><th>操作</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  function openPunishModal(userId, defaultType) {
    var u = GS.getUser(userId);
    if (!u) return;
    var type = defaultType === 'ban' ? 'ban' : 'mute';
    var name = u.nickname || u.email;
    var isBan = type === 'ban';
    openModal(
      '<div class="modal-header"><div><h3>' + (isBan ? '封禁用户' : '禁言用户') + '</h3><div class="modal-sub">' + h(name) + '（' + h(u.email) + '）</div></div><button type="button" class="modal-close" data-action="close-modal" aria-label="关闭">&times;</button></div>' +
      '<form data-form="punish-user" data-user="' + u.id + '">' +
        '<div class="modal-body">' +
          '<p class="punish-note">当前状态：<strong>' + h(userStatusText(u)) + '</strong>。禁言仅限制评论、回复、点赞、举报等互动；封禁禁止登录与全部互动。到期自动恢复，可提前解除。</p>' +
          '<div class="field-row">' +
            '<div class="form-field"><label>处罚类型</label><select class="select" name="punishType"><option value="mute"' + (!isBan ? ' selected' : '') + '>禁言（限制互动）</option><option value="ban"' + (isBan ? ' selected' : '') + '>封禁（禁止登录与全部互动）</option></select></div>' +
            '<div class="form-field"><label>处罚时长</label><select class="select" name="duration" data-change="punish-duration"><option value="1">1 天</option><option value="7">7 天</option><option value="30">30 天</option><option value="custom">自定义到期时间</option></select></div>' +
          '</div>' +
          '<div class="form-field" id="custom-expiry-wrap" style="display:none"><label>自定义到期时间</label><input class="input" type="datetime-local" name="customUntil" min="' + GS.toLocalInput(now()) + '"></div>' +
          '<div class="inline-note">保存后将立即生效，并在用户端生效对应限制；操作记入审计日志。</div>' +
        '</div>' +
        '<div class="modal-footer"><button type="button" class="btn btn-ghost" data-action="close-modal">取消</button><button type="submit" class="btn ' + (isBan ? 'btn-danger' : 'btn-primary') + '">确认执行</button></div>' +
      '</form>', { size: 'sm' }
    );
  }

  /* ---------------- Bug 反馈处理（运维） ---------------- */
  function renderBugs(acc) {
    var all = state().feedbacks.slice().sort(function (a, b) { return b.createdAt - a.createdAt; });
    var counts = { all: all.length, pending: 0, progress: 0, resolved: 0 };
    all.forEach(function (f) { if (counts[f.status] !== undefined) counts[f.status]++; });
    var filters = [
      { key: 'all', label: '全部' },
      { key: 'pending', label: '待处理' },
      { key: 'progress', label: '处理中' },
      { key: 'resolved', label: '已解决' }
    ];
    var filterHtml = '<div class="chips">' + filters.map(function (f) {
      return '<button type="button" class="chip' + (ui.bugFilter === f.key ? ' active' : '') + '" data-action="bug-filter" data-status="' + f.key + '">' + f.label + ' (' + counts[f.key] + ')</button>';
    }).join('') + '</div>';
    var list = all.filter(function (f) { return ui.bugFilter === 'all' || f.status === ui.bugFilter; });
    var cards = list.map(function (f) {
      var u = GS.getUser(f.userId);
      var statusBadge = f.status === 'pending' ? '<span class="badge badge-warn">待处理</span>' : f.status === 'progress' ? '<span class="badge badge-info">处理中</span>' : '<span class="badge badge-success">已解决</span>';
      var replies = (f.replies || []).map(function (r) {
        return '<div class="reply-item"><strong>' + h(r.by || '运维') + '</strong>' + h(r.content).replace(/\n/g, '<br>') + '<span class="reply-time">' + GS.fmtDateTime(r.time) + '</span></div>';
      }).join('');
      return '<div class="feedback-card-admin">' +
        '<div class="correction-head"><h3>' + h(f.page || '其他') + ' <span class="cell-sub" style="font-weight:400">· ' + h(u ? (u.nickname || u.email) : '未知用户') + (u ? '（' + h(u.email) + '）' : '') + '</span></h3>' +
          '<div class="cell-actions">' + statusBadge + '<button type="button" class="btn btn-secondary btn-sm" data-action="edit-feedback" data-feedback="' + f.id + '">处理 / 回复</button></div>' +
        '</div>' +
        '<div class="correction-desc" style="color:var(--text-soft)">' + h(f.description) + '</div>' +
        '<div class="correction-meta"><span>' + ICONS.clock + ' ' + GS.fmtDateTime(f.createdAt) + '</span>' + (f.screenshotName ? '<span class="tag">截图：' + h(f.screenshotName) + '</span>' : '') + '</div>' +
        (replies ? '<div class="feedback-replies-admin">' + replies + '</div>' : '') +
      '</div>';
    }).join('');
    return '<div class="page-header"><div><h1>Bug 反馈处理</h1><p>登录用户在普通用户端提交的 Bug 反馈会汇总到这里；运维可更新处理状态（待处理 / 处理中 / 已解决）并回复用户，用户可在「Bug 反馈」页面查看进度。</p></div></div>' +
      '<div class="toolbar">' + filterHtml + '</div>' +
      (cards || '<div class="empty-state"><h3>暂无反馈</h3><p>当前筛选条件下没有用户反馈。</p></div>');
  }

  function openFeedbackModal(feedbackId) {
    var f = findFeedback(feedbackId);
    if (!f) return;
    var u = GS.getUser(f.userId);
    var replies = (f.replies || []).map(function (r) {
      return '<div class="reply-item"><strong>' + h(r.by || '运维') + '</strong>' + h(r.content).replace(/\n/g, '<br>') + '<span class="reply-time">' + GS.fmtDateTime(r.time) + '</span></div>';
    }).join('');
    openModal(
      '<div class="modal-header"><div><h3>处理 Bug 反馈</h3><div class="modal-sub">' + h(f.page || '其他') + ' · ' + h(u ? (u.nickname || u.email) : '未知用户') + '</div></div><button type="button" class="modal-close" data-action="close-modal" aria-label="关闭">&times;</button></div>' +
      '<form data-form="handle-feedback" data-feedback="' + f.id + '">' +
        '<div class="modal-body">' +
          '<div class="inline-note" style="color:var(--text-soft)"><strong>问题描述：</strong>' + h(f.description) + (f.screenshotName ? '<br><span class="tiny">截图：' + h(f.screenshotName) + '</span>' : '') + '<br><span class="tiny">提交时间：' + GS.fmtDateTime(f.createdAt) + '</span></div>' +
          (replies ? '<div class="mt-12"><div class="form-label" style="margin-bottom:6px">已有回复</div>' + replies + '</div>' : '') +
          '<div class="form-field mt-12"><label>处理状态</label><select class="select" name="status"><option value="pending"' + (f.status === 'pending' ? ' selected' : '') + '>待处理</option><option value="progress"' + (f.status === 'progress' ? ' selected' : '') + '>处理中</option><option value="resolved"' + (f.status === 'resolved' ? ' selected' : '') + '>已解决</option></select></div>' +
          '<div class="form-field"><label>回复用户（选填）</label><textarea class="textarea" name="reply" rows="3" placeholder="填写给用户的回复内容…"></textarea></div>' +
        '</div>' +
        '<div class="modal-footer"><button type="button" class="btn btn-ghost" data-action="close-modal">取消</button><button type="submit" class="btn btn-primary">保存处理结果</button></div>' +
      '</form>', { size: 'lg' }
    );
  }

  /* ---------------- 登录相关 ---------------- */
  function performLogin(acc) {
    GS.setCurrentAdminId(acc.id);
    acc.lastLoginAt = now();
    GS.addAudit(acc.name, acc.role, 'login', '管理平台', '—', '后台账号 ' + acc.username + ' 登录');
    GS.save();
    ui.view = defaultView(acc.role);
    ui.loginError = '';
    render();
    toast('欢迎，' + acc.name + '（' + GS.roleLabel(acc.role) + '）');
  }

  /* ---------------- 点击处理 ---------------- */
  function handleClick(e) {
    var el = e.target.closest ? e.target.closest('[data-action]') : null;
    if (!el) return;
    var action = el.getAttribute('data-action');
    if (action === 'modal-backdrop') {
      if (e.target === el) closeModal();
      return;
    }
    if (action === 'close-modal') { closeModal(); return; }
    if (action === 'confirm-yes') {
      var cb = confirmCallback;
      confirmCallback = null;
      closeModal();
      if (typeof cb === 'function') cb();
      return;
    }

    var acc = currentAccount();

    switch (action) {
      case 'quick-login': {
        var target = GS.getAccount(el.getAttribute('data-account'));
        if (!target) return;
        if (target.status !== 'active') {
          ui.loginError = '该后台账号已停用，请联系超级管理员';
          renderLogin();
          return;
        }
        performLogin(target);
        break;
      }
      case 'reset-demo':
        openConfirm({
          title: '重置演示数据',
          message: '将清空本地保存的所有演示数据并恢复到初始示例状态，当前登录状态也会退出。',
          confirmText: '确认重置',
          danger: true,
          onConfirm: function () {
            GS.reset();
            ui.view = null;
            ui.loginError = '';
            ui.gameId = 'arknights';
            ui.correctionsTab = 'events';
            ui.commentsTab = 'reports';
            ui.bugFilter = 'all';
            ui.auditAction = 'all';
            ui.auditQuery = '';
            renderLogin();
            toast('演示数据已重置', 'info');
          }
        });
        break;
      case 'admin-logout':
        GS.setCurrentAdminId(null);
        ui.view = null;
        closeModal();
        renderLogin();
        toast('已退出管理平台', 'info');
        break;
      case 'nav': {
        if (!acc) break;
        var view = el.getAttribute('data-view');
        if (!MENUS[view] || MENUS[view].roles.indexOf(acc.role) === -1) {
          toast('当前角色无权访问该菜单', 'error');
          break;
        }
        ui.view = view;
        render();
        break;
      }
      case 'open-create-account':
        if (!acc) break;
        openCreateAccountModal(acc);
        break;
      case 'toggle-account': {
        if (!acc) break;
        var tAcc = GS.getAccount(el.getAttribute('data-account'));
        if (!tAcc) break;
        if (tAcc.role === 'super' || tAcc.id === acc.id) { toast('该账号不可停用', 'error'); break; }
        if (acc.role !== 'super' && tAcc.role !== 'ops') { toast('仅超级管理员可管理管理员账号', 'error'); break; }
        var beforeStatus = tAcc.status === 'active' ? '状态：启用' : '状态：停用';
        var afterStatus = tAcc.status === 'active' ? '状态：停用' : '状态：启用';
        openConfirm({
          title: tAcc.status === 'active' ? '停用后台账号' : '启用后台账号',
          message: '确认' + (tAcc.status === 'active' ? '停用' : '启用') + '后台账号「' + tAcc.name + '（@' + tAcc.username + '）」？' + (tAcc.status === 'active' ? '停用后该账号将无法登录管理平台。' : ''),
          confirmText: tAcc.status === 'active' ? '确认停用' : '确认启用',
          danger: tAcc.status === 'active',
          onConfirm: function () {
            var fresh = GS.getAccount(tAcc.id);
            fresh.status = fresh.status === 'active' ? 'disabled' : 'active';
            logData(acc, 'accounts', '后台账号 · ' + fresh.username, beforeStatus, afterStatus);
            GS.save();
            toast('后台账号已' + (fresh.status === 'active' ? '启用' : '停用'));
            render(true);
          }
        });
        break;
      }
      case 'change-role':
        if (!acc) break;
        if (acc.role !== 'super') { toast('仅超级管理员可调整管理员账号角色', 'error'); break; }
        openChangeRoleModal(acc, el.getAttribute('data-account'));
        break;
      case 'select-game':
        ui.gameId = el.getAttribute('data-game');
        render(true);
        break;
      case 'remove-field': {
        if (!acc) break;
        var gameR = GS.getGame(ui.gameId);
        var fieldKey = el.getAttribute('data-field');
        var fieldObj = gameR ? (gameR.fields || []).filter(function (f) { return f.key === fieldKey; })[0] : null;
        if (!gameR || !fieldObj) break;
        openConfirm({
          title: '移除角色字段',
          message: '确认从《' + gameR.name + '》的角色字段模板中移除「' + fieldObj.label + '」（' + fieldObj.key + '）？用户端将不再展示该字段。',
          confirmText: '确认移除',
          danger: true,
          onConfirm: function () {
            var g = GS.getGame(ui.gameId);
            g.fields = (g.fields || []).filter(function (f) { return f.key !== fieldKey; });
            logData(acc, 'data', '角色字段 · ' + g.name, '字段「' + fieldObj.label + '」（' + fieldObj.key + '）', '已移除');
            GS.save();
            toast('已移除字段「' + fieldObj.label + '」');
            render(true);
          }
        });
        break;
      }
      case 'add-rule': {
        if (!acc) break;
        var gameAdd = GS.getGame(el.getAttribute('data-game') || ui.gameId);
        if (!gameAdd) break;
        var newRule = {
          id: GS.uid('rule'),
          name: '新卡池类型',
          baseRate: 1,
          softPityStart: 60,
          softPityIncrement: 5,
          hardPity: 80,
          rateUp: 50,
          pullCost: 600,
          currency: (gameAdd.rules[0] && gameAdd.rules[0].currency) || '游戏货币',
          maxCopies: 6
        };
        gameAdd.rules = gameAdd.rules || [];
        gameAdd.rules.push(newRule);
        logData(acc, 'data', '卡池规则 · ' + gameAdd.name + ' / ' + newRule.name, '—', '新增卡池类型「' + newRule.name + '」（' + newRule.id + '）');
        GS.save();
        toast('已新增卡池类型，请继续完善并保存规则参数');
        render(true);
        break;
      }
      case 'remove-sensitive': {
        if (!acc) break;
        var word = el.getAttribute('data-word');
        openConfirm({
          title: '移除敏感词',
          message: '确认从敏感词库移除「' + word + '」？移除后包含该词的评论将不再被拦截。',
          confirmText: '确认移除',
          danger: true,
          onConfirm: function () {
            state().sensitiveWords = state().sensitiveWords.filter(function (w) { return w !== word; });
            logData(acc, 'sensitive', '敏感词库', '包含敏感词「' + word + '」', '已移除敏感词「' + word + '」');
            GS.save();
            toast('已移除敏感词「' + word + '」');
            render(true);
          }
        });
        break;
      }
      case 'correction-tab':
        ui.correctionsTab = el.getAttribute('data-tab') || 'events';
        render(true);
        break;
      case 'correct-event':
        openCorrectEventModal(el.getAttribute('data-event'));
        break;
      case 'correct-news':
        openCorrectNewsModal(el.getAttribute('data-news'));
        break;
      case 'restore-event': {
        if (!acc) break;
        var evR = findEvent(el.getAttribute('data-event'));
        if (!evR) break;
        openConfirm({
          title: '模拟下一次自动采集覆盖',
          message: '人工纠错仅对当次数据生效，后续自动采集结果仍可覆盖。确认模拟下一次自动采集，将当前事件恢复为初始采集值？若此前已取消该事件，相关用户提醒已被自动取消且不会恢复。',
          confirmText: '模拟采集覆盖',
          onConfirm: function () {
            var ev = findEvent(evR.id);
            if (!ev) return;
            var before = GS.eventSummary(ev);
            var c = ev.collected || { title: ev.title, startAt: ev.startAt, endAt: ev.endAt, description: ev.description, canceled: false };
            ev.title = c.title;
            ev.startAt = c.startAt;
            ev.endAt = c.endAt;
            ev.description = c.description;
            ev.canceled = false;
            ev.corrected = false;
            ev.correctedAt = null;
            ev.correctedBy = null;
            GS.addAudit('自动采集任务', 'system', 'data', '活动/卡池 · ' + c.title, before, '自动采集覆盖：恢复为采集值「' + c.title + '」（' + GS.fmtRange(c.startAt, c.endAt) + '）');
            GS.save();
            toast('已模拟自动采集覆盖，人工更正已失效', 'info');
            render(true);
          }
        });
        break;
      }
      case 'restore-news': {
        if (!acc) break;
        var nsR = findNews(el.getAttribute('data-news'));
        if (!nsR) break;
        openConfirm({
          title: '模拟下一次自动采集覆盖',
          message: '人工纠错仅对当次数据生效，后续自动采集结果仍可覆盖。确认模拟下一次自动采集，将当前资讯恢复为初始采集内容？',
          confirmText: '模拟采集覆盖',
          onConfirm: function () {
            var ns = findNews(nsR.id);
            if (!ns) return;
            var before = '标题：' + ns.title + '；摘要：' + trunc(ns.summary, 60);
            var c = ns.collected || { title: ns.title, summary: ns.summary, content: ns.content };
            ns.title = c.title;
            ns.summary = c.summary;
            ns.content = c.content;
            ns.corrected = false;
            ns.correctedAt = null;
            ns.correctedBy = null;
            GS.addAudit('自动采集任务', 'system', 'data', '资讯 · ' + c.title, before, '自动采集覆盖：恢复为采集值「' + c.title + '」');
            GS.save();
            toast('已模拟自动采集覆盖，人工更正已失效', 'info');
            render(true);
          }
        });
        break;
      }
      case 'comments-tab':
        ui.commentsTab = el.getAttribute('data-tab') || 'reports';
        render(true);
        break;
      case 'delete-comment': {
        if (!acc) break;
        var cTarget = findComment(el.getAttribute('data-comment'));
        if (!cTarget) break;
        if (cTarget.deleted) { toast('该评论已删除', 'info'); break; }
        var newsT = findNews(cTarget.newsId);
        openConfirm({
          title: '删除评论',
          message: '确认删除该评论？删除后评论将不在用户端展示，所有关联的待处理举报将标记为已处理。',
          confirmText: '确认删除',
          danger: true,
          onConfirm: function () {
            var c = findComment(cTarget.id);
            if (!c || c.deleted) return;
            c.deleted = true;
            state().reports.forEach(function (r) {
              if (r.commentId === c.id && r.status === 'pending') {
                r.status = 'resolved';
                r.resolution = 'deleted';
              }
            });
            logData(acc, 'comment', '评论 #' + c.id + '（' + (newsT ? newsT.title : '资讯') + '）', trunc(c.content, 80), '已删除（违规）');
            GS.save();
            toast('评论已删除，用户端将不再展示');
            render(true);
          }
        });
        break;
      }
      case 'dismiss-report': {
        if (!acc) break;
        var rep = findReport(el.getAttribute('data-report'));
        if (!rep) break;
        rep.status = 'resolved';
        rep.resolution = 'ignored';
        GS.save();
        toast('已标记处理（忽略举报）', 'info');
        render(true);
        break;
      }
      case 'punish-user': {
        if (!acc) break;
        openPunishModal(el.getAttribute('data-user'), el.getAttribute('data-type'));
        break;
      }
      case 'lift-punishment': {
        if (!acc) break;
        var uL = GS.getUser(el.getAttribute('data-user'));
        var typeL = el.getAttribute('data-type');
        if (!uL) break;
        var labelL = typeL === 'ban' ? '封禁' : '禁言';
        var beforeL = userStatusText(uL);
        openConfirm({
          title: '提前解除' + labelL,
          message: '确认提前解除用户「' + (uL.nickname || uL.email) + '」的' + labelL + '？' + (typeL === 'ban' ? '解除后该用户可立即恢复登录与互动。' : '解除后该用户可立即恢复评论、回复、点赞与举报等互动。'),
          confirmText: '确认解除',
          onConfirm: function () {
            var u = GS.getUser(uL.id);
            if (!u) return;
            if (typeL === 'ban') u.bannedUntil = null;
            else u.mutedUntil = null;
            logData(acc, 'punish', '用户 · ' + (u.nickname || u.email) + '（' + u.email + '）', beforeL, '提前解除' + labelL);
            GS.save();
            toast('已提前解除' + labelL);
            render(true);
          }
        });
        break;
      }
      case 'edit-feedback':
        openFeedbackModal(el.getAttribute('data-feedback'));
        break;
      case 'bug-filter':
        ui.bugFilter = el.getAttribute('data-status') || 'all';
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

    if (formName === 'admin-login') {
      var username = form.elements.username.value.trim();
      var password = form.elements.password.value;
      var target = null;
      state().accounts.forEach(function (a) { if (a.username === username) target = a; });
      if (!target || target.password !== password) {
        ui.loginError = '后台账号或密码不正确，请重试（演示密码：demo123）';
        renderLogin();
        return;
      }
      if (target.status !== 'active') {
        ui.loginError = '该后台账号已停用，请联系超级管理员';
        renderLogin();
        return;
      }
      performLogin(target);
      return;
    }

    var acc = currentAccount();
    if (!acc) return;

    if (formName === 'create-account') {
      var cUsername = form.elements.username.value.trim();
      var cName = form.elements.name.value.trim();
      var cPass = form.elements.password.value;
      var cRole = form.elements.role.value;
      if (!/^[a-zA-Z0-9_.-]{3,20}$/.test(cUsername)) { toast('登录账号需为 3-20 位字母、数字或 _ . -', 'error'); return; }
      if (!cName) { toast('请填写显示名称', 'error'); return; }
      if (cPass.length < 6) { toast('初始密码至少需要 6 位字符', 'error'); return; }
      if (state().accounts.some(function (a) { return a.username.toLowerCase() === cUsername.toLowerCase(); })) { toast('该登录账号已存在', 'error'); return; }
      if (acc.role !== 'super' && cRole !== 'ops') { toast('管理员仅可创建运维账号', 'error'); return; }
      if (['admin', 'ops'].indexOf(cRole) === -1) { toast('角色不合法', 'error'); return; }
      state().accounts.push({ id: GS.uid('acc'), username: cUsername, password: cPass, name: cName, role: cRole, status: 'active', createdAt: now(), lastLoginAt: null });
      logData(acc, 'accounts', '后台账号 · ' + cUsername, '—', '创建账号（名称：' + cName + '；角色：' + GS.roleLabel(cRole) + '）');
      GS.save();
      closeModal();
      toast('后台账号已创建');
      render(true);
      return;
    }

    if (formName === 'change-role') {
      if (acc.role !== 'super') { toast('仅超级管理员可调整角色', 'error'); return; }
      var aId = form.getAttribute('data-account');
      var targetAcc = GS.getAccount(aId);
      var newRole = form.elements.role.value;
      if (!targetAcc || targetAcc.role === 'super' || ['admin', 'ops'].indexOf(newRole) === -1) { toast('无法调整该账号角色', 'error'); return; }
      if (targetAcc.id === acc.id) { toast('不能调整当前登录账号的角色', 'error'); return; }
      if (targetAcc.role === newRole) { closeModal(); toast('角色未发生变化', 'info'); return; }
      var beforeRole = GS.roleLabel(targetAcc.role);
      targetAcc.role = newRole;
      logData(acc, 'accounts', '后台账号 · ' + targetAcc.username, '角色：' + beforeRole, '角色：' + GS.roleLabel(newRole));
      GS.save();
      closeModal();
      toast('已调整「' + targetAcc.name + '」的角色为 ' + GS.roleLabel(newRole));
      render(true);
      return;
    }

    if (formName === 'save-game-info') {
      var gInfo = GS.getGame(form.getAttribute('data-game'));
      if (!gInfo) return;
      var newName = form.elements.name.value.trim();
      var newServer = form.elements.server.value.trim();
      var newChannels = form.elements.channels.value.trim();
      var newDesc = form.elements.description.value.trim();
      if (!newName || !newServer) { toast('游戏名称与支持区服不能为空', 'error'); return; }
      if (gInfo.name === newName && gInfo.server === newServer && (gInfo.channels || '') === newChannels && (gInfo.description || '') === newDesc) {
        toast('没有需要保存的修改', 'info');
        return;
      }
      var beforeInfo = '名称：' + gInfo.name + '；区服：' + gInfo.server + '；采集渠道：' + (gInfo.channels || '—') + '；简介：' + trunc(gInfo.description || '—', 60);
      var afterInfo = '名称：' + newName + '；区服：' + newServer + '；采集渠道：' + (newChannels || '—') + '；简介：' + trunc(newDesc || '—', 60);
      gInfo.name = newName;
      gInfo.server = newServer;
      gInfo.channels = newChannels;
      gInfo.description = newDesc;
      logData(acc, 'data', '游戏信息 · ' + newName, beforeInfo, afterInfo);
      GS.save();
      toast('游戏信息已保存');
      render(true);
      return;
    }

    if (formName === 'add-field') {
      var gField = GS.getGame(form.getAttribute('data-game'));
      if (!gField) return;
      var label = form.elements.label.value.trim();
      var ftype = form.elements.type.value || '文本';
      if (!label) { toast('请输入字段名称', 'error'); return; }
      if ((gField.fields || []).some(function (f) { return f.label === label; })) { toast('已存在同名字段', 'error'); return; }
      if (!gField.fields) gField.fields = [];
      var newField = { key: GS.uid('field'), label: label, type: ftype };
      gField.fields.push(newField);
      logData(acc, 'data', '角色字段 · ' + gField.name, '—', '新增字段「' + label + '」（' + ftype + '；key：' + newField.key + '）');
      GS.save();
      toast('已添加字段「' + label + '」');
      render(true);
      return;
    }

    if (formName === 'save-rule') {
      var gRule = GS.getGame(form.getAttribute('data-game'));
      if (!gRule) return;
      var ruleId = form.getAttribute('data-rule');
      var rule = GS.getRule(gRule, ruleId);
      if (!rule) return;
      var rName = form.elements.name.value.trim();
      var baseRate = parseFloat(form.elements.baseRate.value);
      var softStart = parseFloat(form.elements.softPityStart.value);
      var softInc = parseFloat(form.elements.softPityIncrement.value);
      var hardPity = parseFloat(form.elements.hardPity.value);
      var rateUp = parseFloat(form.elements.rateUp.value);
      var pullCost = parseFloat(form.elements.pullCost.value);
      var currency = form.elements.currency.value.trim();
      var maxCopies = parseFloat(form.elements.maxCopies.value);
      if (!rName || !currency) { toast('类型名称与货币名称不能为空', 'error'); return; }
      if (!isFinite(baseRate) || baseRate <= 0 || baseRate > 100) { toast('基础概率需大于 0 且不超过 100', 'error'); return; }
      if (!isFinite(softStart) || softStart < 1 || softStart % 1 !== 0) { toast('保底起点需为正整数', 'error'); return; }
      if (!isFinite(softInc) || softInc < 0) { toast('每抽递增不能为负数', 'error'); return; }
      if (!isFinite(hardPity) || hardPity < 1 || hardPity % 1 !== 0) { toast('硬保底需为正整数', 'error'); return; }
      if (hardPity < softStart) { toast('硬保底抽数不能小于保底起点', 'error'); return; }
      if (!isFinite(rateUp) || rateUp < 0 || rateUp > 100) { toast('UP 占比需在 0 ~ 100 之间', 'error'); return; }
      if (!isFinite(pullCost) || pullCost < 1) { toast('单抽消耗需为正数', 'error'); return; }
      if (!isFinite(maxCopies) || maxCopies < 1 || maxCopies % 1 !== 0) { toast('满潜目标数量需为正整数', 'error'); return; }
      var oldName = rule.name;
      var beforeRule = GS.ruleSummary(rule);
      rule.name = rName;
      rule.baseRate = baseRate;
      rule.softPityStart = softStart;
      rule.softPityIncrement = softInc;
      rule.hardPity = hardPity;
      rule.rateUp = rateUp;
      rule.pullCost = pullCost;
      rule.currency = currency;
      rule.maxCopies = maxCopies;
      var afterRule = GS.ruleSummary(rule);
      if (beforeRule === afterRule && oldName === rName) { toast('没有需要保存的修改', 'info'); return; }
      logData(acc, 'data', '卡池规则 · ' + gRule.name + ' / ' + rName, beforeRule, afterRule);
      GS.save();
      toast('卡池规则「' + rName + '」已保存');
      render(true);
      return;
    }

    if (formName === 'add-sensitive') {
      var wordAdd = form.elements.word.value.trim();
      if (!wordAdd) { toast('请输入敏感词', 'error'); return; }
      if (wordAdd.length > 20) { toast('敏感词长度请控制在 20 字以内', 'error'); return; }
      if (state().sensitiveWords.indexOf(wordAdd) !== -1) { toast('该敏感词已存在', 'info'); return; }
      state().sensitiveWords.push(wordAdd);
      logData(acc, 'sensitive', '敏感词库', '—', '新增敏感词「' + wordAdd + '」');
      GS.save();
      toast('已添加敏感词「' + wordAdd + '」');
      render(true);
      return;
    }

    if (formName === 'audit-filter') {
      ui.auditAction = form.elements.action.value;
      ui.auditQuery = form.elements.query.value;
      render(true);
      return;
    }

    if (formName === 'correct-event') {
      var ev = findEvent(form.getAttribute('data-event'));
      if (!ev) return;
      var title = form.elements.title.value.trim();
      var startAt = GS.fromLocalInput(form.elements.startAt.value);
      var endAt = GS.fromLocalInput(form.elements.endAt.value);
      var description = form.elements.description.value.trim();
      var canceled = form.elements.canceled.checked;
      if (!title) { toast('标题不能为空', 'error'); return; }
      if (isNaN(startAt) || isNaN(endAt)) { toast('请填写完整的开始与结束时间', 'error'); return; }
      if (!canceled && endAt <= startAt) { toast('结束时间必须晚于开始时间', 'error'); return; }
      if (!ev.collected) {
        ev.collected = { title: ev.title, startAt: ev.startAt, endAt: ev.endAt, description: ev.description, canceled: false };
      }
      var beforeEv = GS.eventSummary(ev);
      ev.title = title;
      ev.startAt = startAt;
      ev.endAt = endAt;
      ev.description = description;
      ev.canceled = canceled;
      ev.corrected = true;
      ev.correctedAt = now();
      ev.correctedBy = acc.name;
      var afterEv = GS.eventSummary(ev);
      if (canceled) {
        Object.keys(state().reminders || {}).forEach(function (uidKey) {
          if (state().reminders[uidKey]) delete state().reminders[uidKey][ev.id];
        });
        afterEv += '（已自动取消所有用户的相关提醒）';
      }
      logData(acc, 'data', '活动/卡池 · ' + ev.title, beforeEv, afterEv);
      GS.save();
      closeModal();
      toast(canceled ? '事件已取消，所有用户的相关提醒已自动取消' : '更正已保存，已有提醒将按新时间自动更新');
      render(true);
      return;
    }

    if (formName === 'correct-news') {
      var ns = findNews(form.getAttribute('data-news'));
      if (!ns) return;
      var nTitle = form.elements.title.value.trim();
      var nSummary = form.elements.summary.value.trim();
      var nContent = form.elements.content.value.trim();
      if (!nTitle || !nSummary) { toast('标题与摘要不能为空', 'error'); return; }
      if (!ns.collected) {
        ns.collected = { title: ns.title, summary: ns.summary, content: ns.content };
      }
      var beforeNs = '标题：' + ns.title + '；摘要：' + trunc(ns.summary, 60);
      ns.title = nTitle;
      ns.summary = nSummary;
      ns.content = nContent;
      ns.corrected = true;
      ns.correctedAt = now();
      ns.correctedBy = acc.name;
      var afterNs = '标题：' + ns.title + '；摘要：' + trunc(ns.summary, 60);
      logData(acc, 'data', '资讯 · ' + ns.title, beforeNs, afterNs);
      GS.save();
      closeModal();
      toast('资讯更正已保存');
      render(true);
      return;
    }

    if (formName === 'publish-announcement') {
      var aTitle = form.elements.title.value.trim();
      var aContent = form.elements.content.value.trim();
      var aScope = form.elements.scope.value;
      var aGameId = form.elements.gameId.value;
      var publishAt = GS.fromLocalInput(form.elements.publishAt.value);
      var expiresAt = GS.fromLocalInput(form.elements.expiresAt.value);
      if (!aTitle || !aContent) { toast('公告标题与内容不能为空', 'error'); return; }
      if (isNaN(publishAt) || isNaN(expiresAt)) { toast('请填写完整的生效与失效时间', 'error'); return; }
      if (expiresAt <= publishAt) { toast('失效时间必须晚于生效时间', 'error'); return; }
      var aGame = aScope === 'game' ? GS.getGame(aGameId) : null;
      if (aScope === 'game' && !aGame) { toast('请选择所属游戏', 'error'); return; }
      var ann = {
        id: GS.uid('a'),
        title: aTitle,
        content: aContent,
        scope: aScope,
        gameId: aScope === 'game' ? aGameId : null,
        publisher: acc.name,
        publishAt: publishAt,
        expiresAt: expiresAt,
        createdAt: now()
      };
      state().announcements.push(ann);
      var scopeText = aScope === 'global' ? '全站公告' : '单游戏公告（' + aGame.name + '）';
      logData(acc, 'announcement', '公告 · ' + aTitle, '—', '范围：' + scopeText + '；有效期 ' + GS.fmtDateTime(publishAt) + ' ~ ' + GS.fmtDateTime(expiresAt));
      GS.save();
      toast(publishAt > now() ? '公告已创建，将在生效时间开始展示' : '公告已发布');
      render(true);
      return;
    }

    if (formName === 'punish-user') {
      var uP = GS.getUser(form.getAttribute('data-user'));
      if (!uP) return;
      var pType = form.elements.punishType.value === 'ban' ? 'ban' : 'mute';
      var duration = form.elements.duration.value;
      var expiry;
      if (duration === 'custom') {
        expiry = GS.fromLocalInput(form.elements.customUntil.value);
        if (isNaN(expiry)) { toast('请选择自定义到期时间', 'error'); return; }
        if (expiry <= now()) { toast('到期时间必须晚于当前时间', 'error'); return; }
      } else {
        var days = Number(duration);
        if ([1, 7, 30].indexOf(days) === -1) { toast('请选择处罚时长', 'error'); return; }
        expiry = now() + days * DAY;
      }
      var beforeP = userStatusText(uP);
      if (pType === 'ban') uP.bannedUntil = expiry;
      else uP.mutedUntil = expiry;
      var afterP = (pType === 'ban' ? '封禁至 ' : '禁言至 ') + GS.fmtDateTime(expiry);
      logData(acc, 'punish', '用户 · ' + (uP.nickname || uP.email) + '（' + uP.email + '）', beforeP, afterP);
      GS.save();
      closeModal();
      toast('已对「' + (uP.nickname || uP.email) + '」执行' + (pType === 'ban' ? '封禁' : '禁言') + '，到期时间 ' + GS.fmtDateTime(expiry));
      render(true);
      return;
    }

    if (formName === 'handle-feedback') {
      var fb = findFeedback(form.getAttribute('data-feedback'));
      if (!fb) return;
      var status = form.elements.status.value;
      if (['pending', 'progress', 'resolved'].indexOf(status) === -1) { toast('状态不合法', 'error'); return; }
      var replyText = form.elements.reply.value.trim();
      fb.status = status;
      if (!fb.replies) fb.replies = [];
      if (replyText) fb.replies.push({ by: acc.name, content: replyText, time: now() });
      GS.save();
      closeModal();
      toast('反馈处理结果已保存，用户端可查看最新状态与回复');
      render(true);
      return;
    }
  }

  /* ---------------- 输入变化处理 ---------------- */
  function handleChange(e) {
    var el = e.target;
    if (!el || !el.getAttribute) return;
    var change = el.getAttribute('data-change');
    if (change === 'announcement-scope') {
      var wrap = document.getElementById('ann-game-wrap');
      if (wrap) wrap.style.display = el.value === 'game' ? 'flex' : 'none';
      return;
    }
    if (change === 'punish-duration') {
      var cWrap = document.getElementById('custom-expiry-wrap');
      if (cWrap) cWrap.style.display = el.value === 'custom' ? 'flex' : 'none';
      return;
    }
  }

  /* ---------------- 事件绑定 ---------------- */
  document.addEventListener('click', handleClick);
  document.addEventListener('submit', handleSubmit);
  document.addEventListener('change', handleChange);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modalRoot.innerHTML) closeModal();
  });

  window.addEventListener('storage', function (e) {
    if (e.key === GS.KEY) {
      GS.load(true);
      render(true);
      toast('数据已更新', 'info');
    }
  });

  render();
})();
