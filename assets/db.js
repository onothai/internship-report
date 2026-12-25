/* ติดต่อฐานข้อมูล Supabase ตามที่อยู่ใน data/supabase.js
   index.html   ดึงคนที่ขึ้นเว็บแล้วมารวมกับไฟล์ใน data และส่งคำตอบจากฟอร์ม
                เข้าสู่ระบบด้วยอีเมลมหาวิทยาลัยแล้วได้รูปพอร์ต ชื่อ และช่องทางติดต่อเพิ่ม
   review.html  ผู้ดูแลเข้าสู่ระบบแล้วตรวจ
   ใครเห็นหรือทำอะไรได้กำหนดไว้ที่ฐานข้อมูล (supabase/setup.sql) ไม่ได้อยู่ที่ไฟล์นี้ */
(function () {
  "use strict";

  const set = window.SUPABASE || {};
  const url = String(set.url || "").trim().replace(/\/+$/, "").replace(/\/rest\/v1$/, ""), key = String(set.key || "").trim();
  const FIRST = 1001; // เลข p ตั้งแต่ตัวนี้ขึ้นไปมาจากฐานข้อมูล น้อยกว่านี้คือคนที่อยู่ในไฟล์อย่างเดียว

  // อ่านข้อความที่อยู่ใน JWT   ใช้บอกคนดูเท่านั้น ฐานข้อมูลเป็นคนตรวจว่าของจริง
  const inside = jwt => { try { return JSON.parse(atob(jwt.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))); } catch (e) { return {}; } };
  const isSecret = () => /^sb_secret_/i.test(key) || inside(key).role === "service_role"; // คีย์แบบเก่าเป็น JWT ที่บอกสิทธิ์ไว้ข้างใน
  const fault = !url && !key ? ""
    : isSecret() ? "ใส่ Secret key ไว้ คีย์นี้เปิดดูและลบข้อมูลได้ทุกอย่าง ให้เปลี่ยนเป็น Publishable key ถ้าเคยเผยแพร่ไฟล์นี้ไปแล้ว ให้ยกเลิกคีย์นั้นใน Supabase ด้วย"
    : !key || !/^(https:\/\/[^\s/]+|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/.test(url) ? "ใส่ไม่ครบหรือผิดรูปแบบ ต้องมีทั้ง Project URL และ Publishable key" : "";
  const on = !!url && !fault;

  // เข้าสู่ระบบด้วย Google ได้เมื่อใส่ Client ID ไว้ และเปิดเว็บจากอินเทอร์เน็ต ไม่ใช่ดับเบิลคลิกไฟล์
  const client = String(set.google || "").trim(), MAIL = String(set.mail || "silpakorn.edu").trim().toLowerCase();
  const real = /^[\w-]+\.apps\.googleusercontent\.com$/.test(client);
  const hint = client && !real ? "ค่า google ต้องเป็น Client ID ที่ลงท้ายด้วย .apps.googleusercontent.com ไม่ใช่ Client secret" : "";
  const google = on && real && /^https?:$/.test(location.protocol);


  /* ---------- ส่งคำขอ ---------- */

  const SAY = {
    off: "ต่อฐานข้อมูลไม่ได้", busy: "มีคนใช้พร้อมกันมาก รอสักครู่แล้วลองใหม่", key: "คีย์ใน data/supabase.js ไม่ถูก",
    setup: "ยังไม่ได้สร้างตาราง ให้รันไฟล์ supabase/setup.sql ใน SQL Editor ของ Supabase ก่อน", full: "มีคำตอบรอตรวจเต็มแล้ว",
    tries: "ใส่รหัสผิดหลายครั้งเกินไป รอ 10 นาทีแล้วลองใหม่",
    login: "หมดเวลาเข้าสู่ระบบ ให้เข้าสู่ระบบอีกครั้ง", wrong: "อีเมลหรือรหัสผ่านไม่ถูก", unconfirmed: "บัญชีนี้ยังไม่ได้ยืนยันอีเมล",
    denied: "ไม่มีสิทธิ์ หรือรายการนี้ถูกลบไปแล้ว", refused: "ฐานข้อมูลไม่รับข้อมูลนี้"
  };
  const fail = (kind, r) => Object.assign(new Error(SAY[kind] + (kind === "refused" && r && r.code ? ` (${r.code})` : "")), { kind }, r);

  async function ask(path, o = {}) {
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), o.wait || 15000);
    let r, data = null;
    try {
      r = await fetch(url + path, {
        method: o.method || (o.body ? "POST" : "GET"), cache: "no-store", credentials: "omit", signal: stop.signal,
        headers: Object.assign({ apikey: key }, o.body && { "Content-Type": "application/json" }, o.token && { Authorization: `Bearer ${o.token}` }, o.prefer && { Prefer: o.prefer }),
        body: o.body && JSON.stringify(o.body)
      });
      const text = await r.text();
      try { data = text ? JSON.parse(text) : null; } catch (e) { /* หน้าแจ้งข้อผิดพลาดที่ไม่ใช่ JSON */ }
    } catch (e) { throw fail("off"); } finally { clearTimeout(timer); }
    if (r.ok) return data;
    const code = String((data && (data.error_code || data.code)) || ""), more = { status: r.status, code };
    if (r.status >= 500) throw fail("off", more); // โปรเจกต์ที่หยุดอยู่ตอบ 540
    if (data && /too many tries/.test(data.message)) throw fail("tries", more);
    if (r.status === 429) throw fail("busy", more);
    if (/^(PGRST20[25]|42P01)$/.test(code)) throw fail("setup", more);
    if (data && /too many answers waiting/.test(data.message)) throw fail("full", more);
    if (code === "42501" || r.status === 403) throw fail("denied", more);
    if (r.status === 401) throw fail(o.token ? "login" : "key", more);
    throw fail("refused", more);
  }


  /* ---------- คนทั่วไป ---------- */

  const send = (cohort, body) => ask("/rest/v1/answers", { prefer: "return=minimal", body: { cohort, body } });
  const web = () => ask("/rest/v1/answers?select=id,cohort,person,place&status=eq.web&order=id", { wait: 6000 });

  // รวมกับไฟล์ใน data ก่อนเว็บหลักเริ่มวาด   ไฟล์อาจมีสำเนาของคนจากฐานข้อมูล ให้ใช้ของที่เพิ่งดึงมาแทน
  function merge(rows) {
    const list = window.PLACES = window.PLACES || [];
    rows.forEach(r => { if (r.place && !list.some(x => x && x.id === r.place.id)) list.push(r.place); });
    window.PEOPLE = (window.PEOPLE || []).filter(p => p && !(p.p >= FIRST)).concat(rows.map(r => Object.assign({}, r.person, { y: r.cohort, p: r.id })));
  }
  function ready(start) {
    if (!on) { start(); return; }
    Promise.all([
      web().then(merge, () => { window.IR.db.missed = true; }), // ต่อไม่ได้ ใช้ไฟล์อย่างเดียว
      window.PORTS ? null : portList().catch(() => {}),         // เครื่องที่มีโฟลเดอร์ port ใช้รูปในเครื่อง
      cameBack().then(yes => yes || look()).catch(e => { if (e.kind === "login") window.IR.db.note = e.message; else window.IR.db.late = true; })
    ]).then(() => {
      let drawn = member.saved();
      // เข้าหรือออกจากระบบในแท็บอื่นแล้ว แท็บนี้ต้องเปลี่ยนตาม   มือถือหยุดแท็บที่ไม่ได้เปิดอยู่ไว้ จึงดูอีกครั้งตอนกลับมาด้วย
      const follow = () => {
        const now = member.saved();
        if (now === drawn || admin.on() || (now && /^#\/add/.test(location.hash))) return; // กำลังกรอกฟอร์มอยู่ รอจนออกจากหน้านั้น
        drawn = now;
        location.reload();
      };
      window.addEventListener("storage", e => { if (e.key === MEMBER) follow(); });
      window.addEventListener("hashchange", follow);
      window.addEventListener("pageshow", e => { if (e.persisted) follow(); });
      document.addEventListener("visibilitychange", () => { if (!document.hidden) follow(); });
      start();
    });
  }


  /* ---------- บัญชีที่เข้าสู่ระบบอยู่ ----------
     ผู้ดูแลเก็บไว้จนปิดแท็บ   สมาชิกเก็บไว้จนกดออกจากระบบ */

  function account(name, store) {
    const read = () => { try { return JSON.parse(store().getItem(name)); } catch (e) { return null; } };
    let me = read();
    function keep(r) {
      me = r && { token: r.access_token, refresh: r.refresh_token, until: Date.now() + (r.expires_in || 3600) * 1000, email: (r.user && r.user.email) || (me && me.email) || "" };
      try { if (me) store().setItem(name, JSON.stringify(me)); else store().removeItem(name); } catch (e) { /* ใช้ได้จนโหลดหน้าใหม่ */ }
    }
    async function token() {
      me = read() || me; // อีกแท็บอาจเพิ่งต่อเวลาไป
      if (!me) throw fail("login");
      if (me.until - Date.now() < 60000) {
        try { keep(await ask("/auth/v1/token?grant_type=refresh_token", { body: { refresh_token: me.refresh } })); }
        catch (e) { if (e.kind === "off" || e.kind === "busy") throw e; keep(null); throw fail("login"); }
      }
      return me.token;
    }
    async function leave() {
      const t = me && me.token;
      keep(null);
      if (t) await ask("/auth/v1/logout?scope=local", { method: "POST", token: t }).catch(() => {});
    }
    return { on: () => !!me, saved: () => !!read(), email: () => (me ? me.email : ""), keep, token, leave };
  }
  const MEMBER = "internship-report.member";
  const admin = account("internship-report.admin", () => sessionStorage), member = account(MEMBER, () => localStorage);
  const mine = () => (admin.on() ? admin : member);
  const who = () => mine().email();
  async function leave() {
    lockPort();
    await Promise.all([admin.leave(), member.leave()]);
  }

  // ชื่อ ช่องทางติดต่อ และกุญแจเปิดรูป ของคนที่เข้าสู่ระบบอยู่   คืน true เมื่อได้มา
  // กุญแจเดิมที่ยังไม่หมดเวลาใช้ต่อ รูปที่เคยโหลดแล้วจะได้ไม่ต้องโหลดใหม่   fresh คือขอกุญแจใหม่แน่ ๆ
  async function look(fresh) {
    const a = mine();
    if (!a.on()) return false;
    const x = await ask("/rest/v1/rpc/member_view", { token: await a.token(), wait: 8000 });
    if (!x) { await a.leave(); return false; }
    if (fresh || !opened()) lockPort(x.key);
    window.IR.reveal(x);
    return true;
  }


  /* ---------- เข้าสู่ระบบด้วย Google ----------
     ไปเลือกบัญชีที่หน้าของ Google แล้วกลับมาพร้อมใบยืนยันอีเมล (id_token) ที่ท้ายลิงก์ ฐานข้อมูลตรวจใบนั้นแล้วให้บัญชีกลับมา
     nonce คือค่าที่สุ่มไว้ในเบราว์เซอร์นี้ ใครได้ใบไปแต่ไม่มีค่านี้ก็เข้าสู่ระบบไม่ได้
     จำไว้ครึ่งชั่วโมงและใช้ได้ครั้งเดียว   ไม่ได้เก็บไว้กับแท็บ เพราะมือถืออาจปิดแท็บทิ้งระหว่างที่สลับไปดูรหัสในแอปอื่น */

  const TRIP = "internship-report.login", STAY = 30 * 60000;
  function trips() {
    let all = {};
    try { all = JSON.parse(localStorage.getItem(TRIP)) || {}; } catch (e) { /* ถือว่าไม่มี */ }
    return Object.fromEntries(Object.entries(all).filter(([, t]) => t && Math.abs(Date.now() - t.at) < STAY));
  }
  const hex = a => [...new Uint8Array(a)].map(b => b.toString(16).padStart(2, "0")).join("");
  const random = () => hex(crypto.getRandomValues(new Uint8Array(24)));

  // back คือหน้าที่เปิดอยู่ก่อนเข้าสู่ระบบ
  async function goGoogle(back) {
    const state = random(), trip = { nonce: random(), back, at: Date.now() };
    localStorage.setItem(TRIP, JSON.stringify(Object.assign(trips(), { [state]: trip })));
    const nonce = hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(trip.nonce)));
    location.assign("https://accounts.google.com/o/oauth2/v2/auth?" + new URLSearchParams({
      client_id: client, redirect_uri: location.origin + location.pathname.replace(/[^/]*$/, ""), response_type: "id_token", scope: "openid email",
      state, nonce, hd: MAIL, prompt: "select_account", hl: "th"
    }));
  }

  // คืน true เมื่อหน้านี้เปิดขึ้นเพราะกลับมาจาก Google   เข้าได้แล้ว db.fresh เป็น true   เข้าไม่ได้ เหตุผลอยู่ใน db.note
  // ถ้าเลือกบัญชีที่ไม่ใช่ของมหาวิทยาลัย อีเมลนั้นอยู่ใน db.wrong และไม่มีอะไรถูกส่งไปที่ฐานข้อมูล
  async function cameBack() {
    const got = new URLSearchParams(location.hash.slice(1));
    if (location.hash.startsWith("#/") || !(got.has("id_token") || got.has("error"))) return false;
    const go = hash => history.replaceState(null, "", location.pathname + location.search + hash);
    go("#/login"); // เอาใบยืนยันออกจากที่อยู่ก่อน
    const left = trips(), state = got.get("state") || "", trip = Object.prototype.hasOwnProperty.call(left, state) ? left[state] : null;
    delete left[state];
    try { if (Object.keys(left).length) localStorage.setItem(TRIP, JSON.stringify(left)); else localStorage.removeItem(TRIP); } catch (e) { /* ใช้ซ้ำไม่ได้อยู่แล้ว ฐานข้อมูลรับใบเดิมครั้งเดียว */ }
    const email = String(inside(got.get("id_token") || "").email || "");
    let why = "", wrong = "";
    if (!trip) why = "เข้าสู่ระบบไม่สำเร็จ ลองอีกครั้ง";
    else if (got.has("error")) why = got.get("error") === "access_denied" ? "ยังไม่ได้เข้าสู่ระบบ เพราะกดยกเลิกที่หน้าของ Google" : `Google ไม่ให้เข้าสู่ระบบ (${got.get("error")})`;
    else if (!email.toLowerCase().endsWith("@" + MAIL)) wrong = email || "บัญชีนี้";
    else {
      try {
        member.keep(await ask("/auth/v1/token?grant_type=id_token", { body: { provider: "google", id_token: got.get("id_token"), nonce: trip.nonce } }));
        if (!await look(true)) why = `เข้าสู่ระบบไม่สำเร็จ ฐานข้อมูลยังไม่ให้ ${email} ดูข้อมูลเต็ม`;
      } catch (e) { why = member.on() ? `เข้าสู่ระบบแล้ว แต่โหลดข้อมูลไม่ได้ ${e.message}` : `เข้าสู่ระบบไม่สำเร็จ ${e.kind === "refused" ? `(${e.code || e.status})` : e.message}`; }
    }
    const back = trip && /^#\/./.test(trip.back) ? trip.back : ""; // หน้าในเว็บนี้เท่านั้น
    Object.assign(window.IR.db, { note: why, wrong, fresh: !why && !wrong, back });
    // เริ่มจากหน้าแรกหรือลิงก์ที่ส่งต่อกันมา ให้ไปหน้ารุ่นพี่ จะได้เห็นชื่อและรูปที่เพิ่งเปิดได้ทันที
    if (window.IR.db.fresh) go(back || "#/people");
    return true;
  }


  /* ---------- รูปพอร์ต ----------
     สมาชิกได้กุญแจที่เปิดรูปได้ 12 ชั่วโมง ใส่รหัสถูกก็ได้เหมือนกัน เก็บกุญแจไว้ในเบราว์เซอร์นี้ ไม่ได้เก็บรหัส */

  const OPEN = "internship-report.port";
  let ports = { set_at: null, pages: {}, more: [] }, pass = "";
  try { pass = localStorage.getItem(OPEN) || ""; } catch (e) { /* อ่านไม่ได้ ขอใหม่ */ }
  const opened = () => Number(pass.split(".")[0]) * 1000 > Date.now();
  function lockPort(k) {
    pass = k || "";
    try { if (pass) localStorage.setItem(OPEN, pass); else localStorage.removeItem(OPEN); } catch (e) { /* ใช้ได้จนโหลดหน้าใหม่ */ }
  }
  const portList = async () => (ports = await ask("/rest/v1/rpc/port_list", { wait: 6000 }));
  const byPass = () => !!ports.set_at; // ผู้ดูแลตั้งรหัสไว้ให้ใช้แทนการเข้าสู่ระบบ
  const more = id => !who() && (ports.more || []).includes(id); // ที่นี่มีช่องทางติดต่อเพิ่มเมื่อเข้าสู่ระบบ
  const picture = (p, small) => `/rest/v1/rpc/port?y=${p.y}&p=${p.p}&s=${small}&k=${pass}&apikey=${key}`;
  // รูปของคนหนึ่ง   ไม่มีรูปหรือไม่มีทางเปิดคืนค่าว่าง
  function port(p) {
    if (!(ports.pages[p.y] || []).includes(Number(p.p))) return null;
    if (opened()) return { kept: true, full: url + picture(p, false), small: url + picture(p, true) };
    return google || byPass() || who() ? { kept: true, locked: true } : null;
  }
  // คืน true เมื่อรหัสถูก
  async function openPort(text) {
    lockPort(await ask("/rest/v1/rpc/open_port", { body: { pass: text } }));
    return !!pass;
  }
  // รูปไม่ขึ้นเพราะกุญแจใช้ไม่ได้แล้วหรือเปล่า เช่น เพิ่งมีการเปลี่ยนรหัส
  const refused = p => ask(picture(p, true)).then(() => false, e => e.kind === "denied");


  /* ---------- ผู้ดูแล ---------- */

  async function login(email, password) {
    try { admin.keep(await ask("/auth/v1/token?grant_type=password", { body: { email, password } })); }
    catch (e) { throw e.code === "email_not_confirmed" ? fail("unconfirmed") : e.code === "invalid_credentials" || e.kind === "refused" ? fail("wrong") : e; }
  }
  const isAdmin = async () => (await ask("/rest/v1/admins?select=user_id", { token: await admin.token() })).length > 0;
  const rows = async () => ask("/rest/v1/answers?select=id,sent_at,cohort,body,status,person,place&order=id", { token: await admin.token() });

  // แก้หรือลบ 1 แถว   ฐานข้อมูลไม่แจ้งเมื่อไม่มีสิทธิ์ จึงดูจากจำนวนแถวที่ได้กลับมา
  async function one(method, id, body) {
    const hit = await ask(`/rest/v1/answers?id=eq.${id}&select=id`, { method, body, token: await admin.token(), prefer: "return=representation" });
    if (!hit || !hit.length) throw fail("denied");
  }
  async function publish(id, v) {
    await one("PATCH", id, Object.assign({ status: "web" }, v));
    // คนอื่นที่ไปที่เดียวกันเก็บสำเนาของที่นี้ไว้ด้วย แก้แล้วต้องตรงกัน
    if (v.place) await ask(`/rest/v1/answers?place-%3E%3Eid=eq.${encodeURIComponent(v.place.id)}&id=neq.${id}`, { method: "PATCH", body: { place: v.place }, token: await admin.token(), prefer: "return=minimal" });
  }
  const hold = id => one("PATCH", id, { status: "new" }), remove = id => one("DELETE", id);

  // ตั้งรหัสใหม่หรือเลิกใช้แล้ว รหัสเดิมเปิดรูปไม่ได้ทันที   สมาชิกไม่กระทบ
  const setPortPass = async text => { lockPort(await ask("/rest/v1/rpc/set_port_pass", { body: { pass: text }, token: await admin.token() })); };
  const dropPortPass = async () => { lockPort(await ask("/rest/v1/rpc/drop_port_pass", { body: {}, token: await admin.token() })); };
  async function putPort(y, p, s, b) {
    await ask("/rest/v1/rpc/put_port", { body: { y, p, s, b }, token: await admin.token(), wait: 60000 });
    (ports.pages[y] = ports.pages[y] || []).push(p);
  }
  async function dropPort(y, p) {
    await ask("/rest/v1/rpc/drop_port", { body: { y, p }, token: await admin.token() });
    ports.pages[y] = (ports.pages[y] || []).filter(n => n !== Number(p));
  }
  // ชื่อและช่องทางที่สมาชิกเห็น   ส่งใหม่คือแทนของเดิมทั้งชุด
  const extras = async () => ask("/rest/v1/rpc/member_view", { token: await admin.token() });
  const putExtras = async x => ask("/rest/v1/rpc/put_extras", { body: { n: x.names, c: x.contacts }, token: await admin.token() });

  window.IR.db = {
    on, fault, hint, first: FIRST, missed: false, late: false, fresh: false, note: "", wrong: "", back: "", mail: MAIL, google, ready, send,
    admin, member, who, leave, look, goGoogle, login, isAdmin, rows, publish, hold, remove,
    port, byPass, more, openPort, lockPort, refused, portList, setPortPass, dropPortPass, putPort, dropPort, extras, putExtras
  };
})();
