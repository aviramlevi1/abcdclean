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

  // hide the floating Bubbles button while the footer is on screen
  (function () {
    var fab = document.querySelector('.bubble-fab'), ftr = document.querySelector('.ftr');
    if (!fab || !ftr || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (es) { fab.classList.toggle('fab-off', es[0].isIntersecting); }, { threshold: 0.05 }).observe(ftr);
  })();
  // price calculator (multi-service, per-item, prices from the price list)
  var calc = document.getElementById('calc');
  if (!calc) return;
  // [name, price, unit, from?]  from = 'מ־' for a starting price
  var CAT = {
    wash: { t: 'כביסה', u: 'ק״ג', add: 'הוספת סוג כביסה', min: 6, items: [
      ['כביסה רגילה', 14, 'ק״ג'], ['כביסה אקספרס (24 שעות)', 14, 'ק״ג'], ['כביסת ילדים / תינוקות', 14, 'ק״ג']],
      def: [[0, 6]], fine: 'מינימום 6 ק״ג. כולל ייבוש וקיפול. אקספרס ללא תוספת מחיר.' },
    iron: { t: 'גיהוץ', add: 'הוספת פריט', groups: ['גיהוץ בלבד', 'כביסה + גיהוץ'], items: [
      ['חולצה / מכנס – גיהוץ', 9, 'יח׳', 0, 0], ['שמלה – גיהוץ', 16, 'יח׳', 0, 0], ['חצאית – גיהוץ', 9, 'יח׳', 0, 0],
      ['מעיל – גיהוץ', 22, 'יח׳', 0, 0], ['ז׳קט – גיהוץ', 18, 'יח׳', 0, 0], ['חליפה – גיהוץ', 35, 'יח׳', 0, 0],
      ['מפה קטנה – גיהוץ', 20, 'יח׳', 0, 0], ['מפה גדולה – גיהוץ', 30, 'יח׳', 0, 0],
      ['סדין / ציפה / זוג ציפיות – גיהוץ', 12, 'יח׳', 0, 0], ['ציפית בודדת – גיהוץ', 6, 'יח׳', 0, 0],
      ['חולצה / מכנס – כביסה + גיהוץ', 18, 'יח׳', 0, 1], ['שמלה – כביסה + גיהוץ', 28, 'יח׳', 0, 1],
      ['חצאית – כביסה + גיהוץ', 24, 'יח׳', 0, 1], ['מעיל – כביסה + גיהוץ', 35, 'יח׳', 0, 1],
      ['ז׳קט – כביסה + גיהוץ', 35, 'יח׳', 0, 1], ['חליפה – כביסה + גיהוץ', 55, 'יח׳', 0, 1],
      ['מפה קטנה – כביסה + גיהוץ', 32, 'יח׳', 0, 1], ['מפה גדולה – כביסה + גיהוץ', 45, 'יח׳', 0, 1],
      ['סדין / ציפה / זוג ציפיות – כביסה + גיהוץ', 22, 'יח׳', 0, 1]],
      def: [[0, 5]], fine: 'מפה קטנה: עד 80×80 ס״מ.' },
    dry: { t: 'ניקוי יבש', add: 'הוספת פריט', items: [
      ['חולצה / מכנס', 45, 'יח׳'], ['שמלה רגילה', 60, 'יח׳'], ['שמלת ערב (ללא תוספות)', 100, 'יח׳'],
      ['שמלת ערב עם פייטים / נצנצים', 120, 'יח׳'], ['מעיל קצר', 65, 'יח׳'], ['מעיל ארוך', 70, 'יח׳'],
      ['ז׳קט', 55, 'יח׳'], ['חליפה מלאה (ז׳קט + מכנס)', 100, 'יח׳'], ['עניבה', 25, 'יח׳'], ['כובע', 35, 'יח׳'],
      ['מעיל פוך / נוצות', 80, 'יח׳'], ['שמלת כלה', 300, 'יח׳', 1]],
      def: [[0, 2]], promo: 'שמלת כלה שנייה (לא מהודרת) ב־₪200*',
      fine: 'כולל גיהוץ. שמלת כלה מ־₪300, המחיר הסופי לפי השמלה. * המחיר המוזל על הזולה מבין כל שתי שמלות כלה.' },
    bed: { t: 'מצעים ושמיכות', add: 'הוספת פריט', items: [
      ['סדין יחיד / זוגי', 18, 'יח׳'], ['ציפה / כרית', 12, 'יח׳'], ['שמיכה רגילה (יחיד)', 80, 'יח׳'],
      ['שמיכה רגילה (זוגית)', 100, 'יח׳'], ['שמיכת פוך / נוצות (יחיד)', 110, 'יח׳'], ['שמיכת פוך / נוצות (זוגית)', 110, 'יח׳'],
      ['כרית שינה', 50, 'יח׳'], ['כרית פוך', 65, 'יח׳']],
      def: [[0, 4]], promo: '3 שמיכות פוך – השלישית ב־50% הנחה*',
      fine: '* ההנחה ניתנת על הזולה מבין כל שלוש שמיכות פוך, באותה הזמנה.' },
    carpet: { t: 'שטיחים', add: 'הוספת שטיח', each: 'שטיח', items: [
      ['שטיח רגיל', 80, 'מ״ר'], ['עבודת יד / צמר / פרסי', 130, 'מ״ר'], ['קילים / עור / משי / מעצב', 160, 'מ״ר'], ['שטיח מיוחד', 160, 'מ״ר']],
      def: [[0, 4]], promo: 'שטיח שני ב־20% הנחה*',
      fine: 'כל שורה היא שטיח אחד, לפי מ״ר. * ההנחה ניתנת על הזול מבין כל שני שטיחים. משלוח שטיחים: ₪50 לכל כיוון (₪75 באזורים מרוחקים), בנוסף למינימום האזור.' },
    curtain: { t: 'וילונות', add: 'הוספת פריט', items: [
      ['וילון רגיל / כבד / שקוף', 80, 'מטר'], ['וילון מיוחד (פשתן, בד מיוחד, אטום דו־צבעי, ניילון, מעל 2.5 מ׳ גובה)', 100, 'מטר'],
      ['סט וילונות (2 פנלים)', 180, 'סטים', 1], ['תריס בד', 55, 'יח׳']],
      def: [[0, 2]], min: 2, fine: 'מטר = 6 סיכות תלייה. כביסה + גיהוץ, מוחזרים מוכנים לתלייה. מינימום 2 מטר בהזמנה. וילון מיוחד: פשתן, בד מיוחד, אטום דו־צבעי, ניילון או גובה מעל 2.5 מטר – תוספת ₪20 למטר (₪100 למטר). סט וילונות ₪180–₪280 לפי גודל.' },
    sew: { t: 'תפירה ותיקונים', add: 'הוספת תיקון', items: [
      ['מכפלת (ללא גיהוץ)', 30, 'יח׳'], ['מכפלת (כולל גיהוץ)', 40, 'יח׳'], ['החלפת ריצ׳רץ׳', 35, 'יח׳', 1],
      ['תיקון קרע', 25, 'יח׳', 1], ['הצרת מכנס (מותן)', 50, 'יח׳'], ['הצרת ז׳קט (מותן)', 65, 'יח׳'],
      ['הארכה / קיצור שרוול', 45, 'יח׳'], ['תיקון כיס', 25, 'יח׳']],
      def: [[0, 1]], fine: 'ריצ׳רץ׳ ₪35–₪60 לפי אורך, קרע ₪25–₪45 לפי מורכבות. תפירה כללית – לפי בדיקה.' }
  };
  var ORDER = ['wash', 'iron', 'dry', 'bed', 'carpet', 'curtain', 'sew'];
  var panelsEl = calc.querySelector('[data-panels]');
  var totalEl = calc.querySelector('output[data-total]'), noteEl = calc.querySelector('[data-note]'), breakEl = calc.querySelector('[data-break]');
  var orderEl = calc.querySelector('[data-order]'), WA = 'https://wa.me/972504556003?text=';
  var zoneSel = document.getElementById('calc-zone'), dirsEl = calc.querySelector('[data-dirs]');
  var pickEl = document.getElementById('carpet-pickup'), retEl = document.getElementById('carpet-return');
  var panels = {};
  function track(l) { if (typeof trackEvent === 'function') trackEvent('click', 'calculator', l); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function money(n) { return '₪' + n; }
  function makeSelect(key) {
    var c = CAT[key], s = el('select'); s.setAttribute('aria-label', 'בחירת פריט – ' + c.t);
    var groups = c.groups ? c.groups.map(function (g) { var o = document.createElement('optgroup'); o.label = g; s.appendChild(o); return o; }) : null;
    c.items.forEach(function (it, i) {
      var o = el('option', null, it[0] + ' – ' + (it[3] ? 'מ־' : '') + money(it[1]) + (it[2] === 'מ״ר' || it[2] === 'ק״ג' || it[2] === 'מטר' ? ' ל' + it[2] : ''));
      o.value = i; (groups ? groups[it[4]] : s).appendChild(o);
    });
    return s;
  }
  function addRow(key, idx, q) {
    var c = CAT[key], p = panels[key], row = el('div', 'rug'); row.setAttribute('data-row', '');
    var n = el('span', 'rug-n'); n.setAttribute('data-row-n', '');
    var s = makeSelect(key); s.value = idx || 0;
    var qc = el('div', 'qty-c rug-q'), minus = el('button', null, '−'), out = el('output', null, q || 1), u = el('span', 'rug-u'), plus = el('button', null, '+');
    minus.type = plus.type = 'button'; minus.setAttribute('aria-label', 'הפחתה'); plus.setAttribute('aria-label', 'הוספה');
    function unit() { u.textContent = c.items[+s.value][2]; }
    minus.addEventListener('click', function () { out.textContent = Math.max(1, +out.textContent - 1); render(); });
    plus.addEventListener('click', function () { out.textContent = +out.textContent + 1; render(); });
    s.addEventListener('change', function () { unit(); render(); track(key + ':' + c.items[+s.value][0]); });
    var x = el('button', 'rug-x', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'הסרה');
    x.addEventListener('click', function () { row.remove(); render(); });
    qc.appendChild(minus); qc.appendChild(out); qc.appendChild(u); qc.appendChild(plus);
    row.appendChild(n); row.appendChild(s); row.appendChild(qc); row.appendChild(x);
    unit(); p.rows.appendChild(row);
  }
  function buildPanel(key) {
    var c = CAT[key], box = el('div', 'calc-extra svc'); box.hidden = true;
    var h = el('div', 'svc-h'); h.appendChild(el('strong', null, c.t)); if (c.promo) h.appendChild(el('span', 'calc-tag', 'מבצע: ' + c.promo));
    var rows = el('div', 'rugs'), add = el('button', 'rug-add', '+ ' + c.add); add.type = 'button';
    box.appendChild(h); box.appendChild(rows); box.appendChild(add); box.appendChild(el('p', 'calc-fine', c.fine));
    panelsEl.appendChild(box);
    panels[key] = { box: box, rows: rows };
    add.addEventListener('click', function () { addRow(key, 0, c.def[0][1]); render(); track('add:' + key); });
    c.def.forEach(function (d) { addRow(key, d[0], d[1]); });
  }
  function lines(key) {
    var c = CAT[key];
    return Array.prototype.map.call(panels[key].rows.querySelectorAll('[data-row]'), function (r) {
      var it = c.items[+r.querySelector('select').value], q = +r.querySelector('output').textContent;
      return { name: it[0], price: it[1], unit: it[2], from: !!it[3], q: q, cost: it[1] * q };
    });
  }
  function render() {
    var active = ORDER.filter(function (k) { return calc.querySelector('[data-svc="' + k + '"]').getAttribute('aria-pressed') === 'true'; });
    var base = 0, discount = 0, from = false, items = [], promos = [], hasCarpet = false;
    ORDER.forEach(function (k) {
      var on = active.indexOf(k) > -1, p = panels[k]; p.box.hidden = !on;
      var ls = lines(k), c = CAT[k];
      p.rows.querySelectorAll('[data-row]').forEach(function (r, i) {
        r.querySelector('[data-row-n]').textContent = c.each ? c.each + ' ' + (i + 1) : (i + 1) + '.';
        r.querySelector('.rug-x').hidden = ls.length < 2;
      });
      if (!on || !ls.length) return;
      var sub = 0;
      if (k === 'wash') { var kg = ls.reduce(function (t, l) { return t + l.q; }, 0); sub = ls.reduce(function (t, l) { return t + l.cost; }, 0); if (kg < c.min) sub += (c.min - kg) * 14; }
      else sub = ls.reduce(function (t, l) { return t + l.cost; }, 0);
      base += sub;
      ls.forEach(function (l) { if (l.from) from = true; items.push(l.name + ' ×' + l.q + (l.unit === 'יח׳' ? '' : ' ' + l.unit)); });
      if (k === 'carpet') {
        hasCarpet = true; var d = 0;
        ls.map(function (l) { return l.cost; }).sort(function (a, b) { return b - a; }).forEach(function (cst, i) { if (i % 2 === 1) d += Math.round(cst * 0.2); });
        if (d) { discount += d; promos.push('שטיח שני ב־20% הנחה (על הזול מביניהם)'); }
      }
      if (k === 'bed') {
        var down = ls.filter(function (l) { return /פוך/.test(l.name) && /שמיכת/.test(l.name); }).reduce(function (t, l) { return t + l.q; }, 0);
        var dd = Math.floor(down / 3) * 55;
        if (dd) { discount += dd; promos.push('3 שמיכות פוך – השלישית ב־50% (על הזולה מביניהן)'); }
      }
      if (k === 'dry') {
        var brides = ls.filter(function (l) { return /כלה/.test(l.name); }).reduce(function (t, l) { return t + l.q; }, 0);
        var bd = Math.floor(brides / 2) * 100;
        if (bd) { discount += bd; promos.push('שמלת כלה שנייה (לא מהודרת) ב־₪200 (על הזולה מביניהן)'); }
      }
    });
    var z = zoneSel.options[zoneSel.selectedIndex], min = +z.dataset.min, fee = +z.value;
    dirsEl.hidden = !(hasCarpet && min);
    var dirs = hasCarpet && min ? (pickEl.checked ? 1 : 0) + (retEl.checked ? 1 : 0) : 0;
    var delivery = fee * dirs, cleaning = base - discount, topUp = 0;
    if (dirs && cleaning < min) topUp = min - cleaning;
    var total = cleaning + topUp + delivery, pre = from ? 'מ־' : '';
    totalEl.textContent = active.length ? pre + money(total) : '₪0';
    var dirTxt = dirs === 2 ? 'איסוף והחזרה' : pickEl.checked ? 'איסוף בלבד' : 'החזרה בלבד';
    if (!active.length) noteEl.textContent = 'בחרו שירות אחד או יותר';
    else if (!min) noteEl.textContent = 'מביאים ואוספים בוויצמן 17, יהוד';
    else if (hasCarpet && dirs) noteEl.textContent = 'כולל משלוח שטיחים ₪' + delivery + ' (' + dirTxt + ')';
    else noteEl.textContent = cleaning >= min ? 'כולל איסוף והחזרה חינם' : 'עוד ' + money(min - cleaning) + ' לאיסוף חינם (מינימום ' + money(min) + ')';
    var parts = [];
    if (discount) parts.push('בלי מבצע ' + pre + money(Math.max(base, dirs ? min : 0) + delivery), 'עם מבצע ' + pre + money(total), 'חיסכון ' + money(Math.max(base, dirs ? min : 0) + delivery - total) + ' *');
    if (topUp) parts.push('כולל השלמה למינימום האזור (' + money(min) + ')');
    if (delivery && !discount) parts.push('ניקוי ' + money(cleaning + topUp) + ' + משלוח ' + money(delivery));
    if (from) parts.push('חלק מהמחירים "החל מ־", המחיר הסופי לאחר בדיקה');
    breakEl.hidden = !parts.length; breakEl.textContent = parts.join(' · ');
    var msg = 'היי באבלס! אני רוצה לתאם: ' + items.join(', ');
    if (promos.length) msg += '. מבצעים: ' + promos.join('; ');
    msg += min ? '. איסוף: ' + z.dataset.zone + (dirs ? ' (משלוח שטיחים: ' + dirTxt + ')' : '') : '. אביא ואאסוף בעצמי';
    msg += ' (מחיר משוער ' + pre + money(total) + ')';
    if (orderEl) orderEl.href = WA + encodeURIComponent(msg);
  }
  ORDER.forEach(buildPanel);
  calc.querySelectorAll('[data-svc]').forEach(function (b) {
    b.addEventListener('click', function () {
      b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      render(); track(b.textContent);
    });
  });
  [zoneSel, pickEl, retEl].forEach(function (e) { e.addEventListener('change', function () { render(); track(e.id + ':' + (e.type === 'checkbox' ? e.checked : e.value)); }); });
  render();
})();

/* Order tracking: opens Babels on WhatsApp with the order number */
(function () {
  var f = document.getElementById('trkf'); if (!f) return;
  var i = document.getElementById('trk'), m = document.getElementById('trkm');
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var n = (i.value || '').replace(/\D/g, '').slice(-4);
    if (n.length !== 4) { m.textContent = 'מספר ההזמנה הוא 4 ספרות, מופיע בהודעת האישור מבאבלס'; i.focus(); return; }
    m.textContent = '';
    if (typeof trackEvent === 'function') trackEvent('click', 'order-tracking', 'home');
    window.open('https://wa.me/972504556003?text=' + encodeURIComponent('מעקב ' + n), '_blank', 'noopener');
  });
})();
