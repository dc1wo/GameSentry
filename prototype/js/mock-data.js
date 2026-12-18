/* GameSentry 原型共享数据层：模拟数据、本地存储、会话、抽卡计算、通用格式化 */
(function () {
  'use strict';

  var KEY = 'gamesentry_proto_state_v2';
  var USER_SESSION = 'gamesentry_proto_user_session_v2';
  var ADMIN_SESSION = 'gamesentry_proto_admin_session_v2';
  var DAY = 24 * 60 * 60 * 1000;
  var HOUR = 60 * 60 * 1000;

  var memory = {};

  function storageGet(key) {
    try {
      var v = localStorage.getItem(key);
      if (v !== null) return v;
    } catch (e) {}
    return Object.prototype.hasOwnProperty.call(memory, key) ? memory[key] : null;
  }

  function storageSet(key, val) {
    memory[key] = val;
    try { localStorage.setItem(key, val); } catch (e) {}
  }

  function storageRemove(key) {
    delete memory[key];
    try { localStorage.removeItem(key); } catch (e) {}
  }

  function uid(prefix) {
    return (prefix || 'id') + '_' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function pad(n) { return String(n).padStart(2, '0'); }

  function at(dayOffset, hour, minute) {
    var d = new Date();
    d.setDate(d.getDate() + dayOffset);
    d.setHours(hour || 0, minute || 0, 0, 0);
    return d.getTime();
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fmtDateTime(ts) {
    if (!ts) return '—';
    var d = new Date(ts);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  function fmtDate(ts) {
    if (!ts) return '—';
    var d = new Date(ts);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function fmtMonthDay(ts) {
    if (!ts) return '—';
    var d = new Date(ts);
    return (d.getMonth() + 1) + '月' + d.getDate() + '日';
  }

  function fmtTime(ts) {
    if (!ts) return '—';
    var d = new Date(ts);
    return pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  function fmtRange(start, end) {
    return fmtMonthDay(start) + ' ' + fmtTime(start) + ' ~ ' + fmtMonthDay(end) + ' ' + fmtTime(end);
  }

  function toLocalInput(ts) {
    var d = new Date(ts);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  function fromLocalInput(value) {
    if (!value) return NaN;
    var t = new Date(value).getTime();
    return isNaN(t) ? NaN : t;
  }

  function timeAgo(ts) {
    var diff = Date.now() - ts;
    if (diff < 0) return fmtDateTime(ts);
    if (diff < 60 * 1000) return '刚刚';
    if (diff < HOUR) return Math.floor(diff / 60000) + ' 分钟前';
    if (diff < DAY) return Math.floor(diff / HOUR) + ' 小时前';
    if (diff < 7 * DAY) return Math.floor(diff / DAY) + ' 天前';
    return fmtDate(ts);
  }

  function roleLabel(role) {
    return ({ super: '超级管理员', admin: '管理员', ops: '运维', user: '普通用户', system: '系统' })[role] || role;
  }

  function makeNews(id, gameId, title, summary, content, tags, source, publishedAt) {
    var item = {
      id: id,
      gameId: gameId,
      title: title,
      summary: summary,
      content: content,
      tags: tags || [],
      source: source || '官方公告',
      publishedAt: publishedAt,
      corrected: false,
      correctedAt: null,
      correctedBy: null
    };
    item.collected = { title: title, summary: summary, content: content };
    return item;
  }

  function makeEvent(id, gameId, type, title, startAt, endAt, description, ruleId) {
    var item = {
      id: id,
      gameId: gameId,
      type: type,
      title: title,
      startAt: startAt,
      endAt: endAt,
      description: description,
      ruleId: ruleId || null,
      source: '官方公开渠道自动采集',
      corrected: false,
      correctedAt: null,
      correctedBy: null,
      canceled: false
    };
    item.collected = { title: title, startAt: startAt, endAt: endAt, description: description, canceled: false };
    return item;
  }

  function seed() {
    var t = Date.now();
    var now = new Date();

    var games = [
      {
        id: 'arknights',
        name: '明日方舟',
        code: 'ARK',
        color: '#f6c453',
        server: '国服官方服务器',
        channels: '官网公告 / 官方微博 / 森空岛',
        description: '首期支持游戏之一，维护角色基础字段与卡池概率/保底规则。',
        fields: [
          { key: 'name', label: '角色名称', type: '文本' },
          { key: 'level', label: '等级', type: '数值' },
          { key: 'rarity', label: '稀有度', type: '数值' }
        ],
        pullItems: [
          { key: 'voucher', label: '寻访凭证', pulls: 1 },
          { key: 'tenVoucher', label: '十连寻访凭证', pulls: 10 }
        ],
        rules: [
          { id: 'ak_limited', name: '限定寻访', baseRate: 2, softPityStart: 50, softPityIncrement: 2, hardPity: 99, rateUp: 70, pullCost: 600, currency: '合成玉', maxCopies: 6 },
          { id: 'ak_standard', name: '标准寻访', baseRate: 2, softPityStart: 50, softPityIncrement: 2, hardPity: 99, rateUp: 50, pullCost: 600, currency: '合成玉', maxCopies: 6 }
        ],
        mockSync: {
          characters: [
            { name: '维什戴尔', level: 90, rarity: 6 },
            { name: '逻各斯', level: 90, rarity: 6 },
            { name: '黍', level: 80, rarity: 6 },
            { name: '焰影苇草', level: 70, rarity: 5 },
            { name: '阿米娅', level: 60, rarity: 5 }
          ],
          resources: [
            { key: 'currency', label: '合成玉', amount: 24000 },
            { key: 'voucher', label: '寻访凭证', amount: 12 },
            { key: 'tenVoucher', label: '十连寻访凭证', amount: 2 }
          ]
        }
      },
      {
        id: 'endfield',
        name: '明日方舟：终末地',
        code: 'ENDFIELD',
        color: '#67e8f9',
        server: '国服官方服务器',
        channels: '官网公告 / 官方微博 / 森空岛',
        description: '首期支持游戏之一，维护角色基础字段与卡池概率/保底规则。',
        fields: [
          { key: 'name', label: '角色名称', type: '文本' },
          { key: 'level', label: '等级', type: '数值' },
          { key: 'rarity', label: '稀有度', type: '数值' }
        ],
        pullItems: [
          { key: 'voucher', label: '寻访凭证', pulls: 1 },
          { key: 'tenVoucher', label: '十连寻访凭证', pulls: 10 }
        ],
        rules: [
          { id: 'ef_special', name: '特许寻访', baseRate: 0.8, softPityStart: 65, softPityIncrement: 5, hardPity: 80, rateUp: 50, pullCost: 500, currency: '嵌晶玉', maxCopies: 6 },
          { id: 'ef_standard', name: '常规寻访', baseRate: 0.8, softPityStart: 65, softPityIncrement: 5, hardPity: 80, rateUp: 50, pullCost: 500, currency: '嵌晶玉', maxCopies: 6 }
        ],
        mockSync: {
          characters: [
            { name: '佩丽卡', level: 80, rarity: 6 },
            { name: '陈千语', level: 80, rarity: 6 },
            { name: '狼卫', level: 70, rarity: 5 },
            { name: '赛希', level: 60, rarity: 5 },
            { name: '艾维文娜', level: 50, rarity: 4 }
          ],
          resources: [
            { key: 'currency', label: '嵌晶玉', amount: 16000 },
            { key: 'voucher', label: '寻访凭证', amount: 8 },
            { key: 'tenVoucher', label: '十连寻访凭证', amount: 1 }
          ]
        }
      }
    ];

    var users = [
      { id: 'u_me', email: 'traveler@example.com', password: '123456', nickname: '旅行者', role: 'user', subscribedGames: ['arknights'], mutedUntil: null, bannedUntil: null, createdAt: at(-30, 10) },
      { id: 'u_rhodes', email: 'rhodes@example.com', password: '123456', nickname: '罗德岛后勤', role: 'user', subscribedGames: ['arknights', 'endfield'], mutedUntil: null, bannedUntil: null, createdAt: at(-22, 11) },
      { id: 'u_endfield', email: 'endfield@example.com', password: '123456', nickname: '终末地开拓者', role: 'user', subscribedGames: ['endfield'], mutedUntil: null, bannedUntil: null, createdAt: at(-15, 9) },
      { id: 'u_moyu', email: 'moyu@example.com', password: '123456', nickname: '摸鱼博士', role: 'user', subscribedGames: ['arknights'], mutedUntil: null, bannedUntil: null, createdAt: at(-8, 14) }
    ];

    var accounts = [
      { id: 'acc_super', username: 'superadmin', password: 'demo123', name: '林澈', role: 'super', status: 'active', createdAt: at(-60, 9), lastLoginAt: at(-1, 9) },
      { id: 'acc_admin', username: 'admin', password: 'demo123', name: '顾言', role: 'admin', status: 'active', createdAt: at(-50, 9), lastLoginAt: at(-1, 14) },
      { id: 'acc_ops', username: 'ops', password: 'demo123', name: '周遥', role: 'ops', status: 'active', createdAt: at(-45, 9), lastLoginAt: at(-1, 16) },
      { id: 'acc_ops2', username: 'ops2', password: 'demo123', name: '许安', role: 'ops', status: 'disabled', createdAt: at(-40, 9), lastLoginAt: at(-10, 10) }
    ];

    var news = [
      makeNews(
        'n1', 'arknights',
        '「感谢庆典」限时活动即将开启',
        '活动期间将开放特别关卡、签到奖励与限定寻访，参与即可获取丰富养成素材。',
        '《明日方舟》「感谢庆典」限时活动即将开启。活动期间，玩家可通过活动关卡与每日签到获取养成素材与活动代币。\n\n本次庆典同步开放限定寻访，具体开放时间与规则可在活动/卡池日历中查看。建议提前在日历中设置开始与到期提醒，避免错过活动时间。\n\n以上内容由官方公开渠道自动采集发布，如有不实将由运维人员更正。',
        ['活动', '限时'], '官方公告', at(-1, 10)
      ),
      makeNews(
        'n2', 'arknights',
        '限定寻访「朔望新章」情报公开',
        '本次限定寻访包含新增干员与往期限定角色，寻访规则与概率可在卡池日历中查看。',
        '限定寻访「朔望新章」即将开放，本期寻访包含新增六星干员。\n\n不同寻访类型的概率与保底规则由管理员在后台统一维护。你可以在「抽卡规划与分析」中选择该卡池并查看基于当前资源快照的达成概率与期望消耗。\n\n提醒：卡池开放与结束时间以官方公告为准，页面出现偏差时运维可进行人工更正。',
        ['卡池', '寻访'], '官网新闻', at(-2, 15)
      ),
      makeNews(
        'n3', 'arknights',
        '干员模组与基建系统优化说明',
        '后续版本将对干员模组界面与基建排班体验进行优化，并修复若干已知问题。',
        '为改善游玩体验，后续版本将对干员模组界面与基建排班功能进行优化，同时修复部分已知问题。\n\n本次更新不涉及卡池概率与保底规则调整。相关活动与卡池排期可前往活动/卡池日历查看。',
        ['公告', '优化'], '官方公告', at(-4, 11)
      ),
      makeNews(
        'n4', 'endfield',
        '「塔卫二开拓计划」限时活动预告',
        '活动将开放全新探索区域与阶段任务，完成挑战可获得阶段奖励。',
        '《明日方舟：终末地》「塔卫二开拓计划」限时活动即将开启。活动期间将开放探索区域与阶段任务，完成后可领取对应奖励。\n\n活动开放时间与结束时间已同步至平台日历，登录后可为该活动设置站内与邮件提醒。',
        ['活动', '探索'], '官方公告', at(-1, 14)
      ),
      makeNews(
        'n5', 'endfield',
        '特许寻访「荒原回声」即将开放',
        '特许寻访即将开放，本期概率与保底规则参数已在管理平台配置，可在抽卡规划中直接计算。',
        '特许寻访「荒原回声」即将开放。不同游戏与卡池类型的概率、保底规则存在差异，平台由管理员按游戏在内置模板中维护对应参数。\n\n在绑定游戏账号并同步资源快照后，可在「抽卡规划与分析」中选择目标卡池与目标数量，查看达成概率、期望消耗与资源缺口。',
        ['卡池', '寻访'], '官网新闻', at(-3, 12)
      ),
      makeNews(
        'n6', 'endfield',
        '「协议核心」玩法体验优化公告',
        '后续版本将优化协议核心的操作反馈与界面提示，提升整体操作流畅度。',
        '后续版本将对「协议核心」玩法的操作反馈与界面提示进行优化，并调整部分交互细节。\n\n如你在使用平台过程中遇到问题，可登录后在「Bug 反馈」中提交问题描述与截图，运维将在后台处理并回复处理进度。',
        ['公告', '优化'], '官方公告', at(-5, 16)
      )
    ];

    var events = [
      makeEvent('e1', 'arknights', 'banner', '限定寻访「朔望新章」', at(0, 16), at(10, 3, 59), '限定寻访卡池，包含新增六星干员与往期限定角色。', 'ak_limited'),
      makeEvent('e2', 'arknights', 'banner', '标准寻访「常驻轮换」', at(-2, 4), at(1, 3, 59), '标准寻访轮换卡池，适用标准寻访概率与保底规则。', 'ak_standard'),
      makeEvent('e3', 'arknights', 'activity', '「感谢庆典」限时活动', at(1, 10), at(9, 3, 59), '限时活动关卡、签到奖励与活动代币兑换。'),
      makeEvent('e4', 'endfield', 'banner', '特许寻访「荒原回声」', at(2, 12), at(16, 3, 59), '特许寻访卡池，适用管理员配置的特许寻访规则。', 'ef_special'),
      makeEvent('e5', 'endfield', 'activity', '「塔卫二开拓计划」限时活动', at(2, 11), at(12, 3, 59), '开放全新探索区域与阶段任务，完成挑战领取阶段奖励。'),
      makeEvent('e6', 'arknights', 'activity', '「剿灭作战」轮换', at(-3, 4), at(4, 3, 59), '剿灭作战周期轮换，合成玉奖励上限同步刷新。'),
      makeEvent('e7', 'endfield', 'banner', '常规寻访「协同补给」', at(-1, 12), at(5, 3, 59), '常规寻访卡池，适用常规寻访概率与保底规则。', 'ef_standard')
    ];

    var comments = [
      { id: 'c1', newsId: 'n1', parentId: null, replyToId: null, replyToName: null, authorId: 'u_rhodes', content: '活动时间已经记到日历里了，感谢整理。', createdAt: t - 2 * HOUR, likes: 3, likedBy: ['u_endfield', 'u_moyu'], deleted: false },
      { id: 'c2', newsId: 'n1', parentId: 'c1', replyToId: 'c1', replyToName: '罗德岛后勤', authorId: 'u_endfield', content: '同感，设置提醒之后安心多了。', createdAt: t - 1.5 * HOUR, likes: 1, likedBy: ['u_rhodes'], deleted: false },
      { id: 'c3', newsId: 'n1', parentId: null, replyToId: null, replyToName: null, authorId: 'u_moyu', content: '限定池的规则希望也能在抽卡规划里直接看到，这样就不用到处查资料了。', createdAt: t - 50 * 60000, likes: 2, likedBy: [], deleted: false },
      { id: 'c4', newsId: 'n2', parentId: null, replyToId: null, replyToName: null, authorId: 'u_endfield', content: '已经订阅《明日方舟》资讯，等后续情报更新。', createdAt: t - 4 * HOUR, likes: 1, likedBy: [], deleted: false },
      { id: 'c5', newsId: 'n4', parentId: null, replyToId: null, replyToName: null, authorId: 'u_moyu', content: '这活动安排也太敷衍了吧，官方自己都不看时间？', createdAt: t - 3 * HOUR, likes: 0, likedBy: [], deleted: false },
      { id: 'c6', newsId: 'n5', parentId: null, replyToId: null, replyToName: null, authorId: 'u_rhodes', content: '特许寻访的规则和方舟不一样，管理员配置的时候要留意。', createdAt: t - 5 * HOUR, likes: 2, likedBy: ['u_me'], deleted: false }
    ];

    var reports = [
      { id: 'r1', commentId: 'c5', reporterId: 'u_rhodes', reason: '过激言论', createdAt: t - 2.5 * HOUR, status: 'pending', resolution: null }
    ];

    var announcements = [
      { id: 'a1', title: 'GameSentry 首期平台上线', content: '欢迎使用 GameSentry！首期支持《明日方舟》与《明日方舟：终末地》国服官方服务器，提供资讯聚合、活动/卡池日历提醒与抽卡规划。', scope: 'global', gameId: null, publisher: '周遥', publishAt: at(-1, 9), expiresAt: at(7, 23, 59), createdAt: at(-1, 8) },
      { id: 'a2', title: '《明日方舟》限定寻访即将结束', content: '限定寻访「朔望新章」将于近期结束，请及时查看活动/卡池日历并设置到期提醒。', scope: 'game', gameId: 'arknights', publisher: '周遥', publishAt: at(0, 9), expiresAt: at(5, 23, 59), createdAt: at(0, 8) },
      { id: 'a3', title: '平台上线前测试公告（已过期）', content: '首期上线前测试公告，仅用于演示已过期公告状态。', scope: 'global', gameId: null, publisher: '周遥', publishAt: at(-10, 9), expiresAt: at(-2, 23, 59), createdAt: at(-10, 8) }
    ];

    var sensitiveWords = ['加群', '代充', '外挂', '广告', '刷单'];

    var feedbacks = [
      { id: 'f1', userId: 'u_me', page: '资讯详情', description: '评论回复后偶尔没有及时刷新，需要手动切换页面才能看到。', screenshotName: 'screenshot-comment.png', createdAt: at(-1, 15), status: 'progress', replies: [{ by: '周遥', content: '已收到反馈，我们正在排查评论刷新流程，感谢你的反馈。', time: t - 5 * HOUR }] },
      { id: 'f2', userId: 'u_endfield', page: '活动/卡池日历', description: '切换到列表视图后筛选条件似乎被重置了。', screenshotName: '', createdAt: t - 6 * HOUR, status: 'pending', replies: [] },
      { id: 'f3', userId: 'u_rhodes', page: '抽卡规划与分析', description: '希望解读文字更简短一点。', screenshotName: '', createdAt: at(-2, 10), status: 'resolved', replies: [{ by: '周遥', content: '已优化解读文案，感谢建议。', time: at(-1, 11) }] }
    ];

    var auditLogs = [
      { id: 'log_1', time: at(-2, 9, 30), operator: '林澈', role: 'super', action: 'accounts', target: '后台账号 · ops2', before: '状态：启用', after: '状态：停用' },
      { id: 'log_2', time: at(-1, 10, 15), operator: '顾言', role: 'admin', action: 'data', target: '卡池规则 · 明日方舟 / 限定寻访', before: '基础概率 2%；UP 占比 50%', after: '基础概率 2%；UP 占比 70%' },
      { id: 'log_3', time: at(-1, 11, 5), operator: '周遥', role: 'ops', action: 'announcement', target: '公告 · 《明日方舟》限定寻访即将结束', before: '—', after: '范围：单游戏（明日方舟）；有效期至 ' + fmtDateTime(at(5, 23, 59)) },
      { id: 'log_4', time: at(-1, 14, 20), operator: '顾言', role: 'admin', action: 'sensitive', target: '敏感词库', before: '—', after: '新增敏感词「刷单」' }
    ];

    var binding = {
      bound: true,
      gameAccount: 'Dr.旅行者#0416',
      syncedAt: t - 2 * HOUR,
      characters: clone(games[0].mockSync.characters),
      resources: clone(games[0].mockSync.resources)
    };

    return {
      meta: { seededAt: t, updatedAt: t, version: 2 },
      games: games,
      users: users,
      accounts: accounts,
      bindings: { u_me: { arknights: binding } },
      reminders: {
        u_me: {
          e3: { inapp: true, email: false, start: true, before24h: true }
        }
      },
      news: news,
      comments: comments,
      reports: reports,
      events: events,
      announcements: announcements,
      sensitiveWords: sensitiveWords,
      feedbacks: feedbacks,
      auditLogs: auditLogs
    };
  }

  var state = null;

  function load(force) {
    if (state && !force) return state;
    var raw = storageGet(KEY);
    if (raw) {
      try {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.meta && parsed.meta.version === 2 && parsed.games) {
          state = parsed;
          return state;
        }
      } catch (e) {}
    }
    state = seed();
    storageSet(KEY, JSON.stringify(state));
    return state;
  }

  function save() {
    if (!state) load();
    state.meta.updatedAt = Date.now();
    storageSet(KEY, JSON.stringify(state));
  }

  function reset() {
    storageRemove(KEY);
    storageRemove(USER_SESSION);
    storageRemove(ADMIN_SESSION);
    state = seed();
    storageSet(KEY, JSON.stringify(state));
    return state;
  }

  /* ------- 会话 ------- */
  function getCurrentUserId() { return storageGet(USER_SESSION); }
  function setCurrentUserId(id) {
    if (id) storageSet(USER_SESSION, id);
    else storageRemove(USER_SESSION);
  }
  function getCurrentAdminId() { return storageGet(ADMIN_SESSION); }
  function setCurrentAdminId(id) {
    if (id) storageSet(ADMIN_SESSION, id);
    else storageRemove(ADMIN_SESSION);
  }

  function getUser(id) {
    if (!state) load();
    for (var i = 0; i < state.users.length; i++) {
      if (state.users[i].id === id) return state.users[i];
    }
    return null;
  }

  function getAccount(id) {
    if (!state) load();
    for (var i = 0; i < state.accounts.length; i++) {
      if (state.accounts[i].id === id) return state.accounts[i];
    }
    return null;
  }

  function getGame(id) {
    if (!state) load();
    for (var i = 0; i < state.games.length; i++) {
      if (state.games[i].id === id) return state.games[i];
    }
    return null;
  }

  function getRule(game, ruleId) {
    if (!game || !game.rules) return null;
    for (var i = 0; i < game.rules.length; i++) {
      if (game.rules[i].id === ruleId) return game.rules[i];
    }
    return game.rules[0] || null;
  }

  /* ------- 状态判断 ------- */
  function isMuted(user) {
    return !!(user && user.mutedUntil && user.mutedUntil > Date.now());
  }

  function isBanned(user) {
    return !!(user && user.bannedUntil && user.bannedUntil > Date.now());
  }

  function activeAnnouncements() {
    if (!state) load();
    var now = Date.now();
    return state.announcements.filter(function (a) {
      return a.publishAt <= now && a.expiresAt >= now;
    }).sort(function (a, b) {
      if (a.scope !== b.scope) return a.scope === 'global' ? -1 : 1;
      return b.publishAt - a.publishAt;
    });
  }

  function eventStatus(event) {
    if (!event) return { key: 'ended', label: '已结束' };
    if (event.canceled) return { key: 'canceled', label: '已取消' };
    var now = Date.now();
    if (now < event.startAt) return { key: 'upcoming', label: '未开始' };
    if (now <= event.endAt) return { key: 'ongoing', label: '进行中' };
    return { key: 'ended', label: '已结束' };
  }

  function checkSensitive(text) {
    if (!state) load();
    var lower = String(text || '').toLowerCase();
    for (var i = 0; i < state.sensitiveWords.length; i++) {
      var w = state.sensitiveWords[i];
      if (w && lower.indexOf(String(w).toLowerCase()) !== -1) return w;
    }
    return null;
  }

  function addAudit(operator, role, action, target, before, after) {
    if (!state) load();
    state.auditLogs.push({
      id: uid('log'),
      time: Date.now(),
      operator: operator,
      role: role,
      action: action,
      target: target,
      before: before == null ? '—' : String(before),
      after: after == null ? '—' : String(after)
    });
  }

  /* ------- 抽卡计算 ------- */
  function availablePulls(game, binding, rule) {
    if (!game || !binding || !binding.resources) return 0;
    var pulls = 0;
    var items = game.pullItems || [];
    items.forEach(function (item) {
      var r = binding.resources.filter(function (x) { return x.key === item.key; })[0];
      if (r && isFinite(Number(r.amount))) pulls += Number(r.amount) * item.pulls;
    });
    var cur = binding.resources.filter(function (x) { return x.key === 'currency'; })[0];
    if (cur && rule && rule.pullCost > 0 && isFinite(Number(cur.amount))) {
      pulls += Math.floor(Number(cur.amount) / rule.pullCost);
    }
    return pulls;
  }

  function calculateGacha(rule, avail, targetCopies) {
    var k = Math.max(1, Math.floor(targetCopies || 1));
    var N = Math.max(0, Math.floor(avail || 0));
    var base = Number(rule.baseRate) / 100;
    var softStart = Math.max(1, Math.floor(Number(rule.softPityStart) || 1));
    var inc = Number(rule.softPityIncrement) / 100;
    var hard = Math.max(1, Math.floor(Number(rule.hardPity) || 1));
    var rateUp = Math.min(1, Math.max(0, Number(rule.rateUp) / 100));

    function p6(c) {
      var n = c + 1;
      if (n >= hard) return 1;
      if (n >= softStart) return Math.min(1, base + (n - softStart + 1) * inc);
      return Math.min(1, base);
    }

    function makeDP() {
      var arr = [];
      for (var j = 0; j <= k; j++) arr.push(new Float64Array(hard));
      return arr;
    }

    function step(dp) {
      var ndp = makeDP();
      for (var j = 0; j <= k; j++) {
        for (var c = 0; c < hard; c++) {
          var prob = dp[j][c];
          if (prob < 1e-15) continue;
          if (j === k) { ndp[k][0] += prob; continue; }
          var p = p6(c);
          if (p >= 1) {
            ndp[Math.min(k, j + 1)][0] += prob * rateUp;
            ndp[j][0] += prob * (1 - rateUp);
          } else {
            ndp[j][Math.min(hard - 1, c + 1)] += prob * (1 - p);
            ndp[Math.min(k, j + 1)][0] += prob * p * rateUp;
            ndp[j][0] += prob * p * (1 - rateUp);
          }
        }
      }
      return ndp;
    }

    // 1) N 抽内达成 k 个目标角色的概率
    var dp = makeDP();
    dp[0][0] = 1;
    if (N === 0) {
      // 0 抽时，只有 targetCopies<=0 才可能成功，这里 k>=1 所以为 0
    } else {
      for (var t = 1; t <= N; t++) dp = step(dp);
    }
    var success = 0;
    for (var c = 0; c < hard; c++) success += dp[k][c];
    success = Math.min(1, Math.max(0, success));

    // 2) 期望抽数：E[T] = sum_{t>=0} P(T>t)
    var d2 = makeDP();
    d2[0][0] = 1;
    var expected = 0;
    var cap = Math.max(600, k * hard * 6);
    for (var i = 0; i < cap; i++) {
      var done = 0;
      for (var cc = 0; cc < hard; cc++) done += d2[k][cc];
      var survive = 1 - done;
      if (survive < 1e-9) break;
      expected += survive;
      d2 = step(d2);
    }

    return {
      probability: success,
      expectedPulls: expected,
      availablePulls: N,
      targetCopies: k
    };
  }

  function llmInterpret(game, event, rule, copies, calc) {
    var p = calc.probability;
    var probPct = (p * 100).toFixed(1);
    var exp = Math.ceil(calc.expectedPulls);
    var expCost = Math.ceil(calc.expectedPulls * rule.pullCost);
    var gap = Math.max(0, exp - calc.availablePulls);
    var gapCost = gap * rule.pullCost;
    var title = event ? event.title : rule.name;
    var cur = rule.currency;

    var p1 = '基于你当前同步的资源快照（可用 ' + calc.availablePulls + ' 抽），在' + title + '中获取 ' + copies + ' 个目标角色，达成概率约为 ' + probPct + '%，数学期望消耗约 ' + exp + ' 抽（约 ' + expCost.toLocaleString() + ' ' + cur + '）。';

    var p2;
    if (gap === 0) {
      p2 = '按期望消耗估算，当前可用资源可以覆盖目标所需抽数，并留有约 ' + Math.max(0, calc.availablePulls - exp) + ' 抽的余量；但实际结果存在波动，仍可能提前或延后达到目标。';
    } else if (calc.availablePulls === 0) {
      p2 = '当前同步到的资源快照中没有可用抽数，系统仅能给出基于规则的理论期望消耗；请确认官方接口是否返回了对应的资源字段。';
    } else {
      p2 = '当前可用 ' + calc.availablePulls + ' 抽，与期望消耗相比存在约 ' + gap + ' 抽的缺口（折合约 ' + gapCost.toLocaleString() + ' ' + cur + '）。若要提高达成概率，可考虑为后续卡池预留资源，或分阶段安排抽取计划。';
    }

    var p3;
    if (p >= 0.8) {
      p3 = '从概率上看，当前资源对该目标的把握相对充足，但仍建议关注卡池到期时间并提前设置到期提醒。';
    } else if (p >= 0.5) {
      p3 = '当前资源处于中等把握区间，达成概率受运气波动影响较明显，建议结合后续资源获取节奏再做决定。';
    } else {
      p3 = '当前资源下达成概率偏低，如果该角色优先级较高，建议优先积累资源，避免在资源不足时连续投入。';
    }

    var p4 = '';
    if (copies >= 3) {
      p4 = '目标数量较多（' + copies + ' 个），多次命中的累计波动会明显放大，需要为后续版本预留更多资源缓冲。';
    }

    return [p1, p2, p3, p4].filter(Boolean);
  }

  function eventSummary(e) {
    if (!e) return '—';
    var canceled = e.canceled ? '；已取消' : '';
    return e.title + '（' + fmtDateTime(e.startAt) + ' ~ ' + fmtDateTime(e.endAt) + '）' + canceled;
  }

  function ruleSummary(r) {
    if (!r) return '—';
    return '基础概率 ' + r.baseRate + '%；保底起点 ' + r.softPityStart + ' 抽；递增 ' + r.softPityIncrement + '%/抽；硬保底 ' + r.hardPity + ' 抽；UP 占比 ' + r.rateUp + '%；单抽消耗 ' + r.pullCost + ' ' + r.currency + '；满潜 ' + r.maxCopies + ' 个';
  }

  window.GS = {
    KEY: KEY,
    USER_SESSION: USER_SESSION,
    ADMIN_SESSION: ADMIN_SESSION,
    get state() { if (!state) load(); return state; },
    load: load,
    save: save,
    reset: reset,
    seed: seed,
    uid: uid,
    clone: clone,
    esc: esc,
    at: at,
    fmtDateTime: fmtDateTime,
    fmtDate: fmtDate,
    fmtMonthDay: fmtMonthDay,
    fmtTime: fmtTime,
    fmtRange: fmtRange,
    toLocalInput: toLocalInput,
    fromLocalInput: fromLocalInput,
    timeAgo: timeAgo,
    roleLabel: roleLabel,
    getUser: getUser,
    getAccount: getAccount,
    getGame: getGame,
    getRule: getRule,
    getCurrentUserId: getCurrentUserId,
    setCurrentUserId: setCurrentUserId,
    getCurrentAdminId: getCurrentAdminId,
    setCurrentAdminId: setCurrentAdminId,
    isMuted: isMuted,
    isBanned: isBanned,
    activeAnnouncements: activeAnnouncements,
    eventStatus: eventStatus,
    checkSensitive: checkSensitive,
    addAudit: addAudit,
    availablePulls: availablePulls,
    calculateGacha: calculateGacha,
    llmInterpret: llmInterpret,
    eventSummary: eventSummary,
    ruleSummary: ruleSummary
  };
})();
