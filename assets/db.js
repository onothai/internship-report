/* ติดต่อฐานข้อมูล Supabase ตามที่อยู่ใน data/supabase.js
   form.html ส่งคำตอบเข้า   review.html ล็อกอินแล้วตรวจ   index.html ดึงคนที่ขึ้นเว็บแล้วมารวมกับไฟล์ใน data
   รูปพอร์ตก็อยู่ที่นี่ ต้องใส่รหัสก่อนดู
   ใครทำอะไรได้กำหนดไว้ที่ฐานข้อมูล (supabase/setup.sql) ไม่ได้อยู่ที่ไฟล์นี้ */
(function () {
  "use strict";

  const set = window.SUPABASE || {};
  const url = String(set.url || "").trim().replace(/\/+$/, "").replace(/\/rest\/v1$/, ""), key = String(set.key || "").trim();
  const FIRST = 1001; // เลข p ตั้งแต่ตัวนี้ขึ้นไปมาจากฐานข้อมูล น้อยกว่านี้คือคนที่อยู่ในไฟล์อย่างเดียว

  // คีย์แบบเก่าเป็นข้อความยาวที่บอกสิทธิ์ไว้ข้างใน
  function isSecret() {
    if (/^sb_secret_/i.test(key)) return true;
    try { return JSON.parse(atob(key.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).role === "service_role"; } catch (e) { return false; }
  }
  const fault = !url && !key ? ""
    : isSecret() ? "ใส่ Secret key ไว้ คีย์นี้เปิดดูและลบข้อมูลได้ทุกอย่าง ให้เปลี่ยนเป็น Publishable key ถ้าเคยเผยแพร่ไฟล์นี้ไปแล้ว ให้ยกเลิกคีย์นั้นใน Supabase ด้วย"
    : !key || !/^(https:\/\/[^\s/]+|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/.test(url) ? "ใส่ไม่ครบหรือผิดรูปแบบ ต้องมีทั้ง Project URL และ Publishable key" : "";
  const on = !!url && !fault;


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
  // ที่ฝึกงานที่มีคนเพิ่มไว้และขึ้นเว็บแล้ว แต่ยังไม่มีใน places.js
  const places = () => ask("/rest/v1/answers?select=place&status=eq.web&place=not.is.null&order=id", { wait: 4000 }).then(rows => rows.map(r => r.place));

  // รวมกับไฟล์ใน data ก่อนเว็บหลักเริ่มวาด   ไฟล์อาจมีสำเนาของคนจากฐานข้อมูล ให้ใช้ของที่เพิ่งดึงมาแทน
  function merge(rows) {
    const list = window.PLACES = window.PLACES || [];
    rows.forEach(r => { if (r.place && !list.some(x => x && x.id === r.place.id)) list.push(r.place); });
    window.PEOPLE = (window.PEOPLE || []).filter(p => p && !(p.p >= FIRST)).concat(rows.map(r => Object.assign({}, r.person, { y: r.cohort, p: r.id })));
  }
  function ready(start) {
    if (!on) { start(); return; }
    const pics = window.PORTS ? null : portList().then(() => (me && ports.set_at && !opened() ? openPort("") : null)).catch(() => {}); // เครื่องที่มีโฟลเดอร์ port ใช้รูปในเครื่อง
    Promise.all([web().then(merge, () => { window.IR.db.missed = true; }), pics]).then(() => start()); // ต่อไม่ได้ ใช้ไฟล์อย่างเดียว
  }


  /* ---------- รูปพอร์ต ----------
     ใส่รหัสถูกแล้วได้กุญแจที่เปิดรูปได้ 12 ชั่วโมง เก็บกุญแจไว้ในเบราว์เซอร์นี้ ไม่ได้เก็บรหัส */

  const OPEN = "internship-report.port";
  let ports = { set_at: null, pages: {} }, pass = "";
  try { pass = localStorage.getItem(OPEN) || ""; } catch (e) { /* อ่านไม่ได้ ใส่รหัสใหม่ */ }
  const opened = () => Number(pass.split(".")[0]) * 1000 > Date.now();
  function lockPort(k) {
    pass = k || "";
    try { if (pass) localStorage.setItem(OPEN, pass); else localStorage.removeItem(OPEN); } catch (e) { /* ใช้ได้จนโหลดหน้าใหม่ */ }
  }
  const portList = async () => (ports = await ask("/rest/v1/rpc/port_list", { wait: 6000 }));
  const picture = (p, small) => `/rest/v1/rpc/port?y=${p.y}&p=${p.p}&s=${small}&k=${pass}&apikey=${key}`;
  // รูปของคนหนึ่ง   ไม่มีรูปหรือยังไม่ได้ตั้งรหัสคืนค่าว่าง
  function port(p) {
    if (!ports.set_at || !(ports.pages[p.y] || []).includes(Number(p.p))) return null;
    return opened() ? { kept: true, full: url + picture(p, false), small: url + picture(p, true) } : { kept: true, locked: true };
  }
  // คืน true เมื่อรหัสถูก   ผู้ดูแลที่เข้าสู่ระบบอยู่ไม่ต้องใส่รหัส
  async function openPort(text) {
    lockPort(await ask("/rest/v1/rpc/open_port", { body: { pass: text }, token: me ? await token().catch(() => "") : "" }));
    return !!pass;
  }
  // รูปไม่ขึ้นเพราะกุญแจใช้ไม่ได้แล้วหรือเปล่า เช่น เพิ่งมีการเปลี่ยนรหัส
  const refused = p => ask(picture(p, true)).then(() => false, e => e.kind === "denied");


  /* ---------- ผู้ดูแล ----------
     เก็บการเข้าสู่ระบบไว้จนปิดแท็บ */

  const KEEP = "internship-report.admin";
  let me = null;
  try { me = JSON.parse(sessionStorage.getItem(KEEP)); } catch (e) { /* ไม่มีหรืออ่านไม่ได้ */ }
  function keep(r) {
    me = r && { token: r.access_token, refresh: r.refresh_token, until: Date.now() + (r.expires_in || 3600) * 1000, email: (r.user && r.user.email) || (me && me.email) || "" };
    try { if (me) sessionStorage.setItem(KEEP, JSON.stringify(me)); else sessionStorage.removeItem(KEEP); } catch (e) { /* ใช้ได้จนโหลดหน้าใหม่ */ }
  }
  async function token() {
    if (!me) throw fail("login");
    if (me.until - Date.now() < 60000) {
      try { keep(await ask("/auth/v1/token?grant_type=refresh_token", { body: { refresh_token: me.refresh } })); }
      catch (e) { if (e.kind === "off" || e.kind === "busy") throw e; keep(null); throw fail("login"); }
    }
    return me.token;
  }
  async function login(email, password) {
    try { keep(await ask("/auth/v1/token?grant_type=password", { body: { email, password } })); }
    catch (e) { throw e.code === "email_not_confirmed" ? fail("unconfirmed") : e.code === "invalid_credentials" || e.kind === "refused" ? fail("wrong") : e; }
  }
  async function logout() {
    const t = me && me.token;
    keep(null);
    if (t) await ask("/auth/v1/logout?scope=local", { method: "POST", token: t }).catch(() => {});
  }
  const isAdmin = async () => (await ask("/rest/v1/admins?select=user_id", { token: await token() })).length > 0;
  const rows = async () => ask("/rest/v1/answers?select=id,sent_at,cohort,body,status,person,place&order=id", { token: await token() });

  // แก้หรือลบ 1 แถว   ฐานข้อมูลไม่แจ้งเมื่อไม่มีสิทธิ์ จึงดูจากจำนวนแถวที่ได้กลับมา
  async function one(method, id, body) {
    const hit = await ask(`/rest/v1/answers?id=eq.${id}&select=id`, { method, body, token: await token(), prefer: "return=representation" });
    if (!hit || !hit.length) throw fail("denied");
  }
  async function publish(id, v) {
    await one("PATCH", id, Object.assign({ status: "web" }, v));
    // คนอื่นที่ไปที่เดียวกันเก็บสำเนาของที่นี้ไว้ด้วย แก้แล้วต้องตรงกัน
    if (v.place) await ask(`/rest/v1/answers?place-%3E%3Eid=eq.${encodeURIComponent(v.place.id)}&id=neq.${id}`, { method: "PATCH", body: { place: v.place }, token: await token(), prefer: "return=minimal" });
  }
  const hold = id => one("PATCH", id, { status: "new" }), remove = id => one("DELETE", id);

  // รูปพอร์ต   ตั้งรหัสใหม่แล้วทุกคนต้องใส่รหัสใหม่ ยกเว้นเครื่องที่ตั้ง
  const setPortPass = async text => { lockPort(await ask("/rest/v1/rpc/set_port_pass", { body: { pass: text }, token: await token() })); await portList(); };
  async function putPort(y, p, s, b) {
    await ask("/rest/v1/rpc/put_port", { body: { y, p, s, b }, token: await token(), wait: 60000 });
    (ports.pages[y] = ports.pages[y] || []).push(p);
  }
  async function dropPort(y, p) {
    await ask("/rest/v1/rpc/drop_port", { body: { y, p }, token: await token() });
    ports.pages[y] = (ports.pages[y] || []).filter(n => n !== Number(p));
  }

  window.IR.db = {
    on, fault, first: FIRST, missed: false, ready, send, places, login, logout, who: () => (me ? me.email : ""), isAdmin, rows, publish, hold, remove,
    port, openPort, lockPort, refused, portList, setPortPass, putPort, dropPort
  };
})();
