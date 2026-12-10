/* ═══════════════════════════════════════════════════════════════════════
   마케팅 지니 — 앞문(app.js)

   이 파일에는 로드맵 문안·채점 기준·프롬프트 원문·검수 규칙이 없습니다.
   화면 이름(mode)과 입력만 서버로 보내고, 서버(서울 Edge Function
   `marketing`)가 만든 HTML 조각을 그립니다.
   배포 때 window.MARKETING_CFG.url 만 실제 함수 주소로 바꾸면 됩니다.
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var CFG = window.MARKETING_CFG || { url: '/functions/v1/marketing' };
  var PASS_KEY = 'mk_pass_until';

  var SUBS = {
    basic: [
      { key: 'map', label: '1단계 지도', hint: '4단계와 두 연결고리', modes: ['flow', 'pillars'] },
      { key: 'roadmap', label: '6일 로드맵', hint: '하루 30분, 엿새면 한 바퀴', modes: ['roadmap', 'ai'] },
      { key: 'channel', label: '채널별 역할', hint: '채널마다 다른 문', modes: ['channels'] },
      { key: 'discover', label: '2단계 소재 발굴', hint: '일곱 원천에서 뽑기', modes: ['sources', 'discoverForm'] },
      { key: 'auto', label: '생활 자동화', hint: '내 리듬에 맞춘 루틴', modes: ['automationForm'] },
      { key: 'safety', label: '안전벨트', hint: '올리기 전 3초 점검', modes: ['safety', 'hooks', 'thumb'] },
      { key: 'check', label: '진단 · 프롬프트', hint: '점수보다 실행 전략', modes: ['checkForm', 'basics'] }
    ],
    pro: [
      { key: 'gen', label: '초안 생성기', hint: '업종·소재를 넣으면 초안', modes: ['genForm'] },
      { key: 'prompts', label: '지시문 40선', hint: '대괄호만 채우면 끝', modes: ['promptList'] },
      { key: 'week', label: '3단계 피드백', hint: '기록 · 재활용 · 리뉴얼', modes: ['renew', 'multi'] },
      { key: 'funnel', label: '유입 길목', hint: '조회가 문의가 되는 길', modes: ['funnel'] },
      { key: 'money', label: '수익화 세팅', hint: '유입 → 신뢰 → 결제', modes: ['money'] },
      { key: 'audit', label: '심의 검수', hint: '발행 전 마지막 확인', modes: ['auditForm'] }
    ]
  };

  var state = {
    lv: 'basic',
    sub: 'map',
    token: '',
    expires: 0,
    answers: {},
    autoFocus: '',
    busy: false,
    expired: false   /* 체험이 끝나 다시 잠긴 순간인지 */
  };

  /* 심화편 안내 — 잠금 화면에서 무엇이 열리는지만 알려 줍니다(내용은 서버에만) */
  var GATE_ITEMS = [
    ['초안 생성기', '업종·소재를 넣으면 채널별 초안 6종과 후킹 3안'],
    ['지시문 40선', '여섯 영역 40개, 대괄호만 채우면 끝나는 실행기'],
    ['3단계 피드백', '성과 기록 · 원소스 멀티유즈 · 리뉴얼 4걸음'],
    ['유입 길목', '조회가 문의가 되는 3초 동선 5칸과 점검 10개'],
    ['수익화 세팅', '유입 → 신뢰 → 상품 → 결제 4단과 가격 3층'],
    ['심의 검수', '발행 전 위험 표현 마지막 확인']
  ];

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ── 통신 ───────────────────────────────────────────────── */
  function api(mode, payload) {
    var body = Object.assign({ mode: mode }, payload || {});
    if (state.token) body.token = state.token;
    return fetch(CFG.url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body)
    }).then(function (res) {
      return res.json().then(function (j) {
        if (!res.ok || j.ok === false) {
          var msg = (j && j.error && j.error.message) || '불러오지 못했습니다.';
          throw new Error(msg);
        }
        return j;
      });
    });
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove('on'); }, 1900);
  }

  function errorBox(e) {
    return '<div class="empty"><strong>잠시 불러오지 못했습니다.</strong><p>'
      + esc(e && e.message ? e.message : '연결을 확인해 주세요.') + '</p></div>';
  }

  /* ── 등급 ───────────────────────────────────────────────── */
  function readPass() {
    try {
      var v = sessionStorage.getItem(PASS_KEY);
      if (!v) return;
      var exp = Number(v);
      if (exp && exp > Date.now()) { state.expires = exp; state.token = sessionStorage.getItem(PASS_KEY + '_t') || ''; }
      else { sessionStorage.removeItem(PASS_KEY); sessionStorage.removeItem(PASS_KEY + '_t'); }
    } catch (e) { /* 저장소를 막아 둔 브라우저면 그냥 맛보기로 */ }
  }

  function savePass(token, seconds) {
    state.token = token;
    state.expires = Date.now() + seconds * 1000;
    try {
      sessionStorage.setItem(PASS_KEY, String(state.expires));
      sessionStorage.setItem(PASS_KEY + '_t', token);
    } catch (e) { /* 무시 */ }
  }

  function clearPass() {
    state.token = '';
    state.expires = 0;
    try { sessionStorage.removeItem(PASS_KEY); sessionStorage.removeItem(PASS_KEY + '_t'); } catch (e) { /* 무시 */ }
  }

  function isPro() { return !!state.token && state.expires > Date.now(); }

  function paintTier() {
    var chip = $('#tierChip');
    var btn = $('#tierBtn');
    if (isPro()) {
      var left = Math.max(0, Math.round((state.expires - Date.now()) / 1000));
      var m = Math.floor(left / 60), s = left % 60;
      chip.textContent = '프로 체험 ' + m + ':' + (s < 10 ? '0' + s : s);
      chip.classList.add('is-pro');
      btn.textContent = '체험 끝내기';
      btn.disabled = false;
    } else {
      chip.textContent = '기초편 무료';
      chip.classList.remove('is-pro');
      btn.textContent = '프로 체험 10분';
      btn.disabled = false;
    }
  }

  function tick() {
    if (!isPro()) {
      if (state.expires) { state.expired = true; clearPass(); paintTier(); loadView(); }
      return;
    }
    paintTier();
  }

  function unlock() {
    if (isPro()) { clearPass(); paintTier(); loadView(true); toast('체험을 끝냈습니다. 기초편 무료로 돌아왔습니다.'); return; }
    var btn = $('#tierBtn');
    var gateBtn = $('#gateTrial');
    if (btn) btn.disabled = true;
    if (gateBtn) { gateBtn.disabled = true; gateBtn.textContent = '여는 중입니다…'; }
    api('unlock', { op: 'demo' }).then(function (res) {
      state.expired = false;
      savePass(res.token, res.expiresIn || 600);
      paintTier();
      loadView(true);
      toast('10분 동안 심화편이 전부 열립니다.');
    }).catch(function (e) {
      toast(e.message || '체험을 열지 못했습니다.');
      if (gateBtn) { gateBtn.disabled = false; gateBtn.textContent = '프로 체험 10분 시작'; }
    }).then(function () { if (btn) btn.disabled = false; });
  }

  /* 프로 코드 — 서버가 코드를 확인하고 통과하면 토큰을 줍니다 */
  function redeemCode(code) {
    var v = String(code || '').trim();
    if (!v) { toast('프로 코드를 넣어 주세요.'); var el = $('#gateCode'); if (el) el.focus(); return; }
    var btn = $('#gateCodeBtn');
    if (btn) { btn.disabled = true; btn.textContent = '확인 중…'; }
    api('unlock', { op: 'code', code: v }).then(function (res) {
      state.expired = false;
      savePass(res.token, res.expiresIn || 600);
      paintTier();
      loadView(true);
      toast(res.message || '심화편을 열었습니다.');
    }).catch(function (e) {
      toast(e.message || '프로 코드를 확인하지 못했습니다.');
    }).then(function () {
      if (btn) { btn.disabled = false; btn.textContent = '열기'; }
    });
  }

  /* ── 잠금 화면 ───────────────────────────────────────────── */
  function gateHtml() {
    var items = GATE_ITEMS.map(function (it) {
      return '<li><b>' + esc(it[0]) + '</b><span>' + esc(it[1]) + '</span></li>';
    }).join('');
    return '<div class="gate">'
      + '<div class="gate-card">'
      + '<p class="gate-badge"><span aria-hidden="true">🔒</span> 심화편 · 프로</p>'
      + '<h2>심화편은 프로입니다</h2>'
      + (state.expired
        ? '<p class="gate-lead gate-lead-warn">체험 10분이 끝나 다시 잠겼습니다. 기초편은 그대로 쓰실 수 있습니다.</p>'
        : '<p class="gate-lead">기초편만으로도 한 바퀴는 돌 수 있습니다. 심화편은 그 위에 얹는 도구입니다.</p>')
      + '<ul class="gate-list">' + items + '</ul>'
      + '<button type="button" class="btn-primary gate-trial" id="gateTrial">프로 체험 10분 시작</button>'
      + '<p class="gate-fine">10분 동안 심화편이 전부 열립니다. 끝나면 화면이 스스로 다시 잠깁니다.</p>'
      + '<form class="gate-code" id="gateCodeForm" novalidate>'
      + '<label for="gateCode">프로 코드가 있으면</label>'
      + '<div class="gate-code-row">'
      + '<input id="gateCode" name="code" type="text" inputmode="text" autocomplete="off" spellcheck="false" placeholder="프로 코드를 넣어 주세요">'
      + '<button type="submit" class="btn-ghost" id="gateCodeBtn">열기</button>'
      + '</div>'
      + '</form>'
      + '<button type="button" class="btn-link gate-back" id="gateBack">기초편으로 돌아가기</button>'
      + '</div></div>';
  }

  /* ── 탭 ─────────────────────────────────────────────────── */
  function paintSubnav() {
    var list = SUBS[state.lv];
    var box = $('#subnav');
    box.setAttribute('aria-label', state.lv === 'basic' ? '기초편 화면' : '심화편 화면');
    box.innerHTML = list.map(function (s) {
      return '<button type="button" class="sn' + (s.key === state.sub ? ' is-active' : '') + '"'
        + ' role="tab" aria-selected="' + (s.key === state.sub ? 'true' : 'false') + '"'
        + ' data-sub="' + esc(s.key) + '">' + esc(s.label) + '</button>';
    }).join('');
    var cur = list.filter(function (s) { return s.key === state.sub; })[0] || list[0];
    $('#tabHint').textContent = cur ? cur.hint : '';
  }

  function paintTabs() {
    $$('.tab').forEach(function (t) {
      var on = t.getAttribute('data-lv') === state.lv;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }

  function setLevel(lv, sub) {
    if (lv !== 'basic' && lv !== 'pro') lv = 'basic';
    if (lv === 'pro' && isPro()) state.expired = false;
    state.lv = lv;
    var list = SUBS[lv];
    state.sub = sub && list.some(function (s) { return s.key === sub; }) ? sub : list[0].key;
    paintTabs();
    paintSubnav();
    loadView();
    writeHash();
  }

  function writeHash() {
    try { history.replaceState(null, '', '#' + state.lv + '/' + state.sub); } catch (e) { /* 무시 */ }
  }

  function readHash() {
    var h = String(location.hash || '').replace(/^#/, '');
    var p = h.split('/');
    if (!p[0]) return false;
    if (p[0] !== 'basic' && p[0] !== 'pro') return false;
    setLevel(p[0], p[1]);
    return true;
  }

  /* 무료 사용자가 #pro/… 주소로 들어와도 첫 화면은 언제나 기초편입니다 */
  function startFromUrl() {
    var h = String(location.hash || '').replace(/^#/, '');
    var p = h.split('/');
    if (p[0] !== 'basic' && p[0] !== 'pro') return false;
    if (p[0] === 'pro' && !isPro()) {
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* 무시 */ }
      return false;
    }
    setLevel(p[0], p[1]);
    return true;
  }

  /* ── 화면 ───────────────────────────────────────────────── */
  var seq = 0;

  function loadView(keepScroll) {
    /* 잠긴 심화편은 내용을 부르지 않고 잠금 화면만 그립니다 */
    if (state.lv === 'pro' && !isPro()) {
      var gate = $('#view');
      gate.innerHTML = gateHtml();
      if (!keepScroll) window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }
    var list = SUBS[state.lv];
    var cur = list.filter(function (s) { return s.key === state.sub; })[0] || list[0];
    var view = $('#view');
    var my = ++seq;
    var y = window.scrollY;
    view.innerHTML = '<div class="loading"><span class="spin" aria-hidden="true"></span> 불러오는 중입니다…</div>';
    if (!keepScroll) window.scrollTo({ top: 0, behavior: 'auto' });

    var jobs = cur.modes.map(function (m) {
      var payload = (m === 'automationForm' && state.autoFocus) ? { focus: state.autoFocus } : null;
      return api(m, payload).then(function (r) { return r.html; });
    });

    Promise.all(jobs).then(function (parts) {
      if (my !== seq) return;
      view.innerHTML = parts.join('');
      afterRender();
      if (keepScroll) window.scrollTo({ top: y, behavior: 'auto' });
    }).catch(function (e) {
      if (my !== seq) return;
      view.innerHTML = errorBox(e);
    });
  }

  /* 자가진단 상태가 화면 교체 뒤에도 남도록 */
  function afterRender() {
    var form = $('#ckForm');
    if (form) restoreAnswers(form);
    paintMulti();
    paintFunnel();
  }

  function currentSub() {
    return SUBS[state.lv].filter(function (s) { return s.key === state.sub; })[0];
  }

  /* ── 자가진단 ───────────────────────────────────────────── */
  function restoreAnswers(form) {
    $$('.ck-q', form).forEach(function (q) {
      var id = q.getAttribute('data-q');
      var v = state.answers[id];
      if (v === undefined) return;
      $$('.ck-opt', q).forEach(function (b) {
        b.setAttribute('aria-checked', String(Number(b.getAttribute('data-v')) === Number(v)));
      });
    });
    updateCount();
  }

  function updateCount() {
    var n = Object.keys(state.answers).filter(function (k) {
      return state.answers[k] !== undefined && state.answers[k] !== null;
    }).length;
    var el = $('#ckCount');
    if (el) el.textContent = n + ' / 12 답함';
    var btn = $('#ckSubmit');
    if (btn) btn.disabled = n < 12;
  }

  function pickAnswer(qEl, v) {
    var id = qEl.getAttribute('data-q');
    state.answers[id] = Number(v);
    $$('.ck-opt', qEl).forEach(function (b) {
      b.setAttribute('aria-checked', String(Number(b.getAttribute('data-v')) === Number(v)));
    });
    updateCount();
  }

  function submitCheck() {
    var btn = $('#ckSubmit');
    if (btn && btn.disabled) return;
    var view = $('#view');
    view.innerHTML = '<div class="loading"><span class="spin" aria-hidden="true"></span> 전략을 짜는 중입니다…</div>';
    api('checkGrade', { answers: state.answers }).then(function (r) {
      view.innerHTML = r.html;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }).catch(function (e) { view.innerHTML = errorBox(e); });
  }

  function resetCheck() {
    state.answers = {};
    loadView();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  /* ── 복사 ───────────────────────────────────────────────── */
  function copyFrom(sel) {
    var el = typeof sel === 'string' ? $(sel) : sel;
    if (!el) return;
    var text = ('value' in el && el.tagName === 'TEXTAREA') ? el.value : el.textContent;
    copyText(text || '');
  }

  function copyText(text) {
    if (!text) { toast('복사할 내용이 없습니다.'); return; }
    var done = function () { toast('복사했습니다.'); };
    var fail = function () {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { toast('복사하지 못했습니다. 직접 선택해 주세요.'); }
      document.body.removeChild(ta);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(fail);
    } else fail();
  }

  /* ── 지시문 ─────────────────────────────────────────────── */
  var sheet = $('#sheet');
  var sheetBody = $('#sheetBody');

  function openPrompt(no) {
    sheetBody.innerHTML = '<div class="loading"><span class="spin" aria-hidden="true"></span> 여는 중입니다…</div>';
    if (!sheet.open) sheet.showModal();
    api('prompt', { no: no }).then(function (r) {
      sheetBody.innerHTML = r.html;
      $('.sheet-title').textContent = '지시문 실행기';
      sheetBody.scrollTop = 0;
    }).catch(function (e) {
      sheetBody.innerHTML = errorBox(e);
    });
  }

  function closeSheet() {
    if (sheet.open) sheet.close();
  }

  function fillPrompt() {
    var raw = $('#pdRaw');
    var out = $('#pdOut');
    if (!raw || !out) return;
    var text = raw.value;
    var inputs = $$('.slot input', sheetBody);
    var empty = 0;
    inputs.forEach(function (inp) {
      var label = inp.getAttribute('data-label');
      var val = inp.value.trim();
      if (!val) { empty++; return; }
      var token = '[' + label + ']';
      while (text.indexOf(token) >= 0) text = text.replace(token, val);
    });
    out.value = text;
    copyText(text);
    if (empty) toast('빈 칸 ' + empty + '개는 대괄호 그대로 두었습니다. 채운 문장을 복사했습니다.');
  }

  /* ── 생성기 ─────────────────────────────────────────────── */
  function submitGen(ev) {
    ev.preventDefault();
    var topic = ($('#genTopic') || {}).value || '';
    if (topic.trim().length < 2) {
      toast('소재를 한 줄 적어 주세요.');
      var t = $('#genTopic');
      if (t) t.focus();
      return;
    }
    var out = $('#genOut');
    var btn = $('#genSubmit');
    out.innerHTML = '<div class="loading"><span class="spin" aria-hidden="true"></span> 초안을 만드는 중입니다…</div>';
    if (btn) btn.disabled = true;
    api('generate', {
      industry: ($('#genIndustry') || {}).value || 'local',
      topic: topic,
      channel: ($('#genChannel') || {}).value || 'blog',
      scene: ($('#genScene') || {}).value || ''
    }).then(function (r) {
      out.innerHTML = r.html;
      out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }).catch(function (e) {
      out.innerHTML = errorBox(e);
    }).then(function () { if (btn) btn.disabled = false; });
  }

  /* ── 소재 발굴 ──────────────────────────────────────────── */
  function submitDiscover(ev) {
    ev.preventDefault();
    var out = $('#discOut');
    var btn = $('#discSubmit');
    out.innerHTML = '<div class="loading"><span class="spin" aria-hidden="true"></span> 소재를 고르는 중입니다…</div>';
    if (btn) btn.disabled = true;
    api('discover', {
      industry: ($('#discIndustry') || {}).value || 'local',
      intro: ($('#discIntro') || {}).value || '',
      focus: ($('#discFocus') || {}).value || '',
      goal: ($('#discGoal') || {}).value || '문의'
    }).then(function (r) {
      out.innerHTML = r.html;
      state.autoFocus = ($('#discFocus') || {}).value || '';
      out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }).catch(function (e) {
      out.innerHTML = errorBox(e);
    }).then(function () { if (btn) btn.disabled = false; });
  }

  /* ── 생활 자동화 ────────────────────────────────────────── */
  function pickedTools() {
    return $$('[name="autoTool"]:checked').map(function (b) { return b.value; });
  }

  function submitAutomation(ev) {
    ev.preventDefault();
    var timeEl = $('[name="autoTime"]:checked');
    var out = $('#autoOut');
    var btn = $('#autoSubmit');
    var focus = ($('#autoFocus') || {}).value || '';
    if (!focus.trim()) {
      var f = $('#autoFocus');
      if (f) f.focus();
      toast('굴릴 소재를 한 줄 적어 주세요.');
      return;
    }
    var tools = pickedTools();
    if (!tools.length) { toast('가진 도구를 하나 이상 골라 주세요. 없으면 ‘아직 없음’을 고르십시오.'); return; }
    out.innerHTML = '<div class="loading"><span class="spin" aria-hidden="true"></span> 내 리듬에 맞춰 배치하는 중입니다…</div>';
    if (btn) btn.disabled = true;
    state.autoFocus = focus;
    api('automation', {
      industry: ($('#autoIndustry') || {}).value || 'local',
      time: timeEl ? timeEl.value : 'daily10',
      tools: tools,
      focus: focus
    }).then(function (r) {
      out.innerHTML = r.html;
      out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }).catch(function (e) {
      out.innerHTML = errorBox(e);
    }).then(function () { if (btn) btn.disabled = false; });
  }

  /* ── 검수 ───────────────────────────────────────────────── */
  function submitAudit(ev) {
    ev.preventDefault();
    var text = ($('#auditText') || {}).value || '';
    if (text.trim().length < 5) { toast('검수할 글을 넣어 주세요.'); return; }
    var out = $('#auditOut');
    out.innerHTML = '<div class="loading"><span class="spin" aria-hidden="true"></span> 한 줄씩 보고 있습니다…</div>';
    api('audit', { text: text, industry: ($('#auditIndustry') || {}).value || 'medical' }).then(function (r) {
      out.innerHTML = r.html;
      out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }).catch(function (e) { out.innerHTML = errorBox(e); });
  }

  /* ── 멀티유즈 ───────────────────────────────────────────── */
  function paintMulti() {
    var boxes = $$('[data-multi]');
    if (!boxes.length) return;
    var n = boxes.filter(function (b) { return b.checked; }).length;
    var c = $('#multiCount');
    if (c) c.textContent = String(n);
    boxes.forEach(function (b) {
      var row = b.closest('.multi-i');
      if (row) row.classList.toggle('done', b.checked);
    });
  }

  /* ── 유입 길목 ──────────────────────────────────────────── */
  function paintFunnel() {
    var boxes = $$('[data-funnel]');
    if (!boxes.length) return;
    var n = boxes.filter(function (b) { return b.checked; }).length;
    var c = $('#fnCount');
    if (c) c.textContent = String(n);
    var left = $('#fnLeft');
    if (left) left.textContent = n >= 10 ? '길목이 다 이어져 있습니다. 이제 숫자를 보십시오.' : '아직 ' + (10 - n) + '곳이 비어 있습니다';
    boxes.forEach(function (b) {
      var row = b.closest('.fn-check-item');
      if (row) row.classList.toggle('done', b.checked);
    });
  }

  /* ── 사건 위임 ──────────────────────────────────────────── */
  function bind() {
    document.addEventListener('click', function (ev) {
      var t = ev.target;

      var lvBtn = t.closest('.tab');
      if (lvBtn) { setLevel(lvBtn.getAttribute('data-lv')); return; }

      var subBtn = t.closest('[data-sub]');
      if (subBtn) { setLevel(state.lv, subBtn.getAttribute('data-sub')); return; }

      if (t.closest('#tierBtn')) { unlock(); return; }

      var cp = t.closest('[data-copy]');
      if (cp) { copyFrom(cp.getAttribute('data-copy')); return; }

      if (t.closest('#copy-all')) { copyFrom('#genPlain'); return; }

      var wantPrompt = t.closest('[data-open-prompt]');
      if (wantPrompt) {
        var no = wantPrompt.getAttribute('data-open-prompt');
        if (!isPro()) {
          setLevel('pro', 'prompts');
          toast('심화편은 프로입니다. 10분 체험으로 열어 볼 수 있습니다.');
          return;
        }
        if (state.lv !== 'pro') setLevel('pro', 'prompts');
        openPrompt(no);
        return;
      }

      if (t.closest('#gateTrial')) { unlock(); return; }
      if (t.closest('#gateBack')) { setLevel('basic'); return; }

      var pl = t.closest('[data-prompt]');
      if (pl) { openPrompt(pl.getAttribute('data-prompt')); return; }

      if (t.closest('.btn-unlock')) { unlock(); return; }

      var opt = t.closest('.ck-opt');
      if (opt) { pickAnswer(opt.closest('.ck-q'), opt.getAttribute('data-v')); return; }

      var go = t.closest('.btn-goto');
      if (go) { setLevel(go.getAttribute('data-golv'), go.getAttribute('data-gosub')); return; }

      var autoBtn = t.closest('.btn-auto');
      if (autoBtn) {
        state.autoFocus = autoBtn.getAttribute('data-focus') || '';
        setLevel('basic', 'auto');
        return;
      }

      if (t.closest('#ckSubmit')) { submitCheck(); return; }
      if (t.closest('#ckRetry')) { resetCheck(); return; }

      if (t.closest('#pdFill')) { fillPrompt(); return; }

      if (t.closest('#multiReset')) {
        $$('[data-multi]').forEach(function (b) { b.checked = false; });
        paintMulti();
        return;
      }

      if (t === sheet) { closeSheet(); return; }
      if (t.closest('#sheetClose')) { closeSheet(); return; }
    });

    document.addEventListener('submit', function (ev) {
      if (ev.target && ev.target.id === 'gateCodeForm') { ev.preventDefault(); redeemCode(($('#gateCode') || {}).value); return; }
      if (ev.target && ev.target.id === 'discForm') { submitDiscover(ev); return; }
      if (ev.target && ev.target.id === 'autoForm') { submitAutomation(ev); return; }
      if (ev.target && ev.target.id === 'genForm') { submitGen(ev); return; }
      if (ev.target && ev.target.id === 'auditForm') { submitAudit(ev); return; }
      if (ev.target && ev.target.id === 'ckForm') { ev.preventDefault(); submitCheck(); }
    });

    document.addEventListener('change', function (ev) {
      if (ev.target && ev.target.hasAttribute && ev.target.hasAttribute('data-multi')) paintMulti();
      if (ev.target && ev.target.hasAttribute && ev.target.hasAttribute('data-funnel')) paintFunnel();
    });

    sheet.addEventListener('close', function () { $('.sheet-title').textContent = '지시문'; });

    window.addEventListener('hashchange', function () { readHash(); });
  }

  /* ── 시작 ───────────────────────────────────────────────── */
  function init() {
    readPass();
    paintTabs();
    paintSubnav();
    paintTier();
    bind();
    if (!startFromUrl()) loadView();
    setInterval(tick, 1000);

    /* 살아있는 함수인지 한 번 확인해 서버 판·등급을 맞춥니다 */
    api('meta').then(function (m) {
      if (m.tier === 'pro' && !isPro()) { /* 서버가 모르는 토큰 — 그대로 맛보기 */ }
      else if (m.tier !== 'pro' && isPro()) { clearPass(); paintTier(); }
    }).catch(function () { /* 화면 불러오기에서 다시 알려 줍니다 */ });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
