/* מכבסת יהוד – 2027 */
(function () {
  if (typeof window.trackEvent !== 'function') window.trackEvent = function () {};

  // mobile menu
  var btn = document.querySelector('.menu-btn'), nav = document.getElementById('nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'סגירת תפריט' : 'פתיחת תפריט');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
    });
  }

  // price calculator
  var calc = document.getElementById('calc');
  if (!calc) return;
  var FREE = 140;
  var opts = calc.querySelectorAll('[data-price]');
  var qtyEl = calc.querySelector('output[data-qty]'), totalEl = calc.querySelector('output[data-total]');
  var unitEl = calc.querySelector('[data-unit]'), noteEl = calc.querySelector('[data-note]');
  var first = calc.querySelector('[aria-pressed="true"]') || opts[0];
  var price = +first.dataset.price, qty = +first.dataset.qty;
  var orderEl = calc.querySelector('[data-order]'), WA = 'https://wa.me/972504556003?text=';
  function render() {
    var total = price * qty;
    var sel = calc.querySelector('[aria-pressed="true"]');
    if (orderEl && sel) orderEl.href = WA + encodeURIComponent('היי באבלס! אני רוצה לתאם איסוף: ' + sel.textContent + ' – ' + qty + ' ' + unitEl.textContent + ' (מחיר משוער ₪' + total + ')');
    qtyEl.textContent = qty;
    totalEl.textContent = '₪' + total;
    noteEl.textContent = total >= FREE ? 'כולל איסוף והחזרה חינם (עד 3 ק״מ)' : 'עוד ₪' + (FREE - total) + ' לאיסוף חינם';
  }
  opts.forEach(function (b) {
    b.addEventListener('click', function () {
      opts.forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      price = +b.dataset.price; qty = +b.dataset.qty; unitEl.textContent = b.dataset.unit;
      render(); trackEvent('click', 'calculator', b.textContent);
    });
  });
  calc.querySelectorAll('[data-step]').forEach(function (b) {
    b.addEventListener('click', function () { qty = Math.max(1, qty + (+b.dataset.step)); render(); });
  });
  render();
})();
// cookie consent (Google Consent Mode v2: analytics only after "yes")
(function () {
  var box = document.querySelector('.cookie');
  if (!box) return;
  function get() { try { return localStorage.getItem('abcd_consent'); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem('abcd_consent', v); } catch (e) {} }
  if (!get()) box.hidden = false;
  box.querySelectorAll('[data-consent]').forEach(function (b) {
    b.addEventListener('click', function () {
      var yes = b.dataset.consent === 'yes';
      set(yes ? 'yes' : 'no');
      if (window.gtag) gtag('consent', 'update', { analytics_storage: yes ? 'granted' : 'denied' });
      box.hidden = true;
    });
  });
  document.querySelectorAll('[data-cookie-settings]').forEach(function (b) {
    b.addEventListener('click', function () { box.hidden = false; var f = box.querySelector('button'); if (f) f.focus(); });
  });
})();
