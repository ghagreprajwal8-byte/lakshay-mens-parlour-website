/* Lakshay Men's Parlour - booking + WhatsApp + 1-month reminder */
(function () {
  'use strict';

  var SHOP_WA = '917350258031';

  var SERVICES = [
    { id: 'combo',   name: 'Haircut & Shaving',     price: 200,  cat: 'cuts',   desc: 'The full refresh: cut plus a clean shave, one chair, one price.', pop: true },
    { id: 'cut',     name: 'Hair Cut',              price: 130,  cat: 'cuts',   desc: 'Sharp cut, styled to finish. Walk out ready.' },
    { id: 'shave',   name: 'Shaving',               price: 70,   cat: 'cuts',   desc: 'Classic clean shave with fresh blade and hot towel finish.' },
    { id: 'facemsg', name: 'Face Massage',          price: 250,  cat: 'skin',   desc: 'Relaxing face massage that wakes up tired skin.' },
    { id: 'raaga',   name: 'Raaga D-Tan',           price: 400,  cat: 'skin',   desc: 'Raaga professional d-tan to lift sun tan and dullness.' },
    { id: 'o3',      name: 'O3+ D-Tan',             price: 400,  cat: 'skin',   desc: 'O3+ professional d-tan for a visibly brighter face.' },
    { id: 'dtan',    name: 'D-Tan',                 price: 300,  cat: 'skin',   desc: 'Classic d-tan cleanup for an even, fresh tone.' },
    { id: 'facial',  name: 'Facial',                price: 2000, cat: 'skin',   desc: 'The full works: deep cleanse, massage and glow pack.' },
    { id: 'colour',  name: 'Hair Colour',           price: 200,  cat: 'colour', desc: 'Natural-look colour, quick and even.' },
    { id: 'loreal',  name: 'Loreal Paris Colour',   price: 400,  cat: 'colour', desc: 'Premium Loreal Paris shade, richer and longer lasting.' },
    { id: 'gel',     name: 'Gel Colour',            price: 300,  cat: 'colour', desc: 'Gel-based colour, gentle on hair, no ammonia smell.' },
    { id: 'headmsg', name: 'Head Massage',          price: 200,  cat: 'skin',   desc: 'Champi-style head massage. Stress out, shine in.' },
    { id: 'spa',     name: 'Hair Spa',              price: 800,  cat: 'skin',   desc: 'Deep-conditioning spa for dry or damaged hair.' }
  ];

  var TIMES = ['10:00 AM', '11:00 AM', '12:00 PM', '1:00 PM', '2:00 PM', '4:00 PM',
               '5:00 PM', '6:00 PM', '7:00 PM', '8:00 PM'];

  var state = { svcs: {}, day: null, dayLabel: '', time: null };

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function inr(n) { return '\u20B9' + n; }

  /* ---------- services grid with category tabs ---------- */
  var svcList = document.getElementById('svcList');
  function renderServices(cat) {
    svcList.innerHTML = '';
    SERVICES.forEach(function (s) {
      if (cat !== 'all' && s.cat !== cat) return;
      var card = el('div', 'lk-svc' + (s.pop ? ' pop' : ''));
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      var left = el('div');
      left.appendChild(el('h4', null, s.name));
      left.appendChild(el('p', null, s.desc));
      var pr = el('div', 'pr');
      pr.appendChild(el('b', null, inr(s.price)));
      pr.appendChild(el('span', null, 'tap to add'));
      card.appendChild(left);
      card.appendChild(pr);
      function pick() {
        toggleService(s.id, true);
        document.getElementById('book').scrollIntoView({ behavior: 'smooth' });
      }
      card.addEventListener('click', pick);
      card.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pick(); }
      });
      svcList.appendChild(card);
    });
  }
  renderServices('all');

  var tabs = document.getElementById('svcTabs');
  tabs.addEventListener('click', function (ev) {
    var b = ev.target.closest('.lk-tab');
    if (!b) return;
    tabs.querySelectorAll('.lk-tab').forEach(function (t) { t.classList.remove('on'); });
    b.classList.add('on');
    renderServices(b.dataset.cat);
  });

  /* ---------- booking chips ---------- */
  var bkSvc = document.getElementById('bkSvc');
  SERVICES.forEach(function (s) {
    var chip = el('button', 'lk-chip');
    chip.dataset.svc = s.id;
    chip.innerHTML = s.name + ' <small>' + inr(s.price) + '</small>';
    chip.addEventListener('click', function () { toggleService(s.id); });
    bkSvc.appendChild(chip);
  });

  function toggleService(id, forceScroll) {
    if (state.svcs[id]) delete state.svcs[id];
    else state.svcs[id] = true;
    var chip = bkSvc.querySelector('[data-svc="' + id + '"]');
    if (chip) chip.classList.toggle('on', !!state.svcs[id]);
    updateSummary();
  }

  /* days: next 7 */
  var bkDay = document.getElementById('bkDay');
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  for (var i = 0; i < 7; i++) {
    (function (offset) {
      var d = new Date();
      d.setDate(d.getDate() + offset);
      var label = (offset === 0 ? 'Today' : offset === 1 ? 'Tomorrow' : DAYS[d.getDay()]);
      var chip = el('button', 'lk-chip');
      chip.innerHTML = '<b>' + label + '</b><small>' + d.getDate() + ' ' + MONTHS[d.getMonth()] + '</small>';
      chip.addEventListener('click', function () {
        state.day = new Date(d.getFullYear(), d.getMonth(), d.getDate());
        state.dayLabel = label + ', ' + d.getDate() + ' ' + MONTHS[d.getMonth()];
        bkDay.querySelectorAll('.lk-chip').forEach(function (c) { c.classList.remove('on'); });
        chip.classList.add('on');
        updateSummary();
      });
      bkDay.appendChild(chip);
    })(i);
  }

  /* times */
  var bkTime = document.getElementById('bkTime');
  TIMES.forEach(function (t) {
    var chip = el('button', 'lk-chip', t);
    chip.addEventListener('click', function () {
      state.time = t;
      bkTime.querySelectorAll('.lk-chip').forEach(function (c) { c.classList.remove('on'); });
      chip.classList.add('on');
      updateSummary();
    });
    bkTime.appendChild(chip);
  });

  /* summary + validation */
  var summary = document.getElementById('bkSummary');
  var goBtn = document.getElementById('bkGo');
  var nameIn = document.getElementById('bkName');
  var phoneIn = document.getElementById('bkPhone');
  nameIn.addEventListener('input', updateSummary);
  phoneIn.addEventListener('input', updateSummary);

  function chosenServices() { return SERVICES.filter(function (s) { return state.svcs[s.id]; }); }
  function total() { return chosenServices().reduce(function (a, s) { return a + s.price; }, 0); }

  function updateSummary() {
    var svcs = chosenServices();
    if (!svcs.length) {
      summary.textContent = 'Select a service to begin';
      goBtn.disabled = true;
      return;
    }
    var parts = [];
    parts.push('<b>' + svcs.map(function (s) { return s.name; }).join(' + ') + '</b> - ' + inr(total()) + ' total');
    parts.push(state.dayLabel ? 'Day: <b>' + state.dayLabel + '</b>' : 'Day: not picked yet');
    parts.push(state.time ? 'Time: <b>' + state.time + '</b>' : 'Time: not picked yet');
    var nm = nameIn.value.trim();
    parts.push(nm ? 'Name: <b>' + nm.replace(/[<>&]/g, '') + '</b>' : 'Name: needed to send');
    summary.innerHTML = parts.join('<br>');
    goBtn.disabled = !(state.day && state.time && nm);
  }

  /* confirm on WhatsApp */
  var done = document.getElementById('bkDone');
  var lastMsg = '';
  goBtn.addEventListener('click', function () {
    var svcs = chosenServices();
    var lines = [
      'Hi Lakshay Men\'s Parlour! I would like to request an appointment.',
      '',
      'Name: ' + nameIn.value.trim(),
      'Services: ' + svcs.map(function (s) { return s.name + ' (' + inr(s.price) + ')'; }).join(', '),
      'Total: ' + inr(total()),
      'Day: ' + state.dayLabel,
      'Time: ' + state.time
    ];
    if (phoneIn.value.trim()) lines.push('Phone: ' + phoneIn.value.trim());
    lines.push('', 'Please confirm my slot. (Sent from the website)');
    lastMsg = lines.join('\n');
    window.open('https://wa.me/' + SHOP_WA + '?text=' + encodeURIComponent(lastMsg), '_blank');
    done.hidden = false;
    done.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  /* 1-month reminder as .ics download */
  document.getElementById('bkIcs').addEventListener('click', function () {
    var start = state.day ? new Date(state.day) : new Date();
    start.setMonth(start.getMonth() + 1);
    start.setHours(18, 0, 0, 0);
    var end = new Date(start.getTime() + 30 * 60000);
    function fmt(d) {
      function p(n) { return (n < 10 ? '0' : '') + n; }
      return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + 'T' + p(d.getHours()) + p(d.getMinutes()) + '00';
    }
    var ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Lakshay Parlour//Reminder//EN',
      'BEGIN:VEVENT',
      'UID:' + Date.now() + '@lakshay-parlour',
      'DTSTAMP:' + fmt(new Date()),
      'DTSTART:' + fmt(start),
      'DTEND:' + fmt(end),
      'SUMMARY:Time for a cleanup - Lakshay Men\'s Parlour',
      'DESCRIPTION:It has been about a month since your last visit. Request your next appointment on WhatsApp: +91 73502 58031',
      'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:Cleanup reminder', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR'
    ].join('\r\n');
    var blob = new Blob([ics], { type: 'text/calendar' });
    var a = el('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'lakshay-reminder.ics';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
  });

  document.getElementById('bkAgain').addEventListener('click', function () {
    state.svcs = {}; state.day = null; state.dayLabel = ''; state.time = null;
    bkSvc.querySelectorAll('.lk-chip').forEach(function (c) { c.classList.remove('on'); });
    bkDay.querySelectorAll('.lk-chip').forEach(function (c) { c.classList.remove('on'); });
    bkTime.querySelectorAll('.lk-chip').forEach(function (c) { c.classList.remove('on'); });
    done.hidden = true;
    updateSummary();
    document.getElementById('book').scrollIntoView({ behavior: 'smooth' });
  });

  /* ---------- reveal on scroll ---------- */
  var rvTargets = document.querySelectorAll('.lk-sec, .lk-svc, .lk-card, .lk-gal figure, .lk-strip div');
  rvTargets.forEach(function (t) { t.classList.add('rv'); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.08 });
    rvTargets.forEach(function (t) { io.observe(t); });
  } else {
    rvTargets.forEach(function (t) { t.classList.add('in'); });
  }
})();
