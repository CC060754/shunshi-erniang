/* ============================================================
   顺时而酿 · 手机端交互
   所有进度只存在于本次页面内存中：刷新 / 退出即重置，不做持久化。
   ============================================================ */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------------- 数据 ---------------- */

  var TONES = [
    { id: 'water',   name: '浸米', full: '浸米 · 水滴声',   sub: '水滴声', desc: '糯米与清泉滴落的水纹',           venue: 'xiaozhen', cx: 345, cy: 614, d: 150 },
    { id: 'steam',   name: '蒸饭', full: '蒸饭 · 蒸汽声',   sub: '蒸汽声', desc: '木甑蒸糯米与袅袅上升的蒸汽',     venue: 'wenhua',   cx: 706, cy: 660, d: 144 },
    { id: 'age',     name: '陈酿', full: '陈酿 · 陶坛轻叩声', sub: '轻叩声', desc: '红布封口老陶坛与轻叩',           venue: 'zhonghua', cx: 217, cy: 746, d: 142 },
    { id: 'press',   name: '压榨', full: '压榨 · 缓慢滴落声', sub: '滴落声', desc: '木质榨酒滴与缓慢滴落',           venue: 'qiqi',     cx: 301, cy: 1046, d: 146 },
    { id: 'ferment', name: '发酵', full: '发酵 · 咕嘟气泡声', sub: '咕嘟声', desc: '陶缸酒醅与冒起的金色气泡',       venue: 'museum',   cx: 673, cy: 1047, d: 142 }
  ];
  // 冬酿的先后：浸米 → 蒸饭 → 发酵 → 压榨 → 陈酿
  var BREW_ORDER = [0, 1, 4, 3, 2];

  var VENUE_ORDER = ['xiaozhen', 'qiqi', 'wenhua', 'museum', 'zhonghua'];
  var VENUES = {
    xiaozhen: {
      name: '黄酒小镇展示馆', area: '越城 · 东浦', tone: 0,
      addr: '越城区东浦街道 · 黄酒小镇',
      desc: '糯米与清泉相遇，滴答一声，是冬酿最初的回响。'
    },
    qiqi: {
      name: '绍兴黄酒酒器展示馆', area: '越城 · 东浦', tone: 3,
      addr: '越城区东浦街道',
      desc: '木榨轻响，酒液缓缓滴落，急不得，也快不得。'
    },
    wenhua: {
      name: '绍兴黄酒文化馆', area: '越城 · 东浦', tone: 1,
      addr: '越城区东浦街道',
      desc: '木甑蒸饭，蒸汽袅袅，饭香里藏着绍兴的冬天。'
    },
    museum: {
      name: '中国黄酒博物馆', area: '越城 · 下大路', tone: 4,
      addr: '越城区下大路 557 号',
      type: '专业性主题博物馆 · 绍兴黄酒酿制技艺传承基地（省级非遗体验基地）',
      booking: '可打卡，需购票预约',
      phone: '0575-85397288',
      hours: '09:00–17:00（16:30 停止入园）',
      desc: '陶缸里的酒醅咕嘟作响，金色的气泡，是时间在呼吸。',
      extraMap: true
    },
    zhonghua: {
      name: '中华黄酒博物馆', area: '柯桥 · 湖塘', tone: 2,
      addr: '柯桥区湖塘街道杨绍路 2579 号',
      desc: '红布封口的老陶坛，轻轻一叩，回声醇厚悠长。'
    }
  };

  var STAGES = [
    { name: '浸米',     from: 1,  to: 5,  color: '#6f9a87', soft: '#dcebe2' },
    { name: '蒸饭',     from: 6,  to: 10, color: '#c3934d', soft: '#f3e4c8' },
    { name: '落缸制曲', from: 11, to: 15, color: '#5f8f86', soft: '#d9e8e3' },
    { name: '发酵',     from: 16, to: 20, color: '#ab7a49', soft: '#ecdcc6' },
    { name: '压榨煎酒', from: 21, to: 25, color: '#7b9870', soft: '#e1ead9' },
    { name: '封坛',     from: 26, to: 30, color: '#a7773e', soft: '#efdfc7' }
  ];

  var DAY_WORDS = [
    '洗米浸水', '米香清雅', '浸足入味', '米粒饱满', '沥干备用',
    '上甑蒸饭', '蒸汽袅袅', '饭粒透亮', '摊凉散热', '饭香四溢',
    '入缸拌匀', '拌曲均匀', '落缸制曲', '酒醅初响', '静待发酵',
    '细听瓮声', '气泡轻涌', '酒香渐起', '开耙散热', '静候时光',
    '上榨压滤', '缓缓滴沥', '酒液清亮', '入锅煎酒', '文火慢煮',
    '封存醇香', '陶坛洗净', '灌装封坛', '冬酿礼成', '启坛迎春'
  ];

  var SAMPLE_ENTRIES = {
    1: '今日浸米。清水漫过米粒，米香清雅，静候浸透。',
    2: '浸米第二日。米粒慢慢饱满，像把一整季的秋天都喝足了。',
    3: '浸足入味，水色微白。不急，时间会给答案。',
    4: '米已浸透，指尖一捻便碎。沥干，等一灶热气。',
    5: '上甑蒸饭。灶火升起来，屋里很快有了暖意。',
    6: '木甑里蒸汽袅袅，糯米粒粒透亮，饭香四溢。',
    7: '摊凉散热，把温度交给手感。恰到好处时，便可落缸。',
    8: '拌曲、入缸、轻轻拌匀，让米与曲慢慢相识。',
    9: '开耙。酒醅送来第一缕甜香，冬天开始有了盼头。',
    10: '酒醅初响，细听瓮中，有极小的呼吸声。',
    11: '气泡轻涌，咕嘟作响。发酵的日子里，每天都有新动静。',
    12: '开耙散热，酒香渐起，静待时光把甜酿成醇。'
  };

  var INSPIRATIONS = [
    '今日落缸，听酒醅轻响，像冬雨落在青瓦上。',
    '蒸汽散尽，饭香满屋，这是冬酿最踏实的一刻。',
    '米已浸透，水也清亮，把时间交给粮食与酒曲。',
    '开耙时酒香扑面，才知三十日冬酿，急不得。',
    '舀一勺鉴湖水，愿这一坛冬酿，封存今年的好光景。',
    '隔着陶坛轻叩一声，听见绍兴的冬天。',
    '压榨缓缓，酒液清亮，好事都值得等。',
    '落缸、拌匀，让糯米与酒曲在陶缸里慢慢相识。'
  ];

  var QUIZ = [
    {
      q: '绍兴黄酒冬酿的第一道工序是什么？',
      options: ['浸米', '封坛', '煎酒'],
      answer: 0,
      explain: '先把糯米浸足，米粒饱满，才谈得上后面的蒸饭与落缸。'
    },
    {
      q: '五音打卡中，哪一处点位收藏的是「蒸饭 · 蒸汽声」？',
      options: ['中国黄酒博物馆', '绍兴黄酒文化馆', '中华黄酒博物馆'],
      answer: 1,
      explain: '绍兴黄酒文化馆对应蒸饭时木甑升腾的蒸汽声。'
    },
    {
      q: '「陈酿 · 陶坛轻叩声」来自哪一座博物馆？',
      options: ['中华黄酒博物馆', '中国黄酒博物馆', '黄酒小镇展示馆'],
      answer: 0,
      explain: '柯桥湖塘的中华黄酒博物馆，藏着红布封口的老陶坛。'
    }
  ];

  var INFO = {
    lianhualuo: {
      kicker: '冬至 · 三项非遗', tag: '柯桥 · 地方曲艺', title: '莲花落 · 柯桥',
      lead: '一曲莲花落，唱尽水乡烟火。',
      body: '莲花落是绍兴本土的说唱曲艺，一人主唱、众人帮腔，竹板轻敲，说唱相间。冬至顺时，莲花落起，是老绍兴人记忆里的乡音。'
    },
    qingci: {
      kicker: '冬至 · 三项非遗', tag: '上虞 · 千年窑火', title: '青瓷 · 上虞',
      lead: '九秋风露越窑开，夺得千峰翠色来。',
      body: '上虞是越窑青瓷的重要产地。青瓷以釉色青翠温润见长，一片瓷色里藏着江南的山水与窑火。冬至顺时，青瓷成。'
    }
  };

  var PITCHES = [
    { tone: 0, char: '宫', name: '浸米', sub: '水滴声' },
    { tone: 1, char: '商', name: '蒸饭', sub: '蒸汽声' },
    { tone: 4, char: '角', name: '发酵', sub: '咕嘟声' },
    { tone: 3, char: '徵', name: '压榨', sub: '滴落声' },
    { tone: 2, char: '羽', name: '陈酿', sub: '轻叩声' }
  ];
  var SCALE = [261.63, 293.66, 329.63, 392.0, 440.0]; // 宫 商 角 徵 羽
  var MELODY = [0, 1, 2, 3, 4, 3, 2, 1, 0];

  var INSTRUMENTS = [
    { key: 'zhong', name: '编钟', glyph: '钟', sub: '金声玉振' },
    { key: 'guqin', name: '古琴', glyph: '琴', sub: '清微淡远' },
    { key: 'dizi',  name: '竹笛', glyph: '笛', sub: '清亮悠远' },
    { key: 'pipa',  name: '琵琶', glyph: '琵', sub: '珠落玉盘' },
    { key: 'drum',  name: '陶鼓', glyph: '鼓', sub: '敦厚如瓮' },
    { key: 'xun',   name: '埙',   glyph: '埙', sub: '幽深苍茫' }
  ];

  var SCREENS = ['map', 'venues', 'museum', 'winter', 'tones', 'composer', 'diary'];

  /* ---------------- 状态（仅内存） ---------------- */

  var state = {
    screen: 'map',
    stack: [],
    guideDismissed: false,
    tones: [false, false, false, false, false],
    venues: {},
    diary: { day: 13, sealed: 12, entries: Object.assign({}, SAMPLE_ENTRIES) },
    instrument: 'zhong',
    playing: false,
    playTimers: [],
    quiz: { idx: 0, correct: 0, answered: false, selected: -1 },
    overlay: null,
    sheetVenue: null
  };

  /* ---------------- 缩放适配 ---------------- */

  var stage = $('#stage');
  function fit() {
    var w = window.innerWidth;
    var h = window.innerHeight;
    var scale = Math.min(w / 960, h / 1680);
    stage.style.transform = 'translate(-50%, -50%) scale(' + scale + ')';
  }
  window.addEventListener('resize', fit);

  /* ---------------- 轻提示 ---------------- */

  var toastTimer = null;
  function showToast(msg, ms) {
    var el = $('#toast');
    el.innerHTML = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, ms || 2200);
  }

  /* ============================================================
     声音：全部由 Web Audio 实时合成（无外部音频文件）
     ============================================================ */
  var ac = null;
  var noiseBuffer = null;
  var masterNode = null;
  var audioUnlocked = false;
  var audioHintShown = false;

  function getAC() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ac) {
      try { ac = new AC({ latencyHint: 'interactive' }); }
      catch (e) { ac = new AC(); }
    }
    if (ac.state === 'suspended') {
      try { ac.resume(); } catch (e2) {}
    }
    return ac;
  }

  // 所有声音统一经过一个增益 + 压缩器：手机扬声器也能听清，同时避免多音叠加破音
  function getMaster(ctx) {
    if (!masterNode) {
      masterNode = ctx.createGain();
      masterNode.gain.value = 1.6;
      var comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -18;
      comp.knee.value = 24;
      comp.ratio.value = 4;
      comp.attack.value = 0.004;
      comp.release.value = 0.25;
      masterNode.connect(comp);
      comp.connect(ctx.destination);
    }
    return masterNode;
  }

  // 在第一次触摸 / 点击时同步解锁音频（iOS Safari / 微信内置浏览器必需）
  function unlockAudio() {
    var ctx = getAC();
    if (!ctx) return;
    try {
      if (ctx.state === 'suspended') ctx.resume();
      if (!audioUnlocked) {
        var buf = ctx.createBuffer(1, 1, 22050);
        var src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        src.start(0);
        audioUnlocked = true;
      }
    } catch (e) {}
  }

  // 若点按后音频上下文仍未启动，给一次明确提示（只提示一次）
  function maybeAudioHint() {
    if (audioHintShown) return;
    setTimeout(function () {
      if (ac && ac.state !== 'running') {
        audioHintShown = true;
        showToast('声音还没启动：请再点一下屏幕，并确认手机静音开关已关闭、媒体音量已调高', 3600);
      }
    }, 500);
  }

  function getNoise(ctx) {
    if (!noiseBuffer || noiseBuffer.sampleRate !== ctx.sampleRate) {
      noiseBuffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 2), ctx.sampleRate);
      var data = noiseBuffer.getChannelData(0);
      for (var i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    return noiseBuffer;
  }

  function tone(ctx, dest, o) {
    var start = ctx.currentTime + (o.t || 0);
    var dur = o.dur || 0.4;
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(o.freq, start);
    if (o.slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.slideTo), start + dur);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, o.gain || 0.15), start + (o.attack || 0.008));
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(g);
    g.connect(dest);
    if (o.vibrato) {
      var lfo = ctx.createOscillator();
      var lg = ctx.createGain();
      lfo.frequency.value = o.vibHz || 5;
      lg.gain.value = o.vibrato;
      lfo.connect(lg);
      lg.connect(osc.frequency);
      lfo.start(start);
      lfo.stop(start + dur + 0.06);
    }
    osc.start(start);
    osc.stop(start + dur + 0.06);
  }

  function noise(ctx, dest, o) {
    var t = ctx.currentTime + (o.t || 0);
    var dur = o.dur || 0.4;
    var src = ctx.createBufferSource();
    src.buffer = getNoise(ctx);
    src.loop = true;
    var f = ctx.createBiquadFilter();
    f.type = o.filter || 'bandpass';
    f.Q.value = o.Q || 0.8;
    f.frequency.setValueAtTime(o.freq || 1000, t);
    if (o.slideTo) f.frequency.exponentialRampToValueAtTime(Math.max(30, o.slideTo), t + dur);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, o.gain || 0.08), t + (o.attack || 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(dest);
    src.start(t);
    src.stop(t + dur + 0.05);
  }

  /* 五种酿造音色 */
  function playTone(index) {
    var ctx = getAC();
    if (!ctx) return;
    maybeAudioHint();
    var out = getMaster(ctx);
    var id = TONES[index].id;
    if (id === 'water') {
      tone(ctx, out, { freq: 960, slideTo: 430, type: 'sine', t: 0.02, dur: 0.34, gain: 0.26, attack: 0.006 });
      tone(ctx, out, { freq: 1500, slideTo: 700, type: 'sine', t: 0.2, dur: 0.18, gain: 0.08, attack: 0.005 });
      noise(ctx, out, { t: 0.04, dur: 0.12, gain: 0.035, filter: 'highpass', freq: 2600 });
    } else if (id === 'steam') {
      noise(ctx, out, { t: 0.02, dur: 1.25, gain: 0.12, filter: 'bandpass', freq: 1900, Q: 0.6, attack: 0.25, slideTo: 1100 });
      tone(ctx, out, { freq: 520, type: 'sine', t: 0.12, dur: 1.2, gain: 0.035, attack: 0.3, vibrato: 6, vibHz: 4 });
      noise(ctx, out, { t: 0.42, dur: 0.6, gain: 0.05, filter: 'highpass', freq: 3600, attack: 0.2 });
    } else if (id === 'age') {
      tone(ctx, out, { freq: 210, slideTo: 150, type: 'sine', t: 0.02, dur: 0.24, gain: 0.3, attack: 0.004 });
      tone(ctx, out, { freq: 640, type: 'triangle', t: 0.02, dur: 0.12, gain: 0.1, attack: 0.003 });
      noise(ctx, out, { t: 0.02, dur: 0.08, gain: 0.08, filter: 'bandpass', freq: 1700, Q: 2 });
    } else if (id === 'press') {
      tone(ctx, out, { freq: 120, slideTo: 70, type: 'sine', t: 0.02, dur: 0.28, gain: 0.14, attack: 0.01 });
      [0, 0.42, 0.84].forEach(function (d, k) {
        tone(ctx, out, { freq: 780 - k * 40, slideTo: 360, type: 'sine', t: 0.12 + d, dur: 0.22, gain: 0.19 - k * 0.03, attack: 0.008 });
        noise(ctx, out, { t: 0.14 + d, dur: 0.08, gain: 0.03, filter: 'highpass', freq: 2200 });
      });
    } else if (id === 'ferment') {
      for (var k = 0; k < 7; k++) {
        tone(ctx, out, { freq: 240 + k * 22, slideTo: 330 + k * 25, type: 'sine', t: 0.03 + k * 0.16, dur: 0.12, gain: 0.14, attack: 0.008 });
      }
      noise(ctx, out, { t: 0.02, dur: 1.25, gain: 0.04, filter: 'bandpass', freq: 600, Q: 0.8, attack: 0.2 });
    }
  }

  /* 乐器音色 */
  function playInstNote(ctx, out, key, freq, t, dur) {
    if (key === 'zhong') {
      [1, 2.76, 5.4].forEach(function (m, k) {
        tone(ctx, out, { freq: freq * m, type: 'sine', t: t, dur: 1.4 - k * 0.2, gain: 0.11 / (k * 1.7 + 1), attack: 0.004 });
      });
    } else if (key === 'guqin') {
      tone(ctx, out, { freq: freq, type: 'triangle', t: t, dur: 1.05, gain: 0.15, attack: 0.004 });
      tone(ctx, out, { freq: freq * 2, type: 'sine', t: t, dur: 0.55, gain: 0.035, attack: 0.004 });
      noise(ctx, out, { t: t, dur: 0.03, gain: 0.025, filter: 'bandpass', freq: 2000, Q: 1 });
    } else if (key === 'dizi') {
      tone(ctx, out, { freq: freq, type: 'triangle', t: t, dur: dur + 0.22, gain: 0.09, attack: 0.04, vibrato: 4, vibHz: 5.5 });
      tone(ctx, out, { freq: freq * 2, type: 'sine', t: t, dur: dur + 0.16, gain: 0.025, attack: 0.05, vibrato: 4, vibHz: 5.5 });
      noise(ctx, out, { t: t, dur: dur + 0.12, gain: 0.028, filter: 'bandpass', freq: 2600, Q: 0.7, attack: 0.04 });
    } else if (key === 'pipa') {
      tone(ctx, out, { freq: freq, type: 'sawtooth', t: t, dur: 0.34, gain: 0.075, attack: 0.003 });
      tone(ctx, out, { freq: freq * 2, type: 'triangle', t: t, dur: 0.2, gain: 0.04, attack: 0.003 });
      noise(ctx, out, { t: t, dur: 0.025, gain: 0.03, filter: 'bandpass', freq: 3200, Q: 1.2 });
    } else if (key === 'drum') {
      tone(ctx, out, { freq: freq / 2, slideTo: freq / 3.4, type: 'sine', t: t, dur: 0.34, gain: 0.28, attack: 0.004 });
      noise(ctx, out, { t: t, dur: 0.07, gain: 0.07, filter: 'lowpass', freq: 520, Q: 0.6 });
    } else if (key === 'xun') {
      tone(ctx, out, { freq: freq, type: 'sine', t: t, dur: dur + 0.25, gain: 0.16, attack: 0.06, vibrato: 3, vibHz: 4.5 });
      tone(ctx, out, { freq: freq * 0.5, type: 'sine', t: t, dur: dur + 0.25, gain: 0.045, attack: 0.07 });
      noise(ctx, out, { t: t, dur: dur + 0.2, gain: 0.022, filter: 'bandpass', freq: 900, Q: 0.5, attack: 0.05 });
    }
  }

  function playSealSound() {
    var ctx = getAC();
    if (!ctx) return;
    var out = getMaster(ctx);
    tone(ctx, out, { freq: 150, slideTo: 70, type: 'sine', t: 0.01, dur: 0.3, gain: 0.24, attack: 0.005 });
    noise(ctx, out, { t: 0.02, dur: 0.11, gain: 0.08, filter: 'lowpass', freq: 380, Q: 0.6 });
  }

  /* ============================================================
     导航
     ============================================================ */
  function activeEl(name) { return $('.screen[data-screen="' + name + '"]'); }

  function closeOverlays() {
    $('#venueOverlay').classList.add('hidden');
    $('#infoOverlay').classList.add('hidden');
    state.overlay = null;
    state.sheetVenue = null;
  }

  function syncGuide() {
    $('#guideBanner').classList.toggle('hidden', state.guideDismissed);
  }

  function showScreen(name, opts) {
    opts = opts || {};
    if (SCREENS.indexOf(name) === -1) return;
    if (state.screen === name) { syncGuide(); return; }
    if (opts.push !== false && state.screen) state.stack.push(state.screen);
    state.screen = name;
    $$('.screen').forEach(function (s) { s.classList.toggle('active', s.dataset.screen === name); });
    closeOverlays();
    if (name === 'diary') renderDiary();
    if (name === 'composer') renderComposer();
    if (name === 'tones') renderTones();
    if (name === 'venues') renderVenueChecks();
    syncGuide();
    try { window.parent.postMessage({ type: 'shunshi-screen', screen: name }, '*'); } catch (e) {}
  }

  function back() {
    if (state.overlay) { closeOverlays(); return; }
    var prev = state.stack.pop();
    if (!prev) prev = state.screen === 'map' ? null : 'map';
    if (prev) showScreen(prev, { push: false });
  }

  /* ============================================================
     枫盘地图 · 收集条 / 引导
     ============================================================ */
  function collectedCount() {
    return state.tones.reduce(function (n, v) { return n + (v ? 1 : 0); }, 0);
  }
  function allTones() { return collectedCount() === 5; }
  function visitedCount() { return Object.keys(state.venues).length; }

  function renderMap() {
    var n = collectedCount();
    $$('#cbNotes .cb-note').forEach(function (el, i) { el.classList.toggle('on', !!state.tones[i]); });
    $('#cbCount').textContent = n + '/5';
    syncGuide();
  }

  function dismissGuide() {
    state.guideDismissed = true;
    syncGuide();
  }

  /* ============================================================
     场馆详情
     ============================================================ */
  function renderVenueChecks() {
    $$('.venue-hs[data-venue]').forEach(function (el) {
      el.classList.toggle('visited', !!state.venues[el.dataset.venue]);
    });
  }

  function venueSheetHTML(id) {
    var v = VENUES[id];
    var t = TONES[v.tone];
    var idx = VENUE_ORDER.indexOf(id) + 1;
    var visited = !!state.venues[id];
    var rows = [['点位地址', v.addr]];
    if (v.type) rows.push(['点位类型', v.type]);
    if (v.booking) rows.push(['能否打卡', v.booking]);
    if (v.phone) rows.push(['联系方式', v.phone]);
    if (v.hours) rows.push(['营业时间', v.hours]);
    if (!v.phone) rows.push(['开放提示', '以现场公示为准']);
    var rowsHTML = rows.map(function (r) {
      return '<div class="vs-row"><span>' + r[0] + '</span><b>' + r[1] + '</b></div>';
    }).join('');
    return '' +
      '<div class="vs-top">' +
        '<div>' +
          '<p class="vs-kicker">黄酒点位 ' + idx + ' / 5 · ' + v.area + '</p>' +
          '<h3 class="vs-name">' + v.name + '</h3>' +
        '</div>' +
        '<button class="vs-close" data-sheet-close aria-label="关闭">×</button>' +
      '</div>' +
      '<div class="vs-tags">' +
        '<span class="vs-tag">对应音色 · ' + t.full + '</span>' +
        '<span class="vs-tag ghost">' + v.area + '</span>' +
      '</div>' +
      '<p class="vs-desc">' + v.desc + '</p>' +
      '<div class="vs-meta">' + rowsHTML + '</div>' +
      '<div class="vs-actions">' +
        '<button class="vs-btn ghost" data-act="listen">♪ 听一听音色</button>' +
        '<button class="vs-btn primary' + (visited ? ' done' : '') + '" data-act="checkin">' + (visited ? '已打卡 ✓ · 再听一次' : '打卡 · 收下音色') + '</button>' +
        (v.extraMap ? '<button class="vs-btn ghost" data-act="map">查看馆区导览图 →</button>' : '') +
      '</div>' +
      '<div class="vs-note">打卡与音色收集仅在本次打开中保留 · 无需登录</div>';
  }

  function openVenue(id) {
    if (!VENUES[id]) return;
    state.sheetVenue = id;
    $('#venueSheet').innerHTML = venueSheetHTML(id);
    $('#venueOverlay').classList.remove('hidden');
    state.overlay = 'venue';
    $('#venueSheet').scrollTop = 0;
  }

  function refreshSheetCheckin() {
    if (!state.sheetVenue) return;
    var btn = $('#venueSheet [data-act="checkin"]');
    if (btn) {
      btn.classList.add('done');
      btn.textContent = '已打卡 ✓ · 再听一次';
    }
  }

  function collectTone(i, silent) {
    if (state.tones[i]) return false;
    state.tones[i] = true;
    renderTones();
    renderMap();
    renderVenueChecks();
    if (!silent) {
      showToast('收集成功 · ' + TONES[i].full, 2300);
    }
    return true;
  }

  function popToneNode(i) {
    var node = $('.tone-node[data-tone="' + i + '"]');
    if (!node) return;
    node.classList.remove('pop');
    void node.offsetWidth;
    node.classList.add('pop');
  }

  function checkInVenue(id) {
    var v = VENUES[id];
    if (!v) return;
    var wasVisited = !!state.venues[id];
    if (!wasVisited) state.venues[id] = true;
    var gained = !state.tones[v.tone];
    collectTone(v.tone, true);
    playTone(v.tone);
    refreshSheetCheckin();
    renderVenueChecks();
    if (!wasVisited) {
      var msg = '已打卡 · ' + v.name + ' · 收下「' + TONES[v.tone].full + '」';
      showToast(msg, 2600);
      if (allTones()) {
        setTimeout(function () { showToast('五音已集齐 · 去「滴酒音效打卡」合成你的进行曲', 2600); }, 1900);
      }
    } else {
      showToast('再听一次 · ' + TONES[v.tone].full, 1800);
    }
    if (gained) renderTones();
  }

  /* ============================================================
     五音打卡
     ============================================================ */
  function buildToneNodes() {
    var layer = $('#toneLayer');
    var html = TONES.map(function (t, i) {
      return '<button class="tone-node" data-tone="' + i + '" style="left:' + (t.cx - t.d / 2) + 'px;top:' + (t.cy - t.d / 2) + 'px;width:' + t.d + 'px;height:' + t.d + 'px;" ' +
        'aria-label="' + t.full + '，点击收集"><b>点击收集</b><small>' + t.name + '</small></button>';
    }).join('');
    layer.innerHTML = html;
  }

  function renderTones() {
    $$('.tone-node').forEach(function (el, i) {
      var got = !!state.tones[i];
      el.classList.toggle('collected', got);
      el.setAttribute('aria-label', TONES[i].full + (got ? '，已收集，点按重温' : '，点击收集'));
    });
    var n = collectedCount();
    $('#toneProgress').textContent = '音色 ' + n + '/5';
    $('#toneTip').textContent = n >= 5
      ? '五音已集齐 · 点下方「合成我的进行曲」'
      : '还差 ' + (5 - n) + ' 种音色 · 点按声音圆盘，或点「点位打卡」自动收集';
    $('#btnCompose').classList.toggle('ready', n >= 5);
    renderMap();
    renderVenueChecks();
  }

  function collectNextTone() {
    if (allTones()) {
      showToast('五音已集齐 · 点右下方「合成我的进行曲」', 2200);
      return;
    }
    for (var k = 0; k < BREW_ORDER.length; k++) {
      var i = BREW_ORDER[k];
      if (!state.tones[i]) {
        playTone(i);
        collectTone(i, true);
        popToneNode(i);
        showToast('打卡成功 · ' + TONES[i].full + (allTones() ? ' · 五音已集齐！' : ''), 2400);
        return;
      }
    }
  }

  function tryCompose() {
    var n = collectedCount();
    if (n < 5) {
      showToast('还差 ' + (5 - n) + ' 种音色 · 点圆盘上的声音或「点位打卡」收集', 2200);
      return;
    }
    showScreen('composer');
  }

  /* ============================================================
     黄酒酿造进行曲
     ============================================================ */
  function buildComposer() {
    $('#cpNotes').innerHTML = PITCHES.map(function (p, i) {
      return '<li class="score-note" data-pitch="' + i + '"><span class="sn-char">' + p.char + '</span><span class="sn-name">' + p.name + '</span><span class="sn-sub">' + p.sub + '</span></li>';
    }).join('');
    $('#instRow').innerHTML = INSTRUMENTS.map(function (it) {
      return '<button class="inst" role="radio" aria-checked="false" data-inst="' + it.key + '">' +
        '<span class="inst-ic">' + it.glyph + '</span><span class="inst-name">' + it.name + '</span><span class="inst-sub">' + it.sub + '</span></button>';
    }).join('');
  }

  function instrumentByKey(key) {
    for (var i = 0; i < INSTRUMENTS.length; i++) if (INSTRUMENTS[i].key === key) return INSTRUMENTS[i];
    return INSTRUMENTS[0];
  }

  function clearHighlights() {
    $$('.score-note').forEach(function (el) { el.classList.remove('active'); });
  }

  function highlightNote(pitchIdx) {
    clearHighlights();
    var el = $('.score-note[data-pitch="' + pitchIdx + '"]');
    if (el) el.classList.add('active');
  }

  function setPlayButton() {
    var btn = $('#cpPlay');
    $('#cpPlayText').textContent = state.playing ? '演奏中…' : '合成并演奏';
    btn.classList.toggle('is-playing', state.playing);
    btn.disabled = !!state.playing;
  }

  function updateComposerResult(mode) {
    var inst = instrumentByKey(state.instrument);
    var title = $('#cpResultTitle');
    var desc = $('#cpResultDesc');
    var hint = $('#cpHint');
    if (mode === 'playing') {
      title.textContent = inst.name + '版 · 演奏中…';
      desc.textContent = '五音化作宫商角徵羽，正依次响起——';
      hint.textContent = '正在演奏 · 约 5 秒';
    } else if (mode === 'done') {
      title.textContent = inst.name + '版 · 已奏响';
      desc.textContent = '五声成曲，敬这一坛顺时而酿。换一件乐器，再听一次冬酿的声音。';
      hint.textContent = '已奏响 · 点按钮再听一遍，或换一件乐器';
    } else {
      title.textContent = inst.name + '版 · 待你奏响';
      desc.textContent = '五音化作宫商角徵羽，五声成曲，敬这一坛顺时而酿。';
      hint.textContent = '点击合成，五声会依次响起';
    }
  }

  function renderComposer() {
    $$('.inst').forEach(function (el) {
      var on = el.dataset.inst === state.instrument;
      el.classList.toggle('on', on);
      el.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    clearHighlights();
    if (!state.playing) updateComposerResult('idle');
    setPlayButton();
  }

  function playMelody() {
    if (state.playing) return;
    var ctx = getAC();
    if (!ctx) { showToast('当前浏览器无法播放声音，请换一个浏览器试试', 2400); return; }
    maybeAudioHint();
    state.playing = true;
    state.playTimers.forEach(clearTimeout);
    state.playTimers = [];
    var out = getMaster(ctx);
    var startAt = ctx.currentTime + 0.12;
    var step = 0.44;
    var seq = MELODY;
    seq.forEach(function (pitchIdx, k) {
      var last = k === seq.length - 1;
      playInstNote(ctx, out, state.instrument, SCALE[pitchIdx], 0.12 + k * step, last ? 0.95 : 0.48);
      var delay = Math.max(0, (startAt + k * step - ctx.currentTime - 0.02) * 1000);
      state.playTimers.push(setTimeout(function () { highlightNote(pitchIdx); }, delay));
    });
    var total = seq.length * step + 0.95;
    state.playTimers.push(setTimeout(function () {
      state.playing = false;
      clearHighlights();
      updateComposerResult('done');
      setPlayButton();
    }, Math.max(0, (startAt + total - ctx.currentTime) * 1000)));
    updateComposerResult('playing');
    setPlayButton();
  }

  function previewInstrument(key) {
    var ctx = getAC();
    if (!ctx) return;
    maybeAudioHint();
    var out = getMaster(ctx);
    playInstNote(ctx, out, key, SCALE[3], 0.03, 0.5);
  }

  /* ============================================================
     酿酒日记（仅内存）
     ============================================================ */
  function stageFor(day) {
    for (var i = 0; i < STAGES.length; i++) {
      if (day >= STAGES[i].from && day <= STAGES[i].to) return STAGES[i];
    }
    return STAGES[STAGES.length - 1];
  }

  function buildDiaryRows() {
    var html = '';
    STAGES.forEach(function (st) {
      html += '<div class="dy-row">';
      html += '<div class="dy-stage" style="--c:' + st.color + '"><b>' + st.name + '</b><small>第 ' + st.from + '–' + st.to + ' 日</small></div>';
      for (var d = st.from; d <= st.to; d++) {
        html += '<button class="dy-day" data-day="' + d + '" style="--c:' + st.color + ';--soft:' + st.soft + '" ' +
          'aria-label="第 ' + d + ' 日 · ' + DAY_WORDS[d - 1] + '">' +
          '<span class="dd-no">' + d + '</span><span class="dd-word">' + DAY_WORDS[d - 1] + '</span></button>';
      }
      html += '</div>';
    });
    $('#dyRows').innerHTML = html;
  }

  function renderDiary() {
    var d = state.diary;
    var day = d.day;
    var sealed = d.sealed;

    // 日历格状态
    $$('.dy-day').forEach(function (el) {
      var n = Number(el.dataset.day);
      var oldMark = el.querySelector('.dd-mark');
      var oldFlag = el.querySelector('.dd-flag');
      if (oldMark) oldMark.remove();
      if (oldFlag) oldFlag.remove();
      el.classList.remove('sealed', 'current', 'future');
      if (n < day) {
        el.classList.add('sealed');
        el.insertAdjacentHTML('beforeend', '<span class="dd-mark" aria-hidden="true">✓</span>');
      } else if (n === day) {
        el.classList.add('current');
        el.insertAdjacentHTML('beforeend', '<span class="dd-flag" aria-hidden="true">今日</span>');
      } else {
        el.classList.add('future');
      }
    });

    // 头部与进度
    $('#dyTopProgress').textContent = '已封存 ' + sealed + ' / 30 日';
    var chip = $('#dyTodayChip');
    var tip = $('#dyTip');
    var sealSpan = $('#dySeal span');
    var input = $('#dyInput');
    var sealBtn = $('#dySeal');
    if (day <= 30) {
      var st = stageFor(day);
      chip.textContent = '第 ' + day + ' 日 · ' + st.name;
      chip.classList.remove('done');
      tip.textContent = '写下一句，系统会自动匹配到「' + st.name + '」阶段';
      sealSpan.innerHTML = '封存<br>今日';
      sealBtn.disabled = false;
      input.disabled = false;
      input.maxLength = 80;
      input.placeholder = '点此写下今日一句……';
    } else {
      chip.textContent = '三十日 · 冬酿礼成';
      tip.textContent = '三十日冬酿已成 · 已解锁酒标封面';
      sealSpan.innerHTML = '冬酿<br>礼成';
      sealBtn.disabled = true;
      input.disabled = true;
      input.placeholder = '三十日冬酿已成，愿这一坛酒封存今年的好光景。';
    }
    input.value = '';
    updateDiaryCount();

    // 底部小册子
    var pct = Math.min(100, Math.round(sealed / 30 * 100));
    $('#dyBookBar').style.width = pct + '%';
    $('#dyBookStatus').textContent = sealed >= 30
      ? '三十日冬酿礼成 · 已解锁新的酒标封面'
      : '已封存 ' + sealed + ' / 30 日 · 集满三十日换一枚酒标封面';
  }

  function updateDiaryCount() {
    var input = $('#dyInput');
    $('#dyCount').textContent = input.value.length + ' / 80';
  }

  var lastInspiration = -1;
  function pickInspiration() {
    var i = Math.floor(Math.random() * INSPIRATIONS.length);
    if (i === lastInspiration) i = (i + 1) % INSPIRATIONS.length;
    lastInspiration = i;
    return INSPIRATIONS[i];
  }

  function sealCurrent() {
    var d = state.diary;
    if (d.day > 30) return;
    var input = $('#dyInput');
    var val = input.value.trim();
    var autoUsed = false;
    if (!val) {
      val = pickInspiration();
      input.value = val;
      autoUsed = true;
    }
    if (val.length > 80) val = val.slice(0, 80);
    var day = d.day;
    var st = stageFor(day);
    d.entries[day] = val;
    d.sealed = Math.min(30, d.sealed + 1);
    d.day = d.day + 1;

    var stamp = $('#waxStamp');
    stamp.classList.remove('show');
    void stamp.offsetWidth;
    stamp.classList.add('show');
    playSealSound();

    renderDiary();
    showToast('第 ' + day + ' 日已封存 · ' + st.name + (autoUsed ? '（已为你取用一句灵感）' : ''), 2600);
    if (d.day > 30) {
      setTimeout(function () { showToast('三十日冬酿礼成 · 已解锁新的酒标封面', 3000); }, 2000);
    }
    try { window.parent.postMessage({ type: 'shunshi-diary', sealed: d.sealed }, '*'); } catch (e) {}
  }

  /* ============================================================
     故事回答 / 非遗小卡片
     ============================================================ */
  function openInfo(kind) {
    var info = INFO[kind];
    if (!info) return;
    $('#infoCard').innerHTML = '' +
      '<div class="ic-top">' +
        '<div><p class="ic-kicker">' + info.kicker + '</p><h3 class="ic-title">' + info.title + '</h3></div>' +
        '<button class="ic-close" data-close="info" aria-label="关闭">×</button>' +
      '</div>' +
      '<span class="ic-tag">' + info.tag + '</span>' +
      '<p class="ic-lead">' + info.lead + '</p>' +
      '<p class="ic-body">' + info.body + '</p>' +
      '<div class="ic-actions">' +
        '<button class="ic-btn" data-info-go>去看看黄酒 →</button>' +
        '<button class="ic-btn ghost" data-close="info">留在冬至地图</button>' +
      '</div>';
    $('#infoOverlay').classList.remove('hidden');
    state.overlay = 'info';
  }

  function openQuiz() {
    state.quiz = { idx: 0, correct: 0, answered: false, selected: -1 };
    renderQuiz();
    $('#infoOverlay').classList.remove('hidden');
    state.overlay = 'info';
  }

  function renderQuiz() {
    var q = state.quiz;
    var card = $('#infoCard');
    if (q.idx >= QUIZ.length) {
      var comment = q.correct === 3 ? '三题全对，冬酿知音非你莫属！' : (q.correct === 2 ? '差一点点，再逛一遍五音打卡就都记住啦。' : '冬酿的故事还长，回铜盘上再走一走吧。');
      card.innerHTML = '' +
        '<div class="ic-top">' +
          '<div><p class="ic-kicker">故事回答 · 冬酿小考</p><h3 class="ic-title">答完啦</h3></div>' +
          '<button class="ic-close" data-close="info" aria-label="关闭">×</button>' +
        '</div>' +
        '<div class="quiz-result">' +
          '<p class="qr-score">' + q.correct + ' <small>/ 3 题</small></p>' +
          '<p class="qr-comment">' + comment + '</p>' +
          '<div class="ic-actions">' +
            '<button class="ic-btn ghost" data-quiz-again>再答一次</button>' +
            '<button class="ic-btn" data-close="info">回到地图</button>' +
          '</div>' +
        '</div>';
      return;
    }
    var item = QUIZ[q.idx];
    var dots = QUIZ.map(function (_, j) {
      return '<span class="qp-dot ' + (j === q.idx ? 'on' : (j < q.idx ? 'done' : '')) + '"></span>';
    }).join('');
    var opts = item.options.map(function (text, i) {
      var cls = 'quiz-opt';
      if (q.answered) {
        if (i === item.answer) cls += ' correct';
        else if (i === q.selected) cls += ' wrong';
      }
      return '<button class="' + cls + '" data-qi="' + i + '"' + (q.answered ? ' disabled' : '') + '><i>' + 'ABC'[i] + '</i><span>' + text + '</span></button>';
    }).join('');
    var feedback = '';
    if (q.answered) {
      var good = q.selected === item.answer;
      feedback = '<div class="quiz-feedback ' + (good ? 'good' : 'bad') + '">' + (good ? '答对了！' : '再想想——') + item.explain + '</div>' +
        '<button class="ic-btn quiz-next" data-quiz-next>' + (q.idx === QUIZ.length - 1 ? '看结果 →' : '下一题 →') + '</button>';
    }
    card.innerHTML = '' +
      '<div class="ic-top">' +
        '<div><p class="ic-kicker">故事回答 · 冬酿小考</p><h3 class="ic-title">三道小题，测测冬酿知音</h3></div>' +
        '<button class="ic-close" data-close="info" aria-label="关闭">×</button>' +
      '</div>' +
      '<div class="quiz-progress">第 ' + (q.idx + 1) + ' / ' + QUIZ.length + ' 题 <span class="qp-dots">' + dots + '</span></div>' +
      '<p class="quiz-q">' + item.q + '</p>' +
      '<div class="quiz-opts">' + opts + '</div>' +
      feedback;
  }

  function showBadge(i) {
    var texts = [
      '徽章【顺时】· 秋分第 3 日、冬至第 7 日，顺时而酿。',
      '徽章【精工】· 已收集 ' + collectedCount() + '/5 种酿造音色 · 已打卡 ' + visitedCount() + '/5 处点位。',
      '徽章【坛藏】· 已封存 ' + state.diary.sealed + '/30 日酿酒日记。'
    ];
    showToast(texts[i] || '', 2800);
  }

  /* ============================================================
     事件绑定
     ============================================================ */
  // 首次触摸即解锁音频（必须在用户手势中同步创建 / 恢复 AudioContext）
  document.addEventListener('pointerdown', unlockAudio, { passive: true });
  document.addEventListener('touchstart', unlockAudio, { passive: true });

  stage.addEventListener('click', function (e) {
    unlockAudio();
    var t = e.target;
    if (!(t instanceof Element)) return;

    // 遮罩 / 关闭按钮
    if (t.classList.contains('overlay-scrim')) { closeOverlays(); return; }
    if (t.closest('.ic-close')) { closeOverlays(); return; }
    if (t.closest('[data-sheet-close]')) { closeOverlays(); return; }
    if (t.closest('[data-close="info"]')) { closeOverlays(); return; }

    // 开始体验 / 引导
    if (t.closest('#guideDismiss')) { dismissGuide(); return; }
    if (t.closest('.gb-step')) {
      dismissGuide();
      var gName = t.closest('.gb-step').dataset.goto;
      if (gName) showScreen(gName);
      return;
    }

    // 返回
    if (t.closest('[data-back]')) { back(); return; }

    // 音色圆盘
    var toneNode = t.closest('.tone-node');
    if (toneNode) {
      var ti = Number(toneNode.dataset.tone);
      var wasGot = !!state.tones[ti];
      playTone(ti);
      if (!wasGot) {
        collectTone(ti, true);
        popToneNode(ti);
        showToast('收集成功 · ' + TONES[ti].full + (allTones() ? ' · 五音已集齐！' : ''), 2400);
        if (allTones()) {
          setTimeout(function () { if (state.screen === 'tones') showToast('五音已集齐 · 点「合成我的进行曲」', 2400); }, 1900);
        }
      } else {
        showToast('再听一次 · ' + TONES[ti].full, 1700);
      }
      return;
    }

    // 故事回答选项 / 下一题 / 再来
    var opt = t.closest('.quiz-opt');
    if (opt) {
      var qi = Number(opt.dataset.qi);
      var q = state.quiz;
      if (q.answered) return;
      q.selected = qi;
      q.answered = true;
      if (qi === QUIZ[q.idx].answer) q.correct++;
      renderQuiz();
      return;
    }
    if (t.closest('[data-quiz-next]')) {
      state.quiz.idx++;
      state.quiz.answered = false;
      state.quiz.selected = -1;
      renderQuiz();
      return;
    }
    if (t.closest('[data-quiz-again]')) {
      state.quiz = { idx: 0, correct: 0, answered: false, selected: -1 };
      renderQuiz();
      return;
    }
    if (t.closest('[data-info-go]')) {
      closeOverlays();
      state.stack = [];
      showScreen('map', { push: false });
      showToast('循着酒香 · 去越城四馆看看', 1900);
      return;
    }

    // 五音页按钮
    if (t.closest('#btnNextTone')) { collectNextTone(); return; }
    if (t.closest('#btnCompose')) { tryCompose(); return; }

    // 乐器选择
    var inst = t.closest('.inst');
    if (inst) {
      if (state.playing) return;
      state.instrument = inst.dataset.inst;
      renderComposer();
      updateComposerResult('idle');
      previewInstrument(state.instrument);
      return;
    }

    // 演奏
    if (t.closest('#cpPlay')) { playMelody(); return; }

    // 场馆热区
    var vh = t.closest('[data-venue]');
    if (vh) { openVenue(vh.dataset.venue); return; }

    // 非遗小卡片
    var ich = t.closest('[data-ich]');
    if (ich) { openInfo(ich.dataset.ich); return; }

    // 故事回答
    if (t.closest('[data-open="quiz"]')) { openQuiz(); return; }

    // 徽章
    var badge = t.closest('[data-badge]');
    if (badge) { showBadge(Number(badge.dataset.badge)); return; }

    // 导航
    if (t.closest('[data-navtoast]')) {
      showToast('已为你标记步行路线 · 下大路 557 号（演示）', 2400);
      return;
    }

    // 页面跳转
    var go = t.closest('[data-goto]');
    if (go) {
      if (go.closest('#guideBanner')) dismissGuide();
      showScreen(go.dataset.goto);
      return;
    }
  });

  // 音效打卡抽屉内的按钮
  $('#venueSheet').addEventListener('click', function (e) {
    var btn = e.target.closest('button');
    if (!btn) return;
    if (btn.hasAttribute('data-sheet-close')) { closeOverlays(); return; }
    var act = btn.dataset.act;
    if (act === 'listen') {
      var v = VENUES[state.sheetVenue];
      if (!v) return;
      playTone(v.tone);
      showToast('正在试听 · ' + TONES[v.tone].full, 1800);
    } else if (act === 'checkin') {
      checkInVenue(state.sheetVenue);
    } else if (act === 'map') {
      closeOverlays();
      showScreen('museum');
    }
  });

  // 收集条
  $('#collectBar').addEventListener('click', function () { showScreen('tones'); });
  $('#collectBar').addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showScreen('tones'); }
  });

  // 日记
  $('#dyInput').addEventListener('input', updateDiaryCount);
  $('#dyInspire').addEventListener('click', function () {
    var input = $('#dyInput');
    if (input.disabled) return;
    input.value = pickInspiration();
    updateDiaryCount();
    input.focus();
    showToast('已为你抽到一枚灵感签 · 可按心意改一改', 1900);
  });
  $('#dySeal').addEventListener('click', sealCurrent);
  $('#dyRows').addEventListener('click', function (e) {
    var el = e.target.closest('.dy-day');
    if (!el) return;
    var n = Number(el.dataset.day);
    var d = state.diary;
    if (d.entries[n] && n < d.day) {
      showToast('第 ' + n + ' 日 · ' + d.entries[n], 3400);
    } else if (n === d.day) {
      var input = $('#dyInput');
      if (input && !input.disabled) input.focus();
    } else if (n > d.day) {
      showToast('第 ' + n + ' 日还未到 · 先写好今天这一句吧', 1900);
    }
  });

  // Esc：先关遮罩，再返回
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') back();
  });

  // 与桌面展示页通信
  window.addEventListener('message', function (e) {
    var msg = e.data;
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'shunshi-goto' && typeof msg.screen === 'string' && SCREENS.indexOf(msg.screen) !== -1) {
      closeOverlays();
      state.stack = [];
      showScreen(msg.screen, { push: false });
      if (msg.dismissGuide) dismissGuide();
    }
    if (msg.type === 'shunshi-dismiss-guide') dismissGuide();
  });

  /* ---------------- 初始化 ---------------- */
  buildToneNodes();
  buildComposer();
  buildDiaryRows();
  renderTones();
  renderVenueChecks();
  renderDiary();
  renderComposer();
  setPlayButton();
  fit();
  syncGuide();
  try { window.parent.postMessage({ type: 'shunshi-screen', screen: 'map' }, '*'); } catch (e2) {}
  try { window.parent.postMessage({ type: 'shunshi-ready' }, '*'); } catch (e3) {}

})();
