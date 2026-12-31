/* ============================================================
   顺时而酿 · 桌面展示页交互
   ============================================================ */
(function () {
  'use strict';

  var frame = document.getElementById('appFrame');
  var phone = document.getElementById('phone');
  var startBtn = document.getElementById('startBtn');
  var pendingScreen = null;

  function groupOf(screen) {
    if (screen === 'tones' || screen === 'composer') return 'tones';
    if (screen === 'diary') return 'diary';
    return 'map';
  }

  function setActive(screen) {
    var group = groupOf(screen);
    var items = document.querySelectorAll('.module-item');
    for (var i = 0; i < items.length; i++) {
      items[i].classList.toggle('on', items[i].getAttribute('data-screen-target') === group);
    }
  }

  function sendToPhone(screen, opts) {
    if (!frame || !frame.contentWindow) return;
    var msg = { type: 'shunshi-goto', screen: screen };
    if (opts && opts.dismissGuide) msg.dismissGuide = true;
    frame.contentWindow.postMessage(msg, '*');
  }

  function chooseScreen(screen, fromCard) {
    pendingScreen = screen;
    sendToPhone(screen, { dismissGuide: true });
    setActive(screen);
    if (fromCard) {
      var hero = document.getElementById('experience');
      if (hero) hero.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  // 所有切换入口：左侧模块索引 + 三张玩法卡片的链接
  var targets = document.querySelectorAll('[data-screen-target]');
  for (var i = 0; i < targets.length; i++) {
    targets[i].addEventListener('click', function () {
      var screen = this.getAttribute('data-screen-target');
      chooseScreen(screen, !!this.closest('.play-card'));
    });
  }

  // 「开始体验」：让手机轻轻跳一下，并进入手机画面
  if (startBtn) {
    startBtn.addEventListener('click', function () {
      chooseScreen('map', false);
      if (phone) {
        phone.classList.remove('calling');
        void phone.offsetWidth;
        phone.classList.add('calling');
        setTimeout(function () { phone.classList.remove('calling'); }, 1800);
      }
      if (frame) {
        try { frame.focus(); } catch (e) {}
      }
      if (phone && phone.scrollIntoView) {
        phone.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }

  // 手机端会告诉我们它现在停在哪一屏
  window.addEventListener('message', function (e) {
    var d = e.data;
    if (!d || typeof d !== 'object') return;
    if (d.type === 'shunshi-screen' && typeof d.screen === 'string') {
      setActive(d.screen);
    }
  });

  // 如果 iframe 还没加载完就已经切过屏，加载完成后再补发一次
  if (frame) {
    frame.addEventListener('load', function () {
      if (pendingScreen) {
        var s = pendingScreen;
        pendingScreen = null;
        setTimeout(function () {
          sendToPhone(s, { dismissGuide: true });
          setActive(s);
        }, 300);
      }
    });
  }

  setActive('map');
})();
