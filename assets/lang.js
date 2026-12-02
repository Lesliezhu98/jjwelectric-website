/* JJW language runtime for product / news detail pages.
   Requires window.JJW_ZH (English -> Chinese dictionary) defined before this file. */
(function () {
  var STORE = 'jjw_lang';
  var dict = window.JJW_ZH || {};
  var titleOrig = null;
  var isZh = false;

  function norm(s) { return String(s).replace(/\s+/g, ' ').trim(); }
  function readLang() {
    try { return localStorage.getItem(STORE) === 'zh' ? 'zh' : 'en'; } catch (e) { return 'en'; }
  }
  function saveLang(l) {
    try { localStorage.setItem(STORE, l); } catch (e) {}
  }

  function textNodes() {
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    var out = [], n;
    while ((n = walker.nextNode())) {
      var p = n.parentNode;
      if (!p || /^(SCRIPT|STYLE|CODE|NOSCRIPT)$/i.test(p.tagName)) continue;
      if (!norm(n.nodeValue)) continue;
      out.push(n);
    }
    return out;
  }

  function applyDict() {
    var nodes = textNodes();
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i], raw = node.nodeValue, key = norm(raw);
      var exact = (raw !== key) && Object.prototype.hasOwnProperty.call(dict, raw);
      if (exact) {
        if (node.__jjwOrig === undefined) node.__jjwOrig = raw;
        node.nodeValue = dict[raw];
      } else if (Object.prototype.hasOwnProperty.call(dict, key)) {
        if (node.__jjwOrig === undefined) node.__jjwOrig = raw;
        var lead = raw.match(/^\s*/)[0];
        var tail = raw.match(/\s*$/)[0];
        node.nodeValue = lead + dict[key] + tail;
      }
    }
  }

  function revertDict() {
    var nodes = textNodes();
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      if (node.__jjwOrig !== undefined) {
        node.nodeValue = node.__jjwOrig;
        node.__jjwOrig = undefined;
      }
    }
  }

  function applyTitle(l) {
    if (titleOrig === null) titleOrig = document.title;
    if (l === 'zh' && dict.__title__) {
      document.title = dict.__title__;
    } else if (l === 'en') {
      document.title = titleOrig;
    }
  }

  function label(l) {
    var sw = document.querySelector('.lang-switch');
    if (sw) sw.textContent = l === 'zh' ? '中文 / EN' : 'EN / 中文';
  }

  function apply(l) {
    isZh = (l === 'zh');
    if (isZh) { applyDict(); } else { revertDict(); }
    document.documentElement.lang = isZh ? 'zh-CN' : 'en';
    if (document.body) document.body.classList.toggle('lang-zh', isZh);
    applyTitle(l);
    label(l);
  }

  function toggle() {
    var next = isZh ? 'en' : 'zh';
    saveLang(next);
    apply(next);
  }
  window.jjwToggleLang = toggle;

  function ensureSwitch() {
    var nav = document.querySelector('.nav-container');
    if (!nav || nav.querySelector('.lang-switch')) return;
    var el = document.createElement('span');
    el.className = 'lang-switch';
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');
    el.setAttribute('aria-label', 'Switch language / 切换语言');
    el.textContent = 'EN / 中文';
    el.addEventListener('click', toggle);
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });
    nav.appendChild(el);
  }

  function init() {
    ensureSwitch();
    apply(readLang());
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
