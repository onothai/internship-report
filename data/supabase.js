/* ที่อยู่ของฐานข้อมูล Supabase   ใส่ url กับ key แล้วฟอร์มจะส่งคำตอบเข้าฐานข้อมูลเอง   ถ้าเว้นว่าง ทุกหน้าทำงานแบบไฟล์
   ทั้งสองค่าดูได้จากปุ่ม Connect ใน Supabase   ขั้นตอนทั้งหมดอยู่ใน README.md หัวข้อ ฐานข้อมูล และ เข้าสู่ระบบด้วย Google
   ใครเปิดเว็บก็เห็นไฟล์นี้ ห้ามใส่ Secret key (sb_secret_) ของ Supabase หรือ Client secret (GOCSPX-) ของ Google */
window.SUPABASE = {
  url: "https://soqtfanutuuhklqqtqvr.supabase.co", // Project URL
  key: "sb_publishable_OWLtl6ZcmKNfeqKekkX5DA_YoqkKSiK", // Publishable key ขึ้นต้นด้วย sb_publishable_
  google: "1036976720350-35cctss2e9i7bhnaq5vndi843m1mb259.apps.googleusercontent.com", // Client ID ของ Google ลงท้ายด้วย .apps.googleusercontent.com   เว้นว่างไว้ ปุ่มเข้าสู่ระบบจะไม่ขึ้น
  mail: "silpakorn.edu" // อีเมลที่เข้าสู่ระบบได้   ถ้าเปลี่ยน ต้องเปลี่ยนใน supabase/setup.sql แล้วรันใหม่ด้วย
};
