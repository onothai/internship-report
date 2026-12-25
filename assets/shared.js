/* Internship Report  ส่วนที่ index.html และ review.html ใช้ร่วมกัน
   คำที่แสดงบนเว็บ เครื่องมือเล็ก ๆ การตรวจข้อมูล และชิ้นส่วนที่ต้องหน้าตาเหมือนกันทุกหน้า */
window.IR = (function () {
  "use strict";

  /* ---------- คำที่แสดงบนเว็บ ---------- */

  // รหัสสายงาน: [ชื่อที่แสดง, คำอื่นที่คนน่าจะพิมพ์ค้นหา]   เครื่องหมาย | คือจุดที่ยอมให้ขึ้นบรรทัดใหม่ได้
  const FIELDS = {
    dev: ["พัฒนาเว็บ|และซอฟต์แวร์", "developer programmer software โปรแกรมเมอร์ เขียนโปรแกรม เขียนเว็บ เขียนโค้ด"],
    uxui: ["UX/UI |และออกแบบเว็บ", "ux ui web designer ออกแบบเว็บ"],
    data: ["Data และ |Business Analyst", "วิเคราะห์ข้อมูล data analyst ba"],
    it: ["IT Support |และเครือข่าย", "ไอที เน็ตเวิร์ก network ช่างคอม"],
    marketing: ["การตลาด|และคอนเทนต์", "marketing content pr โซเชียล"],
    design: ["กราฟิก วิดีโอ |และโฆษณา", "graphic design ตัดต่อ art director"],
    office: ["ธุรการ บัญชี |และประสานงาน", "admin hr เอกสาร จัดซื้อ"]
  };
  const VIA = {
    email: "อีเมล", phone: "โทรศัพท์", line: "LINE", facebook: "Facebook", web: "เว็บไซต์ของที่ฝึกงาน",
    jobsite: "เว็บหางาน", program: "โครงการรับฝึกงานของหน่วยงาน", referral: "มีคนแนะนำ"
  };
  const TYPES = ["เอกชน", "รัฐวิสาหกิจ", "หน่วยงานรัฐ"];
  const MODES = { onsite: "เข้าที่ทำงานทุกวัน", hybrid: "เข้าที่ทำงานสลับกับทำจากบ้าน", remote: "ทำจากบ้านทั้งหมด" };
  const PER = { day: "ต่อวัน", month: "ต่อเดือน", all: "ตลอดช่วงฝึก" };
  const NEXT = { yes: "ยังรับ", no: "ไม่รับแล้ว" };
  const ANON = "รุ่นพี่ที่ไม่ประสงค์ออกนาม"; // ใช้ชื่อนี้แล้วเว็บจะไม่แสดงรูปพอร์ตของคนนั้นด้วย
  const MONTHS = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
  const MONTHS_FULL = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];

  // สีประจำรุ่น จากรุ่นเก่า (อ่อน) ไปรุ่นใหม่ (เข้ม) เลือกชุดตามจำนวนรุ่น
  const RAMPS = {
    1: ["#1f857c"],
    2: ["#66bab1", "#0a4a45"],
    3: ["#66bab1", "#1f857c", "#0a4a45"],
    4: ["#66bab1", "#3a9990", "#197168", "#07423d"],
    5: ["#66bab1", "#43a097", "#227f76", "#0f5e57", "#04403b"]
  };
  function paint(years) {
    const ramp = RAMPS[Math.min(Math.max(years.length, 1), 5)];
    years.forEach((y, i) => document.documentElement.style.setProperty(`--y${y}`, ramp[Math.max(0, i - Math.max(0, years.length - ramp.length))]));
  }


  /* ---------- เครื่องมือเล็ก ๆ ---------- */

  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeUrl = u => (/^https?:\/\//i.test(u || "") ? u : "");
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const uniq = a => [...new Set(a)];
  const byThai = (a, b) => String(a).localeCompare(String(b), "th");
  const strip = s => String(s).replace(/<[^>]*>/g, "");
  const listTh = a => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " และ" + (/^[ก-๙]/.test(strip(a[a.length - 1])) ? "" : " ") + a[a.length - 1]);
  const gap = s => (/^[ก-๙]/.test(s) ? "" : " ") + s; // เว้นวรรคเมื่อคำถัดไปเป็นภาษาอังกฤษ
  const fieldName = f => FIELDS[f][0].replace(/\|/g, "");

  // เบราว์เซอร์ชอบตัดคำทับศัพท์กลางคำ เช่น คอน/เทนต์ จึงกำหนดเองว่าขึ้นบรรทัดใหม่ได้ตรงไหน
  // ช่องว่างท้ายก้อนต้องอยู่นอกก้อน ไม่อย่างนั้นจะหายไปบนการ์ด
  const soft = s => String(s).split("|").map(x => `<span class="nb">${esc(x.trimEnd())}</span>${x.endsWith(" ") ? " " : ""}`).join("<wbr>");
  const fieldHtml = f => soft(FIELDS[f][0]);
  const nameHtml = s => soft(String(s).replace(/ /g, " |"));

  // นับจำนวน แล้วเรียงจากมากไปน้อย: [[ค่า, จำนวน], ...]
  function tally(values) {
    const m = new Map();
    values.forEach(v => m.set(v, (m.get(v) || 0) + 1));
    return [...m].sort((a, b) => b[1] - a[1]);
  }

  // ทำให้ค้นหาเจอแม้พิมพ์วรรณยุกต์หรือการันต์ไม่ครบ
  const norm = s => " " + String(s == null ? "" : s).toLowerCase().normalize("NFC")
    .replace(/เเ/g, "แ").replace(/ํา/g, "ำ").replace(/[็-์]/g, "")
    .replace(/[\s\-_./()“”"',:&]+/g, " ").trim() + " ";
  const tokens = q => norm(q).split(" ").filter(Boolean);
  // คำอังกฤษสั้น ๆ เช่น it หรือ ui ต้องขึ้นต้นคำ จะได้ไม่ไปตรงกับ digital
  const has = (text, k) => text.includes(/^[a-z0-9+#]{1,2}$/.test(k) ? " " + k : k);

  function dateParts(iso) {
    const [y, m, d] = String(iso).split("-").map(Number);
    return { y: y + 543, m: m - 1, d };
  }
  function span(from, to) {
    const a = dateParts(from), b = dateParts(to);
    return `${a.d} ${MONTHS[a.m]}${a.y === b.y ? "" : " " + a.y} ถึง ${b.d} ${MONTHS[b.m]} ${b.y}`;
  }
  const monthOf = iso => { const d = dateParts(iso); return `${MONTHS[d.m]} ${d.y}`; };
  const period = p => (p.from && p.to ? span(p.from, p.to) : p.span || "");
  const effort = p => [p.days && `${p.days} วัน`, p.hours && `${p.hours} ชั่วโมง`].filter(Boolean).join(", ");

  const ICONS = {
    search: '<circle cx="8" cy="8" r="4.75"/><path d="m11.5 11.5 3.25 3.25"/>',
    zoom: '<circle cx="8" cy="8" r="4.75"/><path d="m11.5 11.5 3.25 3.25M8 6v4M6 8h4"/>',
    save: '<path d="M5 3.25h8c.4 0 .75.35.75.75v11L9 12.25 4.25 15V4c0-.4.35-.75.75-.75z"/>',
    back: '<path d="M14.25 9H3.75M8 4.75 3.75 9 8 13.25"/>',
    prev: '<path d="M11 4.5 6.5 9l4.5 4.5"/>',
    next: '<path d="M7 4.5 11.5 9 7 13.5"/>',
    out: '<path d="M7.5 4.5H5c-.4 0-.75.35-.75.75V13c0 .4.35.75.75.75h7.75c.4 0 .75-.35.75-.75v-2.5M10.5 4.25h3.25V7.5M13.5 4.5 8.5 9.5"/>',
    pin: '<path d="M9 15.25s4.75-4 4.75-8a4.75 4.75 0 0 0-9.5 0c0 4 4.75 8 4.75 8z"/><circle cx="9" cy="7.25" r="1.75"/>',
    down: '<path d="M9 3.25v8M5.75 8.25 9 11.5l3.25-3.25M3.75 14.5h10.5"/>',
    copy: '<rect x="6.75" y="6.75" width="7.5" height="7.5" rx="1.25"/><path d="M11.25 6.5V5c0-.7-.55-1.25-1.25-1.25H5c-.7 0-1.25.55-1.25 1.25v5c0 .7.55 1.25 1.25 1.25h1.5"/>',
    share: '<path d="M9 11V3.25M6 6l3-3 3 3M6 8.25H4.75c-.4 0-.75.35-.75.75v5c0 .4.35.75.75.75h8.5c.4 0 .75-.35.75-.75V9c0-.4-.35-.75-.75-.75H12"/>',
    plus: '<path d="M9 4v10M4 9h10"/>',
    check: '<path d="m4 9.5 3.5 3.5L14 5.75"/>',
    x: '<path d="m5 5 8 8M13 5l-8 8"/>',
    mail: '<rect x="2.75" y="4.25" width="12.5" height="9.5" rx="1.5"/><path d="m3.25 5.25 5.75 4.5 5.75-4.5"/>',
    phone: '<path d="M5 3.25h2l1.1 2.9L6.6 7.3a7.4 7.4 0 0 0 4.1 4.1l1.15-1.5 2.9 1.1v2c0 .75-.6 1.35-1.35 1.3C7.75 13.95 4.05 10.25 3.7 4.6 3.65 3.85 4.25 3.25 5 3.25z"/>',
    chat: '<path d="M9 3.5c3.55 0 6.25 2.2 6.25 5s-2.7 5-6.25 5c-.65 0-1.3-.07-1.9-.22L4.5 14.75v-2.6c-1.1-.9-1.75-2.2-1.75-3.65 0-2.8 2.7-5 6.25-5z"/>',
    fb: '<path d="M12 3.25h-1.25c-1.5 0-2.5 1-2.5 2.5v9M5.75 8.5h5.5"/>',
    web: '<circle cx="9" cy="9" r="6.25"/><path d="M2.75 9h12.5M9 2.75c1.75 1.8 2.6 3.9 2.6 6.25S10.75 13.45 9 15.25C7.25 13.45 6.4 11.35 6.4 9S7.25 4.55 9 2.75z"/>',
    user: '<circle cx="9" cy="6.25" r="3"/><path d="M3.25 15c.5-3 2.75-4.75 5.75-4.75S14.25 12 14.75 15"/>',
    lock: '<rect x="3.75" y="8" width="10.5" height="7" rx="1.25"/><path d="M6 8V6a3 3 0 0 1 6 0v2M9 11v1.25"/>',
    brief: '<rect x="2.75" y="5.75" width="12.5" height="8.75" rx="1.5"/><path d="M6.5 5.75V4.5c0-.4.35-.75.75-.75h3.5c.4 0 .75.35.75.75v1.25M2.75 9.5h12.5"/>',
    // ชื่อเดียวกับสายงานใน FIELDS
    dev: '<path d="M5.75 5.25 2 9l3.75 3.75M12.25 5.25 16 9l-3.75 3.75M10.5 3.75l-3 10.5"/>',
    uxui: '<rect x="2.75" y="3.25" width="12.5" height="11.5" rx="1.5"/><path d="M2.75 6.75h12.5M7 6.75v8"/>',
    data: '<path d="M2.75 15.25h12.5M4.5 12.5V9M9 12.5V3.25M13.5 12.5V6.25"/>',
    it: '<rect x="2.75" y="3.25" width="12.5" height="8.75" rx="1.5"/><path d="M9 12v3M6 15h6"/>',
    marketing: '<path d="M3 7.25v3.25l2 .25 7.5 3.5V3.5L5 7l-2 .25zM5.75 11l.75 3.75h2L7.75 12M15 7.5c.5.9.5 2 0 2.9"/>',
    design: '<rect x="2.75" y="3.25" width="12.5" height="11.5" rx="1.5"/><path d="m3 12.25 3.5-3.5 3 3 2-2 3.5 3.5"/><circle cx="11.75" cy="6.5" r="1"/>',
    office: '<path d="M5.25 2.75h5.25L14 6.25v7.5c0 .85-.65 1.5-1.5 1.5H5.25c-.85 0-1.5-.65-1.5-1.5v-9.5c0-.85.65-1.5 1.5-1.5z"/><path d="M10.25 2.75V6.5H14M6.5 9.5h4.75M6.5 12h4.75"/>',
    all: '<rect x="3" y="3" width="4.75" height="4.75" rx="1"/><rect x="10.25" y="3" width="4.75" height="4.75" rx="1"/><rect x="3" y="10.25" width="4.75" height="4.75" rx="1"/><rect x="10.25" y="10.25" width="4.75" height="4.75" rx="1"/>'
  };
  const icon = n => `<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ICONS.brief}</svg>`;


  /* ---------- อ่านข้อมูล และตรวจว่าใส่ถูก ---------- */

  // ชื่อและช่องทางที่ไม่ได้เปิดให้คนทั่วไปเห็น   ในเครื่องผู้ดูแลมาจาก data/private.js   บนเว็บออนไลน์มาจากฐานข้อมูลเมื่อเข้าสู่ระบบ
  const hush = Object.assign({ names: {}, contacts: {} }, window.PRIVATE);
  const reveal = x => { Object.assign(hush.names, x.names); Object.assign(hush.contacts, x.contacts); };

  // คืนข้อมูลที่พร้อมแสดง ค่าที่ใส่ผิดจะถูกตัดออก และแจ้งผ่าน say(ข้อความ)
  function readPlace(x, say) {
    const fine = !x.type || TYPES.includes(x.type), mine = x.provinces || [];
    if (!fine) say(`ใส่ type เป็น "${x.type}" ใช้ได้แค่ ${TYPES.join(", ")}`);
    return Object.assign({}, x, {
      type: fine ? x.type || "" : "", people: [], provinces: mine.length ? mine : (x.hq && x.hq.provinces) || [],
      contacts: (x.contacts || []).concat(hush.contacts[x.id] || []), refs: x.refs || []
    });
  }

  function readPerson(p, say) {
    const pick = (list, ok, what) => (list || []).filter(v => own(ok, v) || (say(`ใส่${what} "${v}" ใช้ได้แค่ ${Object.keys(ok).join(", ")}`), false));
    const one = (k, ok) => (p[k] == null || own(ok, p[k]) ? p[k] : (say(`ใส่ ${k} เป็น "${p[k]}" ใช้ได้แค่ ${Object.keys(ok).join(", ")}`), undefined));
    const test = (k, fine, tip) => (p[k] == null || fine(p[k]) ? p[k] : (say(`ใส่ ${k} เป็น "${p[k]}" ${tip}`), undefined));
    // วันที่ที่เขียนผิดรูปแบบจะไม่ถูกนำไปแสดงหรือนับ
    const day = d => (!d || /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(d) ? d : (say(`วันที่ "${d}" ต้องเขียนแบบ 2025-04-08 (ปี ค.ศ.)`), undefined));
    if (!p.y || !p.p || !p.role) say("ข้อมูลไม่ครบ ต้องมี y, p และ role");
    if (p.port && p.name === ANON) say("ไม่ประสงค์ออกนาม แต่ใส่รูปพอร์ตไว้ ในรูปมีชื่อจริง ให้ลบช่อง port และไฟล์รูปออก");
    return Object.assign({}, p, {
      y: Number(p.y), key: `${p.y}-${p.p}`, name: p.name || hush.names[`${p.y}-${p.p}`] || "",
      fields: pick(p.fields, FIELDS, "สายงาน"), via: pick(p.via, VIA, "ช่องทาง"), tools: p.tools || [],
      from: day(p.from), to: day(p.to), form: day(p.form),
      pay: test("pay", v => v === "yes" || (typeof v === "number" && v >= 0), 'ต้องเป็นตัวเลข หรือ "yes" ถ้ามีแต่ไม่บอกจำนวน'),
      per: one("per", PER), mode: one("mode", MODES), next: one("next", NEXT),
      apply: test("apply", v => Number.isInteger(v) && v > 0 && v < 13, "ต้องเป็นเลขเดือน 1 ถึง 12"),
      port: test("port", v => /^[\w-]+(\/[\w-]+)*\.(webp|jpe?g|png)$/i.test(v), "ต้องเป็นชื่อไฟล์รูปในโฟลเดอร์ port เช่น 66/1.jpg")
    });
  }

  // เรื่องที่พอร์ตไม่ค่อยบอก จึงถามเพิ่มในฟอร์ม: [ชื่อที่แสดง, ข้อความของคนนั้น]
  const FACTS = [
    ["เบี้ยเลี้ยง", p => (p.pay == null ? "" : (p.pay === 0 ? "ไม่มี" : p.pay === "yes" ? "มี" : `${p.pay.toLocaleString("en-US")} บาท${PER[p.per] || ""}`) + (p.payNote ? ` (${p.payNote})` : ""))],
    ["รูปแบบการทำงาน", p => MODES[p.mode] || ""],
    ["เดือนที่ควรเริ่มสมัคร", p => (p.apply ? MONTHS_FULL[p.apply - 1] : "")],
    ["รับรุ่นต่อไปไหม", p => (p.next ? NEXT[p.next] + (p.form ? ` (ตอบเมื่อ ${monthOf(p.form)})` : "") : "")]
  ];


  /* ---------- ชิ้นส่วนที่วาดเหมือนกันทุกหน้า ---------- */

  const cohort = y => `<span class="nb"><i class="sw" style="--c:var(--y${y})" aria-hidden="true"></i>รหัส ${y}</span>`;
  const placeLink = x => `<a href="#/place/${encodeURIComponent(x.id)}">${nameHtml(x.name)}</a>`;
  const outLink = (url, label) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
  const host = url => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch (e) { return url; } };

  // ไอคอนของที่ฝึกงาน ถ้าไม่มีไฟล์หรือโหลดไม่ได้จะเป็นตัวอักษรแรกของชื่อ
  const initial = s => (/[ก-ฮa-z0-9]/i.exec(String(s)) || ["?"])[0].toUpperCase();
  const logo = x => (x.logo
    ? `<span class="logo" aria-hidden="true"><img src="assets/logos/${esc(x.logo)}" alt="" width="128" height="128" loading="lazy" data-letter="${esc(initial(x.name))}"></span>`
    : `<span class="logo is-letter" aria-hidden="true">${esc(initial(x.name))}</span>`);

  function contactValue(c) {
    const value = String(c[1]);
    if (safeUrl(c[3])) return outLink(c[3], value);
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return `<a href="mailto:${esc(value)}">${esc(value)}</a>`;
    if (/^\d[\d\s-]{8,}$/.test(value)) {
      const digits = value.replace(/\D/g, "");
      return `<a href="tel:${digits.slice(0, /^0[689]/.test(digits) ? 10 : 9)}">${esc(value)}</a>`;
    }
    return esc(value);
  }
  const contactIcon = label => icon(/^อีเมล/.test(label) ? "mail" : /^โทร/.test(label) ? "phone" : /^LINE/i.test(label) ? "chat" : /^Facebook/i.test(label) ? "fb" : /^เว็บ/.test(label) ? "web" : "brief");

  // คนที่กรอกฟอร์มเลือกช่องทางเองได้หลายข้อ จึงแสดงครบพร้อมรายละเอียด
  // ส่วนที่อ่านจากพอร์ต รายละเอียดบอกช่องทางอยู่แล้ว ยกเว้นเว็บหางานที่ต้องบอกทั้งประเภทและชื่อเว็บ
  function applied(p) {
    const ways = (p.form || !p.viaNote ? p.via : p.via[0] === "jobsite" ? ["jobsite"] : []).map(v => VIA[v]).join(", ");
    return ways && p.viaNote ? `${ways} (${p.viaNote})` : ways || p.viaNote || "";
  }

  const source = p => (p.form ? `กรอกเองผ่านฟอร์ม ${monthOf(p.form)}` : `พอร์ตรหัส ${p.y} หน้า ${p.p}`);

  // รูปพอร์ตเต็ม: รุ่นที่มีไฟล์ PDF ใช้เลขหน้า ส่วนคนที่กรอกฟอร์มใช้ชื่อไฟล์ในช่อง port
  // ถ้าไม่มี port/index.js จะไม่มี window.PORTS แล้วใช้รูปในฐานข้อมูลแทน ซึ่งต้องเข้าสู่ระบบก่อนดู
  function portOf(p) {
    if (p.name === ANON) return null;
    if (p.port) return { full: `port/${p.port}`, small: `port/${p.port}` };
    const pages = !p.form && window.PORTS && window.PORTS[p.y];
    if (!pages) return window.IR.db.port(p);
    return p.p >= pages[0] && p.p <= pages[1] ? { full: `port/${p.y}/${p.p}.webp`, small: `port/${p.y}/${p.p}-s.webp` } : null;
  }

  // บันทึกประสบการณ์ของรุ่นพี่ 1 คน   alone ใช้เมื่อแสดงคนเดียว จึงต้องบอกที่ฝึกงานและเรื่องก่อนสมัครด้วย
  function record(p, alone) {
    const h = alone ? "h2" : "h3", port = portOf(p), who = [p.name, p.branch].filter(Boolean).map(esc).join(", ");
    const lines = [
      ["ช่วงฝึก", esc([period(p), effort(p)].filter(Boolean).join(", "))],
      ["งานที่ทำ", esc(p.did)],
      ["สิ่งที่ได้", esc(p.got)],
      ["บรรยากาศ", esc(p.felt)],
      ["เครื่องมือ", p.tools.map(t => `<a href="#/places?tool=${encodeURIComponent(t)}">${esc(t)}</a>`).join(", ")],
      ["สมัครทาง", esc(applied(p))]
    ].concat(alone ? FACTS.map(([k, text]) => [k, esc(text(p))]) : [], p.form ? [["ฝากถึงรุ่นน้อง", esc(p.note)]] : []).filter(l => l[1]);
    return `<article class="rec${port && !port.locked ? " has-port" : ""}" id="who-${esc(p.key)}">
      <header>
        <div><${h} tabindex="-1">${esc(p.role)}</${h}>${who ? `<p>${who}</p>` : ""}</div>
        <span class="y">${cohort(p.y)}</span>
      </header>
      <dl>${lines.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
      <p class="small note">${p.note && !p.form ? esc(p.note) + "<br>" : ""}ที่มา: ${esc(source(p))}${alone && p.place ? ` ฝึกที่ ${placeLink(p.place)}` : ""}</p>
      ${port ? `<a class="port-link${port.locked ? " is-locked" : ""}" href="#/port/${esc(p.key)}"${port.locked ? ` aria-label="ดูพอร์ตเต็ม ต้อง${window.IR.db.google ? "เข้าสู่ระบบ" : "ใส่รหัส"}ก่อน"` : ""}>${port.locked ? icon("lock") : `<img src="${esc(port.small)}" alt="" width="320" height="453" loading="lazy"${port.kept ? " data-kept" : ""}>`}<span>ดูพอร์ตเต็ม</span></a>` : ""}
    </article>`;
  }

  // สรุปเรื่องก่อนสมัครจากหลายคน คำตอบที่เหมือนกันรวมเป็นบรรทัดเดียว ไม่มีข้อมูลเลยคืนค่าว่าง
  function factRows(people) {
    const list = people.slice().sort((a, b) => b.y - a.y || a.p - b.p);
    return FACTS.map(([label, text]) => {
      const m = new Map();
      list.forEach(p => { const t = text(p); if (t) m.set(t, (m.get(t) || []).concat(p)); });
      return [label, [...m]];
    }).filter(r => r[1].length);
  }
  function facts(people) {
    const by = (who, many) => uniq(who.map(p => p.y)).map(cohort).join(" ") + (many ? ` ${esc(uniq(who.map(p => p.role)).join(", "))}` : who.length > 1 ? ` ${who.length} คน` : "");
    const rows = factRows(people);
    return !rows.length ? "" : `<dl class="facts">${rows.map(([label, answers]) => `<div><dt>${label}</dt>${answers.map(([t, who]) =>
      `<dd>${esc(t)}<span class="small">${by(who, answers.length > 1)}</span></dd>`).join("")}</div>`).join("")}</dl>`;
  }

  // รูปที่โหลดไม่ได้: ไอคอนเปลี่ยนเป็นตัวอักษร ปกการ์ดเอาออกให้เหลือไอคอน ส่วนลิงก์ไปพอร์ตเอาออก ถ้าเป็นรูปในฐานข้อมูลให้เหลือแม่กุญแจ เพราะอาจแค่กุญแจหมดเวลา
  document.addEventListener("error", e => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement)) return;
    if (img.dataset.letter) { const box = img.parentNode; box.classList.add("is-letter"); box.textContent = img.dataset.letter; }
    else if (img.closest(".cover")) { img.closest(".card").classList.remove("has-cover"); img.closest(".cover").remove(); }
    else if (img.closest(".port-link")) {
      const a = img.closest(".port-link");
      a.closest(".rec").classList.remove("has-port");
      if ("kept" in img.dataset) { a.classList.add("is-locked"); img.outerHTML = icon("lock"); } else a.remove();
    }
  }, true);

  // ฐานข้อมูล: db.js มาแทนค่านี้เมื่อโหลด ถ้าไม่มีไฟล์นั้น ทุกหน้าทำงานแบบไฟล์
  const db = { on: false, fault: "", note: "", ready: start => start(), who: () => "", admin: { on: () => false }, port: () => null, more: () => false };

  return {
    db, reveal, FIELDS, VIA, TYPES, MODES, PER, NEXT, ANON, MONTHS, MONTHS_FULL, FACTS, paint,
    esc, safeUrl, own, uniq, byThai, listTh, gap, fieldName, soft, fieldHtml, nameHtml, tally, norm, tokens, has,
    dateParts, span, monthOf, period, effort, icon, readPlace, readPerson,
    cohort, placeLink, outLink, host, logo, contactValue, contactIcon, applied, source, portOf, record, factRows, facts
  };
})();
