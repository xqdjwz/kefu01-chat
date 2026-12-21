/**
 * SPDX-License-Identifier: MIT
 * 版权与许可详情见项目根目录 LICENSE。
 */
/**
 * 聊天核心：消息渲染 + 输入框 + 表情面板 + 图片 + 轮询同步 + 撤回/删除/已读
 * 访客端与客服端共用，靠 role 区分视角。
 */

const ICONS = {
  more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12.5l5 5L16 8"/><path d="M11 12.5l3 3"/></svg>',
  image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="M4 17l4.6-4.4a2 2 0 012.7 0L16 17"/><path d="M15 14l1.6-1.5a2 2 0 012.7 0L21 14"/></svg>',
  emoji: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="8.8" cy="10" r="1.1" fill="currentColor" stroke="none"/><circle cx="15.2" cy="10" r="1.1" fill="currentColor" stroke="none"/><path d="M8.2 14.4c.9 1.7 2.3 2.5 3.8 2.5s2.9-.8 3.8-2.5"/></svg>',
  send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4.2 11.6l15-6.8a.7.7 0 01.95.95l-6.8 15a.7.7 0 01-1.3 0l-2.4-5.7-5.7-2.4a.7.7 0 010-1.3z"/></svg>',
  empty: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.4 8.4 0 01-9 8.4 9 9 0 01-3.8-.9L3 20l1.1-3.3A8.4 8.4 0 0112 3.1a8.4 8.4 0 019 8.4z"/></svg>',
};

/* 表情面板：常用一组，点一下插到光标处 */
const EMOJI_LIST = [
  '😀','😃','😄','😁','😆','😅','😂','🤣','😊','🙂','😉','😍','🥰','😘','😋','😎',
  '🤩','🥳','😏','😢','😭','😤','😡','🤔','🤗','🤭','😴','😷','🤒','🥺','😳','😱',
  '👍','👎','👏','🙏','🤝','💪','👌','✌️','🤞','👋','🙋','🫡','👀','💯','🔥','✨',
  '❤️','💔','💗','💖','🌹','🎉','🎁','🌟','⭐','🌈','☀️','🌙','☕','🍰','🍜','🍎',
];

/* ------------------------------ 界面文案（中 / 英） ------------------------------ */
// 客服端固定用中文；访客端由 index.html 按浏览器语言传入 lang='zh' | 'en'
const UI_TEXT = {
  zh: {
    today: '今天',
    yesterday: '昨天',
    daysAgo: (n) => `${n} 天前`,
    monthDay: (m, d) => `${m} 月 ${d} 日`,
    recalledMine: '你撤回了一条消息',
    recalledOther: (name) => `${name}撤回了一条消息`,
    me: '我',
    agent: '客服',
    visitor: '访客',
    autoReply: '自动回复',
    read: '已读',
    unread: '未读',
    msgActions: '消息操作',
    recall: '撤回',
    del: '删除',
    recallConfirm: '撤回后双方都看不到这条消息，确定撤回？',
    recalledToast: '已撤回',
    endedTitle: '本次会话已结束',
    endedVisitor: '直接发消息即可重新开始',
    endedAgent: '对方再发消息会自动重新开始',
    phInput: '输入消息，Enter 发送',
    phPick: '发送图片',
    phEmoji: '表情',
    phSend: '发送',
    reqFail: (s) => `请求失败（${s}）`,
    uploadFail: '图片上传失败',
    chooseImage: '请选择图片文件',
    uploading: '上传中…',
    chatImage: '聊天图片',
    showOriginal: '查看原文',
    showTranslation: '查看译文',
    trTag: '自动翻译',
  },
  en: {
    today: 'Today',
    yesterday: 'Yesterday',
    daysAgo: (n) => `${n} days ago`,
    monthDay: (m, d) => new Date(2020, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    recalledMine: 'You recalled a message',
    recalledOther: (name) => `${name} recalled a message`,
    me: 'Me',
    agent: 'Support',
    visitor: 'Visitor',
    autoReply: 'Auto reply',
    read: 'Read',
    unread: 'Unread',
    msgActions: 'Message actions',
    recall: 'Recall',
    del: 'Delete',
    recallConfirm: 'Both sides will no longer see this message. Recall it?',
    recalledToast: 'Recalled',
    endedTitle: 'This conversation has ended',
    endedVisitor: 'Send a message to start again',
    endedAgent: 'It restarts automatically when the other side replies',
    phInput: 'Type a message…',
    phPick: 'Send image',
    phEmoji: 'Emoji',
    phSend: 'Send',
    reqFail: (s) => `Request failed (${s})`,
    uploadFail: 'Image upload failed',
    chooseImage: 'Please choose an image file',
    uploading: 'Uploading…',
    chatImage: 'Chat image',
    showOriginal: 'Show original',
    showTranslation: 'Show translation',
    trTag: 'Auto-translated',
  },
};

const pad2 = (n) => String(n).padStart(2, '0');

// 前台可见时 2 秒同步一次；切到后台降频到 8 秒（不停摆，回来立刻补拉）
const POLL_VISIBLE = 2000;
const POLL_HIDDEN = 8000;

function dayKey(ts) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function dayLabel(ts, S) {
  const d = new Date(ts);
  const today = new Date();
  const diff = Math.round(
    (new Date(today.getFullYear(), today.getMonth(), today.getDate()) -
      new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000
  );
  if (diff === 0) return S.today;
  if (diff === 1) return S.yesterday;
  if (diff > 1 && diff < 7) return S.daysAgo(diff);
  return S.monthDay(d.getMonth() + 1, d.getDate());
}

const clockTime = (ts) => {
  const d = new Date(ts);
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
};

const EMOJI_ONLY = /^[\p{Extended_Pictographic}\u200d\uFE0F\s]+$/u;

/* 图片压缩：手机原图常 5MB，压到长边 1400、控制在 400KB 内 */
async function shrinkImage(file, maxDim = 1400, targetBytes = 400 * 1024) {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file;

  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return file;
  }
  if (!bitmap.width || !bitmap.height) return file;

  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size <= targetBytes) return file;

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext('2d');
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

  let quality = 0.82;
  let blob = null;
  for (let i = 0; i < 5; i++) {
    blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', quality));
    if (!blob) break;
    if (blob.size <= targetBytes) break;
    quality -= 0.12;
  }
  if (blob && (blob.size < file.size || file.size > targetBytes)) {
    blob.name = 'photo.jpg';
    return blob;
  }
  return file;
}

export function toast(msg) {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.className = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), 2400);
}

function openLightbox(src) {
  let box = document.getElementById('lightbox');
  if (!box) {
    box = document.createElement('div');
    box.id = 'lightbox';
    box.className = 'lightbox';
    const img = document.createElement('img');
    img.alt = '';
    box.appendChild(img);
    box.addEventListener('click', () => box.classList.remove('open'));
    document.body.appendChild(box);
  }
  box.querySelector('img').src = src;
  box.classList.add('open');
}

/**
 * @param {object} opts
 * @param {HTMLElement} opts.root
 * @param {'visitor'|'agent'} opts.role
 * @param {string} opts.token
 * @param {string|null} [opts.convId]
 * @param {number} [opts.recallWindow]
 * @param {(conv)=>void} [opts.onMeta]
 * @param {()=>void} [opts.onChange]
 * @param {string} [opts.emptyText]
 */
export function createChatHost(opts) {
  const {
    root,
    role,
    token,
    recallWindow = 120,
    onMeta,
    onChange,
    emptyText =
      role === 'agent' ? '选择左侧会话开始回复' : '有任何问题都可以在这里留言，我们会尽快回复',
    selfName = '',
    selfAvatarUrl: initSelfAvatarUrl = '',
    peerAvatarUrl: initPeerAvatarUrl = '',
    onIncoming = null,
    lang = 'zh',
  } = opts;
  // 头像地址需要能在不刷新页面的情况下更新（setSelfAvatar / setPeerAvatar），所以用 let 保存
  let selfAvatarUrl = initSelfAvatarUrl;
  let peerAvatarUrl = initPeerAvatarUrl;

  // 英文界面（访客端英文模式）时切到英文文案；客服端默认中文
  const S = UI_TEXT[lang === 'en' ? 'en' : 'zh'];
  // 记录哪些消息当前显示「原文」（默认显示译文）
  const showOriginalSet = new Set();

  let convId = opts.convId || null;
  let messages = [];
  let lastId = 0;
  let since = 0;
  let lastSig = '';
  let endedAt = 0;
  let timer = null;
  let sending = false;
  let stick = true;

  /* ------------------------------- 骨架 ------------------------------- */
  root.innerHTML = `
    <div class="chat-scroll" role="log" aria-live="polite"><div class="chat-list"></div></div>
    <div class="composer">
      <div class="emoji-panel" hidden></div>
      <div class="composer-inner">
        <button class="icon-btn" type="button" data-act="pick" title="${S.phPick}" aria-label="${S.phPick}">${ICONS.image}</button>
        <button class="icon-btn" type="button" data-act="emoji" title="${S.phEmoji}" aria-label="${S.phEmoji}">${ICONS.emoji}</button>
        <div class="composer-field">
          <textarea rows="1" placeholder="${S.phInput}" aria-label="${S.phInput}" maxlength="1000"></textarea>
        </div>
        <button class="send-btn" type="button" data-act="send" title="${S.phSend}" aria-label="${S.phSend}" disabled>${ICONS.send}</button>
        <input type="file" accept="image/*" hidden>
      </div>
    </div>
  `;

  const scroll = root.querySelector('.chat-scroll');
  const list = root.querySelector('.chat-list');
  const composer = root.querySelector('.composer');
  const emojiPanel = composer.querySelector('.emoji-panel');
  const textarea = composer.querySelector('textarea');
  const sendBtn = composer.querySelector('[data-act="send"]');
  const pickBtn = composer.querySelector('[data-act="pick"]');
  const emojiBtn = composer.querySelector('[data-act="emoji"]');
  const fileInput = composer.querySelector('input[type="file"]');

  /* ------------------------------- 请求 ------------------------------- */
  function authHeaders(extra = {}) {
    if (role === 'visitor') return { 'x-visitor-token': token, ...extra };
    return { authorization: `Bearer ${token}`, ...extra };
  }

  async function api(path, { method = 'GET', body } = {}) {
    const res = await fetch(path, {
      method,
      headers: authHeaders(body ? { 'content-type': 'application/json' } : {}),
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.message || S.reqFail(res.status));
      err.status = res.status;
      throw err;
    }
    return data;
  }

  async function upload(file) {
    const blob = await shrinkImage(file);
    const fd = new FormData();
    const ext = ((blob.type || 'image/jpeg').split('/')[1] || 'jpg').replace('jpeg', 'jpg');
    fd.append('file', blob, `photo-${Date.now()}.${ext}`);
    const res = await fetch(`/api/upload?conv=${encodeURIComponent(convId)}`, {
      method: 'POST',
      headers: authHeaders(),
      body: fd,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || S.uploadFail);
    return data;
  }

  /* ------------------------------- 渲染 ------------------------------- */
  function emptyNode() {
    const div = document.createElement('div');
    div.className = 'chat-empty';
    div.innerHTML = `${ICONS.empty}<p>${emptyText}</p>`;
    return div;
  }

  function needDaySep(prevTs, ts) {
    return !prevTs || dayKey(prevTs) !== dayKey(ts);
  }

  function messageNode(m) {
    const mine = m.sender === role;

    if (m.status === 'recalled') {
      const line = document.createElement('div');
      line.className = 'sys-line';
      line.textContent = mine ? S.recalledMine : S.recalledOther(m.senderName || (lang === 'en' ? 'The other party' : '对方'));
      line.dataset.id = m.id;
      return line;
    }

    const wrap = document.createElement('div');
    wrap.className = `msg ${mine ? 'me' : 'other'}`;
    wrap.dataset.id = m.id;

    const myName = selfName || (role === 'agent' ? S.agent : S.me);
    const otherName = m.senderName || (role === 'agent' ? S.visitor : S.agent);
    const displayName = mine ? myName : otherName;
    const avatarUrl = mine ? selfAvatarUrl : peerAvatarUrl;

    const av = document.createElement('div');
    av.className = 'avatar-sm';
    if (avatarUrl) {
      const img = document.createElement('img');
      img.className = 'avatar-img';
      img.src = avatarUrl;
      img.alt = displayName;
      img.onerror = () => {
        av.textContent = displayName.slice(0, 1);
      };
      av.appendChild(img);
    } else {
      av.textContent = displayName.slice(0, 1);
    }

    const main = document.createElement('div');
    main.className = 'msg-main';

    if (!mine && otherName) {
      const name = document.createElement('div');
      name.className = 'msg-name';
      name.textContent = otherName;
      main.appendChild(name);
    }

    const bubble = document.createElement('div');
    bubble.className = 'bubble' + (m.type === 'image' ? ' img-bubble' : '');
    if (m.type === 'text' && m.body && EMOJI_ONLY.test(m.body) && m.body.length <= 8) {
      bubble.classList.add('emoji-bubble');
    }

    if (m.type === 'image' && m.fileKey) {
      const img = document.createElement('img');
      img.src = `/api/file/${m.fileKey}`;
      img.alt = S.chatImage;
      img.loading = 'lazy';
      img.addEventListener('click', () => openLightbox(img.src));
      img.addEventListener('load', () => {
        if (stick) toBottom();
      });
      bubble.appendChild(img);
      if (m.body) {
        const cap = document.createElement('div');
        cap.className = 'img-cap';
        cap.textContent = m.body;
        bubble.appendChild(cap);
      }
    } else {
      // 对方发来的消息如果有自动译文（m.bodyTr），默认显示译文；点「查看原文」可切回原消息
      const hasTr = !mine && m.type === 'text' && m.bodyTr && m.bodyTr !== m.body;
      const viewingOriginal = !hasTr || showOriginalSet.has(m.id);
      bubble.textContent = viewingOriginal ? m.body || '' : m.bodyTr;
      if (hasTr) {
        bubble.dataset.translated = viewingOriginal ? '0' : '1';
      }
    }

    main.appendChild(bubble);

    if (m.type === 'text' && !mine && m.bodyTr && m.bodyTr !== m.body) {
      const trBtn = document.createElement('button');
      trBtn.type = 'button';
      trBtn.className = 'tr-toggle';
      trBtn.textContent = showOriginalSet.has(m.id) ? S.showTranslation : S.showOriginal;
      trBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (showOriginalSet.has(m.id)) showOriginalSet.delete(m.id);
        else showOriginalSet.add(m.id);
        render(true);
      });
      main.appendChild(trBtn);
    }

    if (m.autoReply) {
      const tag = document.createElement('div');
      tag.className = 'msg-tag';
      tag.textContent = S.autoReply;
      main.appendChild(tag);
    }

    const meta = document.createElement('div');
    meta.className = 'msg-meta';
    const time = document.createElement('span');
    time.textContent = clockTime(m.createdAt);
    meta.appendChild(time);

    if (mine) {
      const state = document.createElement('span');
      state.className = 'state-pill ' + (m.readAt ? 'read' : 'unread');
      state.innerHTML = m.readAt ? `${ICONS.check}<span>${S.read}</span>` : `<span>${S.unread}</span>`;
      meta.appendChild(state);
    }
    const actions = document.createElement('div');
    actions.className = 'msg-actions';
    const dots = document.createElement('button');
    dots.type = 'button';
    dots.className = 'btn-dots';
    dots.setAttribute('aria-label', S.msgActions);
    dots.innerHTML = ICONS.more;
    dots.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMenu(main, m);
    });
    actions.appendChild(dots);

    main.appendChild(meta);
    meta.appendChild(actions);

    wrap.appendChild(av);
    wrap.appendChild(main);
    return wrap;
  }

  function buildMenu(m) {
    const menu = document.createElement('div');
    menu.className = 'pop-menu';

    const canRecall =
      m.sender === role && m.status === 'active' && Date.now() - m.createdAt <= recallWindow * 1000;

    if (canRecall) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = S.recall;
      b.addEventListener('click', async (e) => {
        e.stopPropagation();
        closeMenus();
        if (!confirm(S.recallConfirm)) return;
        try {
          await api(`/api/messages/${m.id}/recall`, { method: 'POST' });
          patchLocal(m.id, { status: 'recalled', body: '', bodyTr: '', fileKey: '', updatedAt: Date.now() });
          render(true);
          toast(S.recalledToast);
        } catch (err) {
          toast(err.message);
        }
      });
      menu.appendChild(b);
    }

    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'danger';
    del.textContent = S.del;
    del.addEventListener('click', async (e) => {
      e.stopPropagation();
      closeMenus();
      try {
        await api(`/api/messages/${m.id}/delete`, { method: 'POST' });
        messages = messages.filter((x) => x.id !== m.id);
        lastSig = '';
        render(true);
      } catch (err) {
        toast(err.message);
      }
    });
    menu.appendChild(del);

    return menu;
  }

  function toggleMenu(container, m) {
    const existing = container.querySelector('.pop-menu');
    closeMenus();
    if (existing) return;
    const menu = buildMenu(m);
    container.appendChild(menu);

    const menuRect = menu.getBoundingClientRect();
    const visible = scroll.getBoundingClientRect();
    if (menuRect.bottom > visible.bottom - 8) menu.classList.add('up');
  }

  function closeMenus() {
    root.querySelectorAll('.pop-menu').forEach((n) => n.remove());
  }

  root.addEventListener('click', (e) => {
    if (!e.target.closest('.msg-actions') && !e.target.closest('.pop-menu')) closeMenus();
  });

  function isNearBottom() {
    return scroll.scrollHeight - scroll.scrollTop - scroll.clientHeight < 90;
  }

  scroll.addEventListener('scroll', () => {
    stick = isNearBottom();
  });

  function toBottom() {
    scroll.scrollTop = scroll.scrollHeight;
  }

  function render(force = false) {
    const sig =
      messages.map((m) => `${m.id}:${m.updatedAt}:${m.readAt}:${m.status}`).join('|') +
      `#${convId}#e${endedAt}`;
    if (!force && sig === lastSig) return;
    lastSig = sig;

    const wasStick = stick;
    list.innerHTML = '';

    if (!messages.length) {
      list.appendChild(emptyNode());
      return;
    }

    let prevTs = 0;
    for (const m of messages) {
      if (needDaySep(prevTs, m.createdAt)) {
        const sep = document.createElement('div');
        sep.className = 'day-sep';
        sep.textContent = dayLabel(m.createdAt, S);
        list.appendChild(sep);
      }
      prevTs = m.createdAt;
      list.appendChild(messageNode(m));
    }

    // 会话已结束：在最后一条（结束语）下面加一条提示；有人再发言后自动消失
    const lastTs = messages.length ? messages[messages.length - 1].createdAt : 0;
    if (endedAt && lastTs <= endedAt) {
      const end = document.createElement('div');
      end.className = 'chat-ended';
      const title = document.createElement('span');
      title.textContent = S.endedTitle;
      const tip = document.createElement('small');
      tip.textContent = role === 'visitor' ? S.endedVisitor : S.endedAgent;
      end.append(title, tip);
      list.appendChild(end);
    }

    if (wasStick || force) {
      toBottom();
      requestAnimationFrame(toBottom);
    }
  }
  function patchLocal(id, patch) {
    const idx = messages.findIndex((m) => m.id === id);
    if (idx >= 0) messages[idx] = { ...messages[idx], ...patch };
    lastSig = '';
  }

  function pushMessages(items) {
    let changed = false;
    for (const m of items) {
      if (messages.some((x) => x.id === m.id)) continue;
      messages.push(m);
      changed = true;
    }
    if (changed) {
      messages.sort((a, b) => a.id - b.id);
      lastId = Math.max(lastId, ...messages.map((m) => m.id));
      lastSig = '';
    }
    return changed;
  }

  function mergeMessages(items) {
    let changed = false;
    for (const m of items) {
      const idx = messages.findIndex((x) => x.id === m.id);
      if (idx >= 0) {
        if (
          messages[idx].updatedAt !== m.updatedAt ||
          messages[idx].readAt !== m.readAt ||
          messages[idx].bodyTr !== m.bodyTr
        ) {
          messages[idx] = m;
          changed = true;
        }
      }
    }
    if (changed) lastSig = '';
    return changed;
  }

  /* ------------------------------- 同步 ------------------------------- */
  let pulling = false;

  async function pull(initial = false) {
    if (!convId || pulling) return;
    pulling = true;
    const snapshot = convId;
    try {
      const q = new URLSearchParams({ conv: convId });
      if (!initial) {
        q.set('after', String(lastId));
        if (since > 0) q.set('since', String(since));
      }
      const data = await api(`/api/messages?${q.toString()}`);

      // 期间切换了会话，这批结果直接丢弃
      if (snapshot !== convId) return;

      let changed = false;
      if (data.messages && data.messages.length) {
        changed = pushMessages(data.messages) || changed;
        since = Math.max(since, ...data.messages.map((m) => m.updatedAt || 0));
        const incoming = data.messages.filter((m) => m.sender === 'visitor');
        if (incoming.length && onIncoming) onIncoming(incoming);
      }
      if (data.updates && data.updates.length) {
        changed = mergeMessages(data.updates) || changed;
        since = Math.max(since, ...data.updates.map((m) => m.updatedAt || 0));
      }

      if (data.conv) {
        const ea = Number(data.conv.endedAt) || 0;
        if (ea !== endedAt) {
          endedAt = ea;
          changed = true;
        }
      }

      if (changed) {
        render();
        if (onChange) onChange();
      }
      if (onMeta && data.conv) onMeta(data.conv);

      if (data.conv && data.conv.unread > 0 && document.visibilityState === 'visible') {
        await markRead();
      }
    } finally {
      pulling = false;
    }
  }

  async function markRead() {
    if (!convId) return;
    try {
      await api('/api/read', { method: 'POST', body: { conv: convId } });
    } catch {
      /* 忽略 */
    }
  }

  function schedule() {
    stopPolling();
    const delay = document.visibilityState === 'visible' ? POLL_VISIBLE : POLL_HIDDEN;
    timer = setTimeout(async () => {
      try {
        await pull();
      } catch {
        /* 断网时下一轮自动重试 */
      }
      schedule();
    }, delay);
  }

  function stopPolling() {
    if (timer) clearTimeout(timer);
    timer = null;
  }

  document.addEventListener('visibilitychange', () => {
    if (!convId) return;
    if (document.visibilityState === 'visible') pull().catch(() => {});
    schedule();
  });

  /* ------------------------------- 输入 ------------------------------- */
  function resize() {
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`;
    sendBtn.disabled = !textarea.value.trim() || sending;
  }

  textarea.addEventListener('input', resize);
  textarea.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      sendText();
    }
  });

  sendBtn.addEventListener('click', sendText);

  function buildEmojiPanel() {
    const frag = document.createDocumentFragment();
    for (const emoji of EMOJI_LIST) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'emoji-item';
      b.textContent = emoji;
      b.addEventListener('click', (e) => {
        e.preventDefault();
        insertAtCursor(emoji);
      });
      frag.appendChild(b);
    }
    emojiPanel.appendChild(frag);
  }
  buildEmojiPanel();

  emojiBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    emojiPanel.hidden = !emojiPanel.hidden;
    if (!emojiPanel.hidden) textarea.focus();
  });

  composer.addEventListener('click', (e) => {
    if (!e.target.closest('.emoji-panel') && !e.target.closest('[data-act="emoji"]')) {
      emojiPanel.hidden = true;
    }
  });

  function insertAtCursor(text) {
    const start = textarea.selectionStart ?? textarea.value.length;
    const end = textarea.selectionEnd ?? textarea.value.length;
    textarea.value = textarea.value.slice(0, start) + text + textarea.value.slice(end);
    const pos = start + text.length;
    try {
      textarea.setSelectionRange(pos, pos);
    } catch {}
    textarea.focus();
    resize();
  }

  async function sendText() {
    const text = textarea.value.trim();
    if (!text || sending || !convId) return;
    sending = true;
    sendBtn.disabled = true;
    emojiPanel.hidden = true;
    try {
      const res = await api('/api/messages', {
        method: 'POST',
        body: { conv: convId, type: 'text', body: text },
      });
      textarea.value = '';
      resize();
      if (res.message) {
        pushMessages([res.message]);
        render(true);
      } else {
        await pull();
      }
    } catch (err) {
      toast(err.message);
    } finally {
      sending = false;
      resize();
    }
  }

  pickBtn.addEventListener('click', () => fileInput.click());

  fileInput.addEventListener('change', async () => {
    const file = fileInput.files && fileInput.files[0];
    fileInput.value = '';
    if (!file || !convId) return;
    if (!file.type.startsWith('image/')) {
      toast(S.chooseImage);
      return;
    }
    pickBtn.disabled = true;
    const oldTitle = pickBtn.title;
    pickBtn.title = S.uploading;
    try {
      const up = await upload(file);
      const res = await api('/api/messages', {
        method: 'POST',
        body: { conv: convId, type: 'image', fileKey: up.key, fileSize: up.size },
      });
      if (res.message) {
        pushMessages([res.message]);
        render(true);
      } else {
        await pull();
      }
    } catch (err) {
      toast(err.message);
    } finally {
      pickBtn.disabled = false;
      pickBtn.title = oldTitle;
    }
  });

  /* ------------------------------- 对外 ------------------------------- */
  function setConv(id) {
    if (convId === id) return;
    convId = id;
    messages = [];
    lastId = 0;
    since = 0;
    endedAt = 0;
    lastSig = '';
    emojiPanel.hidden = true;
    textarea.value = '';
    resize();
    render(true);
    if (id) {
      pull(true).catch((e) => toast(e.message));
      schedule();
    } else {
      stopPolling();
    }
  }

  function refresh() {
    return pull(true);
  }

  // 头像变了（客服在设置里上传/清除头像、或访客端刷新到新头像）时，就地更新已渲染消息上的头像，不用整页刷新
  function paintAvatar(av, url, name) {
    av.textContent = '';
    av.innerHTML = '';
    if (url) {
      const img = document.createElement('img');
      img.className = 'avatar-img';
      img.src = url;
      img.alt = name || '';
      img.onerror = () => {
        av.textContent = (name || '?').slice(0, 1);
      };
      av.appendChild(img);
    } else {
      av.textContent = (name || '?').slice(0, 1);
    }
  }

  function refreshAvatars() {
    root.querySelectorAll('.msg[data-id]').forEach((wrap) => {
      const m = messages.find((x) => String(x.id) === wrap.dataset.id);
      if (!m) return;
      const mine = m.sender === role;
      const av = wrap.querySelector('.avatar-sm');
      if (!av) return;
      const myName = selfName || (role === 'agent' ? S.agent : S.me);
      const otherName = m.senderName || (role === 'agent' ? S.visitor : S.agent);
      const displayName = mine ? myName : otherName;
      paintAvatar(av, mine ? selfAvatarUrl : peerAvatarUrl, displayName);
    });
  }

  function setSelfAvatar(url) {
    selfAvatarUrl = url || '';
    refreshAvatars();
  }

  function setPeerAvatar(url) {
    peerAvatarUrl = url || '';
    refreshAvatars();
  }

  function destroy() {
    stopPolling();
    closeMenus();
  }

  if (convId) {
    render(true);
    pull(true).catch(() => {});
    schedule();
  } else {
    render(true);
  }

  return { setConv, refresh, destroy, setSelfAvatar, setPeerAvatar };
}
