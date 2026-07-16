import { NextRequest, NextResponse } from "next/server";

/**
 * Talaria gömülebilir CHATBOX launcher — takı sitesine tek satırla eklenir:
 *   <script src="https://talaria.studio/embed.js"
 *           data-merchant="demo" data-position="right"
 *           data-label="Hayalindeki takıyı tasarla" data-accent="#D4AF37" async></script>
 *
 * Sağ/sol altta floating baloncuk enjekte eder; tıklayınca kayan panelde Talaria
 * stüdyosunu (iframe) açar. Özellikler: marka rengi (data-accent / merchant accent),
 * karşılama balonu, bildirim rozeti, mobil tam ekran, window.Talaria API (open/close/toggle),
 * ?talaria=open ile otomatik açılış, chatbox_open analytics, iframe→parent postMessage
 * (talaria:close). Domain allowlist ön-kontrolü + frame-ancestors CSP (middleware.ts).
 */
export async function GET(req: NextRequest) {
  const origin = req.nextUrl.origin;
  const js = `(function () {
  var scripts = document.querySelectorAll('script[data-merchant]');
  var script = null;
  for (var i = 0; i < scripts.length; i++) {
    if ((scripts[i].src || '').indexOf('/embed.js') !== -1) { script = scripts[i]; break; }
  }
  if (!script) return;
  if (document.getElementById('talaria-widget')) return; // tek örnek

  var merchant = script.getAttribute('data-merchant');
  if (!merchant) { console.error('[Talaria] data-merchant eksik'); return; }
  var position = script.getAttribute('data-position') === 'left' ? 'left' : 'right';
  var label = script.getAttribute('data-label') || 'Hayalindeki takıyı tasarla';
  var accentAttr = script.getAttribute('data-accent');
  var logoAttr = script.getAttribute('data-logo');
  var base = ${JSON.stringify(origin)};
  var host = window.location.hostname;

  fetch(base + '/api/embed-config?merchant=' + encodeURIComponent(merchant) + '&host=' + encodeURIComponent(host))
    .then(function (r) { return r.json(); })
    .then(function (cfg) {
      if (!cfg.ok || !cfg.allowed) { console.warn('[Talaria] Bu domain widget icin yetkili degil:', host); return; }
      var brand = cfg.branding || {};
      build({
        iframePath: cfg.iframePath,
        accent: accentAttr || brand.accent || '#D4AF37',
        logo: logoAttr || brand.logoUrl || '',
        bg: brand.bg || '#090A0F'
      });
    })
    .catch(function (e) { console.error('[Talaria] yuklenemedi', e); });

  function css(el, s) { for (var k in s) el.style[k] = s[k]; }
  function diamond(fill) {
    return '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">'
      + '<path d="M6 3h12l3 5-9 13L3 8l3-5z" stroke="' + fill + '" stroke-width="1.5" stroke-linejoin="round"/>'
      + '<path d="M3 8h18M9 3 7 8l5 13 5-13-2-5" stroke="' + fill + '" stroke-width="1.1" stroke-linejoin="round"/></svg>';
  }
  function contrastInk(hex) {
    var h = hex.replace('#', '');
    var r = parseInt(h.substring(0, 2), 16), g = parseInt(h.substring(2, 4), 16), b = parseInt(h.substring(4, 6), 16);
    var lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return lum > 0.6 ? '#090A0F' : '#F5F3EC';
  }
  function track(type) {
    try {
      fetch(base + '/api/track', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true,
        body: JSON.stringify({ merchantId: merchant, type: type })
      });
    } catch (e) {}
  }

  function build(opts) {
    var iframePath = opts.iframePath, accent = opts.accent, logo = opts.logo, brandBg = opts.bg;
    var side = position;
    var ink = contrastInk(accent);
    function iconHtml(isOpen) {
      if (isOpen) return '&#10005;';
      if (logo) return '<img src="' + logo + '" alt="" style="width:34px;height:34px;object-fit:contain;border-radius:8px;">';
      return diamond(ink);
    }
    var seenKey = 'talaria_seen_' + merchant;
    var seen = false;
    try { seen = window.localStorage.getItem(seenKey) === '1'; } catch (e) {}

    var launcherWrap = document.createElement('div');
    launcherWrap.id = 'talaria-widget';
    css(launcherWrap, { position: 'fixed', bottom: '20px', zIndex: '2147483000' });
    launcherWrap.style[side] = '20px';

    var panel = document.createElement('div');
    css(panel, {
      position: 'fixed', bottom: '92px', width: '400px', height: '640px',
      maxWidth: 'calc(100vw - 40px)', maxHeight: 'calc(100vh - 120px)',
      background: brandBg, borderRadius: '18px', overflow: 'hidden', zIndex: '2147483000',
      boxShadow: '0 24px 60px rgba(0,0,0,.5), 0 0 0 1px ' + accent + '55',
      transform: 'translateY(16px) scale(.98)', opacity: '0', pointerEvents: 'none',
      transition: 'opacity .22s ease, transform .22s ease'
    });
    panel.style[side] = '20px';

    var iframe = document.createElement('iframe');
    iframe.title = 'Talaria — Tasarim Studyosu';
    iframe.setAttribute('allow', 'clipboard-write');
    css(iframe, { width: '100%', height: '100%', border: '0', display: 'block', background: brandBg });
    panel.appendChild(iframe);

    var close = document.createElement('button');
    close.setAttribute('aria-label', 'Kapat');
    close.innerHTML = '&#10005;';
    css(close, {
      position: 'absolute', top: '10px', right: '12px', width: '30px', height: '30px',
      borderRadius: '999px', border: '0', cursor: 'pointer', color: '#F5F3EC',
      background: 'rgba(19,21,32,.85)', fontSize: '15px', padding: '0'
    });
    panel.appendChild(close);

    var launcher = document.createElement('button');
    launcher.setAttribute('aria-label', 'Talaria tasarim studyosunu ac');
    css(launcher, {
      position: 'relative', width: '60px', height: '60px', borderRadius: '999px', border: '0',
      cursor: 'pointer', background: accent, color: ink, boxShadow: '0 8px 24px ' + accent + '66',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0',
      transition: 'transform .15s ease', overflow: 'hidden'
    });
    launcher.innerHTML = iconHtml(false);
    launcher.onmouseenter = function () { launcher.style.transform = 'scale(1.06)'; };
    launcher.onmouseleave = function () { launcher.style.transform = 'scale(1)'; };

    // Bildirim rozeti (daha önce açılmadıysa)
    var badge = document.createElement('span');
    css(badge, {
      position: 'absolute', top: '-2px', right: '-2px', minWidth: '18px', height: '18px',
      borderRadius: '999px', background: '#e0483d', color: '#fff', fontSize: '11px',
      fontFamily: 'system-ui, sans-serif', lineHeight: '18px', textAlign: 'center',
      boxShadow: '0 0 0 2px #090A0F', display: seen ? 'none' : 'block'
    });
    badge.textContent = '1';
    launcher.appendChild(badge);

    var teaser = document.createElement('div');
    css(teaser, {
      position: 'absolute', bottom: '10px', maxWidth: '220px', width: 'max-content',
      background: '#131520', color: '#F5F3EC', padding: '10px 14px', borderRadius: '14px',
      boxShadow: '0 8px 24px rgba(0,0,0,.4), 0 0 0 1px ' + accent + '40',
      fontFamily: 'ui-sans-serif, system-ui, -apple-system, sans-serif', fontSize: '13px',
      lineHeight: '1.35', opacity: '0', pointerEvents: 'none', transition: 'opacity .3s ease',
      whiteSpace: 'normal'
    });
    teaser.style[side] = '74px';
    teaser.textContent = label;

    var open = false, loaded = false;
    function responsive() {
      if (window.innerWidth < 480) {
        css(panel, { width: '100vw', height: '100dvh', maxWidth: '100vw', maxHeight: '100dvh', bottom: '0', borderRadius: '0' });
        panel.style[side] = '0';
      } else {
        css(panel, { width: '400px', height: '640px', maxWidth: 'calc(100vw - 40px)', maxHeight: 'calc(100vh - 120px)', bottom: '92px', borderRadius: '18px' });
        panel.style[side] = '20px';
      }
    }
    function setOpen(v) {
      open = v;
      if (v && !loaded) { iframe.src = base + iframePath; loaded = true; track('chatbox_open'); }
      if (v) {
        badge.style.display = 'none';
        try { window.localStorage.setItem(seenKey, '1'); } catch (e) {}
      }
      responsive();
      css(panel, v
        ? { opacity: '1', transform: 'translateY(0) scale(1)', pointerEvents: 'auto' }
        : { opacity: '0', transform: 'translateY(16px) scale(.98)', pointerEvents: 'none' });
      launcher.innerHTML = '';
      launcher.appendChild(badge);
      launcher.insertAdjacentHTML('beforeend', iconHtml(v));
      css(launcher, { fontSize: v ? '20px' : '' });
      if (v) teaser.style.opacity = '0';
    }

    launcher.onclick = function () { setOpen(!open); };
    close.onclick = function () { setOpen(false); };
    window.addEventListener('resize', function () { if (open) responsive(); });
    window.addEventListener('message', function (ev) {
      if (ev.origin !== base) return;
      var t = ev.data && ev.data.type;
      if (t === 'talaria:close') setOpen(false);
    });

    // Karşılama balonu (kapalıyken)
    setTimeout(function () { if (!open) teaser.style.opacity = '1'; }, 1200);
    setTimeout(function () { teaser.style.opacity = '0'; }, 8000);

    launcherWrap.appendChild(teaser);
    launcherWrap.appendChild(launcher);
    document.body.appendChild(panel);
    document.body.appendChild(launcherWrap);
    responsive();

    // Public API — merchant kendi butonundan açabilir: Talaria.open()
    window.Talaria = {
      open: function () { setOpen(true); },
      close: function () { setOpen(false); },
      toggle: function () { setOpen(!open); }
    };

    // Deep-link: ?talaria=open → otomatik aç
    try {
      if (new URLSearchParams(window.location.search).get('talaria') === 'open') setOpen(true);
    } catch (e) {}
  }
})();`;

  return new NextResponse(js, {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
