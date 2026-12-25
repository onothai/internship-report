/* หน้าตรวจของผู้ดูแล (review.html)  ให้ผู้ดูแลอ่าน แก้ และติ๊กว่าตรวจแล้วก่อนขึ้นเว็บ
   มีฐานข้อมูล      ล็อกอิน แล้วคำตอบจากฟอร์มมาอยู่ในหน้านี้เอง กดขึ้นเว็บได้เลย
   ไม่มีฐานข้อมูล   วางข้อความที่รุ่นพี่ส่งมา แล้วเอาผลไปใส่ใน data/people-xx.js และ data/places.js   ไม่ส่งอะไรออกไปไหน */
(function () {
  "use strict";

  const IR = window.IR, F = IR.form, DB = IR.db;
  const { esc, norm, icon, logo, uniq } = IR;
  const PLACES = F.places, PEOPLE = (window.PEOPLE || []).filter(Boolean);
  const inFiles = new Set(PLACES.map(x => x.id)); // ที่ฝึกงานใน places.js ส่วนที่เพิ่มทีหลังมาจากฐานข้อมูล
  const y = Number(document.body.dataset.cohort), fileOf = c => `people-${c}.js`;
  const old = c => PEOPLE.filter(p => Number(p.y) === c && !(DB.on && p.p >= DB.first)); // คนในไฟล์ ไม่นับสำเนาจากฐานข้อมูล
  const tools = new Map(PEOPLE.flatMap(p => p.tools || []).map(t => [t.toLowerCase(), t]));
  const items = []; // { s: คำตอบ, raw: ข้อความตอนอ่านเข้ามา, row: แถวในฐานข้อมูล, cut: ข้อความขาดท้าย, locked: ห้ามเปลี่ยนเป็นแสดงชื่อ, ok: ตรวจแล้ว, node }
  let live = []; // แถวที่ขึ้นเว็บแล้ว


  /* ---------- เขียนข้อมูลเป็นก้อนแบบเดียวกับไฟล์ใน data ---------- */

  // แต่ละแถวคือช่องที่อยู่บรรทัดเดียวกันในไฟล์
  const PERSON = [["y", "p", "name", "at", "branch", "role", "fields", "from", "to", "span", "days", "hours"], ["did"], ["got"], ["felt"], ["tools"], ["via", "viaNote"],
    ["pay", "per", "payNote", "mode", "apply", "next"], ["note"], ["form", "port"]];
  const PLACE = [["id", "name", "full", "also"], ["type", "provinces", "logo"], ["hq"], ["about"], ["address"], ["web"], ["contacts"], ["note"], ["refs"]];
  function code(v) {
    if (Array.isArray(v)) return `[${v.map(code).join(", ")}]`;
    if (v && typeof v === "object") return `{ ${Object.keys(v).map(k => `${k}: ${code(v[k])}`).join(", ")} }`;
    return JSON.stringify(v).replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  }
  function block(o, rows) {
    const extra = Object.keys(o).filter(k => !rows.flat().includes(k)).map(k => [k]); // ช่องที่ผู้ดูแลเพิ่มเองต้องไม่หาย
    return `  {\n    ${rows.concat(extra).map(r => r.filter(k => o[k] !== undefined).map(k => `${k}: ${code(o[k])}`).join(", ")).filter(Boolean).join(",\n    ")}\n  }`;
  }
  const personBlock = p => block(p, PERSON), placeBlock = x => block(x, PLACE);
  const paste = blocks => blocks.map(b => b + ",\n").join(""); // จุลภาคปิดท้ายทุกก้อน วางต่อจากบรรทัดแรกได้เลย
  const wholeFile = (list, c = y) => `/* รุ่นพี่รหัส ${c}  ที่มา: ฟอร์มในเว็บที่ผู้ดูแลตรวจใน review.html แล้ว  (ความหมายของแต่ละช่องอยู่ที่หัวไฟล์ people-63.js) */
window.PEOPLE = window.PEOPLE || [];
window.PEOPLE.push(
${list.map(personBlock).join(",\n")}${list.length ? "\n" : ""});
window.COHORTS = (window.COHORTS || []).concat(${c}); // บอกเว็บว่าไฟล์นี้โหลดครบ แม้ยังไม่มีใครอยู่ในนี้
`;


  /* ---------- อ่านคำตอบเข้ามา ---------- */

  const newOnes = () => items.filter(i => i.s.at === "new");
  function newId(s) {
    const twin = newOnes().find(i => F.core(i.s.placeName) === F.core(s.placeName));
    if (twin) return twin.s.placeId; // ที่ใหม่ที่เดียวกับคนก่อนหน้า ใช้รหัสเดียวกัน
    const latin = v => F.clean(v).toLowerCase().replace(/[^a-z0-9]+/g, " ").split(" ").filter(w => w.length > 1 && !/^(co|ltd|company|limited|public|plc|inc|thailand|the)$/.test(w));
    const site = (/^(?:https?:\/\/)?([^/\s]+)/i.exec(F.clean(s.placeWeb)) || ["", ""])[1].toLowerCase().split(".")
      .filter(w => /^[a-z0-9-]+$/.test(w) && !/^(www|th|co|com|or|go|ac|in|net|org|io|asia|me|app|dev|tech|biz|info)$/.test(w)).pop();
    const base = (latin(s.placeName).join("") || site || latin(s.placeAlso)[0] || latin(s.placeFull)[0] || `place${s.y}`).slice(0, 24);
    const taken = id => PLACES.some(x => x.id === id) || newOnes().some(i => i.s.placeId === id);
    let id = base, n = 2;
    while (taken(id)) id = `${base}-${n++}`;
    return id;
  }

  function put(s, more) {
    const item = Object.assign({ s, raw: F.toText(s), locked: s.show !== "yes", ok: false }, more);
    items.push(item);
    list.append(card(item));
  }
  function drop(item) { items.splice(items.indexOf(item), 1); item.node.remove(); }

  function add(text) {
    const found = F.fromText(text);
    let fresh = 0;
    found.forEach(({ s, cut }) => {
      if (items.some(i => i.raw === F.toText(s))) return;
      if (s.at === "new") s.placeId = newId(s);
      put(s, { cut });
      fresh++;
    });
    refresh();
    return !found.length ? `ไม่พบข้อมูลในข้อความนี้ ต้องมีบรรทัด ===== ข้อมูลฝึกงาน รหัส ${y} =====`
      : `อ่านได้ ${found.length} คน` + (fresh < found.length ? ` ข้าม ${found.length - fresh} คนที่ซ้ำกับที่อ่านไปแล้ว` : "");
  }

  // แถวจากฐานข้อมูล   ช่องของผู้ดูแลไม่อยู่ในข้อความ จึงอ่านจากข้อมูลที่เคยตรวจไว้
  function addRow(row) {
    const got = F.fromText(row.body)[0];
    if (!got) return false;
    const s = got.s, x = row.place;
    s.y = row.cohort;
    if (s.show === "yes" && row.person && row.person.port) s.port = row.person.port;
    if (s.at === "new") { s.placeId = x ? x.id : newId(s); s.placeNote = (x && x.note) || ""; }
    put(s, { cut: got.cut, row });
    return true;
  }


  /* ---------- จุดที่ต้องแก้ และจุดที่ควรดู ---------- */

  // ที่ใหม่ที่คนนี้เป็นคนเพิ่ม และเคยขึ้นเว็บแล้ว แก้ต่อได้โดยใช้รหัสเดิม
  const ownPlace = item => !!(item.row && item.row.place && item.row.place.id === item.s.placeId && !inFiles.has(item.s.placeId));
  const liveAt = id => live.filter(r => r.person.at === id).length;

  function review(item) {
    const s = item.s, must = [], look = [], v = k => (F.used(s, k) ? F.clean(s[k]) : "");
    const others = items.filter(i => i !== item), known = old(s.y).concat(live.filter(r => r.cohort === s.y).map(r => r.person));
    F.check(s).forEach(p => (p.own ? look : must).push([p.k, p.t]));

    if (!DB.on && s.y !== y) must.push(["", `ส่งมาจากฟอร์มของรหัส ${s.y} แต่หน้านี้ตรวจรหัส ${y}`]);
    if (item.cut) look.push(["", "ข้อความมาไม่ครบ ไม่มีบรรทัดจบข้อมูล ส่วนท้ายอาจหายไป"]);
    const again = others.find(i => i.raw === item.raw);
    if (again) look.push(["", `เหมือนรายการที่ ${items.indexOf(again) + 1} ทุกบรรทัด อาจกดส่งซ้ำ`]);

    if (s.at === "new") {
      const id = v("placeId"), same = PLACES.find(x => x.id === id), twin = others.find(i => i.s.at === "new" && i.s.placeId === s.placeId);
      if (!/^[a-z0-9][a-z0-9-]*$/.test(id)) must.push(["placeId", "ใช้ได้เฉพาะ a-z ตัวเลข และขีด"]);
      else if (same && !ownPlace(item)) must.push(["placeId", `รหัสนี้เป็นของ "${same.name}" อยู่แล้ว ถ้าเป็นที่เดียวกันให้เลือกจากรายการ`]);
      else if (twin) look.push(["placeId", `ใช้รหัสเดียวกับ "${F.clean(twin.s.placeName)}" ของรายการที่ ${items.indexOf(twin) + 1} เว็บจะเพิ่มที่นี้แค่ครั้งเดียว โดยใช้ข้อมูลของคนที่อยู่ก่อน`]);
      if (ownPlace(item) && liveAt(id)) look.push(["placeName", `มีอีก ${liveAt(id)} คนบนเว็บที่ไปที่นี่ แก้ข้อมูลของที่นี้แล้วจะเปลี่ยนให้ทุกคน`]);
      F.similar(s).forEach(x => look.push(["placeName", `อาจเป็นที่เดียวกับ "${x.name}" ที่มีในรายการแล้ว`]));
    }
    if (item.linked && s.at === item.linked) look.push(["at", `คนกรอกเพิ่ม "${F.clean(s.placeName)}" เป็นที่ใหม่ แต่มีในรายการแล้ว จึงเลือกให้`]);
    if (s.show === "yes" && known.concat(others.filter(i => i.s.show === "yes" && i.s.y === s.y).map(i => i.s)).some(p => norm(p.name) === norm(s.name))) look.push(["name", `มีคนชื่อนี้ในรุ่น ${s.y} แล้ว อาจส่งมาซ้ำ`]);
    if (v("did") && known.some(p => norm(p.did) === norm(s.did))) look.push(["did", `ข้อความตรงกับคนที่อยู่${DB.on ? "บนเว็บ" : `ใน ${fileOf(y)} `}แล้ว อาจนำเข้าไปแล้ว`]);
    ["viaNote", "placeMail", "placeTel", "placeLine", "placeFb", "placeAddress"].forEach(k => {
      const hit = k === "placeTel" ? v(k) : F.personal(v(k));
      if (hit) look.push([k, `มี "${hit}" ดูว่าเป็นของบริษัท ไม่ใช่ของส่วนตัว`]);
    });
    ["did", "got", "felt", "note"].forEach(k => { const m = /เกรดเฉลี่ย|GPA|วันเกิด/i.exec(v(k)); if (m) look.push([k, `มีคำว่า "${m[0]}" ถ้าเป็นข้อมูลของคนกรอกให้ลบออก`]); });

    // ตรวจด้วยกติกาเดียวกับหน้าเว็บ ผ่านตรงนี้แล้วเว็บจะไม่ขึ้นแถบเตือน
    if (!must.length) IR.readPerson(F.toPerson(s, 1, tools), t => { must.push(["", t]); });
    return { must, look };
  }


  /* ---------- การ์ดของแต่ละคน ---------- */

  const nameOf = s => (s.show === "yes" ? F.clean(s.name) || "ยังไม่มีชื่อ" : "ไม่แสดงชื่อจริง");
  const placeNow = s => (s.at === "new" ? F.toPlace(s) : F.placeOf(s.at));

  // กดครั้งแรกถามก่อน กดอีกครั้งถึงทำ
  function sure(b, ask) {
    if (b.dataset.sure) return true;
    b.dataset.sure = "1";
    b.textContent = ask;
    return false;
  }

  function card(item) {
    const node = item.node = document.createElement("details");
    node.className = "case";
    node.innerHTML = '<summary></summary><div class="case-body"><div class="case-form"></div><div class="case-side"></div></div>';
    let form;
    node.addEventListener("toggle", () => {
      if (!node.open || form) return;
      form = F.draw(node.querySelector(".case-form"), item.s, { id: `c${items.indexOf(item)}-${Date.now()}`, h: "h3", admin: true, lock: item.locked, on: k => {
        if (k === "at" && item.s.at === "new" && !item.s.placeId) { item.s.placeId = newId(item.s); node.querySelector('[data-n="placeId"]').value = item.s.placeId; }
        refresh();
      } });
      side(item);
    });
    node.addEventListener("change", e => { if (e.target.matches("[data-ok]")) { item.ok = e.target.checked; refresh(); } });
    node.addEventListener("click", e => {
      const go = e.target.closest("[data-go]"), b = e.target.closest("[data-drop]");
      if (go) form.go(go.dataset.go);
      if (!b || !sure(b, item.row ? "กดอีกครั้งเพื่อลบถาวร" : "กดอีกครั้งเพื่อเอาออก")) return;
      if (item.row) work("กำลังลบ", async () => { await DB.remove(item.row.id); return "ลบคำตอบแล้ว"; });
      else { drop(item); refresh(); }
    });
    return node;
  }

  function side(item) {
    const s = item.s, { must, look } = item.found, x = placeNow(s), box = item.node.querySelector(".case-side");
    const notes = (title, rows, cls) => (!rows.length ? "" : `<div class="notes ${cls}"><b>${title}</b><ul>${rows.map(([k, t]) =>
      `<li>${k ? `<button class="text-btn" type="button" data-go="${k}">${esc(F.label(k))}</button> ` : ""}${esc(t)}</li>`).join("")}</ul></div>`);
    const p = IR.readPerson(F.toPerson(s, 1, tools), () => {});
    p.place = null;
    // ช่องติ๊กต้องไม่ถูกวาดใหม่ระหว่างที่กำลังกด จึงวาดเฉพาะส่วนที่เปลี่ยน
    if (!box.firstChild) box.innerHTML = `<div data-notes></div><label class="opt"><input type="checkbox" data-ok><span>ตรวจแล้ว ใช้ข้อมูลนี้ได้<small></small></span></label>
      <h3>บนเว็บจะแสดงแบบนี้</h3><div class="preview" inert></div><button class="text-btn" type="button" data-drop>${item.row ? "ลบคำตอบนี้" : "เอารายการนี้ออก"}</button>`;
    box.querySelector("[data-notes]").innerHTML = notes("ต้องแก้ก่อน", must, "is-must") + notes("ควรดูอีกครั้ง", look, "");
    const ok = box.querySelector("[data-ok]");
    ok.checked = item.ok;
    ok.disabled = !!must.length;
    ok.parentNode.querySelector("small").textContent = must.length ? "แก้จุดด้านบนให้ครบก่อน" : "";
    box.querySelector(".preview").innerHTML = `${x ? `<p class="preview-place">${logo(x)}<span><b>${esc(x.name || "")}</b>${s.at === "new" ? `<small>ที่ใหม่ ${esc([x.about, x.type, x.provinces.join(", ")].filter(Boolean).join(", "))}</small>` : ""}</span></p>` : ""}${IR.record(p, true)}`;
  }

  function refresh() {
    items.forEach((item, i) => {
      const s = item.s, x = placeNow(s);
      item.found = review(item);
      if (item.found.must.length) item.ok = false;
      const state = item.found.must.length ? ["is-must", `ต้องแก้ ${item.found.must.length} จุด`] : item.ok ? ["is-ok", `${icon("check")}ตรวจแล้ว`] : ["", item.found.look.length ? `ควรดู ${item.found.look.length} จุด` : "รอตรวจ"];
      item.node.querySelector("summary").innerHTML = `<span class="case-n">${i + 1}</span><span class="case-who"><b>${esc(nameOf(s))}</b><small>${esc([F.clean(s.role) || "ไม่มีตำแหน่ง", x && x.name ? `ที่ ${x.name}` : "ยังไม่ได้เลือกที่ฝึกงาน", DB.on && `รหัส ${s.y}`].filter(Boolean).join(" "))}</small></span><span class="case-state ${state[0]}">${state[1]}</span>`;
      if (item.node.open && item.node.querySelector(".case-side").firstChild) side(item);
    });
    page.querySelector("[data-list]").hidden = !DB.on && !items.length;
    if (DB.on) drawDb(); else output();
  }
  const edited = item => F.toText(item.s) !== item.raw;


  /* ---------- ไม่มีฐานข้อมูล: ข้อมูลที่เอาไปใส่ในไฟล์ ---------- */

  let taken = true; // เอาข้อมูลไปแล้วหรือยัง ใช้เตือนก่อนปิดหน้า
  window.addEventListener("beforeunload", e => { if (DB.on ? items.some(edited) : !taken) e.preventDefault(); });

  const placesHtml = places => (!places.length ? "" : `<div class="give"><h3>ที่ฝึกงานใหม่ ${places.length} แห่ง</h3>
        <p>เปิด <code>data/places.js</code> ด้วย Notepad แล้ววางต่อจากบรรทัด <code>window.PLACES = [</code></p>
        <div class="send-row"><button class="btn${DB.on ? "" : " btn-main"}" type="button" data-copy="places">${icon("copy")}<span>คัดลอกที่ใหม่</span></button></div>
        <p class="said" aria-live="polite" data-said="places"></p>
        <details><summary>ดูก้อนข้อมูล</summary><textarea class="out" readonly rows="10" aria-label="ก้อนข้อมูลที่ฝึกงานใหม่">${esc(paste(places.map(placeBlock)))}</textarea></details></div>`);

  function output() {
    const ok = items.filter(i => i.ok), out = page.querySelector("[data-out]"), file = fileOf(y), have = old(y);
    taken = !items.length;
    if (!ok.length) { out.innerHTML = `<p>${items.length ? "ติ๊ก ตรวจแล้ว อย่างน้อยหนึ่งคน แล้วข้อมูลจะขึ้นตรงนี้" : "ข้อมูลจะขึ้นตรงนี้หลังจากตรวจแล้ว"}</p>`; return; }
    const last = Math.max(0, ...have.map(p => Number(p.p) || 0).filter(n => n < 1001)); // 1001 ขึ้นไปเป็นเลขของฐานข้อมูล
    const people = ok.map((i, n) => F.toPerson(i.s, last + n + 1, tools));
    const places = ok.filter(i => i.s.at === "new").map(i => F.toPlace(i.s)).filter((x, i, all) => all.findIndex(o => o.id === x.id) === i);
    out.innerHTML = `<div class="give"><h3>รุ่นพี่ใหม่ ${people.length} คน</h3>
        <p>ดาวน์โหลดแล้ววางทับ <code>data/${file}</code> ในไฟล์มี${have.length ? `คนเดิม ${have.length} คน และ` : ""}คนใหม่ ${people.length} คน</p>
        <div class="send-row"><button class="btn btn-main" type="button" data-save-file>${icon("down")}<span>ดาวน์โหลด ${file}</span></button><button class="btn" type="button" data-copy="people">${icon("copy")}<span>คัดลอกเฉพาะคนใหม่</span></button></div>
        <p class="said" aria-live="polite" data-said="people"></p>
        <details><summary>ดูก้อนข้อมูล</summary><p class="hint">ถ้าจะวางเอง ให้วางต่อจากบรรทัด <code>window.PEOPLE.push(</code></p><textarea class="out" readonly rows="10" aria-label="ก้อนข้อมูลรุ่นพี่ใหม่">${esc(paste(people.map(personBlock)))}</textarea></details></div>
      ${placesHtml(places)}
      <div class="give"><h3>ดูผลบนเว็บ</h3><p>เปิด <code>index.html</code> ถ้าไม่มีแถบเตือนสีแดงด้านบน แปลว่าใช้ได้ ก่อนตรวจรอบถัดไปให้โหลดหน้านี้ใหม่ เลขลำดับจะได้ต่อจากไฟล์ล่าสุด</p></div>`;
    const say = (k, t) => { out.querySelector(`[data-said="${k}"]`).textContent = t; };
    out.querySelector("[data-save-file]").onclick = () => { F.download(file, wholeFile(have.concat(people)), "text/javascript"); taken = true; say("people", moved(file)); };
    out.querySelectorAll("[data-copy]").forEach(b => {
      b.onclick = async () => {
        const k = b.dataset.copy, done = await F.copy(paste(k === "people" ? people.map(personBlock) : places.map(placeBlock)));
        if (done && k === "people") taken = true;
        say(k, done ? `คัดลอกแล้ว วางต่อจากบรรทัด ${k === "people" ? "window.PEOPLE.push(" : "window.PLACES = ["}` : "คัดลอกให้ไม่ได้ กดดูก้อนข้อมูลแล้วคัดลอกเอง");
      };
    });
  }
  const moved = file => `บันทึกแล้ว ย้ายไปวางทับในโฟลเดอร์ data ชื่อไฟล์ต้องเป็น ${file} ถ้ามี (1) ต่อท้ายให้ลบออกก่อน`;


  /* ---------- มีฐานข้อมูล ---------- */

  let busy = null, rows = []; // busy คือที่แสดงข้อความของงานที่กำลังทำ
  const at = k => page.querySelector(`[data-${k}]`);

  // ทำงานกับฐานข้อมูลทีละอย่าง แล้วดึงข้อมูลล่าสุดมาแสดง   run คืนข้อความที่จะบอกผู้ดูแล
  async function work(doing, run, box = at("said-db")) {
    const say = (t, bad) => { box.textContent = t; box.classList.toggle("is-bad", !!bad); };
    if (busy) { if (busy !== box) say("รอให้งานที่ทำอยู่เสร็จก่อน แล้วกดอีกครั้ง"); return; }
    busy = box;
    say(doing);
    let text = "", wrong = null;
    try { text = await run(say); } catch (e) { wrong = e; }
    try { if (!wrong || !/^(login|off|key)$/.test(wrong.kind)) await load(); } catch (e) { wrong = wrong || e; }
    busy = null;
    if (wrong && wrong.kind === "login") door(wrong.message);
    say(wrong ? wrong.message + (wrong.kind === "off" ? " ตรวจอินเทอร์เน็ต ถ้าไม่ได้ใช้นานเกินหนึ่งสัปดาห์ ให้เข้า supabase.com แล้วกด Resume project" : "") : text, wrong);
    refresh();
    box.scrollIntoView({ block: "nearest" }); // รายการสั้นลงแล้วหน้าจะเลื่อน ข้อความนี้ต้องยังเห็น
  }

  async function load() {
    [rows] = await Promise.all([DB.rows(), readPorts(), readExtras()]);
    rows.filter(r => r.place && !inFiles.has(r.place.id)).forEach(r => {
      const n = PLACES.findIndex(x => x.id === r.place.id);
      if (n < 0) F.addPlace(r.place); else PLACES[n] = r.place; // อาจเพิ่งแก้
    });
    live = rows.filter(r => r.status === "web" && r.person);
    const wait = rows.filter(r => !live.includes(r));
    // การ์ดที่เปิดแก้ค้างไว้ต้องไม่หาย จึงเพิ่มและเอาออกเฉพาะที่เปลี่ยน
    items.filter(i => !wait.some(r => r.id === i.row.id)).forEach(drop);
    items.forEach(i => { i.row = wait.find(r => r.id === i.row.id); });
    const lost = wait.filter(r => !items.some(i => i.row.id === r.id)).filter(r => !addRow(r));
    items.forEach(link);
    at("lost").innerHTML = lost.map(r => `<div class="notes" data-id="${r.id}"><b>อ่านคำตอบหมายเลข ${r.id} ไม่ได้</b><p class="raw">${esc(r.body)}</p><button class="text-btn" type="button" data-kill>ลบคำตอบนี้</button></div>`).join("");
    IR.paint(uniq(PEOPLE.map(p => Number(p.y)).concat(rows.map(r => r.cohort))).sort((a, b) => a - b));
  }

  // กรอกมาเป็นที่ใหม่ แต่ตอนนี้ที่นั้นมีในรายการแล้ว   เลือกให้ครั้งเดียว ผู้ดูแลเปลี่ยนกลับได้
  function link(item) {
    const x = item.s.at === "new" && !item.linked && !ownPlace(item) && PLACES.find(o => F.core(o.name) === F.core(item.s.placeName));
    if (!x) return;
    item.s.at = item.linked = x.id;
    const node = item.node, open = node.open;
    node.replaceWith(card(item));
    item.node.open = open;
  }

  async function publish() {
    const ok = items.filter(i => i.ok), first = new Map(); // ที่ใหม่ที่ไปหลายคน ใช้ข้อมูลของคนแรก
    ok.filter(i => i.s.at === "new").forEach(i => { const x = F.toPlace(i.s); if (!first.has(x.id)) first.set(x.id, x); });
    let n = 0;
    try {
      for (const i of ok) {
        const person = F.toPerson(i.s, i.row.id, tools);
        await DB.publish(i.row.id, { body: F.toText(i.s), person, place: first.get(person.at) || (inFiles.has(person.at) ? null : F.placeOf(person.at) || null) });
        n++;
      }
    } catch (e) { if (n) e.message = `ขึ้นเว็บแล้ว ${n} จาก ${ok.length} คน ที่เหลือยังไม่ได้ขึ้น ${e.message}`; throw e; }
    return `ขึ้นเว็บแล้ว ${n} คน เปิดเว็บใหม่จะเห็นเลย`;
  }

  function drawDb() {
    const ok = items.filter(i => i.ok);
    drawPort();
    drawExtras();
    at("wait").textContent = items.length ? `มี ${items.length} คน กดเพื่อเปิดอ่าน แก้ได้ทุกช่อง แล้วติ๊กว่าตรวจแล้ว` : "ไม่มีคำตอบที่รอตรวจ";
    at("publish").hidden = !ok.length;
    at("publish").textContent = `ขึ้นเว็บ ${ok.length} คน`;
    at("none").hidden = !!ok.length || !items.length;
    at("live").innerHTML = !live.length ? "<p>ยังไม่มีใคร</p>" : `<ul class="live">${live.slice().sort((a, b) => b.cohort - a.cohort || b.id - a.id).map(r => {
      const x = F.placeOf(r.person.at);
      return `<li data-id="${r.id}"><span class="case-who"><b>${esc(r.person.name)}</b><small>${esc([r.person.role, x && `ที่ ${x.name}`, `รหัส ${r.cohort}`].filter(Boolean).join(" "))}</small></span><span class="live-do"><button class="text-btn" type="button" data-hold>เอาลงมาแก้</button><button class="text-btn" type="button" data-kill>ลบ</button></span></li>`;
    }).join("")}</ul>`;
    // สำเนาเป็นไฟล์
    const fresh = PLACES.filter(x => !inFiles.has(x.id) && liveAt(x.id)), years = uniq(live.map(r => r.cohort).concat(PEOPLE.filter(p => p.p >= DB.first).map(p => Number(p.y)))).sort(); // รวมรุ่นที่ลบหมดแล้ว ไฟล์เดิมจะได้ถูกวางทับ
    at("copy-box").hidden = !years.length;
    at("files").innerHTML = `<div class="send-row">${years.map(c => `<button class="btn" type="button" data-file="${c}">${icon("down")}<span>ดาวน์โหลด ${fileOf(c)}</span></button>`).join("")}</div><p class="said" aria-live="polite" data-said="files"></p>${placesHtml(fresh)}`;
    at("files").querySelectorAll("[data-file]").forEach(b => {
      b.onclick = () => {
        const c = Number(b.dataset.file), mine = live.filter(r => r.cohort === c).map(r => Object.assign({}, r.person, { y: c, p: r.id }));
        F.download(fileOf(c), wholeFile(old(c).concat(mine), c), "text/javascript");
        at("files").querySelector('[data-said="files"]').textContent = moved(fileOf(c));
      };
    });
    const copy = at("files").querySelector("[data-copy]");
    if (copy) copy.onclick = async () => {
      const done = await F.copy(paste(fresh.map(placeBlock)));
      at("files").querySelector('[data-said="places"]').textContent = done ? "คัดลอกแล้ว วางต่อจากบรรทัด window.PLACES = [" : "คัดลอกให้ไม่ได้ กดดูก้อนข้อมูลแล้วคัดลอกเอง";
    };
  }

  // รูปพอร์ต: ตั้งรหัสที่คนอื่นใช้เปิดดู และส่งรูปในเครื่องขึ้นไปเก็บ
  let ports = null, noPorts = "";
  const readPorts = () => DB.portList().then(x => { ports = x; }, e => {
    ports = null;
    noPorts = e.kind === "setup" ? "ยังใช้รูปพอร์ตไม่ได้ ให้รันไฟล์ supabase/setup.sql ใน SQL Editor อีกครั้ง" : `โหลดรายการรูปพอร์ตไม่ได้ ${e.message}`;
  });
  function drawPort() {
    const has = ports ? Object.entries(ports.pages).filter(([, l]) => l.length) : [], all = has.reduce((n, [, l]) => n + l.length, 0);
    at("port-do").hidden = !ports;
    at("port-now").textContent = !ports ? noPorts
      : all ? `มีรูปของ ${all} คน (${IR.listTh(has.map(([c, l]) => `รหัส ${c} จำนวน ${l.length} คน`))})` : "ยังไม่มีรูปในฐานข้อมูล";
    at("port-when").textContent = !ports ? ""
      : ports.set_at ? `ตั้งรหัสดูพอร์ตล่าสุดเมื่อ ${dayOf(ports.set_at)}`
        : DB.google ? `ไม่ได้ใช้รหัส เปิดดูได้เฉพาะคนที่เข้าสู่ระบบด้วย @${DB.mail}` : "ยังไม่ได้ตั้งรหัสดูพอร์ต จึงยังไม่มีใครเปิดดูบนเว็บได้";
    at("port-set").textContent = ports && ports.set_at ? "เปลี่ยนรหัส" : "ตั้งรหัส";
    at("port-off").hidden = !ports || !ports.set_at;
    at("port-off").textContent = "เลิกใช้รหัส"; delete at("port-off").dataset.sure;
  }
  const dayOf = t => new Date(t).toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "numeric" });

  // ชื่อและช่องทางที่เห็นเฉพาะคนที่เข้าสู่ระบบ   ต้นฉบับอยู่ใน data/private.js ของเครื่องผู้ดูแล
  let extras = null, noExtras = "";
  const size = o => Object.keys(o || {}).length;
  const readExtras = () => DB.extras().then(x => { extras = x; }, e => {
    extras = null;
    noExtras = e.kind === "setup" ? "ยังใช้ส่วนนี้ไม่ได้ ให้รันไฟล์ supabase/setup.sql ใน SQL Editor อีกครั้ง" : `โหลดรายชื่อไม่ได้ ${e.message}`;
  });
  function drawExtras() {
    at("extra-do").hidden = !extras;
    at("extra-now").textContent = !extras ? noExtras
      : size(extras.names) || size(extras.contacts) ? `มีชื่อ ${size(extras.names)} คน และช่องทางติดต่อของ ${size(extras.contacts)} แห่ง เห็นได้เฉพาะคนที่เข้าสู่ระบบ` : "ยังไม่มีชื่อในฐานข้อมูล คนที่เข้าสู่ระบบจึงเห็นแค่ตำแหน่ง";
  }
  // อ่าน private.js แบบเดียวกับที่ index.html ในเครื่องอ่าน แล้วส่งแทนของเดิมทั้งชุด
  async function sendExtras(file) {
    const url = URL.createObjectURL(file), tag = Object.assign(document.createElement("script"), { src: url });
    delete window.PRIVATE;
    await new Promise(done => { tag.onload = tag.onerror = done; document.head.append(tag); });
    tag.remove(); URL.revokeObjectURL(url);
    const x = window.PRIVATE;
    delete window.PRIVATE;
    const text = v => typeof v === "string" && v.trim();
    if (!x || !x.names || !x.contacts || !Object.entries(x.names).every(([k, v]) => /^\d\d-\d+$/.test(k) && text(v)) || !Object.values(x.contacts).every(l => Array.isArray(l) && l.every(c => Array.isArray(c) && text(c[0]) && text(c[1]))))
      return "อ่านไฟล์นี้ไม่ได้ ต้องเป็น private.js จากโฟลเดอร์ data และเขียนครบรูปแบบ ของเดิมในฐานข้อมูลยังอยู่";
    await DB.putExtras({ names: x.names, contacts: x.contacts });
    return `อัปเดตแล้ว มีชื่อ ${size(x.names)} คน และช่องทางติดต่อของ ${size(x.contacts)} แห่ง`;
  }
  const base64 = f => new Promise((ok, no) => {
    const r = new FileReader();
    r.onload = () => ok(r.result.split(",")[1]);
    r.onerror = () => no(new Error(`อ่านไฟล์ ${f.name} ไม่ได้`));
    r.readAsDataURL(f);
  });
  // 63/2.webp กับ 63/2-s.webp คือรูปเต็มและรูปย่อของคนเดียวกัน   ส่งเฉพาะคนที่ยังไม่มีรูป
  async function sendPorts(files, say) {
    const found = new Map();
    files.forEach(f => {
      const m = /(\d\d)\/(\d+)(-s)?\.webp$/.exec(f.webkitRelativePath || f.name);
      if (!m) return;
      const k = `${m[1]}-${m[2]}`;
      found.set(k, Object.assign(found.get(k) || { y: Number(m[1]), p: Number(m[2]) }, { [m[3] ? "s" : "b"]: f }));
    });
    const pairs = [...found.values()].filter(x => x.s && x.b), list = pairs.filter(x => !(ports.pages[x.y] || []).includes(x.p)), all = list.length;
    if (!pairs.length) return "ไม่พบรูปพอร์ตในโฟลเดอร์นี้ ต้องมีไฟล์คู่กัน เช่น 63/2.webp กับ 63/2-s.webp";
    if (!all) return "รูปในโฟลเดอร์นี้มีในฐานข้อมูลครบแล้ว";
    let n = 0;
    const next = async () => {
      for (let x; (x = list.shift());) {
        await DB.putPort(x.y, x.p, await base64(x.s), await base64(x.b));
        say(`กำลังส่งรูป ${++n} จาก ${all} คน อย่าเพิ่งปิดหน้านี้`);
      }
    };
    try { await Promise.all([next(), next(), next()]); }
    catch (e) { list.length = 0; e.message = `ส่งแล้ว ${n} จาก ${all} คน ${e.message} เลือกโฟลเดอร์เดิมอีกครั้งเพื่อส่งที่เหลือ`; throw e; }
    return `เพิ่มรูปแล้ว ${n} คน`;
  }

  // ช่องเข้าสู่ระบบ   การ์ดที่แก้ค้างไว้ยังอยู่ แค่ซ่อนจนเข้าสู่ระบบใหม่
  function door(text) {
    at("door").hidden = false;
    at("inside").hidden = true;
    at("said-door").textContent = text || "";
    at("said-door").classList.toggle("is-bad", !!text);
  }
  async function enter() {
    if (!await DB.isAdmin()) {
      const who = DB.admin.email();
      await DB.admin.leave();
      throw new Error(`บัญชี ${who} ยังไม่ได้เป็นผู้ดูแล ให้รันไฟล์ supabase/setup.sql ใน SQL Editor อีกครั้ง หรือเพิ่มบัญชีนี้ตามวิธีท้ายไฟล์`);
    }
    await load();
    at("door").hidden = true;
    at("inside").hidden = false;
    at("me").textContent = DB.admin.email();
    refresh();
  }

  function openDb() {
    page.innerHTML = `<div class="page-head"><h1>ตรวจข้อมูลก่อนขึ้นเว็บ</h1><p class="lead">สำหรับผู้ดูแล คำตอบจาก<a href="index.html#/add">หน้าเพิ่มข้อมูล</a>มารอที่นี่ ตรวจแล้วกดขึ้นเว็บได้เลย ไม่ต้องวางไฟล์</p></div>
      <section class="f-sec" data-door hidden><h2>เข้าสู่ระบบ</h2><form class="send" novalidate>
        <p class="hint">ใช้บัญชีที่สร้างไว้ใน Supabase หัวข้อ Authentication</p>
        <div class="f-grid"><div class="field"><label for="in-mail">อีเมล</label><input id="in-mail" type="email" autocomplete="username"></div>
          <div class="field"><label for="in-pass">รหัสผ่าน</label><input id="in-pass" type="password" autocomplete="current-password"></div></div>
        <div class="send-row"><button class="btn btn-main" type="submit">เข้าสู่ระบบ</button></div>
        <p class="said" role="status" data-said-door></p></form></section>
      <div data-inside hidden>
        <div class="send-row in-row"><span class="hint">เข้าสู่ระบบด้วย <b data-me></b></span><button class="text-btn" type="button" data-again>ดูคำตอบใหม่</button><button class="text-btn" type="button" data-out-door>ออกจากระบบ</button></div>
        <section class="cases" data-list><h2>รอตรวจ</h2><p class="lead" data-wait></p><div data-cards></div><div data-lost></div>
          <div class="send go-web"><p class="hint" data-none>ติ๊ก ตรวจแล้ว อย่างน้อยหนึ่งคน แล้วปุ่มขึ้นเว็บจะอยู่ตรงนี้</p><div class="send-row"><button class="btn btn-main" type="button" data-publish hidden></button></div><p class="said" role="status" data-said-db></p></div></section>
        <section class="f-sec"><h2>ขึ้นเว็บแล้ว</h2><div class="send"><div data-live></div></div></section>
        <section class="f-sec"><h2>รูปพอร์ต</h2><form class="send" data-port novalidate>
          <div><p data-port-now></p><p data-port-when></p></div>
          <div class="send" data-port-do>
          <div class="field"><label for="in-port">รหัสดูพอร์ต</label>
            <p class="hint" id="in-port-h">${DB.google ? `ใช้เมื่ออยากให้คนที่ไม่มีอีเมล @${DB.mail} ดูรูปได้ คนที่ใส่รหัสจะไม่เห็นชื่อในเว็บ ` : ""}อย่างน้อย 8 ตัว ใครรู้รหัสนี้ก็เปิดดูรูปพอร์ตได้ อย่าใช้รหัสเดียวกับบัญชีของคุณ เปลี่ยนเมื่อไร รหัสเดิมใช้ไม่ได้ทันที</p>
            <input id="in-port" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" aria-describedby="in-port-h"></div>
          <div class="send-row"><button class="btn btn-main" type="submit" data-port-set></button><button class="btn" type="button" data-port-off>เลิกใช้รหัส</button><label class="btn">${icon("plus")}<span>เพิ่มรูปจากโฟลเดอร์ port</span><input class="vh" type="file" webkitdirectory multiple data-port-files></label></div>
          <p class="said" role="status" data-said-port></p>
          <p class="hint">ถ้าจะลบรูปของใคร ให้เปิดพอร์ตของคนนั้นในแท็บนี้ขณะล็อกอินอยู่ แล้วกดลบท้ายหน้า <a href="index.html#/people">ไปที่รายชื่อรุ่นพี่</a></p></div></form></section>
        <section class="f-sec"><h2>ชื่อและช่องทางติดต่อ</h2><div class="send">
          <p data-extra-now></p>
          <div class="send" data-extra-do><div class="send-row"><label class="btn">${icon("plus")}<span>อัปเดตจากไฟล์ data/private.js</span><input class="vh" type="file" accept=".js,text/javascript" data-extra-file></label></div>
          <p class="said" role="status" data-said-extra></p>
          <p class="hint">เลือกไฟล์ในเครื่องคุณ ไฟล์นี้จะแทนของเดิมทั้งชุด ถ้าใครขอให้เอาชื่อออก ให้ลบบรรทัดของเขาในไฟล์แล้วเลือกไฟล์อีกครั้ง</p></div></div></section>
        <section class="f-sec" data-copy-box><h2>เก็บสำเนา</h2><div class="send"><p>Supabase แบบฟรีไม่สำรองข้อมูลให้ และหยุดเองเมื่อแทบไม่มีคนใช้หนึ่งสัปดาห์ ถ้ามีสำเนานี้ในโฟลเดอร์ data เว็บจะใช้แทนตอนต่อฐานข้อมูลไม่ได้</p><div class="send" data-files></div></div></section>
        <section class="f-sec"><h2>ส่งมาทาง LINE</h2><div class="send"><p class="hint" id="in-h">ถ้าใครส่งเข้าระบบไม่ได้แล้วส่งข้อความมาแทน วางที่นี่ วางได้หลายคนพร้อมกัน</p>
          <textarea data-in rows="5" aria-label="ข้อความที่ได้รับ" aria-describedby="in-h" placeholder="===== ข้อมูลฝึกงาน รหัส ${y} ====="></textarea>
          <div class="send-row"><button class="btn" type="button" data-read>เพิ่มเข้ารายการรอตรวจ</button></div></div></section>
      </div>`;

    at("door").querySelector("form").addEventListener("submit", async e => {
      e.preventDefault();
      const mail = page.querySelector("#in-mail"), pass = page.querySelector("#in-pass"), b = at("door").querySelector("button");
      if (busy) return;
      if (!mail.value.trim() || !pass.value) { door("ใส่อีเมลและรหัสผ่านให้ครบ"); (mail.value.trim() ? pass : mail).focus(); return; }
      busy = b;
      b.textContent = "กำลังเข้าสู่ระบบ";
      try { await DB.login(mail.value.trim(), pass.value); pass.value = ""; await enter(); at("said-db").textContent = ""; }
      catch (err) { door(err.message + (err.kind === "off" ? " ตรวจอินเทอร์เน็ต ถ้าไม่ได้ใช้นานเกินหนึ่งสัปดาห์ ให้เข้า supabase.com แล้วกด Resume project" : "")); }
      b.textContent = "เข้าสู่ระบบ";
      busy = null;
    });
    page.addEventListener("click", e => {
      const hit = s => e.target.closest(s), id = Number((hit("[data-id]") || { dataset: {} }).dataset.id);
      if (hit("[data-again]")) work("กำลังโหลด", async () => "โหลดคำตอบล่าสุดแล้ว");
      if (hit("[data-publish]")) work("กำลังขึ้นเว็บ", publish);
      if (hit("[data-out-door]")) DB.admin.leave().then(() => { items.slice().forEach(drop); live = rows = []; door(); });
      if (id && hit("[data-hold]")) work("กำลังเอาลง", async () => { await DB.hold(id); return "เอาลงจากเว็บแล้ว แก้ในรายการรอตรวจแล้วกดขึ้นเว็บอีกครั้ง"; });
      if (id && hit("[data-kill]") && sure(hit("[data-kill]"), "กดอีกครั้งเพื่อลบถาวร")) work("กำลังลบ", async () => { await DB.remove(id); return "ลบแล้ว ถ้าเคยเก็บสำเนาเป็นไฟล์ไว้ ให้ดาวน์โหลดใหม่ไปวางทับ"; });
      if (hit("[data-read]")) work("กำลังเพิ่ม", async () => {
        const found = F.fromText(at("in").value).map(f => [f.s.y, F.toText(f.s)]), fresh = found.filter(([, t], i) => !rows.some(r => r.body === t) && found.findIndex(o => o[1] === t) === i);
        if (!found.length) return `ไม่พบข้อมูลในข้อความนี้ ต้องมีบรรทัด ===== ข้อมูลฝึกงาน รหัส ${y} =====`;
        for (const [c, t] of fresh) await DB.send(c, t);
        at("in").value = "";
        return `เพิ่มแล้ว ${fresh.length} คน${fresh.length < found.length ? ` ข้าม ${found.length - fresh.length} คนที่มีอยู่แล้ว` : ""}`;
      });
    });
    at("port").addEventListener("submit", e => {
      e.preventDefault();
      const input = page.querySelector("#in-port"), text = input.value.trim();
      if (text.length < 8) { at("said-port").textContent = "รหัสต้องมีอย่างน้อย 8 ตัว"; at("said-port").classList.add("is-bad"); input.focus(); return; }
      work("กำลังตั้งรหัส", async () => { await DB.setPortPass(text); return `ตั้งรหัสแล้ว รหัสดูพอร์ตคือ ${text} ส่งให้คนที่อยากให้ดูได้เลย`; }, at("said-port"));
    });
    at("port-off").addEventListener("click", e => {
      if (sure(e.target, "กดอีกครั้งเพื่อเลิกใช้")) work("กำลังเลิกใช้รหัส", async () => { await DB.dropPortPass(); return `เลิกใช้รหัสแล้ว รหัสเดิมเปิดรูปไม่ได้อีก${DB.google ? ` คนที่เข้าสู่ระบบด้วย @${DB.mail} ยังดูได้เหมือนเดิม` : ""}`; }, at("said-port"));
    });
    at("extra-file").addEventListener("change", e => {
      const file = e.target.files[0];
      e.target.value = "";
      if (file) work("กำลังส่ง", () => sendExtras(file), at("said-extra"));
    });
    at("port-files").addEventListener("change", e => {
      const files = [...e.target.files];
      e.target.value = "";
      if (files.length) work("กำลังอ่านรูป", say => sendPorts(files, say), at("said-port"));
    });
    list = at("cards");
    if (DB.admin.on()) enter().catch(e => door(e.message)); else door();
  }


  /* ---------- หน้า review.html ---------- */

  const page = document.getElementById("review-page");
  let list;
  IR.paint([y]);

  function openFile() {
    document.title = `ตรวจข้อมูลรหัส ${y} | Internship Report`;
    page.innerHTML = `<div class="page-head"><h1>ตรวจข้อมูลก่อนขึ้นเว็บ</h1><p class="lead">สำหรับผู้ดูแล ข้อมูลรหัส ${y} จาก<a href="index.html#/add">หน้าเพิ่มข้อมูล</a> ตอนนี้ใน ${fileOf(y)} มี ${old(y).length} คน หน้านี้ทำงานในเครื่องคุณ ไม่ส่งอะไรออกไปไหน</p></div>
      ${DB.fault ? `<div class="wrong"><b>ยังใช้ฐานข้อมูลไม่ได้</b> data/supabase.js ${esc(DB.fault)}</div>` : ""}
      <section class="f-sec"><h2>วางข้อความที่ได้รับ</h2><div class="send">
        <p class="hint" id="in-h">วางได้หลายคนพร้อมกัน ข้อความอื่นในแชตที่ติดมาจะถูกข้ามไป</p>
        <textarea data-in rows="6" aria-label="ข้อความที่ได้รับ" aria-describedby="in-h" placeholder="===== ข้อมูลฝึกงาน รหัส ${y} ====="></textarea>
        <div class="send-row"><button class="btn btn-main" type="button" data-read>อ่านข้อความ</button><label class="btn">${icon("down")}<span>เปิดไฟล์ .txt</span><input class="vh" type="file" accept=".txt,text/plain" multiple data-files></label></div>
        <p class="said" role="status" data-said-in></p></div></section>
      <section class="cases" data-list hidden><h2>ตรวจทีละคน</h2><p class="lead">กดเพื่อเปิดอ่าน แก้ได้ทุกช่อง แล้วติ๊กว่าตรวจแล้ว เฉพาะคนที่ติ๊กเท่านั้นที่จะไปขึ้นเว็บ</p><div data-cards></div></section>
      <section class="f-sec"><h2>เอาไปใส่เว็บ</h2><div class="send" data-out></div></section>`;
    list = page.querySelector("[data-cards]");
    const input = page.querySelector("[data-in]"), read = text => { page.querySelector("[data-said-in]").textContent = add(text); };
    page.querySelector("[data-read]").addEventListener("click", () => {
      const before = items.length;
      read(input.value);
      if (items.length > before) input.value = "";
    });
    page.querySelector("[data-files]").addEventListener("change", async e => {
      const texts = await Promise.all([...e.target.files].map(f => f.text()));
      e.target.value = "";
      read(texts.join("\n"));
    });
    refresh();
  }
  if (DB.on) openDb(); else openFile();

  IR.review = { personBlock, placeBlock, wholeFile, paste, items };
})();
