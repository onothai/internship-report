/* ทำเนียบที่ฝึกงาน  1 แห่ง = 1 ก้อน { }

   id         รหัสภาษาอังกฤษ ห้ามซ้ำ ใช้จับคู่กับช่อง at ในไฟล์ people-xx.js
   name       ชื่อสั้นที่แสดงบนเว็บ
   full       ชื่อเต็ม
   also       คำอื่นที่คนน่าจะใช้ค้นหา (ไม่บังคับ)
   type       "เอกชน" "รัฐวิสาหกิจ" หรือ "หน่วยงานรัฐ"
   logo       ไฟล์ไอคอนในโฟลเดอร์ assets/logos (ไม่บังคับ ถ้าไม่ใส่จะขึ้นเป็นตัวอักษรแรกของชื่อ)
   about      ที่นี่ทำอะไร เขียนสั้น ๆ
   provinces  จังหวัดที่พอร์ตระบุไว้ ถ้าพอร์ตไม่ได้บอกให้ใส่ []
   hq         ที่ตั้งที่ค้นเพิ่มจากเว็บ ใช้เมื่อพอร์ตไม่ได้บอก (ไม่บังคับ)
              { provinces: ["จังหวัด"], address: "ที่อยู่", url: "ลิงก์ที่มา" }
   address    ที่อยู่ตามพอร์ต (ไม่บังคับ)
   web        เว็บไซต์ทางการ (ไม่บังคับ)
   contacts   ช่องทางติดต่อ [ช่องทาง, รายละเอียด, รหัสรุ่นที่เขียนไว้, ลิงก์ถ้ามี] (ไม่บังคับ)
   note       ข้อควรรู้ (ไม่บังคับ)   refs  ลิงก์อ้างอิงของข้อควรรู้ [ชื่อ, ลิงก์] (ไม่บังคับ)
*/
window.PLACES = [
  {
    id: "pea", name: "กฟภ.", full: "การไฟฟ้าส่วนภูมิภาค สำนักงานใหญ่", also: "PEA Provincial Electricity Authority การไฟฟ้า",
    type: "รัฐวิสาหกิจ", provinces: ["กรุงเทพฯ"], logo: "pea.webp",
    about: "รัฐวิสาหกิจที่จ่ายไฟฟ้าใน 74 จังหวัด",
    address: "200 ถนนงามวงศ์วาน แขวงลาดยาว เขตจตุจักร กรุงเทพฯ 10900",
    web: "https://www.pea.co.th",
    contacts: [["โครงการฝึกงาน", "PEA Internship", 65]],
    note: "รหัส 65 สมัครผ่านเว็บโครงการ PEA Internship (internpea.herokuapp.com) แต่ตรวจเมื่อ 25 ธ.ค. 2569 แล้วเปิดไม่ได้ ให้ดูประกาศรอบใหม่ที่เว็บหลักของ กฟภ."
  },
  {
    id: "nt", name: "NT", full: "บริษัท โทรคมนาคมแห่งชาติ จำกัด (มหาชน)", also: "National Telecom TOT CAT ทีโอที กสท",
    type: "รัฐวิสาหกิจ", provinces: ["นครปฐม", "ชลบุรี"], logo: "nt.webp",
    about: "รัฐวิสาหกิจด้านโทรคมนาคม เกิดจากการควบรวม TOT กับ CAT",
    web: "https://www.ntplc.co.th",
    contacts: [["อีเมล", "1888@ntplc.co.th", 65]],
    note: "รุ่นพี่กระจายไปตามสาขา มีที่เมืองพัทยาและนครปฐม ก่อนสมัครควรถามว่าสาขาไหนรับ"
  },
  {
    id: "ppprime", name: "พีพี ไพร์ม", full: "บริษัท พีพี ไพร์ม จำกัด (มหาชน)", also: "PP Prime",
    type: "เอกชน", provinces: [], logo: "ppprime.webp",
    hq: { provinces: ["กรุงเทพฯ", "เพชรบุรี"], address: "สำนักงานกรุงเทพฯ 1279/1 อาคารบอใบไม้ ถนนรามคำแหง แขวงหัวหมาก เขตบางกะปิ กรุงเทพฯ 10240 และโรงงาน 62 หมู่ 2 ต.หนองชุมพล อ.เขาย้อย จ.เพชรบุรี 76140", url: "https://www.ppprime.co.th/contact-us/" },
    about: "ผลิตอาหารสัตว์",
    web: "https://www.ppprime.co.th",
    note: "อยู่กลุ่มเดียวกับไทยลักซ์ เอ็นเตอร์ไพรส์ ที่มีรุ่นพี่ไปอีก 1 คน",
    refs: [["ข่าวเปลี่ยนชื่อบริษัท ปี 2561 จากมิติหุ้น", "https://www.mitihoon.com/?p=52839"]]
  },
  {
    id: "regex", name: "เร็กเอ็กซ์ อินโนเวชั่น", full: "บริษัท เร็กเอ็กซ์ อินโนเวชั่น จำกัด", also: "Regex Innovation",
    type: "เอกชน", provinces: ["กรุงเทพฯ"], logo: "regex.webp",
    about: "พัฒนาเว็บไซต์และระบบซอฟต์แวร์",
    address: "223/4-5 ซอยประชาราษฎร์บำเพ็ญ 3/1 ห้วยขวาง กรุงเทพฯ 10310",
    web: "https://www.regexinnovation.com",
    contacts: [["อีเมล", "Hello@regexinnovation.com", 64]]
  },
  {
    id: "thoughtworks", name: "Thoughtworks", full: "Thoughtworks Thailand Co., Ltd.", also: "ธอทเวิร์คส์",
    type: "เอกชน", provinces: ["กรุงเทพฯ"], logo: "thoughtworks.webp",
    about: "บริษัทที่ปรึกษาด้านเทคโนโลยีระดับโลก ทำงานจากบ้านเป็นหลัก",
    address: "ชั้น 19 ห้อง 9 อาคาร G-Tower แกรนด์ พระราม 9 กรุงเทพฯ 10310",
    web: "https://www.thoughtworks.com"
  },
  {
    id: "hcl", name: "HCL Real Estate", full: "HCL Real Estate", also: "อสังหา คอนโด บ้าน",
    type: "เอกชน", provinces: ["นนทบุรี"],
    about: "ขายคอนโดและบ้านทั้งมือหนึ่งและมือสอง",
    address: "98/214 หมู่บ้านลัดดารมย์ หมู่ 5 ต.คูเวียง จ.นนทบุรี",
    contacts: [["อีเมล", "Hcl.real.estate.th@gmail.com", 63]]
  },
  {
    id: "robinson", name: "โรบินสัน", full: "โรบินสัน (Robinson Lifestyle)", also: "Robinson ห้าง",
    type: "เอกชน", provinces: ["กำแพงเพชร", "กาญจนบุรี"], logo: "robinson.webp",
    about: "ห้างสรรพสินค้าและศูนย์การค้า",
    note: "รุ่นพี่ไปคนละสาขา คือกำแพงเพชรและกาญจนบุรี เหมาะถ้าอยากฝึกใกล้บ้านในต่างจังหวัด"
  },
  {
    id: "novitat", name: "โนวิเทธ กรุ๊ป", full: "บริษัท โนวิเทธ กรุ๊ป จำกัด", also: "Novitat Snailcle",
    type: "เอกชน", provinces: [],
    about: "รุ่นพี่ทำกราฟิก วิดีโอ และสื่อโฆษณาให้แบรนด์ Snailcle",
    contacts: [["เว็บหาที่ฝึกงาน", "เด็กฝึกงาน.com", 64, "https://xn--12cas3c2av3m3a0g7c.com"]]
  },
  {
    id: "ssi", name: "SSI", full: "บริษัท สหวิริยาสตีลอินดัสตรี จำกัด (มหาชน)", also: "สหวิริยา เหล็ก Sahaviriya Steel",
    type: "เอกชน", provinces: ["กรุงเทพฯ"], logo: "ssi.webp",
    about: "ผู้ผลิตเหล็กแผ่นรีดร้อน",
    address: "อาคารประภาวิทย์ 28/1 ถนนสุรศักดิ์ แขวงสีลม เขตบางรัก กรุงเทพฯ 10500",
    web: "https://www.ssi-steel.com",
    contacts: [["โทร", "02-238-3063-82", 64], ["อีเมล", "ssirecruit@ssi-steel.com", 64]]
  },
  {
    id: "wunderman", name: "Wunderman Thompson", full: "Wunderman Thompson Thailand", also: "VML เอเจนซี โฆษณา",
    type: "เอกชน", provinces: ["กรุงเทพฯ"], logo: "wunderman.webp",
    about: "เอเจนซีโฆษณา",
    address: "2525 เอฟวายไอเซ็นเตอร์ ชั้น 8 ถนนพระราม 4 คลองเตย กรุงเทพฯ",
    web: "https://www.vml.com/thailand",
    note: "ตอนนี้ใช้ชื่อ VML Thailand หลังรวมกับ VMLY&R ในปี 2567 อีเมลเดิมอาจใช้ไม่ได้แล้ว ให้ติดต่อผ่านเว็บ VML",
    refs: [["ประกาศของ VML", "https://www.vml.com/news/wunderman-thompson-and-vmly-r-unite-to-form-vml-thailand"]]
  },
  {
    id: "hospitality", name: "ฮอสพิเทลลิตี้ พลัส", full: "บริษัท ฮอสพิเทลลิตี้ พลัส จำกัด", also: "Hospitality Plus ฮวงจุ้ย",
    type: "เอกชน", provinces: [],
    about: "หลักสูตรและคอนเทนต์ด้านฮวงจุ้ย",
    contacts: [["LINE", "LINE ของบริษัท พอร์ตไม่ได้ให้ไอดีไว้", 64]]
  },
  {
    id: "eridu", name: "ERIDU", full: "บริษัท อีริดู จำกัด", also: "อีริดู KOL ครีเอเตอร์ influencer",
    type: "เอกชน", provinces: [],
    about: "ดูแลแคมเปญการตลาดผ่านครีเอเตอร์และ KOL ใช้ภาษาอังกฤษในการทำงาน",
    contacts: [["เว็บหาที่ฝึกงาน", "เด็กฝึกงาน.com", 64, "https://xn--12cas3c2av3m3a0g7c.com"]]
  },
  {
    id: "ikea", name: "IKEA บางนา", full: "บริษัท อิคาโน่ (ประเทศไทย) จำกัด", also: "อิเกีย Ikano Mega เมกาบางนา เฟอร์นิเจอร์",
    type: "เอกชน", provinces: ["สมุทรปราการ"], logo: "ikea.webp",
    about: "ร้านเฟอร์นิเจอร์และของแต่งบ้านจากสวีเดน",
    address: "38 หมู่ 6 ถนนบางนา-ตราด กม.8 ต.บางแก้ว อ.บางพลี จ.สมุทรปราการ 10540",
    web: "https://www.ikea.com/th/th/",
    contacts: [["เว็บหางาน", "JobThai", 64, "https://www.jobthai.com"]]
  },
  {
    id: "onlineasset", name: "ออนไลน์แอสเซ็ท", full: "บริษัท ออนไลน์แอสเซ็ท จำกัด", also: "Online Asset efinanceThai efin หุ้น",
    type: "เอกชน", provinces: ["กรุงเทพฯ"], logo: "onlineasset.webp",
    about: "เจ้าของ efinanceThai สื่อข่าวและข้อมูลการลงทุน",
    address: "466 ซอยรัชดาภิเษก 28 แขวงสามเสนนอก เขตห้วยขวาง กรุงเทพฯ",
    web: "https://www.onlineasset.co.th",
    contacts: [["Facebook", "Efin career", 64], ["LINE Official", "Efin_Career", 65], ["โทร", "02-022-6255", 64], ["อีเมล", "support@efinanceThai.com", 64]]
  },
  {
    id: "aksorn", name: "อักษรเจริญทัศน์", full: "บริษัท อักษรเจริญทัศน์ อจท. จำกัด", also: "Aksorn อจท หนังสือเรียน",
    type: "เอกชน", provinces: ["กรุงเทพฯ"], logo: "aksorn.webp",
    about: "สำนักพิมพ์หนังสือเรียนและสื่อการเรียนรู้",
    address: "142 ซอยแพร่งสรรพศาสตร์ ถนนตะนาว แขวงศาลเจ้าพ่อเสือ เขตพระนคร กรุงเทพฯ 10200",
    web: "https://www.aksorn.com",
    contacts: [["โทร", "02-622-2999", 64], ["LINE", "LINE ของฝ่ายบุคคล พอร์ตไม่ได้ให้ไอดีไว้", 65]]
  },
  {
    id: "techcurve", name: "Tech Curve", full: "Tech Curve AI & Innovations Co., Ltd.", also: "เทคเคิร์ฟ",
    type: "เอกชน", provinces: [], logo: "techcurve.webp",
    hq: { provinces: ["กรุงเทพฯ"], address: "อาคารโอเชี่ยนทาวเวอร์ 2 ชั้น 23 เลขที่ 75/46 ซอยสุขุมวิท 19 เขตวัฒนา กรุงเทพฯ 10110", url: "https://techcurve.co/contact-us/" },
    about: "บริษัทซอฟต์แวร์และ AI",
    web: "https://techcurve.co",
    contacts: [["Facebook", "Tech Curve AI & Innovations Co., Ltd.", 65]]
  },
  {
    id: "blps", name: "BLPS Corp", full: "BLPS Corp Co., Ltd.", also: "คำแพง บรรทัดทอง KAMPANG Goods thedenim ร้านอาหาร",
    type: "เอกชน", provinces: ["กรุงเทพฯ"],
    about: "เจ้าของร้านอาหารคำแพง บรรทัดทอง แบรนด์ KAMPANG Goods และ thedenim.bkk"
  },
  {
    id: "kaleido", name: "คาไลโด กรุ๊ป", full: "บริษัท คาไลโด กรุ๊ป จำกัด", also: "Kaleido",
    type: "เอกชน", provinces: ["กรุงเทพฯ"],
    about: "รุ่นพี่ทำงานเอกสารบัญชีและการจ่ายเงินซัพพลายเออร์",
    address: "865 ถนนพระราม 1 แขวงวังใหม่ เขตปทุมวัน กรุงเทพฯ 10330"
  },
  {
    id: "bangphlat", name: "สำนักงานเขตบางพลัด", full: "สำนักงานเขตบางพลัด กรุงเทพมหานคร", also: "กทม ราชการ",
    type: "หน่วยงานรัฐ", provinces: ["กรุงเทพฯ"], logo: "bangphlat.webp",
    about: "หน่วยงานของกรุงเทพมหานคร บริการประชาชนในเขตบางพลัด"
  },
  {
    id: "wis", name: "Wis Marketing", full: "บริษัท Wis Marketing", also: "วิส มาร์เก็ตติ้ง",
    type: "เอกชน", provinces: [],
    about: "ทำคอนเทนต์และการตลาดให้หลายแบรนด์"
  },
  {
    id: "tidlor", name: "เงินติดล้อ", full: "บริษัท เงินติดล้อ จำกัด", also: "Tidlor สินเชื่อ",
    type: "เอกชน", provinces: [], logo: "tidlor.webp",
    hq: { provinces: ["กรุงเทพฯ"], address: "428 อาคารอารีย์ ฮิลล์ ถนนพหลโยธิน แขวงสามเสนใน เขตพญาไท กรุงเทพฯ 10400", url: "https://www.tidlor.com/th/contact-us" },
    about: "บริการสินเชื่อทะเบียนรถ",
    web: "https://www.tidlor.com"
  },
  {
    id: "kasemchai", name: "เกษมชัยฟู๊ด", full: "บริษัท เกษมชัยฟู๊ด จำกัด", also: "Kasemchai Food ไข่เยี่ยวม้า อาหาร",
    type: "เอกชน", provinces: [], logo: "kasemchai.webp",
    hq: { provinces: ["นครปฐม"], address: "169 หมู่ 8 ต.บางเลน อ.บางเลน จ.นครปฐม 73130", url: "https://www.kcf.co.th/" },
    about: "ฟาร์มไข่และโรงงานแปรรูปไข่ เช่น ไข่เค็มและไข่เยี่ยวม้า",
    web: "https://www.kcf.co.th"
  },
  {
    id: "customix", name: "คัสโตมิกซ์", full: "บริษัท คัสโตมิกซ์ จำกัด", also: "Customix",
    type: "เอกชน", provinces: [], logo: "customix.webp",
    hq: { provinces: ["ชลบุรี"], address: "64/3 หมู่ 1 ต.สุรศักดิ์ อ.ศรีราชา จ.ชลบุรี 20110", url: "https://customix.co/" },
    about: "รับพัฒนาเว็บไซต์และระบบให้ลูกค้า รุ่นพี่ได้ออกแบบและเขียนหน้าเว็บ",
    web: "https://customix.co"
  },
  {
    id: "central", name: "เซ็นทรัล อีสต์วิลล์", full: "บริษัท สรรพสินค้าเซ็นทรัล จำกัด สาขาอีสต์วิลล์", also: "Central Eastville ห้าง",
    type: "เอกชน", provinces: ["กรุงเทพฯ"], logo: "central.webp",
    about: "ห้างสรรพสินค้า",
    web: "https://www.central.co.th"
  },
  {
    id: "miracle", name: "มิราเคิล แกรนด์", full: "โรงแรมมิราเคิล แกรนด์ คอนเวนชั่น", also: "Miracle Grand Convention Hotel",
    type: "เอกชน", provinces: ["กรุงเทพฯ"], logo: "miracle.webp",
    about: "โรงแรมที่มีห้องประชุมและห้องจัดงานขนาดใหญ่ ย่านหลักสี่",
    address: "ถนนวิภาวดีรังสิต หลักสี่ กรุงเทพฯ",
    web: "https://miraclegrandhotel.com",
    contacts: [["เว็บหางานโรงแรม", "www.hoteljob.in.th", 63, "https://www.hoteljob.in.th"]]
  },
  {
    id: "yacobi", name: "ยาโคบี้", full: "บริษัท ยาโคบี้ จำกัด", also: "Yacobi Herboloid",
    type: "เอกชน", provinces: ["กรุงเทพฯ"],
    about: "รุ่นพี่ทำเว็บไซต์องค์กรและระบบชำระเงินออนไลน์",
    address: "126/12 ถนนสุขุมวิท 63 แขวงคลองตันเหนือ เขตวัฒนา กรุงเทพฯ 10110",
    contacts: [["อีเมล", "info@herboloid.co.th", 63]]
  },
  {
    id: "thailuxe", name: "ไทยลักซ์ เอ็นเตอร์ไพรส์", full: "บริษัท ไทยลักซ์ เอ็นเตอร์ไพรส์ (ประเทศไทย) จำกัด", also: "Thai Luxe",
    type: "เอกชน", provinces: ["เพชรบุรี"],
    about: "โรงงานผลิตอาหารสัตว์น้ำ",
    address: "ต.หนองชุมพล อ.เขาย้อย จ.เพชรบุรี",
    contacts: [["โทร", "032-899881-4", 63]],
    note: "อยู่กลุ่มเดียวกับ PP Prime (พีพี ไพร์ม) เว็บเดิม www.thailuxe.com พาไปที่เว็บของ PP Prime แล้ว",
    refs: [["ข่าวเปลี่ยนชื่อบริษัท ปี 2561 จากมิติหุ้น", "https://www.mitihoon.com/?p=52839"]]
  },
  {
    id: "photharam", name: "เทศบาลเมืองโพธาราม", full: "เทศบาลเมืองโพธาราม", also: "ราชการ ท้องถิ่น",
    type: "หน่วยงานรัฐ", provinces: ["ราชบุรี"],
    about: "องค์กรปกครองส่วนท้องถิ่นในจังหวัดราชบุรี"
  },
  {
    id: "televisor", name: "เทเลไวเซอร์", full: "บริษัท เทเลไวเซอร์ ไทยแลนด์ จำกัด", also: "Televisor Thailand",
    type: "เอกชน", provinces: [],
    about: "ที่ปรึกษาด้านโทรคมนาคมและสัญญาเช่าพื้นที่ตั้งเสาสัญญาณ"
  },
  {
    id: "thapha", name: "เทศบาลเมืองท่าผา", full: "เทศบาลเมืองท่าผา", also: "ราชการ ท้องถิ่น",
    type: "หน่วยงานรัฐ", provinces: ["ราชบุรี"],
    about: "องค์กรปกครองส่วนท้องถิ่นในจังหวัดราชบุรี",
    web: "https://www.thapa.go.th",
    contacts: [["อีเมล", "admin@thapa.go.th", 63]]
  },
  {
    id: "dusit", name: "ดุสิต อินเตอร์เนชั่นแนล", full: "Dusit International", also: "ดุสิตธานี โรงแรม",
    type: "เอกชน", provinces: [], logo: "dusit.webp",
    hq: { provinces: ["กรุงเทพฯ"], address: "92 อาคารเซ็นทรัล พาร์ค ออฟฟิศเศส ชั้น 28-29 ถนนพระราม 4 แขวงสีลม เขตบางรัก กรุงเทพฯ 10500", url: "https://www.dusit-international.com/en/contact-us" },
    about: "เครือโรงแรมและรีสอร์ต",
    web: "https://www.dusit.com"
  },
  {
    id: "thanachart", name: "ธนชาตประกันภัย", full: "บริษัท ธนชาตประกันภัย จำกัด (มหาชน)", also: "Thanachart Insurance",
    type: "เอกชน", provinces: [], logo: "thanachart.webp",
    about: "บริษัทประกันภัย",
    web: "https://www.thanachartinsurance.co.th"
  },
  {
    id: "cpall", name: "ซีพี ออลล์", full: "บริษัท ซีพี ออลล์ จำกัด (มหาชน)", also: "CP ALL 7-Eleven เซเว่น",
    type: "เอกชน", provinces: ["กรุงเทพฯ"], logo: "cpall.webp",
    about: "ผู้บริหารร้าน 7-Eleven ในไทย",
    address: "อาคาร ซี.พี.ทาวเวอร์ 313 ถนนสีลม เขตบางรัก กรุงเทพฯ 10500",
    web: "https://www.cpall.co.th"
  },
  {
    id: "jane", name: "เจนบิวตี้ สวย", full: "บริษัท เจนบิวตี้ สวย อินโนเวชั่น จำกัด", also: "Jane Beauty เครื่องสำอาง ความงาม",
    type: "เอกชน", provinces: [],
    about: "ธุรกิจด้านความงาม มีสตูดิโอถ่ายคอนเทนต์",
    contacts: [["LINE", "LINE ของบริษัท พอร์ตไม่ได้ให้ไอดีไว้", 63]]
  },
  {
    id: "alphageek", name: "อัลฟ่ากีค", full: "บริษัท อัลฟ่ากีค จำกัด", also: "Alpha Geek",
    type: "เอกชน", provinces: [], logo: "alphageek.webp",
    hq: { provinces: ["กรุงเทพฯ"], address: "1518 ถนนประชาราษฎร์สาย 1 แขวงวงศ์สว่าง เขตบางซื่อ กรุงเทพฯ 10800", url: "https://alphageek.co.th/" },
    about: "รับทำเว็บไซต์และการตลาดออนไลน์ รุ่นพี่ทำภาพคอนเทนต์และปกบทความ SEO",
    web: "https://alphageek.co.th"
  },
  {
    id: "aat", name: "ออโต้อัลลายแอนซ์", full: "บริษัท ออโต้อัลลายแอนซ์ (ประเทศไทย) จำกัด", also: "AutoAlliance AAT Mazda Ford รถยนต์",
    type: "เอกชน", provinces: [],
    hq: { provinces: ["ระยอง"], url: "https://www.motor1.com/news/704777/rayong-factory-mazda-ford-thailand/" },
    about: "โรงงานผลิตรถยนต์ Mazda และ Ford"
  },
  {
    id: "assign", name: "แอสซายน์ ซิสเตมส์", full: "บริษัท แอสซายน์ ซิสเตมส์ จำกัด (สำนักงานใหญ่)", also: "Assign Systems โรงแรม",
    type: "เอกชน", provinces: [],
    about: "ติดตั้งและดูแลระบบไอทีในโรงแรม"
  },
  {
    id: "nakornthon", name: "โรงพยาบาลนครธน", full: "โรงพยาบาลนครธน", also: "Nakornthon Hospital",
    type: "เอกชน", provinces: [], logo: "nakornthon.webp",
    hq: { provinces: ["กรุงเทพฯ"], address: "1 ซอยพระรามที่ 2 ซอย 56 แขวงแสมดำ เขตบางขุนเทียน กรุงเทพฯ 10150", url: "https://www.nakornthon.com/th/contact" },
    about: "โรงพยาบาลเอกชน",
    web: "https://www.nakornthon.com"
  },
  {
    id: "bangkokweb", name: "บางกอก เว็บ โซลูชั่น", full: "บริษัท บางกอก เว็บ โซลูชั่น จำกัด", also: "Bangkok Web Solution",
    type: "เอกชน", provinces: [], logo: "bangkokweb.webp",
    hq: { provinces: ["กรุงเทพฯ"], address: "182 หมู่บ้านตะวันรุ่ง 7 ซอยลาดพร้าว 64 แยก 4 เขตวังทองหลาง กรุงเทพฯ 10310", url: "https://www.bangkokwebsolution.com/" },
    about: "รับพัฒนาเว็บไซต์ แอปพลิเคชัน และระบบ e-learning",
    web: "https://www.bangkokwebsolution.com"
  },
  {
    id: "playtorium", name: "Playtorium", full: "Playtorium Solutions", also: "เพลย์ทอเรียม",
    type: "เอกชน", provinces: ["กรุงเทพฯ"], logo: "playtorium.webp",
    about: "บริษัทพัฒนาซอฟต์แวร์",
    address: "Yakult Building ชั้น 15 เลขที่ 1025 ถนนพหลโยธิน พญาไท กรุงเทพฯ 10400",
    web: "https://www.playtorium.co.th"
  },
  {
    id: "flexo", name: "เฟล็กซ์โซ่ กราฟฟิก", full: "บริษัท เฟล็กซ์โซ่ กราฟฟิก จำกัด", also: "Flexo Graphic โรงพิมพ์",
    type: "เอกชน", provinces: ["สมุทรสาคร"],
    about: "ทำแม่พิมพ์และงานพิมพ์ระบบเฟล็กโซ",
    address: "30/75 หมู่ 1 ถนนเจษฎาวิถี ต.โคกขาม อ.เมือง จ.สมุทรสาคร 74000"
  },
  {
    id: "innside", name: "INNSiDE Bangkok", full: "โรงแรม INNSiDE by Meliá Bangkok Sukhumvit", also: "อินไซด์ เมเลีย Melia",
    type: "เอกชน", provinces: ["กรุงเทพฯ"],
    about: "โรงแรมในเครือ Meliá ย่านสุขุมวิท"
  },
  {
    id: "egat", name: "กฟผ.", full: "การไฟฟ้าฝ่ายผลิตแห่งประเทศไทย", also: "EGAT การไฟฟ้า",
    type: "รัฐวิสาหกิจ", provinces: ["นนทบุรี"], logo: "egat.webp",
    about: "รัฐวิสาหกิจผู้ผลิตและส่งไฟฟ้า",
    address: "53 หมู่ 2 ถนนจรัญสนิทวงศ์ ต.บางกรวย อ.บางกรวย จ.นนทบุรี 11130",
    web: "https://www.egat.co.th"
  },
  {
    id: "nbt", name: "NBT สุราษฎร์ธานี", full: "สถานีวิทยุโทรทัศน์แห่งประเทศไทย จังหวัดสุราษฎร์ธานี", also: "ช่อง 11 ทีวี โทรทัศน์ กรมประชาสัมพันธ์",
    type: "หน่วยงานรัฐ", provinces: ["สุราษฎร์ธานี"], logo: "nbt.webp",
    about: "สถานีโทรทัศน์ของกรมประชาสัมพันธ์",
    address: "60 หมู่ 1 ถนนสุราษฎร์-นาสาร ต.ขุนทะเล อ.เมือง จ.สุราษฎร์ธานี 84100"
  },
  {
    id: "cruise", name: "ครูซ เอเลเม้นท์", full: "บริษัท ครูซ เอเลเม้นท์ จำกัด", also: "Cruise Element habo",
    type: "เอกชน", provinces: ["กรุงเทพฯ"], logo: "cruise.webp",
    about: "ธุรกิจเรือสำราญ แบรนด์ habo Cruise",
    address: "91/4 ซอยอนุมานราชธน แขวงสุริยวงศ์ เขตบางรัก กรุงเทพฯ",
    contacts: [["โทร", "02-096-6455", 64]]
  },
  {
    id: "ktfood", name: "กรุงไทยอาหาร", full: "บริษัท กรุงไทยอาหาร จำกัด (มหาชน)", also: "Krung Thai Food อาหารสัตว์",
    type: "เอกชน", provinces: [], logo: "ktfood.webp",
    about: "โรงงานผลิตอาหารสัตว์สำหรับฟาร์มในกลุ่มบริษัท",
    contacts: [["โทร", "0-3844-2700", 64]]
  },
  {
    id: "gold", name: "ห้างทองเยาวราชกรุงเทพ", full: "บริษัท ห้างทองเยาวราชกรุงเทพ", also: "ร้านทอง",
    type: "เอกชน", provinces: [],
    about: "ร้านทองที่ไลฟ์ขายออนไลน์"
  },
  {
    id: "gntelecom", name: "G&N Telecom", full: "G&N Telecom", also: "จีแอนด์เอ็น เทเลคอม",
    type: "เอกชน", provinces: ["สมุทรสาคร"], logo: "gntelecom.webp",
    about: "งานระบบเครือข่ายและโทรคมนาคม",
    address: "29/997 หมู่ 6 ต.พันท้ายนรสิงห์ อ.เมือง จ.สมุทรสาคร 74000"
  },
  {
    id: "ais", name: "AIS", full: "บริษัท แอดวานซ์ อินโฟร์ เซอร์วิส จำกัด (มหาชน)", also: "Advanced Info Service เอไอเอส มือถือ",
    type: "เอกชน", provinces: ["กรุงเทพฯ"], logo: "ais.webp",
    about: "ผู้ให้บริการเครือข่ายมือถือและอินเทอร์เน็ต",
    address: "414 ถนนพหลโยธิน แขวงสามเสนใน เขตพญาไท กรุงเทพฯ 10400",
    web: "https://www.ais.th",
    contacts: [["อีเมล", "applyjob@ais.co.th", 64], ["โทร", "0-2029-5000", 64]]
  },
  {
    id: "ditto", name: "ดิทโต้", full: "บริษัท ดิทโต้ (ประเทศไทย) จำกัด (มหาชน)", also: "Ditto Thailand",
    type: "เอกชน", provinces: [], logo: "ditto.webp",
    hq: { provinces: ["กรุงเทพฯ"], address: "235/1-3 ถนนราษฎร์พัฒนา แขวงราษฎร์พัฒนา เขตสะพานสูง กรุงเทพฯ 10240", url: "https://www.dittothailand.com/th/contact-us/" },
    about: "ระบบบริหารจัดการเอกสารและข้อมูลสำหรับองค์กร",
    web: "https://www.dittothailand.com"
  },
  {
    id: "thailion", name: "ไทย ไลอ้อน แอร์", full: "บริษัท ไทย ไลอ้อน เมนทารี จำกัด", also: "Thai Lion Air สายการบิน",
    type: "เอกชน", provinces: ["กรุงเทพฯ"], logo: "thailion.webp",
    about: "สายการบิน",
    address: "89/46 ถนนวิภาวดีรังสิต แขวงสนามบิน เขตดอนเมือง กรุงเทพฯ 10210",
    web: "https://www.lionairthai.com",
    contacts: [["โทร", "02-529-9999", 64], ["อีเมล", "info@lionairthai.com", 64]]
  },
  {
    id: "perfect", name: "เพอร์เฟคเทรนนิ่ง กรุ๊ป", full: "บริษัท เพอร์เฟคเทรนนิ่ง กรุ๊ป จำกัด", also: "Perfect Training Fastlearn10x คอร์สออนไลน์",
    type: "เอกชน", provinces: [], logo: "perfect.webp",
    hq: { provinces: ["นนทบุรี"], address: "99/359 หมู่ 6 ต.บางรักพัฒนา อ.บางบัวทอง จ.นนทบุรี 11110", url: "https://www.fastlearn10x.com/" },
    about: "คอร์สออนไลน์และงานอบรมสำหรับองค์กร แบรนด์ Fastlearn10x",
    web: "https://www.fastlearn10x.com",
    contacts: [["อีเมล", "info@fastlearn10x.com", 64], ["โทร", "02-101-5430", 64]]
  },
  {
    id: "pandasoft", name: "แพนด้าซอฟต์", full: "บริษัท แพนด้าซอฟต์ แอนด์ ดีเวล็อปเม้นต์ จำกัด", also: "Pandasoft Madii HRMS",
    type: "เอกชน", provinces: [], logo: "pandasoft.webp",
    hq: { provinces: ["นนทบุรี"], address: "37/131 หมู่ 9 ถนนติวานนท์ ต.บางพูด อ.ปากเกร็ด จ.นนทบุรี 11120", url: "https://www.pandasoft.co.th/contact" },
    about: "พัฒนาซอฟต์แวร์ มีระบบจัดการงานบุคคลชื่อ Madii",
    address: "อาคารไคตัคนาริตะ",
    web: "https://www.pandasoft.co.th",
    contacts: [["เว็บหาที่ฝึกงาน", "เด็กฝึกงาน.com", 64, "https://xn--12cas3c2av3m3a0g7c.com"]]
  },
  {
    id: "freewill", name: "Freewill Solutions", full: "Freewill Solutions Company Limited", also: "ฟรีวิลล์ โซลูชั่น",
    type: "เอกชน", provinces: [], logo: "freewill.webp",
    hq: { provinces: ["กรุงเทพฯ"], address: "อาคารลุมพินีทาวเวอร์ ชั้น 29 เลขที่ 1168/86-88 ถนนพระราม 4 แขวงทุ่งมหาเมฆ เขตสาทร กรุงเทพฯ 10120", url: "https://www.freewillsolutions.com/" },
    about: "บริษัทซอฟต์แวร์สำหรับธุรกิจการเงินและหลักทรัพย์",
    web: "https://www.freewillsolutions.com",
    contacts: [["อีเมล", "FWG_JOB@freewillsolutions.com", 64]]
  },
  {
    id: "summit", name: "ซัมมิทฟุตแวร์", full: "บริษัท ซัมมิทฟุตแวร์ จำกัด", also: "Summit Footwear Aerosoft รองเท้า",
    type: "เอกชน", provinces: ["สมุทรปราการ"], logo: "summit.webp",
    about: "ผลิตรองเท้าแบรนด์ Aerosoft",
    address: "5/4 ถนนบางนา-ตราด ต.บางโฉลง อ.บางพลี จ.สมุทรปราการ 10540"
  },
  {
    id: "ideapop", name: "ไอเดียป๊อป", full: "บริษัท ไอเดียป๊อป จำกัด", also: "Ideapop ไลฟ์ขายของ",
    type: "เอกชน", provinces: [],
    about: "ทำการตลาดดิจิทัลและไลฟ์ขายสินค้าให้ลูกค้า"
  },
  {
    id: "yell", name: "Yell Advertising", full: "Yell Advertising", also: "เยลล์ เอเจนซี โฆษณา",
    type: "เอกชน", provinces: [], logo: "yell.webp",
    hq: { provinces: ["กรุงเทพฯ"], address: "35/39 ซอยลาดพร้าว 18 แขวงจอมพล เขตจตุจักร กรุงเทพฯ 10900", url: "https://www.yellworldwide.com/en/contact" },
    about: "เอเจนซีโฆษณา",
    web: "https://www.yellworldwide.com"
  },
  {
    id: "orange", name: "Orange Technology", full: "Orange Technology Solution", also: "ออเรนจ์ เทคโนโลยี",
    type: "เอกชน", provinces: ["กรุงเทพฯ"], logo: "orange.webp",
    about: "ออกแบบและพัฒนาเว็บไซต์ให้ลูกค้า",
    address: "อาคาร Orange Group 32/1 ถนนจรัญสนิทวงศ์ แขวงบางอ้อ เขตบางพลัด กรุงเทพฯ 10700",
    web: "https://www.orange-thailand.com",
    contacts: [["โทร", "02-424-5559", 64], ["อีเมล", "contact@orange-thailand.com", 64]]
  },
  {
    id: "airportels", name: "AIRPORTELs", full: "AIRPORTELs International Co., Ltd.", also: "แอร์พอร์ทเทลส์ กระเป๋าเดินทาง",
    type: "เอกชน", provinces: ["นนทบุรี"], logo: "airportels.webp",
    about: "บริการรับฝากและส่งกระเป๋าเดินทาง",
    address: "6 หมู่บ้านไพลินปาร์ค ซอยรัตนาธิเบศร์ 28 แยก 2 ต.บางกระสอ อ.เมือง จ.นนทบุรี 11000",
    web: "https://www.airportels.asia",
    contacts: [["โทร", "02-026-6927", 64]]
  },
  {
    id: "ibotnoi", name: "ไอบอทน้อย", full: "บริษัท ไอบอทน้อย จำกัด", also: "iBotnoi Botnoi บอทน้อย AI chatbot",
    type: "เอกชน", provinces: ["กรุงเทพฯ"], logo: "ibotnoi.webp",
    about: "พัฒนา AI, chatbot และ voicebot",
    address: "30 หมู่บ้านเศรษฐสิริ ราชพฤกษ์-จรัญฯ ซอยปากน้ำฝั่งเหนือ 11 แขวงคลองชักพระ เขตตลิ่งชัน กรุงเทพฯ 10170",
    web: "https://botnoigroup.com",
    contacts: [["อีเมล", "trainee@botnoigroup.com", 65]]
  },
  {
    id: "moong", name: "มุ่งพัฒนา", full: "บริษัท มุ่งพัฒนาอินเตอร์แนชชั่นแนล จำกัด (มหาชน)", also: "Moong Pattana แม่และเด็ก",
    type: "เอกชน", provinces: ["กรุงเทพฯ"],
    about: "จัดจำหน่ายสินค้าอุปโภคบริโภค เด่นเรื่องสินค้าแม่และเด็ก",
    address: "2/97-104 ชั้น 18-19 อาคารบางนาคอมเพล็กซ์ออฟฟิศทาวเวอร์ ซอยบางนา-ตราด 25 แขวงบางนาเหนือ เขตบางนา กรุงเทพฯ 10260",
    web: "https://www.moongpattana.com"
  }
];
