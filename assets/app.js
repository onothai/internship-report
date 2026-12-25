/* Internship Report
   อ่านข้อมูลจาก data/places.js และ data/people-xx.js แล้ววาดทุกหน้า (คำและชิ้นส่วนที่ใช้ร่วมกับฟอร์มอยู่ใน shared.js)
   แต่ละหน้าแยกด้วยส่วนท้ายของลิงก์ เช่น #/places?field=dev หรือ #/place/pea
   ถ้ามีฐานข้อมูล db.js จะดึงคนที่ขึ้นเว็บแล้วมารวมให้ก่อนเริ่ม และเติมชื่อกับช่องทางให้ถ้าเข้าสู่ระบบอยู่ */
window.IR.db.ready(function () {
  "use strict";

  const {
    FIELDS, VIA, TYPES, MONTHS_FULL, FACTS, esc, safeUrl, own, uniq, byThai, listTh, gap, fieldName, soft, fieldHtml, nameHtml, tally, norm, tokens, has,
    dateParts, span, period, effort, icon, cohort, placeLink, outLink, host, logo, contactValue, contactIcon, applied, source, portOf, record, facts
  } = window.IR, DB = window.IR.db;
  const COHORT = Number(document.body.dataset.cohort), CONTACT = (document.body.dataset.contact || "").trim();
  const guest = !!DB.google && !DB.who(); // เข้าสู่ระบบแล้วจะเห็นเพิ่ม
  const initial = DB.who().slice(0, 1).toUpperCase();
  const welcome = document.querySelector("[data-welcome]") || document.createElement("div"); // หน้าเก่าที่เบราว์เซอร์จำไว้ยังไม่มีช่องนี้
  const nameless = p => !p.name && !p.form; // ชื่อมีแต่ยังไม่ได้ขออนุญาต   คนที่กรอกฟอร์มแล้วไม่มีชื่อคือเลือกไม่แสดงเอง

  const SORTS = { most: "คนไปมากที่สุด", latest: "รุ่นล่าสุดก่อน", name: "ชื่อ ก ถึง ฮ" };
  const PEOPLE_SORTS = { latest: "รุ่นล่าสุดก่อน", name: "ชื่อ ก ถึง ฮ", place: "ที่ฝึกงาน" };


  /* ---------- เตรียมข้อมูล และตรวจว่าใส่ถูก ---------- */

  const problems = [DB.fault, DB.hint].filter(Boolean).map(t => `data/supabase.js ${t}`);
  const places = [];
  const placeById = new Map();

  (Array.isArray(window.PLACES) ? window.PLACES : []).forEach((p, i) => {
    if (!p || !p.id || !p.name) { problems.push(`places.js รายการที่ ${i + 1} ไม่มี id หรือ name`); return; }
    if (placeById.has(p.id)) { problems.push(`places.js ใช้ id ซ้ำกัน: ${p.id}`); return; }
    const place = window.IR.readPlace(p, t => { problems.push(`places.js ที่ ${p.name} ${t}`); });
    placeById.set(p.id, place);
    places.push(place);
  });

  const seen = new Set();
  const people = (Array.isArray(window.PEOPLE) ? window.PEOPLE : []).filter(Boolean).map(p => {
    const say = t => { problems.push(`${p.name || `หน้า ${p.p || "?"}`} (รหัส ${p.y || "?"}) ${t}`); };
    const person = window.IR.readPerson(p, say);
    if (seen.has(person.key)) say(`ใช้เลข p ซ้ำกับคนอื่นในรุ่น: ${p.p}`);
    seen.add(person.key);
    const place = p.at == null ? null : placeById.get(p.at) || null;
    if (p.at != null && !place) say(`ใส่ at เป็น "${p.at}" แต่ไม่มี id นี้ใน places.js`);
    person.place = place;
    person.text = norm([person.name, p.role, p.branch, person.fields.map(f => fieldName(f) + " " + FIELDS[f][1]).join(" "), person.tools.join(" "), p.did, p.got].join(" "));
    if (place) place.people.push(person);
    return person;
  });

  const YEARS = uniq(people.map(p => p.y)).filter(Boolean).sort((a, b) => a - b);
  const byYear = y => people.filter(p => p.y === y);
  // ถ้าไม่มีใครแสดงชื่อเลย หน้ารุ่นพี่ใช้ตำแหน่งแทนชื่อ
  const named = people.some(p => p.name && p.name !== window.IR.ANON), label = p => p.name || `รุ่นพี่รหัส ${p.y}`;
  if (!named) delete PEOPLE_SORTS.name;

  document.querySelectorAll('script[src*="people-"]').forEach(s => {
    const m = /people-(\d+)\.js/.exec(s.getAttribute("src"));
    // ไฟล์ที่โหลดครบแต่ยังไม่มีใคร จะบอกไว้ใน window.COHORTS
    if (m && !YEARS.includes(Number(m[1])) && !(window.COHORTS || []).includes(Number(m[1]))) problems.push(`people-${m[1]}.js ไม่มีข้อมูลเข้ามา อาจพิมพ์ผิดรูปแบบ (เช่นลืมจุลภาคหรือวงเล็บ) หรือวางผิดโฟลเดอร์`);
  });
  if (!places.length) problems.push("places.js ไม่มีข้อมูลเข้ามา อาจพิมพ์ผิดรูปแบบหรือวางผิดโฟลเดอร์");

  places.forEach(x => {
    x.people.sort((a, b) => a.y - b.y || a.p - b.p);
    x.years = uniq(x.people.map(p => p.y));
    x.last = x.years.length ? x.years[x.years.length - 1] : 0;
    x.fields = tally(x.people.flatMap(p => p.fields)).map(([f]) => f);
    x.text = norm([x.name, x.full, x.also, x.about, x.type, x.provinces.join(" "), x.address].join(" "));
  });

  const PROVINCES = tally(places.flatMap(x => x.provinces)).sort((a, b) => b[1] - a[1] || byThai(a[0], b[0]));
  const byMost = (a, b) => b.people.length - a.people.length || b.last - a.last || byThai(a.name, b.name);
  const ranked = places.slice().sort(byMost);

  window.IR.paint(YEARS);


  /* ---------- ชิ้นส่วนที่ใช้ซ้ำ ---------- */

  const cohortsOf = list => "รหัส " + uniq(list.map(p => p.y)).join(", ");

  // หน้าต่างไฟเรียงตามรุ่น คนที่ไม่ตรงตัวกรองจะเป็นช่องดับ
  function lights(list, hit) {
    const groups = YEARS.map(y => list.filter(p => p.y === y)).filter(g => g.length);
    if (hit) groups.forEach(g => g.sort((a, b) => hit.includes(b) - hit.includes(a)));
    return `<span class="lights" aria-hidden="true">${groups.map(g => `<span>${g.map(p =>
      `<i class="win${!hit || hit.includes(p) ? " lit" : ""}" style="--c:var(--y${p.y})"></i>`).join("")}</span>`).join("")}</span>`;
  }

  function saveButton(x, big) {
    const on = saved.includes(x.id);
    return big
      ? `<button class="btn" type="button" data-save="${esc(x.id)}" data-big aria-pressed="${on}">${icon("save")}<span>${on ? "บันทึกแล้ว" : "บันทึกไว้เทียบ"}</span></button>`
      : `<button class="icon-btn" type="button" data-save="${esc(x.id)}" aria-pressed="${on}" aria-label="บันทึก ${esc(x.name)}" title="บันทึกไว้เทียบ">${icon("save")}</button>`;
  }


  /* ---------- การ์ด ----------
     การ์ด 1 ใบคือ 1 ที่หรือ 1 คน กดตรงไหนของการ์ดก็เปิดหน้านั้น ยกเว้นปุ่มบันทึกกับปกพอร์ตที่มีหน้าที่ของตัวเอง */

  // hit คือคนที่ตรงตัวกรอง ไม่ใส่คือไม่ได้กรอง
  function placeCard(x, hit, h = "h2") {
    const n = x.people.length;
    return `<li class="card">${logo(x)}<${h}>${placeLink(x)}</${h}><p class="card-about">${esc(x.about)}</p>
      <div class="card-foot">${lights(x.people, hit)}<p><b>${hit && hit.length < n ? `${hit.length} จาก ${n} คน` : `${n} คน`}</b> ${n ? cohortsOf(x.people) : ""}</p>${x.provinces.length ? `<p class="card-at">${icon("pin")}${esc(x.provinces.join(", "))}</p>` : ""}</div>
      ${saveButton(x)}</li>`;
  }

  // คนที่เปิดดูพอร์ตได้แล้วจะเห็นหน้าพอร์ตเป็นปกการ์ด คนอื่นเห็นไอคอนของที่ฝึกงาน
  const coverOf = p => { const o = portOf(p); return o && !o.locked ? o : null; };
  function personCard(p) {
    const cover = coverOf(p), at = [p.place && p.place.name, p.branch].filter(Boolean).join(" ");
    return `<li class="card${cover ? " has-cover" : ""}">${cover ? `<a class="cover" href="#/port/${p.key}" aria-label="ดูพอร์ตเต็มของ ${esc(label(p))}"><img src="${esc(cover.small)}" alt="" width="320" height="453" loading="lazy"><span>${icon("zoom")}</span></a>` : ""}
      ${p.place ? logo(p.place) : `<span class="logo is-letter" aria-hidden="true">${icon("brief")}</span>`}
      <h2><a href="${esc(personHref(p))}">${esc(p.name || p.role)}</a></h2>${p.name ? `<p class="card-role">${esc(p.role)}</p>` : ""}
      <p class="card-about">${esc(at) || "ไม่ได้ระบุที่ฝึกงาน"}</p><div class="card-foot"><p>${cohort(p.y)}</p></div></li>`;
  }


  /* ---------- ที่บันทึกไว้ (เก็บในเบราว์เซอร์ของผู้ใช้เท่านั้น) ---------- */

  const STORE = "internship-report.saved";
  let saved = readSaved();
  function readSaved() {
    try {
      const v = JSON.parse(localStorage.getItem(STORE));
      return Array.isArray(v) ? uniq(v).filter(id => placeById.has(id)) : [];
    } catch (e) { return []; }
  }
  function toggleSave(id) {
    if (!placeById.has(id)) return;
    saved = saved.includes(id) ? saved.filter(x => x !== id) : saved.concat(id);
    try { localStorage.setItem(STORE, JSON.stringify(saved)); } catch (e) { /* บันทึกไม่ได้ในโหมดส่วนตัว ใช้ได้จนปิดแท็บ */ }
    showSaved();
  }
  function showSaved() {
    document.querySelectorAll("[data-save]").forEach(b => {
      const on = saved.includes(b.dataset.save);
      b.setAttribute("aria-pressed", on);
      if ("big" in b.dataset) b.querySelector("span").textContent = on ? "บันทึกแล้ว" : "บันทึกไว้เทียบ";
    });
    document.querySelectorAll("[data-saved-count]").forEach(n => { n.textContent = saved.length; n.hidden = !saved.length; });
  }


  /* ---------- ตัวกรอง ---------- */

  function readFilters(q, sorts) {
    const one = (k, ok) => { const v = q.get(k) || ""; return v && ok(v) ? v : ""; };
    return {
      q: (q.get("q") || "").slice(0, 120),
      field: one("field", v => own(FIELDS, v)),
      y: one("y", v => YEARS.includes(Number(v))),
      prov: one("prov", v => PROVINCES.some(p => p[0] === v)),
      type: one("type", v => TYPES.includes(v)),
      tool: one("tool", v => people.some(p => p.tools.includes(v))),
      sort: one("sort", v => own(sorts, v)) || Object.keys(sorts)[0]
    };
  }
  function filterHash(page, f, sorts) {
    const q = new URLSearchParams();
    Object.keys(f).forEach(k => { if (f[k] && !(k === "sort" && f[k] === Object.keys(sorts)[0])) q.set(k, f[k]); });
    const s = q.toString();
    return `#/${page}${s ? "?" + s : ""}`;
  }
  const personFits = (p, f, words, around) =>
    (!f.y || p.y === Number(f.y)) && (!f.field || p.fields.includes(f.field)) && (!f.tool || p.tools.includes(f.tool)) &&
    words.every(k => has(p.text, k) || has(around, k));

  const select = (name, label, options, value) => `<div><label for="f-${name}">${label}</label>
    <select id="f-${name}" name="${name}">${options.map(([v, l]) => `<option value="${esc(v)}"${String(v) === String(value) ? " selected" : ""}>${esc(l)}</option>`).join("")}</select></div>`;
  // สายงานเป็นเรื่องที่คนหาก่อน จึงเป็นปุ่มที่กดครั้งเดียว เรียงจากสายที่มีให้เลือกหลายแห่ง
  const inField = f => places.filter(x => x.fields.includes(f)).length;
  const fieldsByMost = Object.keys(FIELDS).sort((a, b) => inField(b) - inField(a));
  const fieldPicks = value => `<div class="picks" role="radiogroup" aria-label="สายงาน">${[["", "ทุกสายงาน"]].concat(fieldsByMost.map(k => [k, fieldName(k)])).map(([v, l]) =>
    `<label><input type="radio" name="field" value="${v}"${v === value ? " checked" : ""}><span>${esc(l)}</span></label>`).join("")}</div>`;
  const yearOptions = [["", "ทุกรุ่น"]].concat(YEARS.slice().reverse().map(y => [y, `รหัส ${y}`]));

  function filterForm(f, placeholder, selects, tool = "") {
    return `<form class="filters" role="search">
      <div><label for="f-q">ค้นหา</label>
        <div class="search">${icon("search")}<input id="f-q" name="q" type="search" value="${esc(f.q)}" placeholder="${esc(placeholder)}" autocomplete="off">
        <button class="btn filter-btn" type="button" aria-expanded="false" aria-controls="f-set">ตัวกรอง</button></div></div>
      <div class="filter-set" id="f-set">${selects}</div>
      ${fieldPicks(f.field)}
    </form>
    <div class="result"><span aria-live="polite" data-result></span><button class="chip" type="button" data-clear-tool hidden></button><button class="text-btn" type="button" data-clear hidden>ล้างตัวกรอง</button>${tool}</div>`;
  }

  // ผูกฟอร์มกับรายการ: เปลี่ยนตัวกรองแล้ววาดเฉพาะผลลัพธ์ และเก็บตัวกรองไว้ในลิงก์
  function bindFilters(page, f, sorts, draw) {
    const form = main.querySelector(".filters"), set = form.querySelector(".filter-set"), btn = form.querySelector(".filter-btn");
    const chip = main.querySelector("[data-clear-tool]"), clear = main.querySelector("[data-clear]"), picks = form.querySelector(".picks"), folded = ["y", "prov", "type"];
    const open = on => { set.classList.toggle("open", on); btn.setAttribute("aria-expanded", on); };
    function update(store) {
      const active = folded.filter(k => f[k]).length, pick = picks.querySelector(":checked");
      btn.textContent = active ? `ตัวกรอง (${active})` : "ตัวกรอง";
      chip.hidden = !f.tool;
      if (f.tool) { chip.innerHTML = `เครื่องมือ ${esc(f.tool)}${icon("x")}`; chip.setAttribute("aria-label", `เอาตัวกรองเครื่องมือ ${f.tool} ออก`); }
      clear.hidden = !(active || f.field || f.q || f.tool);
      if (pick) picks.scrollLeft = pick.parentNode.offsetLeft - (picks.clientWidth - pick.parentNode.offsetWidth) / 2; // จอแคบเลื่อนไปด้านข้าง ให้ปุ่มที่เลือกอยู่กลางเสมอ
      draw(main.querySelector("[data-result]"));
      if (store) history.replaceState(history.state, "", filterHash(page, f, sorts));
      if (page === "places") lastList = filterHash(page, f, sorts);
      showSaved();
    }
    const read = () => { new FormData(form).forEach((v, k) => { f[k] = String(v).slice(0, 120); }); update(true); };
    const reset = () => { Object.keys(f).forEach(k => { if (k !== "sort") f[k] = ""; }); [...form.elements].forEach(el => { if (el.type === "radio") el.checked = !el.value; else if (el.name && el.name !== "sort") el.value = ""; }); update(true); form.elements.q.focus({ preventScroll: true }); };
    form.addEventListener("input", read);
    form.addEventListener("submit", e => { e.preventDefault(); read(); });
    btn.addEventListener("click", () => open(!set.classList.contains("open")));
    chip.addEventListener("click", () => { f.tool = ""; update(true); });
    main.addEventListener("click", e => { if (e.target.closest("[data-clear]") && form.isConnected) reset(); }, { signal: view.signal });
    open(folded.some(k => f[k]));
    update(false);
  }


  /* ---------- หน้าภาพรวม ---------- */

  let lit = false; // ไฟติดทีละชั้นเฉพาะครั้งแรกที่เปิดเว็บ

  function overview() {
    const max = ranked.length ? ranked[0].people.length : 0;
    const top = ranked.filter(x => x.people.length === max);
    const single = places.filter(x => x.people.length === 1).length;
    const again = ranked.filter(x => x.years.length > 1);

    // แสดงไม่เกินราว 20 ชั้น ถ้าข้อมูลเยอะขึ้นจะขยับเกณฑ์ขั้นต่ำให้เอง
    let least = 2;
    while (ranked.filter(x => x.people.length >= least).length > 22) least++;
    const floors = ranked.filter(x => x.people.length >= least);

    const nb = s => `<span class="nb">${s}</span>`; // กันไม่ให้ตัดบรรทัดกลางวลี
    const headline = !max ? "ยังไม่มีข้อมูล"
      : `รุ่นพี่ไปฝึกที่ ${listTh(top.slice(0, 3).map(x => esc(x.name)))} ${nb("มากที่สุด")} ${nb(top.length === 1 ? `${max} จาก ${people.length} คน` : `ที่ละ ${max} คน`)}`;

    main.innerHTML = `
      <div class="wrap hero">
        <div class="hero-text">
          <h1>${headline}</h1>
          <p class="lead">เลือกที่ฝึกงานจาก ${places.length} แห่งที่รุ่นพี่เคยไป เปิดดูได้ว่าแต่ละที่ให้ทำอะไร ติดต่อทางไหน และรุ่นพี่เล่าว่าเป็นอย่างไร</p>
          <form class="search" role="search" data-go>
            ${icon("search")}<input type="search" name="q" aria-label="ค้นหาที่ฝึกงาน" placeholder="บริษัท ตำแหน่ง เครื่องมือ" autocomplete="off">
            <button class="btn btn-main" type="submit">ค้นหา</button>
          </form>
          <p class="hero-links"><a href="#/places">ดูทั้ง ${places.length} แห่ง</a><a href="#/people">${people.some(coverOf) ? `ดูพอร์ตรุ่นพี่ ${people.length} คน` : named ? "ดูรายชื่อรุ่นพี่" : `ดูรุ่นพี่ทั้ง ${people.length} คน`}</a><a href="#/add">เพิ่มข้อมูลของคุณ</a>${guest ? '<a class="narrow" href="#/login">เข้าสู่ระบบดูพอร์ต</a>' : ""}</p>
        </div>
        <section class="by-field" aria-labelledby="by-field-h"><h2 id="by-field-h">เลือกตามสายงาน</h2>
          <ul>${fieldsByMost.map(k => [k, fieldHtml(k), inField(k), `#/places?field=${k}`]).filter(a => a[2]).concat([["all", "ทุกสายงาน", places.length, "#/places"]])
            .map(([k, name, n, to]) => `<li><a href="${to}">${icon(k)}<span><b>${name}</b><small>${n} แห่ง</small></span></a></li>`).join("")}</ul></section>
      </div>
      ${again.length ? `<section class="band"><div class="wrap"><div class="band-head"><h2>${soft(`มี ${again.length} แห่งที่รับเด็กสาขาเรา|มากกว่าหนึ่งรุ่น`)}</h2>${again.length > 6 ? '<p class="lead">6 แห่งแรกที่มีคนไปมากที่สุด</p>' : ""}</div>
        <ul class="cards is-small">${again.slice(0, 6).map(x => placeCard(x, null, "h3")).join("")}</ul>
        <p class="more"><a class="btn" href="#/places">ดูทั้ง ${places.length} แห่ง</a></p></div></section>` : ""}
      <section class="band"><div class="wrap band-split"${YEARS.length > 3 ? " data-many" : ""}>
        <div class="band-head"><h2>รุ่นไหนไปที่ไหน</h2><p class="lead">นักศึกษารหัส ${listTh(YEARS.map(String))} รวม ${people.length} คนไปฝึกกัน ${places.length} แห่ง โดย ${single} แห่งมีรุ่นพี่ไปแค่คนเดียว</p></div>
        ${facade(floors, least, single)}
      </div></section>
      ${fieldBand()}
      ${toolBand()}
      ${whenBand()}`;

    main.querySelector("[data-go]").addEventListener("submit", e => {
      e.preventDefault();
      const q = e.target.elements.q.value.trim();
      location.hash = q ? `#/places?q=${encodeURIComponent(q)}` : "#/places";
    });
    bindFacade(floors);
    lit = true;
    return "";
  }

  // กราฟหลัก: ตึกหนึ่งหลังต่อหนึ่งรุ่น ชั้นละหนึ่งที่ฝึกงาน
  function facade(floors, least, single) {
    const per = Math.max(1, ...floors.flatMap(x => YEARS.map(y => x.people.filter(p => p.y === y).length)));
    const rows = floors.map((x, i) => {
      const towers = YEARS.map(y => {
        const g = x.people.filter(p => p.y === y);
        return `<span class="tower" data-y="${y}" aria-hidden="true">${Array.from({ length: per }, (_, n) =>
          `<i class="win${n < g.length ? " lit" : ""}" style="--c:var(--y${y})"></i>`).join("")}</span>`;
      }).join("");
      const say = `${x.name} ${x.people.length} คน ` + x.years.map(y => `รหัส ${y} จำนวน ${x.people.filter(p => p.y === y).length} คน`).join(" ");
      return `<li class="floor" style="--i:${i}"><a href="#/place/${encodeURIComponent(x.id)}" data-tip="${esc(x.id)}" aria-label="${esc(say)}"><span class="floor-name">${nameHtml(x.name)}</span>${towers}<span class="floor-n">${x.people.length}</span></a></li>`;
    }).join("");
    return `<section class="panel" aria-labelledby="facade-h">
      <div class="facade${lit ? "" : " is-first"}" style="--per:${per};--lanes:${YEARS.length}">
        <div class="facade-head">
          <div class="facade-title"><h2 id="facade-h">${soft(`ที่ที่มีรุ่นพี่ไป|ตั้งแต่ ${least} คน`)}</h2><p>1 ช่อง = รุ่นพี่ 1 คน กดเลขรุ่นเพื่อดูทีละรุ่น</p></div>
          ${YEARS.map(y => `<button class="cohort" type="button" data-cohort="${y}" aria-pressed="false" aria-label="รหัส ${y} จำนวน ${byYear(y).length} คน ดูเฉพาะรุ่นนี้" style="--c:var(--y${y})"><b>${y}</b><span>${byYear(y).length} คน</span></button>`).join("")}
        </div>
        <p class="facade-say"><span aria-live="polite" data-say></span></p>
        <ol class="floors">${rows}</ol>
      </div>
      <p class="facade-more">อีก ${places.length - floors.length} แห่งมีรุ่นพี่ไป${least > 2 ? `น้อยกว่า ${least} คน` : "แห่งละคน"} <a href="#/places">ดูทั้งหมด</a></p>
      <div class="tip" aria-hidden="true"></div>
    </section>`;
  }

  function bindFacade(floors) {
    const box = main.querySelector(".facade"), panel = box.closest(".panel"), tip = panel.querySelector(".tip"), say = box.querySelector("[data-say]");
    let only = 0;
    function show() {
      const list = only ? byYear(only) : people;
      const spots = tally(list.filter(p => p.place).map(p => p.place));
      const best = spots.filter(s => s[1] === spots[0][1]);
      box.classList.toggle("is-only", !!only);
      box.querySelectorAll("button[data-cohort]").forEach(b => b.setAttribute("aria-pressed", Number(b.dataset.cohort) === only));
      box.querySelectorAll(".floor").forEach((li, i) => {
        const x = floors[i], n = only ? x.people.filter(p => p.y === only).length : x.people.length;
        li.classList.toggle("is-dark", !n);
        li.querySelector(".floor-n").textContent = n;
        li.querySelectorAll(".tower").forEach(t => {
          const y = Number(t.dataset.y), on = !only || y === only ? x.people.filter(p => p.y === y).length : 0;
          [...t.children].forEach((w, k) => w.classList.toggle("lit", k < on));
        });
      });
      say.innerHTML = !only ? `ทุกรุ่นรวมกัน ${people.length} คน ${places.length} แห่ง`
        : `รหัส ${only} ไป ${spots.length} แห่ง ` + (best.length > 3 ? `มากที่สุดที่ละ ${best[0][1]} คน` : `มากที่สุดคือ ${listTh(best.map(s => esc(s[0].name)))} ${best.length > 1 ? "ที่ละ " : ""}${best[0][1]} คน`)
          + ` <a href="#/places?y=${only}">ดูทุกแห่งของรุ่นนี้</a>`;
    }
    box.addEventListener("click", e => {
      const b = e.target.closest("button[data-cohort]"); // <body> ก็มี data-cohort
      if (!b) return;
      const y = Number(b.dataset.cohort);
      only = only === y ? 0 : y;
      box.classList.remove("is-first");
      show();
    });

    // คำอธิบายเมื่อชี้หรือเลื่อนโฟกัสมาที่ชั้น
    const showTip = a => {
      const x = placeById.get(a.dataset.tip);
      tip.innerHTML = `<b>${esc(x.name)}</b>` + x.years.map(y => {
        const roles = tally(x.people.filter(p => p.y === y).map(p => p.role)).map(([r, n]) => esc(r) + (n > 1 ? ` ${n} คน` : ""));
        return `<div>${cohort(y)}: ${roles.join(", ")}</div>`;
      }).join("");
      const r = a.getBoundingClientRect(), b = panel.getBoundingClientRect(), h = tip.offsetHeight;
      const below = r.bottom - b.top + 4;
      tip.style.top = (r.bottom + h + 8 > window.innerHeight && r.top - h - 8 > 0 ? r.top - b.top - h - 4 : below) + "px";
      tip.classList.add("on");
    };
    const hideTip = () => tip.classList.remove("on");
    box.querySelectorAll("[data-tip]").forEach(a => {
      a.addEventListener("pointerenter", e => { if (e.pointerType !== "touch") showTip(a); });
      a.addEventListener("pointerleave", hideTip);
      a.addEventListener("focus", () => { if (a.matches(":focus-visible")) showTip(a); });
      a.addEventListener("blur", hideTip);
      a.addEventListener("keydown", e => { if (e.key === "Escape") hideTip(); });
    });
    show();
  }

  function fieldBand() {
    if (!people.length) return "";
    const total = y => byYear(y).length;
    const rows = Object.keys(FIELDS).map(f => ({
      f, n: people.filter(p => p.fields.includes(f)).length,
      by: YEARS.map(y => byYear(y).filter(p => p.fields.includes(f)).length)
    })).filter(r => r.n).sort((a, b) => b.n - a.n);
    rows.forEach(r => { r.share = r.by.map((n, i) => n / total(YEARS[i])); });
    const peak = YEARS.map((_, i) => Math.max(...rows.map(r => r.share[i])));

    // หาสายที่สัดส่วนเพิ่มขึ้นทุกรุ่น ถ้าไม่มีให้พูดถึงสายที่มากที่สุดของรุ่นล่าสุด
    const rising = YEARS.length > 1 && rows.filter(r => r.share.every((s, i) => !i || s > r.share[i - 1]))
      .sort((a, b) => (b.share[b.share.length - 1] - b.share[0]) - (a.share[a.share.length - 1] - a.share[0]))[0];
    const last = YEARS.length - 1;
    const lead = rising || rows.slice().sort((a, b) => b.share[last] - a.share[last])[0];
    const label = gap(FIELDS[lead.f][0]);
    const title = soft(rising ? `สาย${label}|เพิ่มขึ้นทุกรุ่น` : `รหัส ${YEARS[last]} |ไปสาย${label}|มากที่สุด`);
    const story = YEARS.map((y, i) => `รหัส ${y} มี ${lead.by[i]} จาก ${total(y)} คน`);
    return `<section class="band"><div class="wrap band-split">
      <div class="band-head"><h2>${title}</h2><p class="lead">${listTh(story)}</p>
        <p class="small">คอลัมน์รุ่นคือสัดส่วนของคนในรุ่นนั้น ตัวหนาคือสายที่มากที่สุดของรุ่น คนที่ทำสองสายถูกนับทั้งสองสาย ยอดรวมจึงเกินจำนวนคน</p></div>
      <div class="t-wrap"><table class="t"><thead><tr><th scope="col">สายงาน</th><th scope="col" class="c-total">รวม (คน)</th>${YEARS.map(y => `<th scope="col" class="c-y">รหัส ${y}</th>`).join("")}</tr></thead>
      <tbody>${rows.map(r => `<tr><td><a href="#/places?field=${r.f}">${fieldHtml(r.f)}</a></td>
        <td class="c-total"><span class="bar"><i style="--v:${(r.n / rows[0].n).toFixed(3)}"></i>${r.n}</span></td>
        ${r.share.map((s, i) => { const t = Math.round(s * 100) + "%"; return `<td class="c-y">${s === peak[i] ? `<b>${t}</b>` : t}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div>
    </div></section>`;
  }

  function toolBand() {
    const groups = Object.keys(FIELDS).map(f => [f, tally(people.filter(p => p.fields.includes(f)).flatMap(p => p.tools)).filter(t => t[1] > 1).slice(0, 7)])
      .filter(g => g[1].length).sort((a, b) => b[1].length - a[1].length || b[1][0][1] - a[1][0][1]);
    if (!groups.length) return "";
    return `<section class="band"><div class="wrap">
      <div class="band-head"><h2>${soft("เครื่องมือที่รุ่นพี่ได้ใช้ |แยกตามสายงาน")}</h2>
      <p class="lead">กดชื่อเครื่องมือเพื่อดูว่าใช้ที่ไหน</p></div>
      <dl class="tools">${groups.map(([f, ts]) => `<div><dt>${icon(f)}<span>${fieldHtml(f)}</span></dt><dd>${ts.map(([t, n]) =>
        `<a href="#/places?tool=${encodeURIComponent(t)}">${esc(t)} <small>${n} คน</small></a>`).join("")}</dd></div>`).join("")}</dl>
      <p class="small">นับจาก ${people.filter(p => p.tools.length).length} คนที่บอกเครื่องมือไว้ แสดงเฉพาะที่มีคนใช้ตั้งแต่ 2 คนขึ้นไป</p>
    </div></section>`;
  }

  function whenBand() {
    const dated = people.filter(p => p.from && p.to);
    const via = tally(people.flatMap(p => p.via));
    if (!dated.length && !via.length) return "";
    const hours = people.map(p => p.hours).filter(Boolean).sort((a, b) => a - b);
    const mid = hours.length ? (hours[Math.floor((hours.length - 1) / 2)] + hours[Math.ceil((hours.length - 1) / 2)]) / 2 : 0;
    const month = k => tally(dated.map(p => dateParts(p[k]).m))[0][0];
    const left = !dated.length ? "" : `<div>
      <h2>${soft(`ส่วนใหญ่ฝึกช่วง|${MONTHS_FULL[month("from")]}ถึง${MONTHS_FULL[month("to")]}`)}</h2>
      <table class="t"><thead><tr><th scope="col">รุ่น</th><th scope="col">ช่วงที่ไปตรงกันมากที่สุด</th><th scope="col">จำนวน</th></tr></thead><tbody>${YEARS.map(y => {
        const g = dated.filter(p => p.y === y);
        if (!g.length) return "";
        const [k, n] = tally(g.map(p => `${p.from}/${p.to}`))[0], [a, b] = k.split("/");
        return `<tr><td>${cohort(y)}</td><td>${soft(span(a, b).replace("ถึง ", "ถึง |"))}</td><td>${n} จาก ${g.length} คน</td></tr>`;
      }).join("")}</tbody></table>
      <p class="small">นับเฉพาะคนที่บอกวันที่ไว้${hours.length ? ` ส่วนชั่วโมงฝึกมี ${hours.length} คนที่บันทึก อยู่ระหว่าง ${hours[0]} ถึง ${hours[hours.length - 1]} ชั่วโมง ค่ากลาง ${mid} ชั่วโมง` : ""}</p></div>`;
    const right = !via.length ? "" : `<div>
      <h2>${soft(`${VIA[via[0][0]]}เป็นช่องทาง|ที่ใช้สมัครมากที่สุด`)}</h2>
      <dl class="via">${via.map(([v, n]) => `<div><dt>${esc(VIA[v])}</dt><dd>${n} คน</dd></div>`).join("")}</dl>
      <p class="small">นับจาก ${people.filter(p => p.via.length).length} คนที่บอกช่องทางไว้ บางคนใช้มากกว่าหนึ่งทาง</p></div>`;
    return `<section class="band"><div class="wrap when">${left}${right}</div></section>`;
  }


  /* ---------- หน้ารายการที่ฝึกงาน ---------- */

  let lastList = "#/places";

  function placeList(r) {
    const f = readFilters(r.query, SORTS);
    main.innerHTML = `<div class="wrap page">
      <div class="page-head"><h1>ที่ฝึกงานทั้ง ${places.length} แห่ง</h1><p class="lead">กดที่แต่ละแห่งเพื่อดูช่องทางติดต่อและงานที่รุ่นพี่ได้ทำ</p></div>
      ${filterForm(f, "บริษัท ตำแหน่ง เครื่องมือ",
        select("y", "รุ่นที่เคยไป", yearOptions, f.y) +
        select("prov", "จังหวัด", [["", "ทุกจังหวัด"]].concat(PROVINCES.map(([p, n]) => [p, `${p} (${n})`])), f.prov) +
        select("type", "ประเภท", [["", "ทุกประเภท"]].concat(TYPES.map(t => [t, t])), f.type) +
        select("sort", "เรียงตาม", Object.entries(SORTS), f.sort))}
      <ol class="cards"></ol><div class="empty" hidden></div></div>`;
    const cards = main.querySelector(".cards"), empty = main.querySelector(".empty");
    const sorter = { most: byMost, latest: (a, b) => b.last - a.last || byMost(a, b), name: (a, b) => byThai(a.name, b.name) };

    bindFilters("places", f, SORTS, out => {
      const words = tokens(f.q), perPerson = f.y || f.field || f.tool || f.q;
      const found = ranked.filter(x => (!f.prov || x.provinces.includes(f.prov)) && (!f.type || x.type === f.type))
        .map(x => ({ x, hit: x.people.filter(p => personFits(p, f, words, x.text)) }))
        .filter(({ x, hit }) => hit.length || (!x.people.length && !f.y && !f.field && !f.tool && words.every(k => has(x.text, k))));
      if (f.sort === "most") found.sort((a, b) => b.hit.length - a.hit.length || byMost(a.x, b.x));
      else found.sort((a, b) => sorter[f.sort](a.x, b.x));
      const n = found.reduce((s, r) => s + r.hit.length, 0), blind = f.prov ? places.filter(x => !x.provinces.length).length : 0;
      out.innerHTML = `<b>${found.length} แห่ง</b> รุ่นพี่ ${n} คน${blind ? ` (อีก ${blind} แห่งไม่มีข้อมูลจังหวัด)` : ""}`;
      cards.innerHTML = found.map(({ x, hit }) => placeCard(x, perPerson ? hit : null)).join("");
      cards.hidden = !found.length;
      empty.hidden = !!found.length;
      empty.innerHTML = found.length ? "" : `<h2>ไม่พบที่ฝึกงานที่ตรงกับตัวกรองนี้</h2><p>ลองใช้คำที่สั้นลง หรือเอาตัวกรองบางอย่างออก</p><button class="btn" type="button" data-clear>ล้างตัวกรอง</button>`;
    });
    return "ที่ฝึกงาน";
  }


  /* ---------- หน้าของแต่ละที่ ---------- */

  function placePage(r) {
    const x = placeById.get(r.id);
    if (!x) return notFound("ไม่พบที่ฝึกงานนี้", "ลิงก์อาจพิมพ์ผิด หรือรายการนี้ถูกลบไปแล้ว");
    const mapQuery = [x.full || x.name, x.address || (x.hq && x.hq.address) || x.provinces.join(" ")].filter(Boolean).join(" ");
    const near = x.fields.length ? places.filter(o => o !== x && o.fields.includes(x.fields[0]))
      .map(o => [o, o.people.filter(p => p.fields.includes(x.fields[0]))]).sort((a, b) => b[1].length - a[1].length || byMost(a[0], b[0])).slice(0, 6) : [];
    const side = [], before = facts(x.people);
    if (x.address) side.push(`<h3>ที่อยู่ที่รุ่นพี่เขียนไว้</h3><p>${esc(x.address)}</p>`);
    if (x.hq) side.push(`<h3>ที่ตั้งที่ค้นเพิ่ม</h3><p>${esc(x.hq.address || x.hq.provinces.join(", "))}</p><span class="small">รุ่นพี่ไม่ได้ระบุจังหวัด ข้อมูลนี้มาจาก ${outLink(x.hq.url, host(x.hq.url))}</span>`);
    if (!x.address && !x.hq) side.push(`<h3>ที่ตั้ง</h3><p>${x.provinces.length ? esc(x.provinces.join(", ")) : "รุ่นพี่ไม่ได้ระบุไว้"}</p>`);
    side[side.length - 1] += `<a class="go" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(mapQuery)}" target="_blank" rel="noopener noreferrer">${icon("pin")}ค้นใน Google Maps</a>`;
    if (safeUrl(x.web)) side.push(`<h3>เว็บไซต์</h3><p class="way">${icon("web")}<span>${outLink(x.web, host(x.web))}</span></p>`);
    const more = guest && DB.more(x.id);
    side.push(x.contacts.length || more
      ? `<h3>ช่องทางที่รุ่นพี่เขียนไว้</h3><ul>${x.contacts.map(c => `<li class="way">${contactIcon(c[0])}<span>${contactValue(c)}<span class="small">${esc(c[0])} จากรุ่นพี่รหัส ${esc(c[2])}</span></span></li>`).join("")}${more ? `<li class="way">${icon("lock")}<span><a href="#/login">เข้าสู่ระบบ</a>เพื่อดูช่องทาง${x.contacts.length ? "เพิ่ม" : ""}</span></li>` : ""}</ul>`
      : `<h3>ช่องทางติดต่อ</h3><p>รุ่นพี่ไม่ได้เขียนไว้${x.web ? " ดูได้จากเว็บไซต์" : ""}</p>`);
    if (x.note) side.push(`<h3>ข้อควรรู้</h3><p>${esc(x.note)}</p>${x.refs.filter(a => safeUrl(a[1])).map(a => `<span class="small">${outLink(a[1], a[0])}</span>`).join("")}`);

    main.innerHTML = `<div class="wrap page">
      <a class="back" href="${esc(lastList)}">${icon("back")}ที่ฝึกงานทั้งหมด</a>
      <header class="place-head">
        <div class="place-name">${logo(x)}<div><h1>${nameHtml(x.name)}</h1>${x.full && x.full !== x.name ? `<p class="full">${esc(x.full)}</p>` : ""}<p class="about">${esc(x.about)}</p></div></div>
        ${saveButton(x, true)}
        <div class="place-facts"><span class="who">${lights(x.people)}<b>รุ่นพี่ ${x.people.length} คน</b></span>
          ${x.years.map(y => `<span>${cohort(y)} จำนวน ${x.people.filter(p => p.y === y).length} คน</span>`).join("")}${x.type ? `<span>${esc(x.type)}</span>` : ""}${x.provinces.length ? `<span>${esc(x.provinces.join(", "))}</span>` : ""}</div>
      </header>
      <div class="place-body">
        <div class="place-main">${before ? `<section class="before"><h2>เรื่องที่ควรรู้ก่อนสมัคร</h2>${before}</section>` : ""}<h2>รุ่นพี่ไปทำอะไรที่นี่</h2>${x.people.slice().sort((a, b) => b.y - a.y || a.p - b.p).map(p => record(p)).join("") || "<p>ยังไม่มีข้อมูลรุ่นพี่</p>"}<p class="rec-add"><a class="btn" href="#/add?at=${encodeURIComponent(x.id)}">${icon("plus")}เคยฝึกที่นี่ เพิ่มข้อมูลของคุณ</a></p></div>
        <aside class="side" aria-label="ที่ตั้งและช่องทางติดต่อ"><h2>ติดต่อ</h2>${side.map(s => `<section>${s}</section>`).join("")}</aside>
      </div>
      ${near.length ? `<section class="near"><h2>${soft(`ที่อื่นในสาย${gap(FIELDS[x.fields[0]][0])}`)}</h2>
        <ul class="cards is-small">${near.map(([o, hit]) => placeCard(o, hit, "h3")).join("")}</ul>
        <p class="more"><a class="btn" href="#/places?field=${x.fields[0]}">ดูทุกที่ในสายนี้</a></p></section>` : ""}
    </div>`;
    showSaved();
    const who = r.query.get("who") && document.getElementById("who-" + r.query.get("who"));
    if (who) { who.classList.add("is-who"); r.focus = who.querySelector("h3"); }
    return x.name;
  }

  function personPage(r) {
    const p = people.find(o => o.key === r.id);
    if (!p) return notFound("ไม่พบรุ่นพี่คนนี้", "ลิงก์อาจพิมพ์ผิด หรือรายการนี้ถูกลบไปแล้ว");
    main.innerHTML = `<div class="wrap page"><a class="back" href="#/people">${icon("back")}รุ่นพี่ทั้งหมด</a><h1>${esc(label(p))}</h1>${record(p, true)}</div>`;
    return label(p);
  }


  /* ---------- หน้าดูรูปพอร์ตเต็ม ---------- */

  const personHref = p => (p.place ? `#/place/${encodeURIComponent(p.place.id)}?who=${p.key}` : `#/person/${p.key}`);

  // รูปในฐานข้อมูลไม่มีปุ่มเปิดเฉพาะรูป เพราะที่อยู่ของรูปมีกุญแจอยู่ ส่งต่อแล้วคนอื่นเปิดได้โดยไม่ต้องเข้าสู่ระบบ
  function portPage(r) {
    const p = people.find(o => o.key === r.id), port = p && portOf(p);
    if (!port) return notFound("ไม่มีรูปพอร์ตนี้", "ลิงก์อาจพิมพ์ผิด หรือรูปถูกเอาออกไปแล้ว");
    if (port.locked) return DB.who() ? portAgain(p) : portGate(p);
    const tried = renewed; // เพิ่งขอกุญแจใหม่มา ถ้ายังเปิดรูปไม่ได้อีกจะไม่ขอวนไปเรื่อย ๆ
    renewed = false;
    const all = byYear(p.y).filter(portOf).sort((a, b) => a.p - b.p), i = all.indexOf(p);
    const step = (o, dir, text) => (o ? `<a class="btn" href="#/port/${esc(o.key)}">${dir === "prev" ? icon("prev") : ""}<span><small>${text}</small>${esc(label(o))}</span>${dir === "next" ? icon("next") : ""}</a>` : "<span></span>");
    main.innerHTML = `<div class="wrap page">
      <a class="back" href="${esc(personHref(p))}">${icon("back")}สรุปของรุ่นพี่คนนี้</a>
      <header class="port-head">
        <div><h1>${nameHtml(label(p))}</h1><p class="lead">${esc(p.role)}${p.place ? ` ที่ ${placeLink(p.place)}` : ""}</p><p class="small">${esc(source(p))} (คนที่ ${i + 1} จาก ${all.length} คนของรุ่นที่มีรูปพอร์ต)</p></div>
        <div class="port-tools"><button class="btn" type="button" data-zoom aria-pressed="false">${icon("zoom")}<span>ขยาย</span></button>
          ${port.kept ? "" : `<a class="btn" href="${esc(port.full)}" target="_blank" rel="noopener">${icon("out")}เปิดเฉพาะรูป</a>`}</div>
      </header>
      <div class="sheet" tabindex="0" role="region" aria-label="รูปพอร์ต เลื่อนดูได้เมื่อขยาย"><img src="${esc(port.full)}" alt="หน้าพอร์ตฝึกงานของ ${esc(label(p))}"${p.port ? "" : ' width="1584" height="2242"'}></div>
      <nav class="port-nav" aria-label="พอร์ตของคนอื่นในรุ่น">${step(all[i - 1], "prev", "คนก่อนหน้า")}${step(all[i + 1], "next", "คนถัดไป")}</nav>
      <div class="port-foot">
        ${port.kept && !DB.who() ? '<p class="small">ใช้เครื่องร่วมกับคนอื่น <button class="text-btn" type="button" data-lock>ล็อกรูปพอร์ตในเครื่องนี้</button></p>' : ""}
        ${DB.admin.on() && !p.port ? '<p class="small">คุณเป็นผู้ดูแล <button class="text-btn" type="button" data-drop-port>ลบรูปนี้ออกจากเว็บ</button> <span role="status"></span></p>' : ""}
      </div>
    </div>`;

    // กดที่รูปหรือปุ่มเพื่อขยาย จุดที่กดจะอยู่ตรงเดิม
    const sheet = main.querySelector(".sheet"), img = sheet.querySelector("img"), btn = main.querySelector("[data-zoom]");
    const zoom = (x, y) => {
      const a = img.getBoundingClientRect(), fx = (x - a.left) / a.width, fy = (y - a.top) / a.height;
      const on = sheet.classList.toggle("is-zoomed");
      btn.setAttribute("aria-pressed", on);
      btn.querySelector("span").textContent = on ? "ย่อ" : "ขยาย";
      if (!on) return;
      const box = sheet.getBoundingClientRect();
      sheet.scrollLeft = fx * img.offsetWidth - Math.min(Math.max(x - box.left, 0), box.width);
      sheet.scrollTop = fy * img.offsetHeight - Math.min(Math.max(y - box.top, 0), box.height);
    };
    img.addEventListener("click", e => zoom(e.clientX, e.clientY));
    btn.addEventListener("click", () => { const a = sheet.getBoundingClientRect(); zoom(a.left + a.width / 2, a.top); });
    img.addEventListener("error", async () => {
      if (port.kept && await DB.refused(p)) {
        DB.lockPort();
        if (!img.isConnected) return;
        if (DB.who() && !tried) portAgain(p); else portGate(p, "รหัสเดิมใช้ไม่ได้แล้ว");
        return;
      }
      sheet.outerHTML = `<p class="empty">${port.kept ? "โหลดรูปไม่ได้ ตรวจอินเทอร์เน็ตแล้วเปิดหน้านี้ใหม่" : "ไม่พบไฟล์รูปของพอร์ตนี้"}</p>`;
      btn.hidden = true;
    });

    const lock = main.querySelector("[data-lock]"), drop = main.querySelector("[data-drop-port]");
    if (lock) lock.addEventListener("click", () => { DB.lockPort(); render(true); });
    if (drop) drop.addEventListener("click", async () => {
      if (!drop.dataset.sure) { drop.dataset.sure = "1"; drop.textContent = "กดอีกครั้งเพื่อลบถาวร"; return; }
      drop.disabled = true;
      try { await DB.dropPort(p.y, p.p); }
      catch (e) { drop.disabled = false; drop.nextElementSibling.textContent = e.message; return; }
      if (!sheet.isConnected) return;
      const done = document.createElement("p");
      done.className = "empty"; done.tabIndex = -1;
      done.textContent = `ลบรูปนี้ออกจากเว็บแล้ว ให้ลบไฟล์ ${p.y}/${p.p}.webp กับ ${p.y}/${p.p}-s.webp ในโฟลเดอร์ port ของเครื่องคุณด้วย ไม่อย่างนั้นรูปจะกลับมาเมื่อเพิ่มรูปครั้งหน้า`;
      sheet.replaceWith(done); done.focus();
      main.querySelector(".port-tools").remove(); main.querySelector(".port-foot").remove();
    });
    return `พอร์ตของ ${label(p)}`;
  }

  // เข้าสู่ระบบอยู่แต่กุญแจเปิดรูปหมดเวลา ขอใหม่ให้เองแล้ววาดหน้าเดิม
  let renewed = false;
  function portAgain(p) {
    const now = view;
    main.innerHTML = `<div class="wrap page"><a class="back" href="${esc(personHref(p))}">${icon("back")}สรุปของรุ่นพี่คนนี้</a>
      <div class="page-head"><h1>${nameHtml(label(p))}</h1><p class="lead" role="status">กำลังเปิดพอร์ต</p></div></div>`;
    DB.look(true).then(ok => {
      if (view !== now) return; // เปิดหน้าอื่นไปแล้ว
      renewed = ok && !(portOf(p) || {}).locked;
      if (renewed) render(true); else portGate(p, DB.who() ? "เปิดพอร์ตไม่ได้ ตรวจว่าวันที่และเวลาของเครื่องนี้ถูกต้อง" : "หมดเวลาเข้าสู่ระบบ ให้เข้าสู่ระบบอีกครั้ง");
    }).catch(e => {
      if (view !== now) return;
      if (e.kind === "login") portGate(p, e.message);
      else main.querySelector(".lead").textContent = `เปิดพอร์ตไม่ได้ ${e.message} ตรวจอินเทอร์เน็ตแล้วเปิดหน้านี้ใหม่`;
    });
    return `พอร์ตของ ${label(p)}`;
  }

  // รูปในฐานข้อมูลที่ยังเปิดไม่ได้: ให้เข้าสู่ระบบ หรือใส่รหัสถ้าผู้ดูแลตั้งไว้   เปิดได้แล้ววาดหน้าเดิมใหม่เป็นรูป
  function portGate(p, text) {
    const title = `${DB.google ? "เข้าสู่ระบบ" : "ใส่รหัส"}เพื่อดูพอร์ต`;
    const code = !DB.byPass() ? "" : `<form class="send gate" novalidate>
        <div class="field"><label for="port-pass">รหัสดูพอร์ต</label><input id="port-pass" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" aria-describedby="port-pass-h"></div>
        <div class="send-row"><button class="btn${DB.google ? "" : " btn-main"}" type="submit">เปิดดู</button></div>
        <p class="said" role="status"></p>
        <p class="hint" id="port-pass-h">ขอรหัสจากผู้ดูแลเว็บ ใส่ครั้งเดียวดูพอร์ตได้ทุกคนไป 12 ชั่วโมงในเครื่องนี้</p>
      </form>`;
    main.innerHTML = `<div class="wrap page">
      <a class="back" href="${esc(personHref(p))}">${icon("back")}สรุปของรุ่นพี่คนนี้</a>
      <div class="page-head"><h1>${title}</h1><p class="lead">พอร์ตของ ${esc(label(p))}${p.place ? ` ที่ ${placeLink(p.place)}` : ""} ในรูปมีชื่อและรูปถ่าย และบางหน้ามีเบอร์โทรหรืออีเมล จึงเปิดให้เฉพาะคนที่${DB.google ? `ใช้อีเมล <span class="nb">@${esc(DB.mail)}</span>` : "มีรหัส"}</p></div>
      ${!DB.google ? code : signIn(`#/port/${p.key}`, text) + (code && `<details class="other"><summary>ไม่มีอีเมลมหาวิทยาลัย แต่มีรหัสจากผู้ดูแล</summary>${code}</details>`)}</div>`;
    const form = main.querySelector("form");
    if (!form) return title;
    const input = form.querySelector("input"), b = form.querySelector("button"), said = form.querySelector(".said");
    const say = (t, bad) => { said.textContent = t; said.classList.toggle("is-bad", !!bad); };
    if (!DB.google) say(text || "", true);
    form.addEventListener("submit", async e => {
      e.preventDefault();
      if (b.disabled) return;
      if (!input.value.trim()) { say("ใส่รหัสก่อน", true); input.focus(); return; }
      b.disabled = true;
      say("กำลังตรวจรหัส");
      try {
        const ok = await DB.openPort(input.value);
        if (!form.isConnected) return; // เปิดหน้าอื่นไปแล้ว
        if (ok) { render(true); window.scrollTo(0, 0); return; }
        say("รหัสไม่ถูก ดูตัวพิมพ์เล็กและใหญ่แล้วลองใหม่", true);
      } catch (err) { say(err.message + (err.kind === "off" ? " ตรวจอินเทอร์เน็ตแล้วลองใหม่" : ""), true); }
      b.disabled = false;
      input.focus();
    });
    return title;
  }


  /* ---------- เข้าสู่ระบบ ---------- */

  let before = DB.back || "#/"; // หน้าที่เปิดอยู่ก่อนมาหน้าเข้าสู่ระบบ
  // Google ไม่ให้เข้าสู่ระบบในเบราว์เซอร์ที่ฝังอยู่ในแอป   LINE มีคำสั่งให้เปิดลิงก์ในเบราว์เซอร์ของเครื่องได้
  const UA = navigator.userAgent, inLine = /\bLine\//i.test(UA), inApp = inLine || /FBA[NV]|FB_IAB|Instagram|MicroMessenger|TikTok|musical_ly|; wv\)/i.test(UA);
  // Chrome บน iPhone ขึ้นแถบบอกบัญชีของแอปเองทุกครั้งที่เปิดจากแอปอื่น คนจึงเข้าใจว่าเข้าเว็บนี้ด้วยบัญชีนั้นแล้ว
  const chromeBar = /\bCriOS\//.test(UA) ? "ถ้า Chrome ขึ้นแถบ “ลงชื่อเข้าใช้ด้วย” พร้อมอีเมลอื่น นั่นคือบัญชีของแอป Chrome ยังไม่ใช่การเข้าสู่ระบบของเว็บนี้" : "";
  const GOOGLE = '<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#ea4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285f4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#fbbc05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34a853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';

  // ปุ่มเข้าสู่ระบบ ใช้ทั้งหน้าเข้าสู่ระบบและหน้าพอร์ตที่ยังล็อกอยู่   back คือหน้าที่จะกลับไปเมื่อเข้าได้แล้ว
  function signIn(back, text, extra) {
    const here = location.hash, open = `${location.pathname}?openExternalBrowser=1${here}`;
    const [button, hint] = inLine ? [`<a class="btn btn-main" href="${esc(open)}">${icon("out")}เปิดใน Chrome หรือ Safari</a>`, "Google ไม่ให้เข้าสู่ระบบในหน้าต่างของ LINE เปิดในเบราว์เซอร์ก่อนแล้วกดเข้าสู่ระบบที่นั่น"]
      : inApp ? [`<button class="btn btn-main" type="button" data-copy-link="${esc(here)}">${icon("copy")}<span>คัดลอกลิงก์</span></button>`, "Google ไม่ให้เข้าสู่ระบบในหน้าต่างของแอปนี้ คัดลอกลิงก์ไปเปิดใน Chrome หรือ Safari แล้วกดเข้าสู่ระบบที่นั่น"]
      : [`<button class="btn google" type="button" data-google="${esc(back)}">${GOOGLE}ลงชื่อเข้าใช้ด้วย Google</button>`, `ใช้บัญชี @${esc(DB.mail)} ถ้าขึ้นหน้าล็อกอินของมหาวิทยาลัย ให้ใส่ <span class="nb">SU IT account</span> ตามปกติ เว็บได้แค่อีเมลของคุณ ไม่เห็นรหัสผ่าน <a href="privacy.html">เว็บเก็บอะไรบ้าง</a>`];
    return `<div class="send sign"><p class="sign-now"><span class="me-dot">${icon("user")}</span><span><b>ยังไม่ได้เข้าสู่ระบบ</b>ตอนนี้ดูแบบผู้เยี่ยมชม</span></p>
      <p class="said is-bad" role="status" data-said-login>${esc(text)}</p><div class="send-row">${button}${extra || ""}</div><p class="hint">${hint}</p>${chromeBar && `<p class="hint">${chromeBar}</p>`}</div>`;
  }

  function loginPage() {
    const me = DB.who(), { note, wrong } = DB;
    DB.note = DB.wrong = "";
    if (me) {
      main.innerHTML = `<div class="wrap page"><div class="page-head"><h1>บัญชีของคุณ</h1></div>
        <div class="send sign"><p class="sign-now"><span class="me-dot is-in">${esc(initial)}</span><span><b>เข้าสู่ระบบแล้ว</b><span class="mail">${esc(me)}</span></span></p>
          <p>${DB.admin.on() ? "ในฐานะผู้ดูแล จนกว่าจะปิดแท็บนี้" : "ดูรูปพอร์ตเต็ม ชื่อรุ่นพี่ และช่องทางติดต่อได้ครบ"}</p>
          <p class="said is-bad" role="status">${esc(note)}</p>
          <div class="send-row"><a class="btn btn-main" href="#/people">ดูพอร์ตรุ่นพี่</a>${DB.admin.on() ? '<a class="btn" href="review.html">ไปหน้าตรวจ</a>' : ""}<button class="btn" type="button" data-leave>ออกจากระบบ</button></div>
          ${DB.admin.on() ? "" : '<p class="hint">เครื่องนี้จะจำไว้จนกว่าจะกดออกจากระบบ ถ้าใช้เครื่องร่วมกับคนอื่น ให้ออกเมื่อดูเสร็จ</p>'}</div></div>`;
      return "บัญชีของคุณ";
    }
    if (!DB.google) return notFound("เข้าสู่ระบบจากหน้านี้ไม่ได้", /^http/.test(location.protocol) ? "ผู้ดูแลยังไม่ได้เปิดให้เข้าสู่ระบบ" : "หน้านี้ใช้ได้บนเว็บออนไลน์เท่านั้น");
    const ports = people.filter(portOf).length, more = places.filter(x => DB.more(x.id)).length;
    const title = wrong ? "เข้าด้วยบัญชีนี้ไม่ได้" : "เข้าสู่ระบบ";
    main.innerHTML = `<div class="wrap page"><div class="page-head"><h1>${title}</h1><p class="lead">${wrong
        ? `<b class="mail">${esc(wrong)}</b> ไม่ใช่อีเมลของมหาวิทยาลัย เว็บนี้ให้เข้าได้เฉพาะ <span class="nb">@${esc(DB.mail)}</span> กดปุ่ม Google อีกครั้งแล้วเลือกบัญชีมหาวิทยาลัย`
        : `ใช้อีเมลมหาวิทยาลัย <span class="nb">@${esc(DB.mail)}</span> แล้วดูได้ครบทุกอย่างบนเว็บนี้`}</p></div>
      ${signIn(before, note, `<a class="btn" href="${esc(before.startsWith("#/port/") ? "#/people" : before)}">ดูต่อแบบผู้เยี่ยมชม</a>`)}
      <section class="sees"><h2>เข้าสู่ระบบแล้วเห็นเพิ่ม</h2><ul class="perks">
        <li>${icon("design")}<b>รูปพอร์ตเต็ม</b><span>ของรุ่นพี่${ports ? ` ${ports} คน` : ""}</span></li><li>${icon("user")}<b>ชื่อรุ่นพี่</b><span>จะได้รู้ว่าถามใครต่อได้</span></li>${more ? `<li>${icon("mail")}<b>ช่องทางติดต่อ</b><span>ของอีก ${more} แห่ง</span></li>` : ""}</ul>
        <p>ผู้เยี่ยมชมค้นหาที่ฝึกงาน อ่านว่ารุ่นพี่ทำอะไร และเพิ่มข้อมูลของตัวเองได้โดย<span class="nb">ไม่ต้องเข้าสู่ระบบ</span></p></section></div>`;
    return title;
  }


  /* ---------- หน้าเพิ่มข้อมูล (ฟอร์มอยู่ใน form.js) ---------- */

  function addPage(r) {
    main.innerHTML = '<div class="wrap page"></div>';
    const page = main.firstElementChild;
    if (!YEARS.includes(COHORT)) page.style.setProperty(`--y${COHORT}`, "var(--data)"); // รุ่นที่ยังไม่มีใครบนเว็บยังไม่มีสี
    window.IR.form.mount(page, COHORT, CONTACT, r.query.get("at"));
    before = "#/add";
    history.replaceState(history.state, "", before); // เลือกที่ให้แล้ว โหลดหน้าใหม่ต้องไม่ทับที่ที่คนกรอกเปลี่ยนเอง
    return "เพิ่มข้อมูลฝึกงาน";
  }


  /* ---------- หน้ารายชื่อรุ่นพี่ ---------- */

  function peopleList(r) {
    const f = readFilters(r.query, PEOPLE_SORTS);
    const covers = people.some(coverOf);
    let shown = [];
    main.innerHTML = `<div class="wrap page">
      <div class="page-head"><h1>รุ่นพี่ทั้ง ${people.length} คน</h1><p class="lead">${covers ? `กดรูปเพื่อดูพอร์ตเต็ม กด${named ? "ชื่อ" : "ตำแหน่ง"}เพื่ออ่านว่าได้ทำอะไรและเล่าว่าอย่างไร` : "กดที่แต่ละคนเพื่ออ่านว่าได้ทำอะไรและเล่าว่าอย่างไร"}${guest && people.some(nameless) ? ` <a href="#/login">เข้าสู่ระบบ</a>แล้วจะเห็นชื่อ${named ? "ครบ" : ""}${covers ? "" : "และรูปพอร์ต"}` : ""}</p></div>
      ${filterForm(f, named ? "ชื่อ ที่ฝึกงาน ตำแหน่ง" : "ที่ฝึกงาน ตำแหน่ง เครื่องมือ",
        select("y", "รุ่น", yearOptions, f.y) + select("sort", "เรียงตาม", Object.entries(PEOPLE_SORTS), f.sort),
        `<button class="text-btn csv" type="button" data-csv>${icon("down")}ดาวน์โหลดเป็นตาราง (CSV)</button>`)}
      <ol class="cards"></ol><div class="empty" hidden></div></div>`;
    const cards = main.querySelector(".cards"), empty = main.querySelector(".empty"), made = new Map();
    // กรองแล้วใช้การ์ดใบเดิม ปกพอร์ตจะได้ไม่ต้องโหลดใหม่
    const cardOf = p => {
      if (!made.has(p)) { const t = document.createElement("template"); t.innerHTML = personCard(p); made.set(p, t.content.firstElementChild); }
      return made.get(p);
    };
    const placeName = p => (p.place ? p.place.name : "\uffff");
    const sorter = {
      latest: (a, b) => b.y - a.y || a.p - b.p,
      name: (a, b) => !a.name - !b.name || byThai(a.name, b.name),
      place: (a, b) => byThai(placeName(a), placeName(b)) || b.y - a.y || a.p - b.p
    };
    bindFilters("people", f, PEOPLE_SORTS, out => {
      const words = tokens(f.q);
      shown = people.filter(p => personFits(p, f, words, p.place ? p.place.text : "")).sort(sorter[f.sort]);
      out.innerHTML = `<b>${shown.length} คน</b>`;
      cards.replaceChildren(...shown.map(cardOf));
      cards.hidden = !shown.length;
      empty.hidden = !!shown.length;
      empty.innerHTML = shown.length ? "" : `<h2>ไม่พบรุ่นพี่ที่ตรงกับตัวกรองนี้</h2><p>ลองใช้คำที่สั้นลง หรือเอาตัวกรองบางอย่างออก</p><button class="btn" type="button" data-clear>ล้างตัวกรอง</button>`;
      main.querySelector("[data-csv]").disabled = !shown.length;
    });
    main.querySelector("[data-csv]").addEventListener("click", () => downloadCsv(shown));
    return "รุ่นพี่";
  }

  function csvOf(list) {
    const cols = [
      ["รหัส", p => p.y], ...(named ? [["ชื่อ", p => p.name]] : []), ["ที่ฝึกงาน", p => (p.place ? p.place.name : "")], ["ชื่อเต็มของที่ฝึกงาน", p => (p.place ? p.place.full : "")],
      ["สาขาหรือแผนก", p => p.branch], ["ตำแหน่ง", p => p.role], ["สายงาน", p => p.fields.map(fieldName).join(", ")],
      ["จังหวัด", p => (p.place ? p.place.provinces.join(", ") : "")], ["ประเภท", p => (p.place ? p.place.type : "")],
      ["วันเริ่ม", p => p.from], ["วันจบ", p => p.to], ["ช่วงฝึก", p => period(p)], ["จำนวนวัน", p => p.days], ["จำนวนชั่วโมง", p => p.hours],
      ["งานที่ทำ", p => p.did], ["สิ่งที่ได้", p => p.got], ["บรรยากาศ", p => p.felt], ["เครื่องมือ", p => p.tools.join(", ")],
      ["สมัครทาง", applied]
    ].concat(FACTS.filter(([, text]) => list.some(text)), [["หมายเหตุ", p => p.note], ["ที่มา", source]]);
    // ช่องที่ขึ้นต้นด้วยเครื่องหมายสูตรจะถูกใส่ ' นำหน้า Excel จะได้ไม่คิดว่าเป็นสูตร
    const cell = v => { let s = String(v == null ? "" : v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    return "\uFEFF" + [cols.map(c => cell(c[0]))].concat(list.map(p => cols.map(c => cell(c[1](p))))).map(r => r.join(",")).join("\r\n");
  }
  function downloadCsv(list) {
    const url = URL.createObjectURL(new Blob([csvOf(list)], { type: "text/csv;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "internship-report.csv" });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }


  /* ---------- หน้าที่บันทึกไว้ ---------- */

  function savedPage() {
    const list = saved.map(id => placeById.get(id));
    if (!list.length) {
      main.innerHTML = `<div class="wrap page"><div class="page-head"><h1>ยังไม่ได้บันทึกที่ไหน</h1><p class="lead">กดรูปที่คั่นหนังสือบนการ์ดหรือในหน้าของแต่ละที่ แล้วที่เหล่านั้นจะมาเรียงให้เทียบกันในหน้านี้</p></div><a class="btn btn-main" href="#/places">ดูที่ฝึกงาน</a></div>`;
      return "ที่บันทึกไว้";
    }
    const none = '<span class="none">ไม่มีข้อมูล</span>';
    const items = a => (a.length ? `<ul>${a.map(v => `<li>${v}</li>`).join("")}</ul>` : none);
    const rows = [
      ["รุ่นพี่ที่เคยไป", x => `${lights(x.people)}<br>${x.people.length} คน ${cohortsOf(x.people)}`],
      ["สายงาน", x => items(x.fields.map(fieldHtml))],
      ["ตำแหน่งที่เคยทำ", x => items(uniq(x.people.map(p => p.role)).map(esc))],
      ["เครื่องมือ", x => esc(uniq(x.people.flatMap(p => p.tools)).join(", ")) || none],
      ["จังหวัด", x => esc(x.provinces.join(", ")) || none],
      ["ประเภท", x => esc(x.type) || none],
      ["ชั่วโมงฝึก", x => { const h = uniq(x.people.map(p => p.hours).filter(Boolean)).sort((a, b) => a - b); return h.length ? `${h.length > 1 ? `${h[0]} ถึง ${h[h.length - 1]}` : h[0]} ชั่วโมง` : none; }],
      ["ช่องทางติดต่อ", x => items(x.contacts.map(c => { const v = contactValue(c); return v[0] === "<" || String(c[1]).startsWith(c[0]) ? v : `${esc(c[0])} ${v}`; }).concat(safeUrl(x.web) ? outLink(x.web, host(x.web)) : []))]
    ];
    // เรื่องก่อนสมัครขึ้นเฉพาะเมื่อมีอย่างน้อยหนึ่งแห่งที่มีข้อมูล
    rows.splice(-1, 0, ...FACTS.filter(([, text]) => list.some(x => x.people.some(text)))
      .map(([k, text]) => [k, x => items(uniq(x.people.slice().sort((a, b) => b.y - a.y).map(text).filter(Boolean)).map(esc))]));
    main.innerHTML = `<div class="wrap page">
      <div class="page-head-row"><div class="page-head"><h1>ที่บันทึกไว้ ${list.length} แห่ง</h1><p class="lead">${list.length > 1 ? "เทียบกันทีละเรื่อง" : "บันทึกเพิ่มอีกแห่งเพื่อเทียบกัน"} รายการนี้เก็บไว้ในเบราว์เซอร์เครื่องนี้เท่านั้น</p></div>
        <button class="btn" type="button" data-unsave-all>ล้างทั้งหมด</button></div>
      <div class="scroller" tabindex="0" role="region" aria-label="ตารางเปรียบเทียบ เลื่อนไปด้านข้างได้"><table class="cmp" style="--n:${list.length}">
        <thead><tr><td></td>${list.map(x => `<th scope="col">${logo(x)}${placeLink(x)}<br><button class="text-btn" type="button" data-unsave="${esc(x.id)}" aria-label="เอา ${esc(x.name)} ออก">เอาออก</button></th>`).join("")}</tr></thead>
        <tbody>${rows.map(([k, fn]) => `<tr><th scope="row">${k}</th>${list.map(x => `<td>${fn(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div></div>`;
    return "ที่บันทึกไว้";
  }


  /* ---------- หน้าเกี่ยวกับข้อมูล ---------- */

  function aboutPage() {
    const added = places.filter(x => x.hq).length, blind = places.filter(x => !x.provinces.length).length;
    const book = people.filter(p => !p.form), form = people.filter(p => p.form);
    const lost = book.filter(p => !p.place).length, noted = book.filter(p => p.note), shown = people.filter(portOf).length, hidden = people.filter(nameless).length;
    const count = list => listTh(YEARS.filter(y => list.some(p => p.y === y)).map(y => `รหัส ${y} จำนวน ${list.filter(p => p.y === y).length} คน`));
    const told = people.some(p => FACTS.some(([, text]) => text(p)));
    main.innerHTML = `<div class="wrap page"><div class="page-head"><h1>เกี่ยวกับข้อมูล</h1></div><div class="prose">
      <section><h2>ข้อมูลมาจากไหน</h2>
        ${book.length ? `<p>มาจากพอร์ตฝึกงานของรุ่นพี่ ${book.length} คน ${count(book)} ทุกรายการมีเลขหน้าของพอร์ตกำกับไว้</p>
        <p>ข้อความเรื่องงานที่ทำ สิ่งที่ได้ และบรรยากาศ เป็นการสรุปให้สั้นลง ไม่ใช่คำพูดตรงตัวของรุ่นพี่ ช่องที่พอร์ตไม่ได้เขียนถูกเว้นว่างไว้</p>` : ""}
        ${form.length ? `<p>อีก ${form.length} คนกรอกเองผ่านฟอร์ม ${count(form)} และผู้ดูแลเว็บตรวจก่อนนำขึ้น</p>` : ""}</section>
      <section><h2>ควรตรวจอีกครั้งก่อนใช้</h2><ul>
        <li>ช่องทางติดต่อมาจากปีที่รุ่นพี่ไปฝึก คนรับผิดชอบหรือเบอร์อาจเปลี่ยนไปแล้ว</li>
        <li>การที่รุ่นพี่เคยไปไม่ได้แปลว่าปีนี้ยังรับ ให้สอบถามที่นั่นโดยตรง</li>
        ${added ? `<li>ที่ตั้งของ ${added} แห่งค้นเพิ่มจากเว็บ เพราะพอร์ตไม่ได้บอก มีลิงก์ที่มาในหน้าของที่นั้น${blind ? ` ส่วนอีก ${blind} แห่งยังไม่มีข้อมูลที่ตั้ง` : ""}</li>` : ""}
        ${lost ? `<li>มี ${lost} คนที่พอร์ตไม่ได้ระบุชื่อบริษัท จึงนับเป็นรุ่นพี่แต่ไม่ถูกนับในที่ฝึกงานแห่งไหน</li>` : ""}
      </ul></section>
      ${book.length ? `<section><h2>เรื่องที่พอร์ตไม่ได้บอก</h2><p>แทบไม่มีพอร์ตไหนพูดถึงเบี้ยเลี้ยง รูปแบบการทำงาน และวันปิดรับสมัคร${told ? " ดูได้จากคนที่กรอกฟอร์ม ซึ่งขึ้นในหน้าของแต่ละที่ ถ้าที่ไหนไม่มี" : ""} ควรถามเรื่องเหล่านี้ตอนติดต่อหรือสัมภาษณ์</p></section>` : ""}
      ${noted.length ? `<section><h2>รายการที่มีหมายเหตุ</h2><ul>${noted.map(p => `<li>รหัส ${p.y} หน้า ${esc(p.p)}: ${esc(p.note)}</li>`).join("")}</ul></section>` : ""}
      <section><h2>ข้อมูลส่วนตัว</h2><p>ข้อความบนเว็บมีแค่${named ? "ชื่อ " : ""}ตำแหน่งและประสบการณ์ของรุ่นพี่ ไม่ได้นำรหัสนักศึกษา เบอร์โทรและอีเมลส่วนตัว วันเกิด หรือเกรดมาใส่</p>
        ${hidden ? `<p>ชื่อของรุ่นพี่ ${hidden} คน${guest ? `เห็นได้เฉพาะคนที่เข้าสู่ระบบด้วยอีเมล @${esc(DB.mail)}` : "ไม่ได้แสดงไว้"} เพราะยังไม่ได้ขออนุญาตเจ้าของให้เปิดกับทุกคน</p>` : ""}
        ${shown ? `<p>รูปพอร์ตเต็มของ ${shown} คนแสดงตามต้นฉบับ จึงมี${named ? "" : "ชื่อและ"}รูปถ่ายของเจ้าของ และบางหน้ามีรหัสนักศึกษา เบอร์โทร หรืออีเมลอยู่ในรูป${people.some(p => (portOf(p) || {}).kept) ? ` เปิดดูได้เฉพาะคนที่${DB.google ? `เข้าสู่ระบบด้วยอีเมล @${esc(DB.mail)}` : "มีรหัสจากผู้ดูแลเว็บ"}` : ""}</p>` : ""}
        ${DB.google ? "<p>เมื่อเข้าสู่ระบบ เว็บเก็บอีเมลและเวลาที่เข้าไว้ในฐานข้อมูลออนไลน์ (Supabase) เพื่อตรวจว่าเป็นคนของมหาวิทยาลัย ไม่ได้รหัสผ่านของคุณ <a href=\"privacy.html\">อ่านเรื่องข้อมูลส่วนตัวทั้งหมด</a></p>" : ""}
        <p>ถ้าเป็นเจ้าของข้อมูลและอยากให้แก้หรือลบ ให้แจ้งผู้ดูแลเว็บ${CONTACT ? `ที่ ${contactValue(["", CONTACT])}` : ""}</p></section>
      <section><h2>เพิ่มข้อมูลของคุณ</h2><p>ไปฝึกงานมาแล้วและอยากเล่าให้รุ่นน้องฟัง <a href="#/add">เพิ่มข้อมูลฝึกงานของคุณ</a> เลือกได้ว่าจะแสดงชื่อจริงหรือไม่</p></section>
    </div></div>`;
    return "เกี่ยวกับข้อมูล";
  }

  function notFound(title, text) {
    main.innerHTML = `<div class="wrap page"><div class="page-head"><h1>${esc(title || "ไม่พบหน้านี้")}</h1><p class="lead">${esc(text || "ลิงก์อาจพิมพ์ผิด")}</p></div><a class="btn btn-main" href="#/places">ดูที่ฝึกงานทั้งหมด</a></div>`;
    return title || "ไม่พบหน้านี้";
  }


  /* ---------- เปลี่ยนหน้า ---------- */

  const main = document.getElementById("main");
  const PAGES = { "": overview, places: placeList, place: placePage, people: peopleList, person: personPage, port: portPage, saved: savedPage, add: addPage, login: loginPage, about: aboutPage };
  let view = new AbortController();

  function route() {
    const raw = location.hash.replace(/^#\/?/, ""), i = raw.indexOf("?");
    const [page, ...rest] = (i < 0 ? raw : raw.slice(0, i)).split("/");
    let id = rest.join("/");
    try { id = decodeURIComponent(id); } catch (e) { /* ลิงก์พัง ใช้ค่าดิบ */ }
    return { page, id, query: new URLSearchParams(i < 0 ? "" : raw.slice(i + 1)), focus: null };
  }

  function render(moved) {
    const r = route();
    if (r.page !== "login") before = location.hash || "#/";
    view.abort();
    view = new AbortController();
    const draw = own(PAGES, r.page) ? PAGES[r.page] : () => notFound();
    const title = draw(r);
    document.title = title ? `${title} | Internship Report` : "Internship Report | ที่ฝึกงานของรุ่นพี่";
    const section = { place: "places", person: "people", port: "people" }[r.page] || r.page;
    document.querySelectorAll(".nav a, .me").forEach(a => (a.dataset.page === section ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
    closeMenu();
    showSaved();
    if (moved) {
      const h = r.focus || main.querySelector("h1");
      if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
    }
    return r;
  }

  // จำตำแหน่งที่เลื่อนไว้ของแต่ละหน้า กดย้อนกลับแล้วจะอยู่ที่เดิม
  const spots = (() => { try { return JSON.parse(sessionStorage.getItem("internship-report.scroll")) || {}; } catch (e) { return {}; } })();
  let count = Object.keys(spots).length;
  const stamp = () => {
    const old = history.state && history.state.k;
    if (old) return [old, true];
    const k = "s" + ++count + "-" + performance.now().toFixed(0);
    history.replaceState({ k }, "");
    return [k, false];
  };
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  let [here, returning] = stamp();
  const place = (r, back) => {
    if (back) window.scrollTo(0, spots[here] || 0);
    else if (r.focus) window.scrollTo(0, (r.focus.closest(".rec") || r.focus).getBoundingClientRect().top + window.scrollY - 16);
    else window.scrollTo(0, 0);
  };

  window.addEventListener("hashchange", () => {
    if (location.hash && !location.hash.startsWith("#/")) return;
    spots[here] = window.scrollY;
    const [k, back] = stamp();
    here = k;
    welcome.textContent = "";
    place(render(true), back);
  });
  window.addEventListener("pagehide", () => {
    spots[here] = window.scrollY;
    try { sessionStorage.setItem("internship-report.scroll", JSON.stringify(spots)); } catch (e) { /* ไม่เป็นไร */ }
  });

  const menuBtn = document.querySelector(".menu-btn"), nav = document.getElementById("nav");
  function closeMenu() { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); }
  menuBtn.addEventListener("click", () => menuBtn.setAttribute("aria-expanded", nav.classList.toggle("open")));
  document.querySelector(".skip").addEventListener("click", e => { e.preventDefault(); main.tabIndex = -1; main.focus(); });

  document.addEventListener("click", e => {
    const hit = s => e.target.closest(s);
    let b;
    const said = main.querySelector("[data-said-login]");
    if ((b = hit("[data-google]"))) DB.goGoogle(b.dataset.google).catch(() => { said.textContent = "เบราว์เซอร์นี้ปิดการจดจำข้อมูลของเว็บไว้ จึงเข้าสู่ระบบไม่ได้ ลองเปิดนอกโหมดส่วนตัว"; });
    else if ((b = hit("[data-copy-link]"))) window.IR.form.copy(location.origin + location.pathname + b.dataset.copyLink).then(ok => { b.querySelector("span").textContent = ok ? "คัดลอกแล้ว" : "คัดลอกไม่ได้"; });
    else if ((b = hit("[data-leave]"))) { b.disabled = true; b.textContent = "กำลังออก"; DB.leave().then(() => { history.replaceState(null, "", location.pathname + location.search + "#/"); location.reload(); }); }
    else if (hit("[data-welcome-off]")) welcome.textContent = "";
    else if (hit("[data-reload]")) location.reload();
    else if ((b = hit("[data-save]"))) toggleSave(b.dataset.save);
    else if ((b = hit("[data-unsave]"))) { toggleSave(b.dataset.unsave); render(true); }
    else if (hit("[data-unsave-all]")) { saved.slice().forEach(toggleSave); render(true); }
  });
  window.addEventListener("storage", e => {
    if (e.key !== STORE) return;
    saved = readSaved();
    if (route().page === "saved") render(false); else showSaved();
  });

  if (problems.length) {
    const box = document.getElementById("problems");
    box.innerHTML = `<div class="wrap"><b>ข้อมูลมีจุดที่ต้องแก้ ${problems.length} จุด</b><ul>${problems.slice(0, 12).map(p => `<li>${esc(p)}</li>`).join("")}</ul></div>`;
    box.hidden = false;
  }
  document.querySelector("[data-missed]").hidden = !DB.missed;

  // บัญชีบนหัวเว็บ: ปุ่มกลม (.me) อยู่นอกเมนู มือถือจึงเห็นตลอดว่าเข้าสู่ระบบอยู่หรือเปล่า   อีกปุ่มอยู่ในเมนู
  document.querySelectorAll("[data-account]").forEach(a => {
    a.hidden = !guest && !DB.who();
    if (a.matches(".me")) {
      a.setAttribute("aria-label", guest ? "เข้าสู่ระบบ" : `บัญชีของคุณ เข้าสู่ระบบอยู่ด้วย ${DB.who()}`);
      a.innerHTML = `<span class="me-dot${guest ? "" : " is-in"}">${guest ? icon("user") : esc(initial)}</span>`;
    } else {
      a.classList.toggle("btn-main", guest);
      a.innerHTML = guest ? "เข้าสู่ระบบ" : `<span class="me-dot is-in" aria-hidden="true">${esc(initial)}</span>บัญชี`;
    }
  });
  if (DB.fresh || DB.late) welcome.innerHTML = `<div class="wrap"><div class="welcome${DB.fresh ? "" : " is-late"}"><span class="me-dot is-in" aria-hidden="true">${DB.fresh ? icon("check") : esc(initial)}</span>${DB.fresh
    ? `<p><b>เข้าสู่ระบบแล้ว</b><span class="mail">${esc(DB.who())}</span> <span>ดูรูปพอร์ต ชื่อรุ่นพี่ และช่องทางติดต่อได้ครบแล้ว</span></p>`
    : '<p><b>เข้าสู่ระบบอยู่ แต่ยังโหลดชื่อและรูปไม่ได้</b><span>ตรวจอินเทอร์เน็ตแล้ว<button class="text-btn" type="button" data-reload>โหลดอีกครั้ง</button></span></p>'}<button class="icon-btn" type="button" aria-label="ปิดข้อความนี้" data-welcome-off>${icon("x")}</button></div></div>`;
  place(render(false), returning);
});
