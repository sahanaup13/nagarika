(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  var VIEWS = ['report', 'track', 'board', 'officer'];
  var KEY = 'nagarika.v1', MINE = 'nagarika.mine', VOTED = 'nagarika.voted';
  var H = 3600e3, D = 24 * H, YEAR = new Date().getFullYear();

  var CATS = {
    pothole: { label: 'Pothole or road damage', short: 'Pothole', dept: 'Roads & Infrastructure', sla: 7 },
    light:   { label: 'Streetlight failure', short: 'Streetlight', dept: 'Street Lighting', sla: 3 },
    drain:   { label: 'Drainage problem', short: 'Drainage', dept: 'Drainage & Sewerage', sla: 5 },
    waste:   { label: 'Garbage or waste', short: 'Garbage', dept: 'Solid Waste Management', sla: 2 },
    water:   { label: 'Water leakage or supply', short: 'Water', dept: 'Water Supply Board', sla: 2 },
    other:   { label: 'Other civic issue', short: 'Other', dept: 'Ward Office', sla: 7 }
  };
  var URG = {
    low:  { label: 'Low', hint: 'A nuisance', mult: 1.5, w: 1 },
    med:  { label: 'Medium', hint: 'Affects daily use', mult: 1, w: 2 },
    high: { label: 'High', hint: 'Safety risk', mult: 0.5, w: 3 }
  };
  var STATUS = {
    submitted: { label: 'Submitted' }, verified: { label: 'Verified' }, progress: { label: 'In progress' },
    resolved: { label: 'Resolved' }, rejected: { label: 'Rejected' }
  };
  var FLOW = ['submitted', 'verified', 'progress', 'resolved'];
  var WARDS = ['Ward 4 · Gandhi Nagar', 'Ward 7 · Lake View Layout', 'Ward 9 · Old Market', 'Ward 12 · Station Road', 'Ward 15 · Temple Street', 'Ward 18 · Industrial Area', 'Ward 21 · University Road', 'Ward 24 · Green Park'];
  var W = { 4: WARDS[0], 7: WARDS[1], 9: WARDS[2], 12: WARDS[3], 15: WARDS[4], 18: WARDS[5], 21: WARDS[6], 24: WARDS[7] };
  var STATUS_FILTERS = [['all', 'All statuses'], ['open', 'Open'], ['overdue', 'Past target date'], ['submitted', 'Submitted'], ['verified', 'Verified'], ['progress', 'In progress'], ['resolved', 'Resolved'], ['rejected', 'Rejected']];

  var ICONS = {
    pothole: '<path d="M8 3 4.5 21M16 3l3.5 18"/><path d="M12 4v2.5M12 9.5V12"/><ellipse cx="12" cy="16.5" rx="3.3" ry="1.8"/>',
    light: '<path d="M6 21V7a3 3 0 0 1 3-3h6"/><path d="M13.5 4h5.5l-1.6 4.5h-2.4z"/><path d="M16.2 11v2M13 11l-1 1.6M19.4 11l1 1.6"/>',
    drain: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M8 9.5v5M12 9.5v5M16 9.5v5"/>',
    waste: '<path d="M5 7h14"/><path d="M9 7V4.5h6V7"/><path d="M6.5 7l1 13h9l1-13"/><path d="M10 11v6M14 11v6"/>',
    water: '<path d="M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11z"/><path d="M9.3 14.6A2.8 2.8 0 0 0 12 17.2"/>',
    other: '<path d="M6 21V4"/><path d="M6 5h11l-2.2 4L17 13H6"/>'
  };
  var svg = function (inner, s, w) { return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="' + (w || 1.8) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>'; };
  var icon = function (k, s) { return svg(ICONS[k], s || 22); };
  var CHECK = svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 14, 3);
  var UP = svg('<path d="M6 15l6-6 6 6"/>', 14, 2.6);
  var CAMERA = svg('<path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>', 24);

  /* ---------- storage ---------- */
  function load(key, fb) { try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fb; } catch (e) { return fb; } }
  function save(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch (e) { return false; } }

  function seed() {
    var now = Date.now();
    var rows = [
      ['light', 'Streetlights dead in the Station Road subway', 'All four lamps in the railway underpass have been off for a week. It is unsafe to walk through after 6 pm.', W[12], 'Railway underpass', 'high', 12, 'Meera K.',
        [['submitted', 14, 'Complaint received and sent to the ward office.'], ['verified', 13.5, 'Verified by the ward electrician on site.'], ['progress', 13, 'Crew assigned. Replacement lamps ordered.'], ['resolved', 12, 'All four lamps replaced and tested at night.']]],
      ['water', 'Main pipe leaking at the Lake View park gate', 'Water has been running onto the road since morning and the lane is flooded up to the footpath.', W[7], 'Opposite park gate 2', 'high', 17, 'Arun S.',
        [['submitted', 12, 'Complaint received and sent to the ward office.'], ['verified', 11.8, 'Leak confirmed by the supply board.'], ['progress', 11.5, 'Valve closed. Pipe repair started.'], ['resolved', 10, 'Pipe section replaced and supply restored.']]],
      ['drain', 'Open manhole cover on the Green Park lane', 'The cover is missing near the corner shop. Two scooters have already slipped.', W[24], 'Near the corner shop', 'high', 19, '',
        [['submitted', 9, 'Complaint received and sent to the ward office.'], ['verified', 8.9, 'Verified. Area barricaded.'], ['resolved', 8, 'New slab fitted and the barricade removed.']]],
      ['pothole', 'Pothole cluster outside Industrial Area gate 2', 'Five or six potholes along the bus stop. Trucks swerve into the other lane to avoid them.', W[18], 'Gate 2 bus stop', 'med', 14, 'Prakash N.',
        [['submitted', 8, 'Complaint received and sent to the ward office.'], ['verified', 7, 'Site inspected by the road engineer.']]],
      ['pothole', 'Deep pothole near the Station Road bus stand', 'About two feet wide and filled with water after rain, so two-wheelers cannot see it.', W[12], 'In front of the bus stand', 'high', 23, 'Divya R.',
        [['submitted', 6, 'Complaint received and sent to the ward office.'], ['verified', 5.5, 'Verified by the road engineer.'], ['progress', 4, 'Asphalt patching scheduled for this week.']]],
      ['waste', 'Garbage not collected for three days', 'The lane behind the post office has not been cleared and the bins are overflowing onto the road.', W[4], 'Lane behind the post office', 'med', 8, 'Sudha M.',
        [['submitted', 5, 'Complaint received and sent to the ward office.'], ['verified', 4.8, 'Verified by the sanitary inspector.'], ['resolved', 3, 'Pickup done. Route schedule corrected.']]],
      ['drain', 'Drain overflowing at the Old Market junction', 'Sewage is spilling onto the road near the fish stall. Shoppers are walking through it.', W[9], 'Junction near the fish stall', 'high', 31, 'Imran A.',
        [['submitted', 4, 'Complaint received and sent to the ward office.'], ['verified', 3.8, 'Verified on site.'], ['progress', 3, 'Desilting machine deployed.']]],
      ['waste', 'Dumping along the lake edge', 'Construction waste and household garbage are being dumped on the bund road at night.', W[7], 'Lake bund road', 'med', 7, '',
        [['submitted', 3, 'Complaint received and sent to the ward office.']]],
      ['drain', 'Drain blocked after rain on Station Road', 'Water stands on the road for hours after even light rain. The drain grate is choked with plastic.', W[12], 'Near the petrol pump', 'med', 9, 'Kiran B.',
        [['submitted', 2.9, 'Complaint received and sent to the ward office.'], ['verified', 2.5, 'Verified by the drainage inspector.']]],
      ['water', 'No morning water supply for two days', 'Lanes 3 to 6 on Temple Street got no water between 6 and 9 am on either day.', W[15], 'Temple Street, lanes 3 to 6', 'med', 11, 'Lakshmi V.',
        [['submitted', 2, 'Complaint received and sent to the ward office.'], ['verified', 1.8, 'Verified with the supply board.'], ['progress', 1, 'Supply line check under way.']]],
      ['light', 'Three streetlights out on Temple Street', 'The stretch between the temple and the tank has been dark since Tuesday.', W[15], 'Temple to the tank', 'med', 10, '',
        [['submitted', 1.9, 'Complaint received and sent to the ward office.'], ['verified', 1.5, 'Verified by the ward electrician.']]],
      ['other', 'Broken footpath slab near the school', 'A cracked slab at the school entrance. Children trip on it.', W[4], 'Government school entrance', 'low', 3, '',
        [['submitted', 1, 'Complaint received and sent to the ward office.'], ['rejected', 0.5, 'Duplicate of an earlier complaint. Merged into the footpath repair work order.']]],
      ['light', 'Streetlight flickering at the university gate', 'The lamp at the main gate flickers all evening.', W[21], 'Main gate', 'low', 4, 'Sneha P.',
        [['submitted', 0.9, 'Complaint received and sent to the ward office.']]],
      ['waste', 'Overflowing bins at the market', 'The bins behind the vegetable market were not emptied this morning.', W[9], 'Vegetable market back entrance', 'med', 6, '',
        [['submitted', 0.2, 'Complaint received and sent to the ward office.']]]
    ];
    return rows.map(function (r, i) {
      var history = r[8].map(function (h) { return { s: h[0], at: now - h[1] * D, note: h[2] }; });
      return {
        id: 'NGR-' + YEAR + '-' + String(i + 1).padStart(4, '0'),
        cat: r[0], title: r[1], desc: r[2], ward: r[3], landmark: r[4], urg: r[5], votes: r[6], name: r[7],
        photo: null, sample: true, created: history[0].at, status: history[history.length - 1].s, history: history
      };
    });
  }

  var items = load(KEY, null);
  if (!items || !items.length) { items = seed(); save(KEY, items); }

  /* ---------- helpers ---------- */
  var isOpen = function (c) { return c.status !== 'resolved' && c.status !== 'rejected'; };
  var slaDays = function (cat, urg) { return Math.max(1, Math.round(CATS[cat].sla * URG[urg].mult)); };
  var plural = function (n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); };
  function dur(ms) {
    var h = ms / H;
    if (h < 1) return 'under 1 h';
    if (h < 24) return Math.round(h) + ' h';
    return Math.round(h / 24) + ' d';
  }
  function ageStr(ts) {
    var m = (Date.now() - ts) / 6e4;
    if (m < 2) return 'just now';
    if (m < 60) return Math.round(m) + ' min ago';
    var h = m / 60;
    if (h < 24) return Math.round(h) + ' h ago';
    return Math.round(h / 24) + ' d ago';
  }
  var fmt = function (ts) { return new Date(ts).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true }); };
  var fmtShort = function (ts) { return new Date(ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }); };
  var fmtDay = function (ts) { return new Date(ts).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }); };
  var pill = function (s) { return '<span class="pill s-' + s + '">' + STATUS[s].label + '</span>'; };
  var lastAt = function (c) { return c.history[c.history.length - 1].at; };

  function slaInfo(c) {
    var days = slaDays(c.cat, c.urg), due = c.created + days * D, now = Date.now();
    if (!isOpen(c)) {
      if (c.status === 'resolved') return { days: days, due: due, state: 'closed', text: 'Fixed in ' + dur(lastAt(c) - c.created), pct: 100 };
      return { days: days, due: due, state: 'rejected', text: 'Closed without a fix', pct: 100 };
    }
    var left = due - now;
    if (left < 0) return { days: days, due: due, state: 'overdue', text: 'Overdue by ' + dur(-left), pct: 100 };
    return { days: days, due: due, state: 'ok', text: 'Due in ' + dur(left), pct: Math.min(100, (now - c.created) / (days * D) * 100) };
  }
  function priority(c) {
    var age = (Date.now() - c.created) / D;
    return URG[c.urg].w * 10 + c.votes + age * 2 + (slaInfo(c).state === 'overdue' ? 15 : 0);
  }
  var pLevel = function (s) { return s >= 55 ? 1 : s >= 32 ? 2 : 3; };
  var P_LABEL = ['', 'Urgent', 'Soon', 'Routine'];

  var sorters = {
    'new': function (a, b) { return b.created - a.created; },
    support: function (a, b) { return b.votes - a.votes || b.created - a.created; },
    old: function (a, b) { return (isOpen(b) - isOpen(a)) || a.created - b.created; },
    prio: function (a, b) { return (isOpen(b) - isOpen(a)) || priority(b) - priority(a); }
  };
  function matchStatus(c, v) {
    if (v === 'all') return true;
    if (v === 'open') return isOpen(c);
    if (v === 'overdue') return isOpen(c) && slaInfo(c).state === 'overdue';
    return c.status === v;
  }
  var byId = function (id) { return items.filter(function (c) { return c.id === id; })[0]; };
  function findById(q) {
    q = String(q || '').trim().toUpperCase();
    if (!q) return null;
    if (byId(q)) return byId(q);
    if (/^\d+$/.test(q)) return byId('NGR-' + YEAR + '-' + q.padStart(4, '0')) || null;
    return null;
  }
  function stats() {
    var open = items.filter(isOpen), res = items.filter(function (c) { return c.status === 'resolved'; });
    var over = open.filter(function (c) { return slaInfo(c).state === 'overdue'; });
    var avg = res.length ? res.reduce(function (a, c) { return a + (lastAt(c) - c.created); }, 0) / res.length / D : null;
    return { open: open.length, resolved: res.length, overdue: over.length, avg: avg };
  }
  function persist() { return save(KEY, items); }

  var toastT;
  function toast(m) {
    var el = $('#toastMsg'), box = el.parentNode;
    el.textContent = m; el.hidden = false; box.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { box.classList.remove('on'); }, 2800);
  }

  /* ---------- static pieces ---------- */
  $('#f-ward').innerHTML = '<option value="">Select ward</option>' + WARDS.map(function (w) { return '<option>' + esc(w) + '</option>'; }).join('');
  $('#catChips').innerHTML = Object.keys(CATS).map(function (k) {
    return '<input class="vh" type="radio" name="cat" id="cat-' + k + '" value="' + k + '"><label class="chip" for="cat-' + k + '">' + icon(k, 22) + '<span>' + CATS[k].short + '</span></label>';
  }).join('');
  $('#urgSegs').innerHTML = Object.keys(URG).map(function (k) {
    return '<input class="vh" type="radio" name="urg" id="urg-' + k + '" value="' + k + '"' + (k === 'med' ? ' checked' : '') + '><label class="seg ' + k + '" for="urg-' + k + '"><b>' + URG[k].label + '</b><small>' + URG[k].hint + '</small></label>';
  }).join('');
  $('#slaTable').innerHTML = Object.keys(CATS).map(function (k) {
    return '<tr><td>' + CATS[k].short + '</td><td>' + slaDays(k, 'med') + ' d</td><td>' + slaDays(k, 'high') + ' d</td></tr>';
  }).join('');
  $('#b-cat').innerHTML = '<option value="all">All issue types</option>' + Object.keys(CATS).map(function (k) { return '<option value="' + k + '">' + CATS[k].short + '</option>'; }).join('');
  var wardOpts = '<option value="all">All wards</option>' + WARDS.map(function (w) { return '<option>' + esc(w) + '</option>'; }).join('');
  $('#b-ward').innerHTML = wardOpts; $('#o-ward').innerHTML = wardOpts;
  var statusOpts = STATUS_FILTERS.map(function (s) { return '<option value="' + s[0] + '">' + s[1] + '</option>'; }).join('');
  $('#b-status').innerHTML = statusOpts; $('#o-status').innerHTML = statusOpts; $('#o-status').value = 'open';

  /* ---------- hero ---------- */
  function renderHero() {
    var s = stats();
    $('#hs').innerHTML = '<div><b>' + s.open + '</b><span>Open complaints</span></div><div><b>' + s.resolved + '</b><span>Resolved</span></div><div><b>' + (s.avg == null ? '–' : s.avg.toFixed(1) + ' d') + '</b><span>Average fix time</span></div><div><b>' + s.overdue + '</b><span>Past target date</span></div>';
    $('#badge').textContent = s.open;
  }

  /* ---------- report ---------- */
  var photoData = null;
  var getCat = function () { var r = $('input[name=cat]:checked'); return r ? r.value : ''; };
  var getUrg = function () { var r = $('input[name=urg]:checked'); return r ? r.value : 'med'; };

  function renderPhotoBox() {
    $('#photoBox').innerHTML = photoData
      ? '<div class="preview"><img src="' + photoData + '" alt="Preview of the attached photo"><button type="button" class="btn ghost sm" data-photo-remove>Remove</button></div>'
      : '<label class="photo-drop">' + CAMERA + '<span>Add a photo of the problem</span><input type="file" id="f-photo" accept="image/*"></label>';
  }
  function shrink(file) {
    return new Promise(function (res, rej) {
      var fr = new FileReader();
      fr.onerror = rej;
      fr.onload = function () {
        var img = new Image();
        img.onerror = rej;
        img.onload = function () {
          var k = Math.min(1, 720 / Math.max(img.width, img.height));
          var cv = document.createElement('canvas');
          cv.width = Math.max(1, Math.round(img.width * k)); cv.height = Math.max(1, Math.round(img.height * k));
          cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
          res(cv.toDataURL('image/jpeg', 0.72));
        };
        img.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }
  function updateRoute() {
    var box = $('#route'), cat = getCat();
    if (!cat) {
      box.innerHTML = '<span class="ic">' + icon('other', 22) + '</span><p>Pick an issue type to see which department handles it and the target fix time.</p>';
      return;
    }
    var d = slaDays(cat, getUrg());
    box.innerHTML = '<span class="ic">' + icon(cat, 22) + '</span><p><b>' + esc(CATS[cat].dept) + '</b>Target: fixed within ' + plural(d, 'day') + ' of filing' + (getUrg() === 'high' ? ' (safety risk, fast track)' : '') + '</p>';
  }
  function voteBtn(c, vs) {
    var on = vs.has(c.id);
    return '<button type="button" class="vote" data-vote="' + c.id + '" aria-pressed="' + on + '">' + UP + '<b>' + c.votes + '</b><span>' + (on ? 'Supported' : 'Me too') + '</span></button>';
  }
  function updateSimilar() {
    var box = $('#similar'), cat = getCat(), ward = $('#f-ward').value;
    if (!cat || !ward) { box.hidden = true; box.innerHTML = ''; return; }
    var list = items.filter(function (c) { return isOpen(c) && c.cat === cat && c.ward === ward; }).sort(sorters.support).slice(0, 3);
    if (!list.length) { box.hidden = true; box.innerHTML = ''; return; }
    var vs = new Set(load(VOTED, []));
    box.hidden = false;
    box.innerHTML = '<p class="sim-h"><b>Already reported in this ward</b><span>Support an existing complaint instead of filing a duplicate. More supporters raise its priority.</span></p>' +
      list.map(function (c) { return '<div class="sim-row"><div><span class="idtag">' + c.id + '</span><p>' + esc(c.title) + '</p></div>' + voteBtn(c, vs) + '</div>'; }).join('');
  }
  function renderReport() { updateRoute(); updateSimilar(); }

  function validate() {
    var e = {};
    if (!getCat()) e.cat = 'Choose the type of problem.';
    if ($('#f-title').value.trim().length < 6) e.title = 'Add a short title, at least 6 characters.';
    if ($('#f-desc').value.trim().length < 15) e.desc = 'Describe the problem in a sentence or two (15 characters or more).';
    if (!$('#f-ward').value) e.ward = 'Select the ward.';
    return e;
  }
  function showErrors(e) {
    ['cat', 'title', 'desc', 'ward'].forEach(function (k) { $('#e-' + k).textContent = e[k] || ''; });
    $('#f-title').setAttribute('aria-invalid', e.title ? 'true' : 'false');
    $('#f-desc').setAttribute('aria-invalid', e.desc ? 'true' : 'false');
    $('#f-ward').setAttribute('aria-invalid', e.ward ? 'true' : 'false');
    var first = e.cat ? $('input[name=cat]') : e.title ? $('#f-title') : e.desc ? $('#f-desc') : e.ward ? $('#f-ward') : null;
    if (first) { first.focus(); var t = first.closest('.field') || first; t.scrollIntoView({ block: 'center' }); }
  }
  function resetForm() {
    $('#reportForm').reset(); photoData = null; renderPhotoBox();
    $('#descCount').textContent = '0 / 500';
    showErrors({}); renderReport();
  }

  $('#reportForm').addEventListener('change', function (ev) {
    if (ev.target.id === 'f-photo') {
      var f = ev.target.files && ev.target.files[0];
      if (!f) return;
      shrink(f).then(function (d) { photoData = d; $('#e-photo').textContent = ''; renderPhotoBox(); })
        .catch(function () { $('#e-photo').textContent = 'That file could not be read as an image. Try a JPG or PNG.'; });
      return;
    }
    renderReport();
  });
  $('#reportForm').addEventListener('input', function (ev) {
    if (ev.target.id === 'f-desc') $('#descCount').textContent = ev.target.value.length + ' / 500';
    if (ev.target.getAttribute && ev.target.getAttribute('aria-invalid') === 'true') ev.target.setAttribute('aria-invalid', 'false');
  });
  $('#reportForm').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var errs = validate();
    if (Object.keys(errs).length) { showErrors(errs); return; }
    showErrors({});
    var nums = items.map(function (c) { return parseInt(c.id.split('-').pop(), 10) || 0; });
    var now = Date.now();
    var c = {
      id: 'NGR-' + YEAR + '-' + String(Math.max.apply(null, nums.concat([0])) + 1).padStart(4, '0'),
      cat: getCat(), title: $('#f-title').value.trim(), desc: $('#f-desc').value.trim(), ward: $('#f-ward').value,
      landmark: $('#f-landmark').value.trim(), urg: getUrg(), votes: 1, name: $('#f-name').value.trim(),
      photo: photoData, created: now, status: 'submitted',
      history: [{ s: 'submitted', at: now, note: 'Complaint received and sent to the ward office.' }]
    };
    items.push(c);
    if (!persist() && c.photo) { c.photo = null; persist(); toast('The photo was too large to store, so the complaint was saved without it.'); }
    var mine = load(MINE, []); mine.unshift(c.id); save(MINE, mine);
    var vs = load(VOTED, []); vs.push(c.id); save(VOTED, vs);
    showDone(c); renderHero();
  });
  function showDone(c) {
    var d = $('#done'), dept = CATS[c.cat].dept, days = slaDays(c.cat, c.urg);
    d.innerHTML = '<div class="eyebrow" style="color:var(--ok)">Complaint filed</div><div class="big-id idsel">' + c.id + '</div>' +
      '<p>Sent to <b>' + esc(dept) + '</b>. Target fix: ' + plural(days, 'day') + ' from today. Keep this ID to follow progress.</p>' +
      '<div class="row-btns"><button class="btn" data-open="' + c.id + '">Track this complaint</button><button class="btn ghost" data-copy="' + c.id + '">Copy ID</button><button class="btn ghost" data-new>File another</button></div>';
    d.hidden = false; $('#reportForm').hidden = true;
    d.scrollIntoView({ block: 'center' });
  }

  /* ---------- track ---------- */
  var selectedId = null, trackMiss = '';
  function openTrack(id) {
    selectedId = id; trackMiss = '';
    if (location.hash === '#track') { renderTrack(); $('#main').scrollIntoView(); } else { location.hash = 'track'; }
  }
  function stepperHtml(c) {
    var idx = c.history.map(function (h) { return FLOW.indexOf(h.s); }).filter(function (i) { return i >= 0; });
    var last = Math.max.apply(null, idx.concat([0]));
    return FLOW.map(function (s, i) {
      var cls = '';
      if (c.status === 'resolved') cls = 'done';
      else if (c.status === 'rejected') cls = i <= last ? 'done' : '';
      else cls = i < last ? 'done' : i === last ? 'now' : '';
      var h = c.history.filter(function (x) { return x.s === s; })[0];
      return '<li class="step ' + cls + '"><span class="dot">' + (cls === 'done' ? CHECK : '') + '</span><b>' + STATUS[s].label + '</b><small>' + (h ? fmtShort(h.at) : (cls === 'done' ? '–' : 'Pending')) + '</small></li>';
    }).join('');
  }
  function detailHtml(c) {
    var sla = slaInfo(c), cat = CATS[c.cat], vs = new Set(load(VOTED, []));
    var rej = c.status === 'rejected';
    var tl = c.history.slice().reverse().map(function (h) {
      return '<li class="s-' + h.s + '"><b>' + STATUS[h.s].label + '</b><div class="when">' + fmt(h.at) + '</div><p>' + esc(h.note) + '</p></li>';
    }).join('');
    return '<div class="card pad lift detail">' +
      '<div class="d-head"><span class="ic big">' + icon(c.cat, 28) + '</span><div><div class="it"><span class="idtag idsel">' + c.id + '</span>' + (c.sample ? '<span class="tag">Sample</span>' : '') + pill(c.status) + '</div><h3>' + esc(c.title) + '</h3><p class="meta">' + esc(cat.label) + ' · filed ' + ageStr(c.created) + '</p></div></div>' +
      (rej ? '<div class="note bad"><b>Closed as rejected.</b> ' + esc(c.history[c.history.length - 1].note) + '</div>' : '') +
      '<ol class="stepper" aria-label="Progress">' + stepperHtml(c) + '</ol>' +
      '<div><div class="sla-top"><b class="sla ' + sla.state + '">' + sla.text + '</b><span class="muted">Target ' + plural(sla.days, 'day') + ' · by ' + fmtDay(sla.due) + '</span></div><div class="meter ' + sla.state + '"><i style="width:' + sla.pct + '%"></i></div></div>' +
      '<dl class="facts">' +
        '<div><dt>Department</dt><dd>' + esc(cat.dept) + '</dd></div>' +
        '<div><dt>Urgency</dt><dd>' + URG[c.urg].label + ' (' + URG[c.urg].hint.toLowerCase() + ')</dd></div>' +
        '<div><dt>Location</dt><dd>' + esc(c.ward) + (c.landmark ? '<br>' + esc(c.landmark) : '') + '</dd></div>' +
        '<div><dt>Reported by</dt><dd>' + (c.name ? esc(c.name) : 'Anonymous') + '</dd></div>' +
        '<div><dt>Filed</dt><dd>' + fmt(c.created) + '</dd></div>' +
        '<div><dt>Supporters</dt><dd>' + c.votes + '</dd></div>' +
      '</dl>' +
      '<p>' + esc(c.desc) + '</p>' +
      (c.photo ? '<img class="evidence" src="' + esc(c.photo) + '" alt="Photo attached to the complaint">' : '') +
      '<div class="d-actions">' + voteBtn(c, vs) + '<button class="btn ghost sm" data-copy="' + c.id + '">Copy ID</button></div>' +
      '</div>' +
      '<div class="card pad"><h3>Updates</h3><ol class="timeline">' + tl + '</ol></div>';
  }
  function renderTrack() {
    var out = $('#trackOut'), c = selectedId ? byId(selectedId) : null;
    $('#t-id').value = c ? c.id : (trackMiss || '');
    var mine = load(MINE, []).filter(function (id) { return byId(id); });
    var quickIds = mine.length ? mine.slice(0, 4) : ['NGR-' + YEAR + '-0005', 'NGR-' + YEAR + '-0007', 'NGR-' + YEAR + '-0003'].filter(function (id) { return byId(id); });
    $('#quick').innerHTML = quickIds.length ? '<span class="hint">' + (mine.length ? 'Your complaints:' : 'Try a sample:') + '</span>' + quickIds.map(function (id) { return '<button type="button" class="btn ghost sm" data-open="' + id + '">' + id + '</button>'; }).join('') : '';
    if (c) out.innerHTML = detailHtml(c);
    else if (trackMiss) out.innerHTML = '<div class="card pad empty"><h3>No complaint found for “' + esc(trackMiss) + '”</h3><p>Check the ID for typos. IDs look like NGR-' + YEAR + '-0005. You can also type just the number.</p></div>';
    else out.innerHTML = '<div class="card pad empty"><h3>Where does my complaint stand?</h3><p>Enter the ID you received when you filed it, for example NGR-' + YEAR + '-0005. You can also open one from the quick links above or from the public board.</p></div>';
  }
  $('#trackForm').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var q = $('#t-id').value, c = findById(q);
    if (c) { selectedId = c.id; trackMiss = ''; } else { selectedId = null; trackMiss = q.trim(); }
    renderTrack();
  });

  /* ---------- board ---------- */
  function barRows(entries) {
    var max = Math.max.apply(null, entries.map(function (e) { return e.open + e.closed; }).concat([1]));
    return entries.map(function (e) {
      var t = e.open + e.closed;
      return '<div class="bar-row" title="' + e.open + ' open, ' + e.closed + ' closed"><span class="bl">' + esc(e.label) + '</span><div class="track"><div class="bar" style="width:' + (t / max * 100) + '%"><i class="open" style="flex:' + e.open + '"></i><i class="closed" style="flex:' + e.closed + '"></i></div></div><span class="bn">' + t + '</span></div>';
    }).join('');
  }
  function tally(keyFn, labels) {
    var m = {};
    labels.forEach(function (l) { m[l[0]] = { label: l[1], open: 0, closed: 0 }; });
    items.forEach(function (c) { var e = m[keyFn(c)]; if (e) { if (isOpen(c)) e.open++; else e.closed++; } });
    return Object.keys(m).map(function (k) { return m[k]; }).sort(function (a, b) { return (b.open + b.closed) - (a.open + a.closed); });
  }
  function issueCard(c, vs) {
    var sla = slaInfo(c);
    return '<article class="issue"><span class="ic">' + icon(c.cat, 22) + '</span><div class="im">' +
      '<div class="it"><span class="idtag">' + c.id + '</span>' + (c.sample ? '<span class="tag">Sample</span>' : '') + pill(c.status) + '</div>' +
      '<h3><button class="linkish" data-open="' + c.id + '">' + esc(c.title) + '</button></h3>' +
      '<p class="meta">' + esc(CATS[c.cat].short) + ' · ' + esc(c.ward) + ' · ' + ageStr(c.created) + '</p>' +
      '<div class="if"><span class="sla ' + sla.state + '">' + sla.text + '</span>' + voteBtn(c, vs) + '</div></div></article>';
  }
  function renderBoard() {
    $('#chartCat').innerHTML = barRows(tally(function (c) { return c.cat; }, Object.keys(CATS).map(function (k) { return [k, CATS[k].short]; })));
    $('#chartWard').innerHTML = barRows(tally(function (c) { return c.ward; }, WARDS.map(function (w) { return [w, w]; })));
    var q = $('#b-q').value.trim().toLowerCase(), cat = $('#b-cat').value, ward = $('#b-ward').value, st = $('#b-status').value, so = $('#b-sort').value;
    var list = items.filter(function (c) {
      if (cat !== 'all' && c.cat !== cat) return false;
      if (ward !== 'all' && c.ward !== ward) return false;
      if (!matchStatus(c, st)) return false;
      if (q && (c.id + ' ' + c.title + ' ' + c.ward + ' ' + c.landmark + ' ' + c.desc).toLowerCase().indexOf(q) < 0) return false;
      return true;
    }).sort(sorters[so]);
    var vs = new Set(load(VOTED, []));
    $('#count').textContent = 'Showing ' + list.length + ' of ' + items.length + ' complaints';
    $('#issues').innerHTML = list.length ? list.map(function (c) { return issueCard(c, vs); }).join('') : '<div class="card pad empty" style="grid-column:1/-1"><h3>No complaints match</h3><p>Clear the search or change a filter to see more.</p></div>';
  }
  ['#b-q', '#b-cat', '#b-ward', '#b-status', '#b-sort'].forEach(function (s) { $(s).addEventListener('input', renderBoard); });

  /* ---------- officer ---------- */
  function workCard(c) {
    var p = priority(c), lv = pLevel(p), sla = slaInfo(c);
    var opts = Object.keys(STATUS).map(function (s) { return '<option value="' + s + '"' + (s === c.status ? ' selected' : '') + '>' + STATUS[s].label + '</option>'; }).join('');
    return '<article class="card work" data-id="' + c.id + '">' +
      '<div class="w-top"><div><div class="it"><span class="idtag">' + c.id + '</span>' + (c.sample ? '<span class="tag">Sample</span>' : '') + pill(c.status) + (isOpen(c) ? '<span class="prio p' + lv + '">P' + lv + ' · ' + P_LABEL[lv] + '</span>' : '') + '</div>' +
      '<h3>' + esc(c.title) + '</h3><p class="meta">' + esc(CATS[c.cat].short) + ' · ' + esc(c.ward) + (c.landmark ? ' · ' + esc(c.landmark) : '') + ' · ' + ageStr(c.created) + '</p></div><span class="sla ' + sla.state + '">' + sla.text + '</span></div>' +
      '<p class="desc">' + esc(c.desc) + '</p>' +
      '<p class="why">' + URG[c.urg].label + ' urgency · ' + plural(c.votes, 'supporter') + ' · ' + esc(CATS[c.cat].dept) + '</p>' +
      '<div class="w-form"><div><label class="sr" for="s-' + c.id + '">New status for ' + c.id + '</label><select id="s-' + c.id + '">' + opts + '</select></div>' +
      '<div><label class="sr" for="n-' + c.id + '">Note for ' + c.id + '</label><input type="text" id="n-' + c.id + '" maxlength="160" placeholder="Note for the citizen, e.g. Crew assigned" autocomplete="off"></div>' +
      '<button class="btn sm" data-update="' + c.id + '">Update</button></div></article>';
  }
  function renderOfficer() {
    var depts = {};
    Object.keys(CATS).forEach(function (k) { var d = CATS[k].dept; if (!depts[d]) depts[d] = { open: 0, late: 0 }; });
    items.forEach(function (c) { if (isOpen(c)) { var d = depts[CATS[c.cat].dept]; d.open++; if (slaInfo(c).state === 'overdue') d.late++; } });
    $('#deptRow').innerHTML = Object.keys(depts).map(function (d) {
      return '<div class="dept"><span>' + esc(d) + '</span><b>' + depts[d].open + ' open</b>' + (depts[d].late ? '<span class="late">' + depts[d].late + ' late</span>' : '') + '</div>';
    }).join('');
    var st = $('#o-status').value, ward = $('#o-ward').value;
    var list = items.filter(function (c) { return matchStatus(c, st) && (ward === 'all' || c.ward === ward); }).sort(sorters.prio);
    $('#oCount').textContent = list.length + ' of ' + items.length + ' complaints, highest priority first';
    $('#work').innerHTML = list.length ? list.map(workCard).join('') : '<div class="card pad empty"><h3>Nothing in this view</h3><p>Change the status or ward filter to see other complaints.</p></div>';
  }
  ['#o-status', '#o-ward'].forEach(function (s) { $(s).addEventListener('input', renderOfficer); });
  function applyUpdate(id) {
    var c = byId(id), card = $('.work[data-id="' + id + '"]');
    if (!c || !card) return;
    var s = $('select', card).value, note = $('input', card).value.trim();
    if (s === c.status && !note) { toast('Choose a new status or add a note.'); return; }
    if (s === 'rejected' && !note) { toast('Add a reason before rejecting a complaint.'); return; }
    if (!note) note = s === 'resolved' ? 'Marked as resolved by the department.' : 'Status changed to ' + STATUS[s].label.toLowerCase() + '.';
    c.status = s; c.history.push({ s: s, at: Date.now(), note: note });
    persist(); renderAll();
    toast(id + ' updated to ' + STATUS[s].label.toLowerCase());
  }

  /* ---------- votes, copy, global clicks ---------- */
  function toggleVote(id) {
    var c = byId(id); if (!c) return;
    var vs = load(VOTED, []), i = vs.indexOf(id);
    if (i >= 0) { vs.splice(i, 1); c.votes = Math.max(0, c.votes - 1); } else { vs.push(id); c.votes++; toast('Thanks. Your support raises the priority.'); }
    save(VOTED, vs); persist(); renderAll();
    var b = $('[data-vote="' + id + '"]'); if (b) b.focus();
  }
  function copyText(t) {
    var done = function () { toast('Copied ' + t); };
    var fallback = function () {
      var el = $('#v-' + current() + ' .idsel') || $('.idsel');
      try { var r = document.createRange(); r.selectNodeContents(el); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); toast('Selected. Press and hold to copy.'); } catch (e) { toast('Your ID is ' + t); }
    };
    try { navigator.clipboard.writeText(t).then(done, fallback); } catch (e) { fallback(); }
  }
  document.addEventListener('click', function (e) {
    var t;
    if ((t = e.target.closest('[data-vote]'))) { toggleVote(t.getAttribute('data-vote')); return; }
    if ((t = e.target.closest('[data-open]'))) { openTrack(t.getAttribute('data-open')); return; }
    if ((t = e.target.closest('[data-copy]'))) { copyText(t.getAttribute('data-copy')); return; }
    if ((t = e.target.closest('[data-update]'))) { applyUpdate(t.getAttribute('data-update')); return; }
    if (e.target.closest('[data-photo-remove]')) { photoData = null; renderPhotoBox(); return; }
    if (e.target.closest('[data-new]')) { resetForm(); $('#done').hidden = true; $('#reportForm').hidden = false; $('#main').scrollIntoView(); return; }
  });
  $('#reset').addEventListener('click', function () {
    var b = this;
    if (!b.getAttribute('data-armed')) {
      b.setAttribute('data-armed', '1'); b.textContent = 'Tap again to erase my filings';
      setTimeout(function () { b.removeAttribute('data-armed'); b.textContent = 'Reset demo data'; }, 4000);
      return;
    }
    b.removeAttribute('data-armed'); b.textContent = 'Reset demo data';
    try { localStorage.removeItem(KEY); localStorage.removeItem(MINE); localStorage.removeItem(VOTED); } catch (e) {}
    items = seed(); save(KEY, items); selectedId = null; trackMiss = '';
    $('#done').hidden = true; $('#reportForm').hidden = false; resetForm(); renderAll();
    toast('Demo data restored.');
  });

  /* ---------- routing ---------- */
  function current() { var h = location.hash.replace('#', ''); return VIEWS.indexOf(h) >= 0 ? h : 'report'; }
  function renderAll() {
    renderHero();
    var v = current();
    if (v === 'report') renderReport(); else if (v === 'track') renderTrack(); else if (v === 'board') renderBoard(); else renderOfficer();
  }
  function route(scroll) {
    var v = current();
    $$('.view').forEach(function (s) { s.hidden = s.id !== 'v-' + v; });
    $$('.tabs a').forEach(function (a) { a.setAttribute('aria-current', a.getAttribute('data-view') === v ? 'page' : 'false'); });
    renderAll();
    if (scroll) $('#main').scrollIntoView();
  }
  window.addEventListener('hashchange', function () { route(true); });

  renderPhotoBox();
  route(false);
})();