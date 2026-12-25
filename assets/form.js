/* ฟอร์มข้อมูลฝึกงาน
   index.html    หน้าเพิ่มข้อมูล กรอกแล้วส่งเข้าฐานข้อมูล หรือได้ข้อความไปส่งให้ผู้ดูแลเองถ้าไม่มีฐานข้อมูล
   review.html   ผู้ดูแลแก้ด้วยช่องชุดเดียวกันก่อนนำขึ้นเว็บ (ส่วนของหน้านั้นอยู่ใน review.js) */
(function () {
  "use strict";

  const IR = window.IR;
  const { FIELDS, VIA, TYPES, MODES, PER, NEXT, ANON, MONTHS_FULL, esc, own, uniq, fieldName, norm, tokens, has, span, icon, logo } = IR;
  const PLACES = (Array.isArray(window.PLACES) ? window.PLACES : []).filter(x => x && x.id && x.name);
  const placeOf = id => PLACES.find(x => x.id === id);
  const addPlace = x => { if (x && x.id && x.name && !placeOf(x.id)) PLACES.push(x); };

  const PROVINCES = ("กรุงเทพฯ กระบี่ กาญจนบุรี กาฬสินธุ์ กำแพงเพชร ขอนแก่น จันทบุรี ฉะเชิงเทรา ชลบุรี ชัยนาท ชัยภูมิ ชุมพร เชียงราย เชียงใหม่ ตรัง ตราด ตาก " +
    "นครนายก นครปฐม นครพนม นครราชสีมา นครศรีธรรมราช นครสวรรค์ นนทบุรี นราธิวาส น่าน บึงกาฬ บุรีรัมย์ ปทุมธานี ประจวบคีรีขันธ์ ปราจีนบุรี ปัตตานี " +
    "พระนครศรีอยุธยา พะเยา พังงา พัทลุง พิจิตร พิษณุโลก เพชรบุรี เพชรบูรณ์ แพร่ ภูเก็ต มหาสารคาม มุกดาหาร แม่ฮ่องสอน ยโสธร ยะลา ร้อยเอ็ด ระนอง ระยอง ราชบุรี " +
    "ลพบุรี ลำปาง ลำพูน เลย ศรีสะเกษ สกลนคร สงขลา สตูล สมุทรปราการ สมุทรสงคราม สมุทรสาคร สระแก้ว สระบุรี สิงห์บุรี สุโขทัย สุพรรณบุรี สุราษฎร์ธานี สุรินทร์ " +
    "หนองคาย หนองบัวลำภู อ่างทอง อำนาจเจริญ อุดรธานี อุตรดิตถ์ อุทัยธานี อุบลราชธานี ต่างประเทศ").split(" ");


  /* ---------- ช่องทั้งหมดของฟอร์ม ----------
     ask   คำถามที่เห็นในฟอร์ม        tag   ชื่อช่องในข้อความที่ส่ง (ห้ามซ้ำ ไม่มี tag คือช่องของผู้ดูแล)
     need  ต้องกรอก   max  ความยาวสูงสุด   pick  ตัวเลือก {รหัส: ข้อความ}   skip  ตัวเลือกที่แปลว่าไม่ตอบ
     type  ถ้าไม่ใส่คือช่องข้อความบรรทัดเดียว   half  ใช้ครึ่งแถว   keys  แป้นพิมพ์บนมือถือ */

  const same = list => Object.fromEntries(list.map(v => [v, v]));
  const names = Object.fromEntries(Object.keys(FIELDS).map(f => [f, fieldName(f)]));
  const months = Object.fromEntries(MONTHS_FULL.map((m, i) => [i + 1, m]));

  const Q = {
    at: { ask: "ไปฝึกที่ไหน", tag: "ที่ฝึกงาน", need: true, type: "place" },
    placeName: { ask: "ชื่อที่คนเรียกกัน", tag: "ชื่อที่ฝึกงาน", need: true, max: 40, hint: "ชื่อสั้นที่จะขึ้นบนเว็บ เช่น กฟภ." },
    placeFull: { ask: "ชื่อเต็ม", tag: "ชื่อเต็ม", max: 90, hint: "เช่น การไฟฟ้าส่วนภูมิภาค สำนักงานใหญ่" },
    placeType: { ask: "ประเภท", tag: "ประเภท", need: true, type: "radio", pick: same(TYPES) },
    placeAbout: { ask: "ที่นี่ทำอะไร", tag: "ที่นี่ทำอะไร", need: true, max: 100, hint: "สั้น ๆ เช่น พัฒนาเว็บไซต์และระบบซอฟต์แวร์" },
    placeProvince: { ask: "จังหวัดที่ไปฝึก", tag: "จังหวัด", type: "select", pick: same(PROVINCES), half: true },
    placeAlso: { ask: "ชื่ออังกฤษหรือตัวย่อ", tag: "ชื่ออื่น", max: 100, half: true },
    placeAddress: { ask: "ที่อยู่", tag: "ที่อยู่", max: 200 },
    placeWeb: { ask: "เว็บไซต์ของบริษัท", tag: "เว็บไซต์", max: 200, keys: "url", half: true },
    placeMail: { ask: "อีเมลของบริษัท", tag: "อีเมลบริษัท", max: 80, keys: "email", half: true },
    placeTel: { ask: "เบอร์ของบริษัท", tag: "เบอร์บริษัท", max: 60, keys: "tel", half: true },
    placeLine: { ask: "LINE ของบริษัท", tag: "LINE บริษัท", max: 80, half: true },
    placeFb: { ask: "Facebook ของบริษัท", tag: "Facebook บริษัท", max: 150, half: true },
    branch: { ask: "สาขาหรือแผนก", tag: "สาขาหรือแผนก", max: 60, hint: "เช่น สาขาเมืองพัทยา หรือฝ่ายการตลาด" },

    role: { ask: "ตำแหน่ง", tag: "ตำแหน่ง", need: true, max: 60, hint: "ตามที่บริษัทเรียก เช่น Web Developer" },
    main: { ask: "สายงานหลัก", tag: "สายงานหลัก", need: true, type: "select", pick: names, half: true },
    more: { ask: "สายงานรอง", tag: "สายงานรอง", type: "select", pick: names, half: true },
    did: { ask: "ได้ทำอะไรบ้าง", tag: "งานที่ทำ", need: true, type: "area", max: 400, hint: "เล่างานที่ทำจริง 1 ถึง 3 ประโยค" },
    tools: { ask: "เครื่องมือที่ใช้", tag: "เครื่องมือ", max: 150, hint: "คั่นด้วยจุลภาค เช่น Figma, React, Excel" },

    from: { ask: "วันเริ่ม", tag: "วันเริ่ม", type: "date", half: true },
    to: { ask: "วันสุดท้าย", tag: "วันจบ", type: "date", half: true },
    days: { ask: "จำนวนวัน", tag: "จำนวนวัน", keys: "numeric", unit: "วัน", half: true },
    hours: { ask: "จำนวนชั่วโมง", tag: "จำนวนชั่วโมง", keys: "numeric", unit: "ชั่วโมง", half: true },

    got: { ask: "ได้เรียนรู้อะไร", tag: "สิ่งที่ได้", type: "area", max: 250 },
    felt: { ask: "บรรยากาศเป็นอย่างไร", tag: "บรรยากาศ", type: "area", max: 250 },
    note: { ask: "มีอะไรฝากถึงรุ่นน้องไหม", tag: "ฝากถึงรุ่นน้อง", type: "area", max: 250 },

    apply: { ask: "ควรเริ่มสมัครเดือนไหน", tag: "เดือนที่ควรเริ่มสมัคร", type: "select", pick: months, none: "ไม่แน่ใจ" },
    via: { ask: "คุณสมัครทางไหน", tag: "สมัครทาง", type: "check", pick: VIA },
    viaNote: { ask: "รายละเอียดการสมัคร", tag: "รายละเอียดการสมัคร", max: 120, hint: "เช่น อีเมลฝ่ายบุคคล หรือชื่อเว็บหางาน ใส่เฉพาะของบริษัท ไม่ใช่ของคุณ" },
    next: { ask: "ที่นั่นยังรับรุ่นต่อไปไหม", tag: "รับรุ่นต่อไป", type: "radio", pick: NEXT, skip: "ไม่แน่ใจ" },
    pay: { ask: "มีเบี้ยเลี้ยงไหม", tag: "เบี้ยเลี้ยง", type: "radio", pick: { some: "มี", none: "ไม่มี" }, skip: "ไม่อยากบอก" },
    amount: { ask: "ได้กี่บาท (ไม่บอกก็ได้)", tag: "จำนวนเงิน", keys: "numeric", unit: "บาท", half: true },
    per: { ask: "คิดเป็น", tag: "คิดเป็น", type: "select", pick: PER, half: true },
    payNote: { ask: "รายละเอียดเบี้ยเลี้ยง", tag: "รายละเอียดเบี้ยเลี้ยง", max: 80, hint: "เช่น มีอาหารกลางวัน หรือมีค่ารถ" },
    mode: { ask: "ทำงานแบบไหน", tag: "รูปแบบการทำงาน", type: "radio", pick: MODES },

    show: { ask: "ให้แสดงชื่อจริงบนเว็บไหม", tag: "แสดงชื่อจริง", need: true, type: "radio", pick: { yes: "ยินยอมให้แสดงชื่อจริง", no: "ไม่แสดงชื่อจริง" },
      sub: { yes: "รุ่นน้องจะรู้ว่าไปถามใครต่อได้", no: `เว็บจะเขียนว่า ${ANON} และชื่อจริงจะไม่อยู่ในข้อความที่ส่ง` } },
    name: { ask: "ชื่อและนามสกุลที่จะขึ้นบนเว็บ", tag: "ชื่อ", need: true, max: 60 },
    filled: { tag: "วันที่กรอก" },

    // เฉพาะหน้าตรวจของผู้ดูแล
    placeId: { ask: "รหัสของที่นี่ (id)", need: true, max: 30, hint: "a-z ตัวเลข หรือขีด ห้ามซ้ำกับที่มีอยู่ ถ้าสองคนไปที่ใหม่ที่เดียวกันให้ใช้รหัสเดียวกัน" },
    placeNote: { ask: "ข้อควรรู้ของที่นี่", type: "area", max: 200 },
    port: { ask: "ไฟล์รูปพอร์ต", max: 60, hint: "ถ้าได้รูปมาด้วย ให้วางไว้ในโฟลเดอร์ port แล้วพิมพ์ชื่อไฟล์ เช่น 66/1.jpg" }
  };

  const SECTIONS = [
    ["ที่ฝึกงาน", ["at", "new", "branch"]],
    ["งานที่ทำ", ["role", "main", "more", "did", "tools"]],
    ["ช่วงฝึก", ["from", "to", "days", "hours"]],
    ["เล่าให้รุ่นน้องฟัง", ["got", "felt", "note"]],
    ["เรื่องที่รุ่นน้องต้องรู้ก่อนสมัคร", ["apply", "via", "viaNote", "next", "pay", "amount", "per", "payNote", "mode"]],
    ["ชื่อบนเว็บ", ["show", "name", "port"]]
  ];
  const NEW_PLACE = [["placeName", "placeFull", "placeType", "placeAbout", "placeProvince", "placeAlso", "placeAddress", "placeId", "placeNote"], ["placeWeb", "placeMail", "placeTel", "placeLine", "placeFb"]];

  // คำตอบ 1 ชุด ทุกช่องเก็บตามที่กรอก แปลงเป็นข้อมูลของเว็บด้วย toPerson และ toPlace
  const blank = y => Object.assign(Object.fromEntries(Object.keys(Q).map(k => [k, k === "via" ? [] : ""])), { y });

  // ช่องที่ขึ้นกับคำตอบอื่น ถ้าไม่เข้าเงื่อนไขจะไม่แสดง ไม่ถูกตรวจ และไม่ถูกส่ง
  function used(s, k) {
    if (k.startsWith("place")) return s.at === "new";
    if (k === "name" || k === "port") return s.show === "yes";
    if (k === "amount" || k === "per") return s.pay === "some";
    if (k === "payNote") return s.pay === "some" || s.pay === "none";
    return true;
  }


  /* ---------- เครื่องมือเล็ก ๆ ---------- */

  const clean = v => String(v == null ? "" : v).replace(/[\u200b-\u200d\u2060\ufeff]/g, "").replace(/[\s\u0000-\u001f\u007f]+/g, " ").trim();
  const digits = v => clean(v).replace(/[๐-๙]/g, d => "๐๑๒๓๔๕๖๗๘๙".indexOf(d)); // เลขไทยเป็นเลขอารบิก
  // จำนวนเต็มหรือทศนิยม ช่องว่างคืน null พิมพ์อย่างอื่นคืน NaN
  const num = v => { const t = digits(v).replace(/,/g, ""); return t === "" ? null : /^\d+(\.\d+)?$/.test(t) ? Number(t) : NaN; };
  const pad = n => String(n).padStart(2, "0");
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  // บางคนพิมพ์ปีเป็น พ.ศ. ในช่องวันที่ จึงแปลงเป็น ค.ศ. ให้
  const fixDay = v => { const m = /^(\d{4})(-\d\d-\d\d)$/.exec(v); return m && Number(m[1]) > 2400 ? Number(m[1]) - 543 + m[2] : v; };
  const goodDay = v => { const m = /^(20\d\d)-(\d\d)-(\d\d)$/.exec(v), d = m && new Date(Number(m[1]), m[2] - 1, Number(m[3])); return !!d && d.getMonth() === m[2] - 1 && d.getDate() === Number(m[3]); };
  const fixUrl = v => (!v || /^https?:\/\//i.test(v) ? v : "https://" + v);

  // หาเบอร์โทร อีเมล หรือเลขยาวแบบรหัสนักศึกษา คืนข้อความที่เจอ
  function personal(v) {
    const t = digits(v);
    const m = /()([^\s@,;:]+@[^\s@,;:]+\.[a-z]{2,})/i.exec(t) || /(^|\D)((?:\+?66|0)[\s-]?\d{1,2}[\s-]?\d{3}[\s-]?\d{3,4})(?!\d)/.exec(t) || /(^|[^\d.,])(\d{8,})(?![\d.,]*\d)/.exec(t);
    return m ? m[2] : "";
  }

  // หาที่ฝึกงานเดิมที่ชื่อใกล้กัน กันไม่ให้เพิ่มที่ซ้ำ
  const core = v => norm(v).replace(/บริษัท|จำกัด|มหาชน|บจก|ห้างหุ้นส่วน|ประเทศไทย/g, " ").replace(/ (co|ltd|company|limited|public|plc|inc|corporation|thailand)(?= )/g, " ").replace(/ /g, "");
  function similar(s) {
    const mine = [s.placeName, s.placeFull].map(core).filter(v => v.length > 2);
    const near = (a, b) => a === b || (b.length > 4 && a.includes(b)) || (a.length > 4 && b.includes(a));
    return !mine.length ? [] : PLACES.filter(x => x.id !== s.placeId && mine.some(m =>
      [x.name, x.full].map(core).some(v => v.length > 2 && near(m, v)) || tokens(x.also).some(v => v.length > 2 && v === m))).slice(0, 3);
  }


  /* ---------- แปลงเป็นข้อความสำหรับส่ง และอ่านกลับ ----------
     ข้อความคือข้อมูลทั้งหมดที่ส่ง บรรทัดละช่อง คนกรอกจึงเห็นทุกอย่างที่จะส่งไป */

  const TAGS = new Map(Object.keys(Q).filter(k => Q[k].tag).map(k => [Q[k].tag, k]));
  const NEW = "ที่ใหม่";

  function toText(s) {
    const write = k => {
      const v = s[k], pick = Q[k].pick;
      if (k === "at") return v === "new" ? NEW : placeOf(v) ? `${placeOf(v).name} [${v}]` : "";
      if (k === "via") return v.map(x => pick[x]).filter(Boolean).join(", ");
      return pick ? (own(pick, v) ? pick[v] : "") : clean(v).replace(/={3,}/g, "=");
    };
    const lines = [...TAGS.values()].filter(k => used(s, k)).map(k => [Q[k].tag, write(k)]).filter(l => l[1]);
    return [`===== ข้อมูลฝึกงาน รหัส ${s.y} =====`].concat(lines.map(l => l.join(": ")), "===== จบข้อมูล =====").join("\n");
  }

  // อ่านได้หลายคนจากข้อความก้อนเดียว ข้อความอื่นที่ติดมาถูกข้าม   คืน [{ s, cut }]  cut คือไม่เจอบรรทัดจบ
  function fromText(raw) {
    const text = String(raw).replace(/\r\n?/g, "\n");
    const heads = [...text.matchAll(/={3,}\s*ข้อมูลฝึกงาน\s*รหัส\s*(\d+)\s*={3,}/g)];
    return heads.map((h, i) => {
      const body = text.slice(h.index + h[0].length, i + 1 < heads.length ? heads[i + 1].index : undefined);
      const end = body.search(/={3,}\s*จบข้อมูล/), s = blank(Number(h[1]));
      const found = [];
      (end < 0 ? body : body.slice(0, end)).split("\n").map(l => clean(l.replace(/^[\s>]+/, ""))).filter(Boolean).forEach(line => {
        const at = line.indexOf(":"), k = at > 0 ? TAGS.get(line.slice(0, at).trim()) : undefined;
        if (k) found.push([k, line.slice(at + 1).trim()]);
        else if (found.length) found[found.length - 1][1] += " " + line; // อีเมลบางตัวตัดบรรทัดยาวเป็นหลายบรรทัด
      });
      found.forEach(([k, v]) => {
        const pick = Q[k].pick, code = t => Object.keys(pick).find(c => pick[c] === t.trim());
        if (k === "at") s.at = v === NEW ? "new" : (/\[([\w-]+)\]$/.exec(v) || [])[1] || "";
        else if (k === "via") s.via = uniq(v.split(",").map(code).filter(Boolean));
        else s[k] = pick ? code(v) || "" : v;
      });
      if (s.show !== "yes") s.name = ""; // ไม่ได้ยินยอม ชื่อจริงต้องไม่ผ่านเข้ามาแม้มีคนพิมพ์เพิ่มเอง
      ["from", "to", "filled"].forEach(k => { if (s[k] && !goodDay(s[k])) s[k] = ""; });
      return { s, cut: end < 0 };
    });
  }


  /* ---------- แปลงเป็นข้อมูลของเว็บ ---------- */

  function toPlace(s) {
    const v = k => clean(s[k]), fb = v("placeFb"), link = /^https?:\/\//i.test(fb);
    const x = {
      id: v("placeId"), name: v("placeName"), full: v("placeFull") || v("placeName"), also: v("placeAlso"),
      type: s.placeType, provinces: s.placeProvince ? [s.placeProvince] : [],
      about: v("placeAbout"), address: v("placeAddress"), web: fixUrl(v("placeWeb")),
      contacts: [["อีเมล", v("placeMail"), s.y], ["โทร", digits(s.placeTel), s.y], ["LINE", v("placeLine"), s.y],
        link ? ["Facebook", fb.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, ""), s.y, fb] : ["Facebook", fb, s.y]].filter(c => c[1]),
      note: v("placeNote")
    };
    Object.keys(x).forEach(k => { if (k !== "provinces" && (!x[k] || !x[k].length)) delete x[k]; });
    return x;
  }

  // p คือลำดับในรุ่น   known คือชื่อเครื่องมือที่เว็บมีอยู่แล้ว ใช้ทำให้สะกดเหมือนกัน
  function toPerson(s, p, known) {
    const v = k => (used(s, k) ? clean(s[k]) : "");
    const amount = num(v("amount")), tools = uniq(v("tools").split(/\s*[,،、]\s*/).filter(Boolean).map(t => (known && known.get(t.toLowerCase())) || t));
    const o = {
      y: s.y, p, name: s.show === "yes" ? v("name") : ANON, at: s.at === "new" ? v("placeId") || null : s.at || null, branch: v("branch"), role: v("role"),
      fields: uniq([s.main, s.more]).filter(f => own(FIELDS, f)),
      from: s.from && s.to ? s.from : "", to: s.from && s.to ? s.to : "", days: num(s.days), hours: num(s.hours),
      did: v("did"), got: v("got"), felt: v("felt"), tools, via: s.via.filter(x => own(VIA, x)), viaNote: v("viaNote"),
      pay: s.pay === "none" ? 0 : s.pay === "some" ? amount || "yes" : null, per: amount && own(PER, s.per) ? s.per : "", payNote: v("payNote"),
      mode: own(MODES, s.mode) ? s.mode : "", apply: Number(s.apply) || null, next: own(NEXT, s.next) ? s.next : "",
      note: v("note"), form: s.filled || today(), port: v("port")
    };
    // ช่องที่ไม่มีข้อมูลไม่ต้องอยู่ในไฟล์ ยกเว้น at ที่ null มีความหมาย และ pay ที่ 0 แปลว่าไม่มีเบี้ยเลี้ยง
    Object.keys(o).forEach(k => { if (k !== "at" && (o[k] == null || o[k] === "" || Number.isNaN(o[k]) || (Array.isArray(o[k]) && !o[k].length) || (o[k] === 0 && k !== "pay"))) delete o[k]; });
    return o;
  }


  /* ---------- ตรวจคำตอบ ----------
     คืน [{ k: ช่อง, t: ข้อความ, own: true เมื่อเป็นข้อมูลส่วนตัว }] */

  function check(s) {
    const out = [], add = (k, t) => out.push({ k, t }), v = k => (used(s, k) ? clean(s[k]) : "");
    const must = {
      at: "เลือกที่ฝึกงาน หรือกดเพิ่มที่ใหม่", placeName: "ใส่ชื่อที่ฝึกงาน", placeType: "เลือกประเภท", placeAbout: "บอกสั้น ๆ ว่าที่นี่ทำอะไร",
      role: "ใส่ตำแหน่ง", main: "เลือกสายงานหลัก", did: "เล่าว่าได้ทำอะไรบ้าง", show: "เลือกว่าจะให้แสดงชื่อจริงไหม", name: "ใส่ชื่อและนามสกุล หรือเลือกไม่แสดงชื่อจริง"
    };
    Object.keys(Q).forEach(k => {
      if (!used(s, k)) return;
      if (must[k] && !v(k)) add(k, must[k]);
      if (Q[k].max && v(k).length > Q[k].max) add(k, `ยาว ${v(k).length} ตัวอักษร ให้เหลือไม่เกิน ${Q[k].max}`);
    });
    if (s.at && s.at !== "new" && !placeOf(s.at)) add("at", "ไม่มีที่นี้ในรายการแล้ว เลือกใหม่อีกครั้ง");

    if (v("placeWeb") && !/^https?:\/\/[^\s/.]+(\.[^\s/.]+)+(\/\S*)?$/i.test(fixUrl(v("placeWeb")))) add("placeWeb", "ลิงก์ไม่ถูกต้อง ตัวอย่างที่ใช้ได้ www.pea.co.th");
    if (v("placeMail") && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("placeMail"))) add("placeMail", "อีเมลไม่ถูกต้อง ตัวอย่างที่ใช้ได้ hr@example.com");

    if (!s.from !== !s.to) add(s.from ? "to" : "from", "ใส่ให้ครบทั้งวันเริ่มและวันสุดท้าย หรือเว้นว่างทั้งคู่");
    ["from", "to"].forEach(k => { if (s[k] && !goodDay(s[k])) add(k, "วันที่ไม่ถูกต้อง"); });
    if (goodDay(s.from) && goodDay(s.to)) {
      const gap = (Date.parse(s.to) - Date.parse(s.from)) / 864e5;
      if (gap < 0) add("to", "วันสุดท้ายมาก่อนวันเริ่ม");
      else if (gap > 400) add("to", "ช่วงฝึกยาวเกิน 1 ปี ตรวจปีอีกครั้ง");
    }
    [["days", 400], ["hours", 3000], ["amount", 200000]].forEach(([k, most]) => {
      const n = num(v(k));
      if (n !== null && !(n > 0 && n <= most)) add(k, `ใส่เป็นตัวเลขไม่เกิน ${most.toLocaleString("en-US")}${k === "amount" ? " ถ้าไม่มีเบี้ยเลี้ยงให้เลือก ไม่มี" : ""}`);
    });
    if (num(v("amount")) && !v("per")) add("per", "เลือกว่าคิดต่อวัน ต่อเดือน หรือตลอดช่วงฝึก");
    if (/[\d๐-๙]/.test(v("name"))) add("name", "ชื่อต้องไม่มีตัวเลข ไม่ต้องใส่รหัสนักศึกษา");

    // ช่องที่ใส่ข้อมูลของบริษัทได้ (อีเมล เบอร์ ที่อยู่ รายละเอียดการสมัคร) ไม่ตรวจข้อนี้
    ["placeName", "placeFull", "placeAlso", "placeAbout", "branch", "role", "did", "tools", "got", "felt", "note", "payNote", "name"].forEach(k => {
      const hit = personal(v(k));
      if (hit) out.push({ k, t: `มี "${hit}" ที่ดูเหมือนเบอร์โทร อีเมล หรือรหัสนักศึกษา ให้ลบออก`, own: true });
    });
    return out;
  }


  /* ---------- วาดช่องกรอก ----------
     o.id คำนำหน้า id   o.admin เปิดช่องของผู้ดูแล   o.lock ห้ามเปลี่ยนเป็นแสดงชื่อจริง   o.h ระดับหัวข้อ   o.on(ช่อง) ถูกเรียกทุกครั้งที่คำตอบเปลี่ยน */

  function draw(box, s, o) {
    const uid = k => `${o.id}-${k}`, mine = k => !!Q[k].tag || o.admin;

    function field(k) {
      const q = Q[k], id = uid(k), v = s[k];
      const tag = q.need ? ' <span class="need">ต้องกรอก</span>' : "";
      const hint = q.hint ? `<p class="hint" id="${id}-h">${esc(q.hint)}</p>` : "";
      const err = `<p class="err" id="${id}-e" hidden></p>`;
      const attr = `id="${id}" data-n="${k}" aria-describedby="${q.hint ? id + "-h " : ""}${id}-e"${q.need ? ' aria-required="true"' : ""}`;
      const wrap = inner => `<div class="field${q.half ? "" : " is-wide"}" data-k="${k}"><label for="${id}">${q.ask}${tag}</label>${hint}${inner}${err}</div>`;
      if (q.type === "place") return `<div class="field is-wide" data-k="at" role="group" aria-labelledby="${id}"><p class="ask" id="${id}">${q.ask}${tag}</p><div class="pick"></div>${err}</div>`;
      if (q.type === "area") return wrap(`<textarea ${attr} rows="3">${esc(v)}</textarea><p class="count" data-count="${k}" aria-hidden="true"></p>`);
      if (q.type === "date") return wrap(`<input type="date" ${attr} value="${esc(v)}">`);
      if (q.type === "select") return wrap(`<select ${attr}><option value="">${q.none || "เลือก"}</option>${Object.keys(q.pick).map(c => `<option value="${esc(c)}"${String(v) === c ? " selected" : ""}>${esc(q.pick[c])}</option>`).join("")}</select>`);
      if (q.type === "radio" || q.type === "check") {
        const type = q.type === "check" ? "checkbox" : "radio", on = c => (type === "checkbox" ? v.includes(c) : v === c);
        const all = Object.entries(q.pick).concat(q.skip ? [["skip", q.skip]] : []);
        return `<fieldset class="field is-wide" data-k="${k}" aria-describedby="${id}-e"><legend>${q.ask}${tag}</legend>${hint}<div class="opts">${all.map(([c, l]) =>
          `<label class="opt"><input type="${type}" name="${id}" data-n="${k}" value="${esc(c)}"${on(c) ? " checked" : ""}${o.lock && k === "show" && c === "yes" ? " disabled" : ""}><span>${esc(l)}${q.sub ? `<small>${esc(o.lock && c === "yes" ? "เลือกไม่ได้ เพราะคนกรอกไม่ได้ยินยอม" : q.sub[c])}</small>` : ""}</span></label>`).join("")}</div>${err}</fieldset>`;
      }
      return wrap(`<span class="${q.unit ? "with-unit" : "with"}"><input type="text" ${attr} value="${esc(v)}" autocomplete="${k === "name" ? "name" : "off"}"${q.keys ? ` inputmode="${q.keys}"` : ""}>${q.unit ? `<span aria-hidden="true">${q.unit}</span>` : ""}</span>`);
    }

    const newPlace = () => `<div class="new-place is-wide" data-new>
      <div class="f-grid">${NEW_PLACE[0].filter(mine).map(field).join("")}</div>
      <p class="ask">ช่องทางติดต่อของบริษัท</p><p class="hint">ใส่เฉพาะที่บริษัทเปิดให้ติดต่อเรื่องฝึกงาน ไม่ใช่เบอร์ส่วนตัวของพี่เลี้ยง</p>
      <div class="f-grid">${NEW_PLACE[1].map(field).join("")}</div></div>`;
    box.innerHTML = SECTIONS.map(([title, keys]) => `<section class="f-sec"><${o.h}>${title}</${o.h}><div class="f-grid">${keys.filter(k => k === "new" || mine(k)).map(k => (k === "new" ? newPlace() : field(k))).join("")}
      ${keys.includes("to") ? '<p class="hint is-wide" data-span aria-live="polite"></p>' : ""}</div></section>`).join("");

    const at = k => box.querySelector(`.field[data-k="${k}"]`);
    const input = k => box.querySelector(`[data-n="${k}"]`);

    function mark(k, text) {
      const f = at(k), e = f && f.querySelector(".err");
      if (!e) return;
      e.textContent = text;
      e.hidden = !text;
      f.classList.toggle("is-bad", !!text);
      f.querySelectorAll("[data-n]").forEach(i => (text ? i.setAttribute("aria-invalid", "true") : i.removeAttribute("aria-invalid")));
    }

    // เลือกที่ฝึกงานเดิม: ค้นหาในรายการ แล้วยุบเหลือที่เลือกไว้
    function drawPick() {
      const pick = box.querySelector(".pick"), x = placeOf(s.at);
      if (x || s.at === "new") {
        pick.innerHTML = `<div class="picked">${x ? logo(x) : `<span class="logo is-letter" aria-hidden="true">${icon("plus")}</span>`}<span><b>${x ? esc(x.name) : "เพิ่มที่ใหม่"}</b><small>${x ? esc(x.full || "") : "กรอกรายละเอียดด้านล่าง"}</small></span>
          <button class="btn" type="button" data-pick="">${x ? "เปลี่ยน" : "เลือกจากรายการ"}</button></div>`;
        return;
      }
      pick.innerHTML = `<div class="search">${icon("search")}<input type="search" aria-label="ค้นหาชื่อที่ฝึกงาน" placeholder="พิมพ์ชื่อเพื่อค้นหา" autocomplete="off"></div>
        <ul class="pick-list"></ul><button class="btn" type="button" data-pick="new">${icon("plus")}<span>ไม่มีในรายการ เพิ่มที่ใหม่</span></button>`;
      listPlaces();
    }
    function listPlaces() {
      const words = tokens(box.querySelector(".pick input").value);
      const found = PLACES.filter(x => { const t = norm([x.name, x.full, x.also].join(" ")); return words.every(w => has(t, w)); });
      box.querySelector(".pick-list").innerHTML = found.map(x => `<li><button type="button" data-pick="${esc(x.id)}">${logo(x)}<span><b>${esc(x.name)}</b><small>${esc(x.full || "")}</small></span></button></li>`).join("")
        || '<li class="hint">ไม่มีชื่อนี้ในรายการ กดเพิ่มที่ใหม่ด้านล่าง</li>';
    }

    // แสดงเฉพาะช่องที่เข้าเงื่อนไข และอัปเดตข้อความช่วยใต้ช่อง
    function sync() {
      box.querySelector("[data-new]").hidden = s.at !== "new";
      ["amount", "per", "payNote", "name", "port"].forEach(k => { if (at(k)) at(k).hidden = !used(s, k); });
      box.querySelectorAll("[data-count]").forEach(c => { const n = clean(s[c.dataset.count]).length, max = Q[c.dataset.count].max; c.textContent = `${n}/${max}`; c.classList.toggle("is-over", n > max); });
      box.querySelector("[data-span]").textContent = goodDay(s.from) && goodDay(s.to) ? span(s.from, s.to) : "";
      const like = s.at === "new" ? similar(s) : [], f = at("placeName");
      let tip = f.querySelector(".like");
      if (!like.length) { if (tip) tip.remove(); return; }
      if (!tip) { tip = document.createElement("div"); tip.className = "like"; f.append(tip); }
      tip.innerHTML = `<p class="hint">ใช่ที่เดียวกับในรายการไหม ถ้าใช่ให้กดเลือก</p>${like.map(x => `<button class="btn" type="button" data-pick="${esc(x.id)}">${logo(x)}<span>${esc(x.name)}</span></button>`).join("")}`;
    }

    box.addEventListener("input", e => {
      const el = e.target, k = el.dataset.n;
      if (!k) { if (el.closest(".pick")) listPlaces(); return; }
      if (el.type === "checkbox") s[k] = [...box.querySelectorAll(`[data-n="${k}"]:checked`)].map(i => i.value);
      else if (el.type === "date") { const v = fixDay(el.value); if (v !== el.value) el.value = v; s[k] = v; }
      else s[k] = el.value;
      if (k === "show" && s.show !== "yes") ["name", "port"].forEach(n => { s[n] = ""; if (input(n)) input(n).value = ""; mark(n, ""); }); // ไม่ยินยอม ลบชื่อที่พิมพ์ไว้ทันที
      if (k === "from" || k === "to") { mark("from", ""); mark("to", ""); }
      mark(k, "");
      sync();
      o.on(k);
    });
    box.addEventListener("click", e => {
      const b = e.target.closest("[data-pick]");
      if (!b) return;
      const typed = box.querySelector(".pick input"), id = b.dataset.pick;
      if (id === "new" && typed && !s.placeName) { s.placeName = clean(typed.value); input("placeName").value = s.placeName; }
      s.at = id;
      mark("at", "");
      drawPick();
      sync();
      o.on("at");
      const next = id === "new" ? input("placeName") : box.querySelector(id ? ".pick [data-pick]" : ".pick input");
      next.focus({ preventScroll: id !== "new" });
    });
    drawPick();
    sync();

    return {
      // แสดงข้อความผิดใต้ช่อง ช่องละหนึ่งข้อความ
      mark: list => { Object.keys(Q).forEach(k => mark(k, "")); list.slice().reverse().forEach(p => mark(p.k, p.t)); },
      go: k => { const f = at(k), i = f && f.querySelector("input, textarea, select, button"); if (i) { f.scrollIntoView({ block: "center" }); i.focus({ preventScroll: true }); } }
    };
  }

  const label = k => Q[k].tag || Q[k].ask;

  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* บางเบราว์เซอร์ไม่ให้ใช้ ลองอีกวิธี */ }
    const t = Object.assign(document.createElement("textarea"), { value: text });
    t.style.cssText = "position:fixed;top:0;opacity:0";
    document.body.append(t);
    t.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { /* คัดลอกเองจากกล่องข้อความได้ */ }
    t.remove();
    return ok;
  }
  function download(name, text, type) {
    const url = URL.createObjectURL(new Blob([text], { type: `${type};charset=utf-8` }));
    const a = Object.assign(document.createElement("a"), { href: url, download: name });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  IR.form = { places: PLACES, addPlace, blank, used, clean, core, similar, personal, placeOf, toText, fromText, toPlace, toPerson, check, draw, label, copy, download, mount };


  /* ---------- หน้าเพิ่มข้อมูลใน index.html ----------
     page     ที่ที่จะวาดฟอร์ม          y   รุ่นที่กรอก
     contact  อีเมลหรือ LINE ของผู้ดูแล   at  id ของที่ฝึกงาน ถ้ากดมาจากหน้าของที่นั้น */

  function mount(page, y, contact, at) {
    const DB = IR.db.on, KEY = `internship-report.form-${y}`; // มีฐานข้อมูล กดส่งแล้วเข้าเลย   ไม่มี จะได้ข้อความไปส่งเอง
    (window.PLACES || []).forEach(addPlace); // รวมที่ที่เพิ่งดึงมาจากฐานข้อมูล

    // เก็บที่กรอกค้างไว้ในเบราว์เซอร์นี้ ยังไม่มีอะไรถูกส่งออกไป
    function restore() {
      const s = blank(y);
      try {
        const old = JSON.parse(localStorage.getItem(KEY)) || {};
        Object.keys(s).forEach(k => { if (k !== "y" && typeof old[k] === typeof s[k] && Array.isArray(old[k]) === Array.isArray(s[k])) s[k] = old[k]; });
      } catch (e) { /* ไม่มีของเก่าหรืออ่านไม่ได้ */ }
      if (s.at !== "new" && !placeOf(s.at)) s.at = "";
      if (placeOf(at)) s.at = at;
      if (s.show !== "yes") s.name = "";
      return s;
    }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* โหมดส่วนตัว ใช้ได้จนปิดหน้า */ } }
    function forget() { try { localStorage.removeItem(KEY); } catch (e) { /* ไม่เป็นไร */ } }

    let s = restore(), form, sending = false;
    if (at) save();
    const filledIn = () => toText(s).split("\n").length > 2;

    page.innerHTML = `<div class="page-head"><h1>เล่าที่ฝึกงานของคุณให้รุ่นน้อง</h1><p class="lead">สำหรับรหัส ${y} ข้อมูลจะขึ้นเว็บหลังผู้ดูแลตรวจแล้ว</p></div>
      <div data-ask><ul class="rules">
        <li>ต้องกรอกเฉพาะช่องที่มีป้าย <span class="need">ต้องกรอก</span> ช่องอื่นข้ามได้</li>
        <li>อย่าใส่รหัสนักศึกษา เบอร์โทร อีเมลส่วนตัว วันเกิด หรือเกรด</li>
        <li>ปิดแล้วกลับมากรอกต่อในเบราว์เซอร์เดิมได้ ไม่มีอะไรถูกส่งจนกว่าคุณจะ${DB ? "กดส่ง" : "ส่งเอง"}</li>
      </ul>
      <form novalidate><div data-fields></div>
        <section class="f-sec"><h2>ส่งข้อมูล</h2><div class="f-grid"><div class="is-wide send">
          <div class="wrong" tabindex="-1" hidden></div>
          <p>ทุกอย่างที่กรอกจะแสดงบนเว็บให้รุ่นน้องเห็น เปลี่ยนใจทีหลังได้ แจ้งผู้ดูแลให้แก้หรือลบได้ทุกเมื่อ</p>
          ${DB ? "<p>กดส่งแล้ว คำตอบจะไปเก็บในฐานข้อมูลออนไลน์ (Supabase) มีแต่ผู้ดูแลที่อ่านได้จนกว่าจะขึ้นเว็บ</p>" : ""}
          <div class="send-row"><button class="btn btn-main" type="submit">${DB ? "ส่งข้อมูล" : "ทำข้อความสำหรับส่ง"}</button><button class="text-btn" type="button" data-wipe>ล้างที่กรอกไว้</button></div>
        </div></div></section></form></div>
      <section class="f-sec" data-done hidden></section>`;
    const asking = page.querySelector("[data-ask]"), wrong = page.querySelector(".wrong"), done = page.querySelector("[data-done]"), wipe = page.querySelector("[data-wipe]");
    const go = page.querySelector('[type="submit"]');

    const calm = () => { wipe.textContent = "ล้างที่กรอกไว้"; delete wipe.dataset.sure; wipe.hidden = !filledIn(); };
    function changed() {
      save();
      done.hidden = true;
      calm();
    }
    function start() {
      const box = document.createElement("div");
      page.querySelector("[data-fields]").replaceChildren(box);
      form = draw(box, s, { id: "f", h: "h2", on: changed });
      asking.hidden = false;
      wrong.hidden = done.hidden = true;
      calm();
    }
    function again() {
      forget();
      s = blank(y);
      start();
      window.scrollTo(0, 0);
    }
    start();

    page.querySelector("form").addEventListener("submit", e => {
      e.preventDefault();
      const list = check(s);
      form.mark(list);
      wrong.hidden = !list.length;
      if (list.length) {
        const first = list.filter((p, i) => list.findIndex(o => o.k === p.k) === i);
        wrong.innerHTML = `<b>ยัง${DB ? "ส่ง" : "ทำข้อความ"}ไม่ได้ มี ${first.length} ช่องต้องแก้</b><ul>${first.map(p => `<li><button class="text-btn" type="button" data-go="${p.k}">${esc(label(p.k))}</button> ${esc(p.t)}</li>`).join("")}</ul>`;
        wrong.focus();
        return;
      }
      s.filled = today();
      if (DB) send(); else showDone("copy");
    });
    wrong.addEventListener("click", e => { const b = e.target.closest("[data-go]"); if (b) form.go(b.dataset.go); });

    wipe.addEventListener("click", () => {
      if (!wipe.dataset.sure) { wipe.dataset.sure = "1"; wipe.textContent = "กดอีกครั้งเพื่อล้างทั้งหมด"; return; }
      again();
    });

    async function send() {
      if (sending) return; // กดซ้ำระหว่างรอ
      sending = true;
      go.textContent = "กำลังส่ง";
      let why = "";
      try { await IR.db.send(y, toText(s)); } catch (e) { why = e.message; }
      sending = false;
      go.textContent = "ส่งข้อมูล";
      if (!why) { forget(); asking.hidden = true; }
      showDone(why ? "failed" : "sent", why);
    }

    // how: copy = ไม่มีฐานข้อมูล ให้ส่งข้อความเอง   sent = เข้าฐานข้อมูลแล้ว   failed = ส่งเข้าฐานข้อมูลไม่ได้
    function showDone(how, why) {
      const text = toText(s), p = IR.readPerson(toPerson(s, 1), () => {}), at = s.at === "new" ? toPlace(s) : placeOf(s.at);
      const who = contact ? `ผู้ดูแลที่ <b>${esc(contact)}</b>` : "คนที่ส่งลิงก์เว็บนี้ให้คุณ";
      const [title, tell] = {
        copy: ["ยังไม่ได้ส่ง เหลืออีกขั้นเดียว", `คัดลอกข้อความนี้ แล้วส่งให้${who} ทาง LINE หรืออีเมล`],
        failed: ["ยังส่งไม่สำเร็จ", `${esc(why)} ที่กรอกไว้ยังอยู่ครบ กดส่งอีกครั้ง หรือคัดลอกข้อความนี้ส่งให้${who} ทาง LINE หรืออีเมลแทน`],
        sent: ["ส่งแล้ว ขอบคุณที่เล่าให้รุ่นน้อง", `ผู้ดูแลจะตรวจก่อนนำขึ้นเว็บ ถ้าอยากแก้หรือลบ แจ้ง${who} ได้ทุกเมื่อ`]
      }[how];
      p.place = null;
      done.innerHTML = `<h2 tabindex="-1">${title}</h2><div class="f-grid"><div class="is-wide send">
        <p>${tell}</p>
        ${how === "sent" ? '<div class="send-row"><button class="btn" type="button" data-again>กรอกอีกชุด</button></div>' : `<div class="send-row">${how === "failed" ? '<button class="btn btn-main" type="button" data-retry>ส่งอีกครั้ง</button>' : ""}<button class="btn${how === "copy" ? " btn-main" : ""}" type="button" data-copy>${icon("copy")}<span>คัดลอกข้อความ</span></button>
          ${navigator.share ? `<button class="btn" type="button" data-share>${icon("share")}<span>ส่งต่อไปที่แอปอื่น</span></button>` : ""}
          <button class="btn" type="button" data-file>${icon("down")}<span>บันทึกเป็นไฟล์</span></button></div>
        <p class="said" aria-live="polite"></p>
        <textarea class="out" readonly rows="10" aria-label="ข้อความสำหรับส่ง">${esc(text)}</textarea>`}
        ${s.show === "yes" ? `<p class="hint">อยากให้รุ่นน้องเห็นหน้าพอร์ตเต็มด้วย ส่งรูปหน้าพอร์ตให้${who} ทาง LINE หรืออีเมลได้ ปิดรหัสนักศึกษา เบอร์โทร และอีเมลในรูปก่อน</p>` : ""}
        <h3>บนเว็บจะแสดงแบบนี้</h3>
        <div class="preview" inert><p class="preview-place">${logo(at)}<b>${esc(at.name)}</b></p>${IR.record(p, true)}</div>
      </div></div>`;
      done.hidden = false;
      const on = (k, f) => { const b = done.querySelector(`[data-${k}]`); if (b) b.onclick = f; };
      const say = t => { done.querySelector(".said").textContent = t; };
      on("again", again);
      on("retry", send);
      on("copy", async () => say(await copy(text) ? "คัดลอกแล้ว วางในแชตแล้วกดส่งได้เลย" : "คัดลอกให้ไม่ได้ กดค้างที่กล่องข้อความแล้วเลือกคัดลอกทั้งหมด"));
      on("share", () => navigator.share({ text }).catch(() => {}));
      on("file", () => { download(`internship-${y}.txt`, text, "text/plain"); say("บันทึกแล้ว ส่งไฟล์นี้ให้ผู้ดูแลได้เลย"); });
      done.querySelector("h2").focus({ preventScroll: true });
      done.scrollIntoView({ block: "start" });
    }
  }
})();
