/* ===== Хэл сурах (англи, солонгос, хятад) — v2: 4 түвшин, хичээл бүрт үг, яриа, дүрэм, 4 төрлийн дасгал =====
   index.html-ээс зөвхөн #v-lang хуудас, цэсний мөр, route() дахь нэг мөрөөр холбогдоно.
   Өгөгдөл: lang/<en|ko|zh>/<1..4>.js  →  LANG_CB(хэл, түвшин, {lessons:[{t, g:[дүрэм], w:[[үг,латин,кирилл,утга,эшлэл]], d:[[хэн,өгүүлбэр,латин,кирилл,утга]]}]})
   Өгөгдлийг tools/lang-build.py үүсгэнэ (эх: tools/lang-src/<түвшин>.txt).
   Явц: localStorage "elimLang2". Дуу: Native.speak (Android TextToSpeech) эсвэл speechSynthesis. */
(function(){
"use strict";
var META={
 en:{name:"Англи хэл",native:"English",flag:"🇺🇸",voice:"en-US",exam:"IELTS / TOEIC",intro:"Англи хэл дэлхий даяар хамгийн өргөн хэрэглэгддэг хэл. Кирилл дуудлага нь ойролцоо тул 🔊 товч дарж жинхэнэ дуудлагыг сонсоорой."},
 ko:{name:"Солонгос хэл",native:"한국어",flag:"🇰🇷",voice:"ko-KR",exam:"TOPIK",intro:"Солонгос үсэг (хангыл) 24 үсэгтэй, цөөн өдөрт сурч болно. Кирилл дуудлага ойролцоо: ㅓ = «ө», ㅗ = «о», ㅡ = «ы». 🔊 дарж жинхэнэ дуудлагыг сонсоорой."},
 zh:{name:"Хятад хэл",native:"中文",flag:"🇨🇳",voice:"zh-CN",exam:"HSK",intro:"Хятад хэлэнд 4 аялгуу байдаг: аялгуу өөр бол утга өөр болно. Пиньинь дээрх тэмдэг аялгууг заана: ā á ǎ à. Кирилл дуудлага ойролцоо тул 🔊 дарж сонсоорой."}};
var ORDER=["en","ko","zh"];
var LEVELS=[[1,"Анхан шат","~600 үг · A1–A2 · TOPIK 1 · HSK 1–2"],[2,"Дунд шат","нийт ~1,500 үг · B1 · TOPIK 2–3 · HSK 3"],[3,"Ахисан шат","нийт ~3,000 үг · B2 · TOPIK 4 · HSK 4"],[4,"Шалгалтанд бэлдэх","нийт ~4,000 үг · {exam}"]];

/* YouTube ба видео хичээл (2026-12-17 шалгасан үнэгүй сувгууд). Интернэт хэрэгтэй. [нэр, холбоос, тайлбар] */
var YT={
 en:{1:[["Super Simple Songs","https://www.youtube.com/@SuperSimpleSongs","👧 Хүүхдэд: дуу, хүүхэлдэйгээр үг сурах"],["English Singsing","https://www.youtube.com/@EnglishSingsing","👧 Хүүхдэд: дуу, богино яриа, авиа зүй"],["EnglishClass101","https://www.youtube.com/@EnglishClass101","Том хүнд: анхан шатны хичээл"]],
     2:[["VOA Learning English","https://www.youtube.com/@VOALearningEnglish","Удаан, тод ярьдаг мэдээ, хичээл"],["BBC Learning English","https://www.youtube.com/@bbclearningenglish","Өдөр тутмын англи, дүрэм, дуудлага"]],
     3:[["TED-Ed","https://www.youtube.com/@TEDEd","Шинжлэх ухаан, түүхийн богино хүүхэлдэйн лекц"],["BibleProject","https://www.youtube.com/@bibleproject","Библийн ном бүрийг тайлбарласан видео (англи)"]],
     4:[["IELTS Liz","https://www.youtube.com/@ieltsliz","IELTS бэлтгэл: стратеги, жишээ"],["E2 IELTS","https://www.youtube.com/@E2IELTS","IELTS-ийн 4 хэсгийн бэлтгэл"]]},
 ko:{1:[["Talk To Me In Korean","https://www.youtube.com/@talktomeinkorean","Анхан шатны хичээл, өдөр тутмын яриа"],["GO! Billy Korean","https://www.youtube.com/@GoBillyKorean","Дүрэм, үгийг энгийнээр тайлбарладаг"]],
     2:[["KoreanClass101","https://www.youtube.com/@KoreanClass101","Сэдэв бүрийн богино хичээл"],["Korean Unnie","https://www.youtube.com/@KoreanUnnie","Хэллэг, соёл, түүх"]],
     3:[["KBS WORLD TV","https://www.youtube.com/@kbsworldtv","Солонгос нэвтрүүлэг, драм (хадмалтай)"],["BibleProject 한국어","https://bibleproject.com/Korean/","Библийн тайлбар видео солонгосоор"]],
     4:[["Talk To Me In Korean","https://www.youtube.com/@talktomeinkorean","TOPIK бэлтгэлийн хичээл"],["TOPIK албан ёсны сайт","https://www.topik.go.kr/","Өмнөх оны шалгалтын асуулт (기출문제)"]]},
 zh:{1:[["Little Fox Chinese","https://www.youtube.com/@LittleFoxChinese","👧 Хүүхдэд: үлгэр, дуу"],["Yoyo Chinese","https://www.youtube.com/@YoyoChinese","Пиньинь, аялгуу, анхан шат"],["ChineseClass101","https://www.youtube.com/@ChineseClass101","Сэдэв бүрийн богино хичээл"]],
     2:[["Mandarin Corner","https://www.youtube.com/@MandarinCorner2","Ярилцлага, HSK үгсийн видео"]],
     3:[["Lazy Chinese","https://www.youtube.com/@lazychinese","Удаан хятад яриа (подкаст)"],["BibleProject 中文","https://bibleproject.com/Mandarin/","Библийн тайлбар видео хятадаар"]],
     4:[["Chinese Zero to Hero","https://www.youtube.com/@ChineseZeroToHero","HSK түвшин бүрийн хичээл"],["Mandarin Corner","https://www.youtube.com/@MandarinCorner2","HSK 1–6 үгсийн видео"]]}
};
function openOut(u){if(!/^https:\/\//.test(u||""))return;if(window.Native&&Native.openExternal)Native.openExternal(u);else if(!window.open(u,"_blank"))location.href=u}
/* Үнэгүй, нээлттэй сургалтын материал (2026-12-17 шалгасан). [нэр, холбоос, тайлбар, лиценз] — апп руу хуулаагүй, зөвхөн холбоос */
var RES={
 all:[["Tatoeba","https://tatoeba.org/","Олон хэлний жишээ өгүүлбэр, ихэнх нь дуу бичлэгтэй. Үгээ хайгаад жишээ өгүүлбэр ол.","CC BY"],
      ["StoryWeaver","https://storyweaver.org.in/","Хүүхдийн зурагт үлгэрийн ном мянга мянгаараа, олон хэлээр. Унших, татаж авах, хэвлэх боломжтой.","CC BY 4.0"],
      ["Global Storybooks","https://globalstorybooks.net/","Хүүхдийн богино зурагт үлгэр, дуу бичлэгтэй, олон хэлээр.","CC BY"]],
 en:[["VOA Learning English","https://learningenglish.voanews.com/","Удаан, тод уншсан мэдээ, түүх, хичээл. Текст ба дуу хамт.","Нийтийн өмч (АНУ-ын засгийн газар)"],
     ["BBC Learning English","https://www.bbc.co.uk/learningenglish/","Анхан шатнаас ахисан хүртэлх үнэгүй курс, дүрэм, дуудлагын видео.","Үнэгүй"],
     ["USA Learns","https://www.usalearns.org/","Том хүнд зориулсан үнэгүй англи хэлний бүрэн курс (видео, дасгал).","Үнэгүй"],
     ["LearnEnglish Kids (British Council)","https://learnenglishkids.britishcouncil.org/","Хүүхдэд: тоглоом, дуу, үлгэр, ажлын хуудас.","Үнэгүй"],
     ["FSI англи бус хэлний курсууд","https://www.fsi-language-courses.org/","АНУ-ын дипломатчдын сургалтын материал. Хятад, солонгос хэлний бүрэн курс, дуу бичлэгтэй.","Нийтийн өмч"]],
 ko:[["한국어기초사전 (Солонгос хэлний үндсэн толь)","https://krdict.korean.go.kr/","Солонгосын Үндэсний хэлний хүрээлэнгийн толь. 50,000 үг, жишээ, дуу бичлэг, монгол орчуулгатай.","CC BY-SA 2.0 KR"],
     ["누리-세종학당 (Нури-Сэжун хүрээлэн)","https://nuri.iksi.or.kr/","Сэжун хүрээлэнгийн албан ёсны үнэгүй онлайн курс ба сурах бичиг (세종한국어 1–8).","Үнэгүй"],
     ["FSI Korean Basic Course","https://www.fsi-language-courses.org/fsi-korean-language-courses/","Бүрэн курс: ном (PDF) ба дуу бичлэг.","Нийтийн өмч"],
     ["TOPIK өмнөх оны шалгалт","https://www.topik.go.kr/","Албан ёсны сайтын «기출문제» хэсгээс өмнөх оны асуулт, хариу, сонсголын бичлэг.","Үнэгүй"],
     ["Wikibooks Korean","https://en.wikibooks.org/wiki/Korean","Хангыл ба анхан шатны дүрмийн нээлттэй сурах бичиг.","CC BY-SA"]],
 zh:[["FSI Standard Chinese","https://www.fsi-language-courses.org/fsi-standard-chinese-a-modular-approach/","Бүрэн курс: ном (PDF) ба дуу бичлэг, аялгуу, пиньинь.","Нийтийн өмч"],
     ["MDBG толь (CC-CEDICT)","https://www.mdbg.net/chinese/dictionary","Хятад-англи толь: пиньинь, зурлагын дараалал, жишээ.","CC BY-SA"],
     ["Chinese Grammar Wiki","https://resources.allsetlearning.com/chinese/grammar/","Хятад хэлний дүрмийг HSK түвшнээр нь тайлбарласан.","Үнэгүй"],
     ["HSK албан ёсны сайт","https://www.chinesetest.cn/","Жишээ шалгалт, үгсийн жагсаалт, бүртгэл.","Үнэгүй"],
     ["Wikibooks Chinese (Mandarin)","https://en.wikibooks.org/wiki/Chinese_(Mandarin)","Анхан шатны нээлттэй сурах бичиг.","CC BY-SA"]]};
function resources(m){var k=S.k,list=(RES[k]||[]).concat(RES.all);
  app.innerHTML='<button class="lg-bk" id="lgB">‹ '+e(m.name)+'</button><h2 class="lg-h">📚 Үнэгүй материал</h2><p class="lg-sub">Дэлхийд нээлттэй, үнэгүй түгээгддэг сурах бичиг, толь, үлгэр, курсууд. Интернэт хэрэгтэй.</p><div class="lg-yt">'+
  list.map(function(y,j){return '<button data-rs="'+j+'"><span style="font-size:1.8em">'+(j<(RES[k]||[]).length?m.flag:'🌍')+'</span><span><b>'+e(y[0])+'</b><small>'+e(y[2])+'</small><small style="display:block;opacity:.75;margin-top:4px">Лиценз: '+e(y[3])+'</small></span></button>'}).join("")+'</div>'+
  '<p class="lg-note">Аппын үгсийн сан нь олон улсын жагсаалтуудад тулгуурласан: англи хэлэнд New General Service List (2,800 үг), хятад хэлэнд HSK 1–4 (2025 оны стандарт), солонгос хэлэнд Үндэсний хэлний хүрээлэнгийн сурагчдад зориулсан үгсийн жагсаалт.</p><p class="lg-note">Ногоон 🗣️ товчтой үгийн бичлэгийг Wikimedia Commons-ийн сайн дурынхан уншсан (Dvortygirl, Vealhurl, CanonNi, Luilui6666, HappyMidnight, 호로조, CHK2605, Jouketou болон бусад; CC BY-SA, CC BY, CC0, нийтийн өмч). Үг бүрийн зохиогч, лицензийг lang/audio/CREDITS.txt файлд бичсэн.</p>';
  $1("lgB").onclick=up;$$("[data-rs]").forEach(function(b){b.onclick=function(){openOut(list[+b.dataset.rs][1])}})}

/* Бэлэн болсон түвшингүүд — шинэ багц нэмэх бүрт энд нэмнэ */
var READY={en:[1,2,3,4],ko:[1,2,3,4],zh:[1,2,3,4]};

var CSS=
".lg-h{margin:0 0 6px;font-size:1.6em}.lg-h3{margin:22px 0 10px;font-size:1.25em}.lg-sub{color:var(--soft);margin:0 0 18px}"+
".lg-list{display:grid;gap:12px;margin:0;padding:0;list-style:none}"+
".lg-btn{display:flex;align-items:center;gap:14px;width:100%;min-height:72px;padding:14px 18px;border:2px solid var(--line);border-radius:18px;background:var(--card);color:var(--ink);font:inherit;text-align:left;cursor:pointer}"+
".lg-btn b{display:block;font-size:1.15em}.lg-btn small{display:block;color:var(--soft);font-size:.9em;margin-top:2px}"+
".lg-flag{font-size:2.1em;line-height:1}.lg-num{flex:0 0 46px;height:46px;border-radius:50%;display:grid;place-items:center;background:var(--tint);font-weight:800;font-size:1.05em}"+
".lg-num.ok{background:#1f8a5b;color:#fff}.lg-gr{flex:1;min-width:0}.lg-pct{font-weight:800;color:var(--soft)}"+
".lg-bk{display:inline-flex;align-items:center;min-height:52px;padding:0 16px;border-radius:14px;background:var(--tint);border:0;color:var(--ink);font:inherit;font-weight:700;margin:0 0 16px;cursor:pointer}"+
".lg-tip{background:var(--tint);border-radius:16px;padding:14px 16px;margin:0 0 16px;line-height:1.55}.lg-tip p{margin:0 0 6px}.lg-tip p:last-child{margin:0}"+
".lg-tabs{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:0 0 16px}.lg-tabs button{min-height:54px;border-radius:14px;border:2px solid var(--line);background:var(--card);color:var(--ink);font:inherit;font-weight:700;cursor:pointer}"+
".lg-tabs button[aria-pressed=true]{background:var(--deep);color:#fff;border-color:var(--deep)}"+
".lg-row{display:flex;gap:12px;align-items:center;background:var(--card);border:2px solid var(--line);border-radius:16px;padding:12px 14px;margin:0 0 10px;cursor:pointer}"+
".lg-row .lg-gr>div{line-height:1.35}.lg-f{font-size:1.4em;font-weight:800;overflow-wrap:anywhere}.lg-f.lg-long{font-size:1.12em}"+
".lg-r{color:var(--soft);font-size:.9em;font-style:italic}.lg-p{font-size:1em}.lg-p span{color:var(--soft)}"+
".lg-m{font-size:1.08em;font-weight:700;color:var(--deep);margin-top:2px}@media (prefers-color-scheme:dark){.lg-m{color:var(--spring)}}"+
".lg-ref{color:var(--coral);font-weight:700}.lg-spk{flex:0 0 auto;min-width:34px;padding:0 8px;box-sizing:border-box;height:34px;border-radius:17px;font-size:.85em;display:grid;place-items:center;background:var(--tint);font-weight:800}"+
".lg-ic{flex:0 0 48px;height:48px;border-radius:50%;border:0;background:var(--deep);color:#fff;font-size:1.2em;cursor:pointer}.lg-ic.lg-hu{background:#1f8a5b}"+
".lg-hide .lg-m,.lg-hide .lg-ref{filter:blur(7px)}"+
".lg-act{display:grid;gap:10px;margin:18px 0}.lg-act button,.lg-opt,.lg-say button{min-height:56px;border-radius:14px;border:0;font:inherit;font-weight:700;cursor:pointer}"+
".lg-act button{padding:0 18px;background:var(--coral);color:#fff;font-size:1.1em}.lg-act button.lg-2{background:var(--tint);color:var(--ink)}"+
".lg-ex{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 10px}.lg-ex button{min-height:84px;border-radius:16px;border:2px solid var(--line);background:var(--card);color:var(--ink);font:inherit;font-weight:700;cursor:pointer;line-height:1.3}"+
".lg-ex button small{display:block;font-weight:600;color:var(--soft);font-size:.85em}"+
".lg-say{display:flex;gap:10px;margin-top:12px;flex-wrap:wrap;justify-content:center}.lg-say button{padding:0 18px;background:var(--deep);color:#fff}.lg-say button.lg-slow{background:var(--tint);color:var(--ink)}"+
".lg-q{background:var(--card);border:2px solid var(--line);border-radius:18px;padding:20px 18px;margin:0 0 14px;text-align:center}"+
".lg-q .lg-f{font-size:1.8em}.lg-q .lg-f.lg-long{font-size:1.25em}.lg-ask{color:var(--soft);margin-bottom:8px}.lg-big{font-size:3.2em;margin:6px 0}"+
".lg-opts{display:grid;gap:10px}.lg-opt{width:100%;padding:12px 16px;background:var(--card);color:var(--ink);border:2px solid var(--line)!important;text-align:left;font-size:1.08em;line-height:1.4}"+
".lg-opt.ok{background:#1f8a5b;color:#fff;border-color:#1f8a5b!important}.lg-opt.bad{background:var(--coral);color:#fff;border-color:var(--coral)!important}"+
".lg-ans{min-height:64px;border:2px dashed var(--line);border-radius:14px;padding:10px;margin:0 0 12px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;font-size:1.3em}"+
".lg-tiles{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:0 0 12px}.lg-tile{min-width:52px;min-height:52px;padding:0 12px;border-radius:12px;border:2px solid var(--line);background:var(--card);color:var(--ink);font:inherit;font-size:1.25em;font-weight:700;cursor:pointer}"+
".lg-tile[disabled]{opacity:.25}.lg-in{width:100%;min-height:58px;border-radius:14px;border:2px solid var(--line);background:var(--card);color:var(--ink);font:inherit;font-size:1.3em;padding:0 14px;box-sizing:border-box;margin:0 0 12px}"+
".lg-fb{margin:14px 0 0;font-size:1.12em;font-weight:800;text-align:center;line-height:1.45}.lg-bar{height:10px;border-radius:6px;background:var(--tint);overflow:hidden;margin:0 0 14px}.lg-bar i{display:block;height:100%;background:#1f8a5b}"+
".lg-img{flex:0 0 58px;font-size:2.4em;text-align:center;line-height:1}.lg-oi{font-size:1.5em;margin-right:10px;vertical-align:middle}"+
".lg-pres{position:fixed;inset:0;z-index:9999;background:#0b3d47;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:20px;box-sizing:border-box}"+
".lg-pres .pi{font-size:min(28vw,26vh);line-height:1.1}.lg-pres .pf{font-size:min(11vw,10vh);font-weight:800;margin:10px 0;overflow-wrap:anywhere}.lg-pres .pf.lg-long{font-size:min(6.5vw,6vh)}"+
".lg-pres .pp{font-size:min(5.5vw,4.5vh);opacity:.85}.lg-pres .pm{font-size:min(7vw,6vh);font-weight:700;color:#7fd6d6;margin-top:12px;min-height:1.3em;cursor:pointer}"+
".lg-pres .pn{position:absolute;bottom:16px;left:0;right:0;display:flex;gap:10px;justify-content:center}.lg-pres .pn button{min-width:70px;min-height:60px;border-radius:14px;border:0;font:inherit;font-size:1.2em;font-weight:800;background:rgba(255,255,255,.15);color:#fff;cursor:pointer}"+
".lg-pres .pc{position:absolute;top:14px;left:16px;opacity:.7}.lg-pres .px{position:absolute;top:10px;right:12px;width:56px;height:56px;border-radius:50%;border:0;background:rgba(255,255,255,.15);color:#fff;font-size:1.5em;cursor:pointer}"+
".lg-story{background:var(--card);border:2px solid var(--line);border-radius:18px;padding:14px;margin:0 0 16px}.lg-st{display:flex;align-items:center;gap:10px;font-size:1.2em}"+
".lg-yt{display:grid;gap:8px;margin:0 0 18px}.lg-yt button{display:flex;gap:12px;align-items:center;text-align:left;min-height:60px;padding:10px 14px;border-radius:14px;border:2px solid var(--line);background:var(--card);color:var(--ink);font:inherit;cursor:pointer}.lg-yt b{display:block}.lg-yt small{color:var(--soft)}"+
".lg-match{display:grid;grid-template-columns:1fr 1fr;gap:10px}.lg-match>div{display:grid;gap:10px;align-content:start}.lg-match .lg-opt{min-height:64px;text-align:center;padding:8px}.lg-match .lg-opt[disabled]{opacity:.55}"+
".lg-cv{display:block;width:100%;max-width:340px;aspect-ratio:1;margin:12px auto 0;border:2px solid var(--line);border-radius:16px;background:var(--card);touch-action:none}.lg-hwc{font-size:3.4em;font-weight:800;line-height:1.1}"+
".lg-goal{display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px;background:var(--card);border:2px solid var(--line);border-radius:16px;padding:12px 16px;margin:0 0 14px;font-size:1.05em}"+
".lg-c{text-align:center}.lg-note{color:var(--soft);font-size:.9em;margin-top:18px;line-height:1.5}";
if(!document.getElementById("lgCss")){var st=document.createElement("style");st.id="lgCss";st.textContent=CSS;document.head.appendChild(st)}

var app=document.getElementById("lgApp");
var e=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
var $$=function(q){return app.querySelectorAll(q)},$1=function(id){return document.getElementById(id)};

// ---- өгөгдөл ----
var DATA={},WAIT={};
window.LANG_CB=function(k,v,d){var id=k+"/"+v;d.lessons.forEach(function(L){L.w=L.w||[];L.d=L.d||[];L.g=L.g||[]});DATA[id]=d;var w=WAIT[id]||[];WAIT[id]=null;w.forEach(function(f){f(d)})};
function load(k,v,cb){var id=k+"/"+v;if(DATA[id])return cb(DATA[id]);if(WAIT[id]){WAIT[id].push(cb);return}WAIT[id]=[cb];
  var s=document.createElement("script");s.src="lang/"+id+".js";
  s.onerror=function(){WAIT[id]=null;app.innerHTML='<button class="lg-bk" id="lgB">‹ Буцах</button><p class="lg-tip">Хичээл ачаалж чадсангүй. Аппаа хаагаад дахин нээнэ үү.</p>';$1("lgB").onclick=up};
  document.head.appendChild(s)}

// ---- явц ----
var P={};try{P=JSON.parse(localStorage.getItem("elimLang2")||"{}")||{}}catch(x){P={}}
function save(){try{localStorage.setItem("elimLang2",JSON.stringify(P))}catch(x){}}
function prog(k,v,i){P[k]=P[k]||{};var id=v+"-"+i;return P[k][id]=P[k][id]||{b:0,x:{}}}
function got(k,v,i){return ((P[k]||{})[v+"-"+i])||null}
function done(k,v){var n=0,o=P[k]||{};for(var i in o)if(o[i].b>=70&&(!v||i.indexOf(v+"-")===0))n++;return n}

// ---- дуу ----
var curVoice="en-US",curName="",queue=[];
function voiceFor(lang){var ss=window.speechSynthesis;if(!ss)return null;var vs=ss.getVoices()||[],l=lang.toLowerCase(),p=l.slice(0,2);
  var ex=vs.filter(function(v){return String(v.lang).replace("_","-").toLowerCase()===l});
  var pre=ex.length?ex:vs.filter(function(v){return String(v.lang).toLowerCase().indexOf(p)===0});
  return pre.filter(function(v){return /google|natural|online/i.test(v.name)})[0]||pre[0]||null}
if(window.speechSynthesis&&speechSynthesis.getVoices)speechSynthesis.getVoices();
function clean(t){return String(t).replace(/\.\.\.|…/g,", ").replace(/[«»]/g,"")}
/* Бодит хүний бичлэг: lang/audio/<хэл>.js → LANG_AU(хэл,{үг:файл}). Бичлэггүй бол утасны дуу хоолой (TTS). */
var AU={},auNow=null;
window.LANG_AU=function(k,m){AU[k]=m};
function loadAu(k,cb){if(AU[k])return cb();var s=document.createElement("script");s.src="lang/audio/"+k+".js";s.onload=function(){cb()};s.onerror=function(){AU[k]={};cb()};document.head.appendChild(s)}
function auFile(t){var m=AU[curVoice.slice(0,2)];return m&&Object.prototype.hasOwnProperty.call(m,t)?"lang/audio/"+curVoice.slice(0,2)+"/"+m[t]+".mp3":null}
function speak(t,slow,onend){var f=auFile(t);if(auNow){auNow.pause();auNow=null}
  if(f){if(window.Native&&Native.stopSpeak)try{Native.stopSpeak()}catch(x){}if(window.speechSynthesis)try{speechSynthesis.cancel()}catch(x){}
    var a=new Audio(f),failed=false,tts=function(){if(failed||auNow!==a)return;failed=true;auNow=null;say(t,slow,onend)};auNow=a;a.playbackRate=a.defaultPlaybackRate=slow?0.7:1;a.onerror=tts;
    a.onended=function(){if(onend&&auNow===a)setTimeout(onend,350)};var p=a.play();if(p&&p.catch)p.catch(function(x){if(x&&x.name!=="AbortError")tts()});return}
  say(t,slow,onend)}
function say(t,slow,onend){t=clean(t);
  if(window.Native&&Native.speak){try{Native.speak(t,curVoice,slow?"0.5":"0.85");if(onend)setTimeout(onend,600+t.length*(curVoice==="en-US"?75:190));return}catch(x){}}
  var ss=window.speechSynthesis;if(!ss||!window.SpeechSynthesisUtterance){noVoice();return}
  ss.cancel();var u=new SpeechSynthesisUtterance(t);u.lang=curVoice;var v=voiceFor(curVoice);
  if(v)u.voice=v;else if((ss.getVoices()||[]).length)noVoice();
  u.rate=slow?0.55:0.9;if(onend)u.onend=function(){setTimeout(onend,350)};ss.speak(u)}
function stopSpeak(){queue=[];if(auNow){auNow.pause();auNow=null}if(window.Native&&Native.stopSpeak)try{Native.stopSpeak()}catch(x){}if(window.speechSynthesis)try{speechSynthesis.cancel()}catch(x){}}
function playAll(list){queue=list.slice();(function nx(){if(!queue.length)return;var t=queue.shift();speak(t,false,nx)})()}
function noVoice(){var h=$1("lgHint");if(h){h.hidden=false;h.textContent="Энэ төхөөрөмжид "+curName+"ний дуу хоолой суугаагүй байж магадгүй. Утасны Тохиргоо → «Текстээс яриа» (Text-to-speech) → Google хэлний өгөгдлөөс "+curName+"ийг татаж аваарай."}}
window.onSpeakFail=noVoice;

// ---- хуудас солих (Android «буцах» товчтой ажиллана: нэг нэмэлт history мөр) ----
var S={},armed=false,Q=null;
function parent(n){return n.rv||n.res?{k:n.k}:n.x?{k:n.k,v:n.v,l:n.l,t:"e"}:n.l!=null?{k:n.k,v:n.v}:n.v?{k:n.k}:{}}
function arm(){if(armed)return;try{history.pushState({lgA:1},"",location.hash||"#lang");armed=true}catch(x){}}
function go(n){S=n;Q=null;arm();draw()}
function up(){S=parent(S);Q=null;if(!S.k&&armed){armed=false;history.back();return}draw()}
addEventListener("popstate",function(ev){if(location.hash!=="#lang")return;
  if(ev.state&&ev.state.lgA){armed=true;return}
  armed=false;Q=null;if(S.k){S=parent(S);if(S.k)arm()}draw()});
window.renderLang=function(){if(S.k&&history.state&&history.state.lgA)return;S={};Q=null;armed=!!(history.state&&history.state.lgA);draw()};

function draw(){stopSpeak();var pz=document.getElementById("lgPres");if(pz)pz.remove();var hb=document.querySelector("#v-lang .back");if(hb)hb.style.display=S.k?"none":"";
  scrollTo(0,0);
  if(S.gd)return guide();
  if(!S.k)return home();
  var m=META[S.k];curVoice=m.voice;curName=m.name;
  if(S.res)return resources(m);
  if(!S.v&&!S.rv)return levels(m);
  if(S.rv)return review();
  loadAu(S.k,function(){load(S.k,S.v,function(d){if(S.x)return exercise(d);if(S.l!=null)return lesson(d);lessons(d)})})}

function home(){
  app.innerHTML='<h2 class="lg-h">Хэл сурах</h2><p class="lg-sub">Англи, солонгос, хятад хэлийг эхнээс нь, багшгүйгээр сурна. Хичээл бүрт цээжлэх үг, харилцан яриа, дүрэм, сонсох · унших · бичих · ярих дасгал бий.</p><ul class="lg-list">'+
  ORDER.map(function(k){var m=META[k],n=done(k);return '<li><button class="lg-btn" data-k="'+k+'"><span class="lg-flag">'+m.flag+'</span><span class="lg-gr"><b>'+m.name+'</b><small>'+m.native+(n?' · ✓ '+n+' хичээл дууссан':' · 4 түвшин')+'</small></span><span class="lg-pct">›</span></button></li>'}).join("")+
  '</ul><p class="lg-note">Таны явц энэ утсан дээр хадгалагдана.</p>';
  var last=P._last,top='<div class="lg-act" style="margin-top:0"><button id="lgGd">🧭 Яаж сурах вэ? (Эхлээд үүнийг уншаарай)</button>'+
   (last&&META[last.k]?'<button class="lg-2" id="lgCt">▶ Үргэлжлүүлэх: '+META[last.k].flag+' '+e(META[last.k].name)+' · '+e(LEVELS[last.v-1][1])+' · '+(last.l+1)+'-р хичээл</button>':'')+'</div>';
  var g=gst();top='<div class="lg-goal"><span>🔥 <b>'+g.n+'</b> өдөр дараалан</span><span>⭐ Өнөөдөр <b>'+g.xp+'</b> / '+GOAL+'</span><div class="lg-bar" style="margin:8px 0 0;flex-basis:100%"><i style="width:'+Math.min(100,Math.round(g.xp/GOAL*100))+'%"></i></div></div>'+top;
  app.querySelector(".lg-list").insertAdjacentHTML("beforebegin",top);
  $1("lgGd").onclick=function(){go({gd:1})};
  var ct=$1("lgCt");if(ct)ct.onclick=function(){go({k:last.k,v:last.v,l:last.l})};
  $$("[data-k]").forEach(function(b){b.onclick=function(){go({k:b.dataset.k})}})}

/* Бие даан сурах заавар — юу ч мэдэхгүй хүнд */
function guide(){
  var G=[
   ["1","Хэлээ сонго","Англи, солонгос, хятад гурвын нэгийг сонго. Эхлээд нэг хэл дээр төвлөр. Нэг дор олон хэл сурвал андуурна."],
   ["2","Анхан шатны 1-р хичээлээс эхэл","Солонгос, хятад хэлэнд эхний хичээлүүд нь үсэг, аялгуу. Тэднийг алгасаж болохгүй. Англи хэлэнд цагаан толгойноос эхэлнэ."],
   ["3","Хичээл бүрийг алхам алхмаар үз","📘 Үгс → 💬 Харилцан яриа → 📝 Дүрэм → 📚 Хамт уншъя → ✍ Дасгал. Хичээлийн дээд хэсэгт «Одоо юу хийх вэ?» гэж бичсэн байгаа. Доод талын «Дараагийн алхам ›» товчийг дараад л яв."],
   ["4","Сонсоод чанга давт","Үг, өгүүлбэр бүрийг 🔊 дарж сонсоод 3 удаа чанга давтаарай. 🐢 товч удаан уншина. Кирилл дуудлага бол ойролцоо туслах. Жинхэнэ дуудлагыг сонсож сур."],
   ["5","Өөрийгөө шалга","«🙈 Утгыг нууж» товчоор утгыг нуугаад санаж байгаа эсэхээ шалга. Дасгалуудыг хий: сонсох, унших, хос тааруулах, бичих, сонсоод бичих, ярих. Ярих дасгалд 🎤 дарж хэлбэл утас таны дуудлагыг шалгана. Солонгос, хятад үсгийг «✏️ Гараар бичих» дасгалаар хуруугаараа зурж сур."],
   ["6","Шалгалтаа өг","Хичээлийн шалгалтад 70%-иас дээш авбал хичээл дуусна (✓). Бага авбал дахин давтаад өг. Яарах хэрэггүй."],
   ["7","Өдөр бүр бага багаар","Өдөрт 20–30 минут. Нэг хичээлийг 2–3 өдөр үзэж болно. Долоо хоногт 2–3 хичээл. Өдөр бүр эхлээд «🔁 Өнөөдрийн давталт» хий: мартах гэж буй үгсийг тань апп өөрөө сонгож асууна. Буруу хариулсан үгс «❌ Алдаагаа засах» хэсэгт цуглана. Өдрийн зорилго 20 ⭐, өдөр алгасахгүй бол 🔥 нэмэгдэнэ."],
   ["8","Ярих хүн ол","Гэр бүл, найзтайгаа харилцан яриаг дүр бүрээр нь тогло. Хэл мэддэг хүн, гадаад зочинтой айлгүй ярь. Алдаа гаргах нь сурч байгаагийн тэмдэг."],
   ["9","Хүүхдүүдэд заах бол","«📺 Ангид үзүүлэх» товчоор үгийг том дэлгэцэнд нэг нэгээр харуул. «Хамт уншъя» үлгэрийг хамт чанга унш. Шат бүрийн «▶ YouTube» хэсэгт хүүхдийн дуу, хүүхэлдэй бий."],
   ["10","Нэмэлт үгс ба үнэгүй материал","Шат бүрийн доод хэсэгт «📗 Нэмэлт үгсийн сан» бий: олон улсын түгээмэл үгсийн жагсаалтаас нэмсэн үгс. Үндсэн хичээлтэйгээ зэрэгцүүлэн өдөрт нэгийг үз. Хэлний хуудасны «📚 Үнэгүй материал» хэсэгт толь, сурах бичиг, хүүхдийн үлгэрийн ном бий."],
   ["11","Хүний дуу ба утасны дуу","Ногоон 🗣️ товчтой үг бол бодит хүний уншсан бичлэг. Хөх 🔊 товчтой нь утасны дуу хоолой. Бичлэгүүд Wikimedia Commons-ийн сайн дурынхных (CC BY-SA ба нээлттэй лиценз)."],
   ["12","Дуу гарахгүй бол","Утасны Тохиргоо → «Текстээс яриа» (Text-to-speech) → Google хэлний өгөгдлөөс англи, солонгос, хятад дуу хоолойг татаж аваарай. Интернэт нэг удаа хэрэгтэй."]];
  var lv=LEVELS.map(function(L){return '<p><b>'+L[0]+'. '+e(L[1])+'</b> — '+e(L[2].replace("{exam}","IELTS/TOEIC, TOPIK, HSK"))+'</p>'}).join("");
  app.innerHTML='<button class="lg-bk" id="lgB">‹ Хэл сурах</button><h2 class="lg-h">🧭 Яаж сурах вэ?</h2><p class="lg-sub">Багшгүйгээр, хэл огт мэдэхгүй хүн ч эндээс өөрөө сурч болно. Доорх дарааллыг дагаарай.</p>'+
   G.map(function(g){return '<div class="lg-story"><div class="lg-st"><span class="lg-num">'+g[0]+'</span><b>'+e(g[1])+'</b></div><p style="margin:10px 0 0;line-height:1.6">'+e(g[2])+'</p></div>'}).join("")+
   '<h3 class="lg-h3">🪜 4 шат</h3><div class="lg-tip">'+lv+'<p>Анхан шатыг дуусгавал энгийн яриа ойлгоно. Дунд шатыг дуусгавал өдөр тутмын ихэнх яриа хийнэ. Ахисан шат дуусвал орчуулга, хэлмэрчлэл хийж эхэлнэ.</p></div>'+
   '<div class="lg-act"><button id="lgGo">Ойлголоо, хэлээ сонгоё ›</button></div>';
  $1("lgB").onclick=up;$1("lgGo").onclick=function(){S={};draw()}}

function rvPanel(k){var d=dueIds(k).length,m=dueIds(k,1).length,all=Object.keys((P._r||{})[k]||{}).length;
  if(!all)return '<p class="lg-note" style="margin:0 0 14px">🔁 Хичээл хийх тусам давтах үгс энд цугларч, мартахаас өмнө тань дахин асууна.</p>';
  return '<div class="lg-act" style="margin-top:0"><button id="lgRv"'+(d?'':' class="lg-2"')+'>🔁 Өнөөдрийн давталт · '+(d?d+' үг':'дууссан ✓')+'</button>'+(m?'<button class="lg-2" id="lgMs">❌ Алдаагаа засах · '+m+' үг</button>':'')+'</div><p class="lg-note" style="margin:-8px 0 14px">Нийт '+all+' үг цээжилж байна. Өдөр бүр давталтаа эхэлж хийгээрэй.</p>'}
function levels(m){var k=S.k;
  app.innerHTML='<button class="lg-bk" id="lgB">‹ Бүх хэл</button><h2 class="lg-h">'+m.flag+' '+e(m.name)+'</h2><p class="lg-tip">'+e(m.intro)+'</p>'+rvPanel(k)+'<ul class="lg-list">'+
  LEVELS.map(function(L){var ok=READY[k].indexOf(L[0])>=0,n=done(k,L[0]);return '<li><button class="lg-btn" data-v="'+L[0]+'"'+(ok?'':' style="opacity:.55"')+'><span class="lg-num'+(n>=20?' ok':'')+'">'+L[0]+'</span><span class="lg-gr"><b>'+e(L[1])+'</b><small>'+e(L[2].replace("{exam}",m.exam))+(ok?(n?' · ✓ '+n+' хичээл':''):' · Удахгүй нэмэгдэнэ')+'</small></span><span class="lg-pct">›</span></button></li>'}).join("")+'</ul><div class="lg-act"><button class="lg-2" id="lgRs">📚 Үнэгүй материал: толь, сурах бичиг, үлгэрийн ном</button></div>';
  $1("lgB").onclick=up;
  $1("lgRs").onclick=function(){go({k:k,res:1})};
  var rv=$1("lgRv");if(rv)rv.onclick=function(){go({k:k,rv:"due"})};var ms=$1("lgMs");if(ms)ms.onclick=function(){go({k:k,rv:"mis"})};
  $$("[data-v]").forEach(function(b){b.onclick=function(){var v=+b.dataset.v;if(READY[k].indexOf(v)<0){b.querySelector("small").textContent="Энэ түвшний хичээлүүд удахгүй нэмэгдэнэ.";return}go({k:k,v:v})}})}

function isX(L){return /үндсэн үгс/i.test(L.t)}
function lessons(d){var k=S.k,v=S.v,LV=LEVELS[v-1],m=META[k],nw=0,nx=0,ft=firstTodo(k,v,d);d.lessons.forEach(function(L){nw+=L.w.length;if(isX(L))nx++});
  function li(L,i){var p=got(k,v,i),b=p?p.b:0,nxt=i===ft;return '<li><button class="lg-btn" data-i="'+i+'"'+(nxt?' style="border-color:var(--coral)"':'')+'><span class="lg-num'+(b>=70?' ok':'')+'">'+(b>=70?'✓':(i+1))+'</span><span class="lg-gr"><b>'+e(L.t)+'</b><small>'+(nxt?'👉 Одоо үзэх хичээл · ':'')+L.w.length+' үг'+(L.d.length?' · яриа':'')+(L.s?' · үлгэр':'')+(p&&p.b?' · шалгалт '+b+'%':'')+'</small></span><span class="lg-pct">›</span></button></li>'}
  var main=[],ext=[];d.lessons.forEach(function(L,i){(isX(L)?ext:main).push(li(L,i))});
  app.innerHTML='<button class="lg-bk" id="lgB">‹ '+e(m.name)+'</button><h2 class="lg-h">'+m.flag+' '+e(LV[1])+'</h2><p class="lg-sub">'+(d.lessons.length-nx)+' хичээл'+(nx?' + '+nx+' үгсийн сан':'')+' · '+nw+' үг · ✓ '+done(k,v)+' дууссан</p><ul class="lg-list">'+main.join("")+'</ul>'+
   (ext.length?'<h3 class="lg-h3">📗 Нэмэлт үгсийн сан</h3><p class="lg-note" style="margin-top:0">Олон улсын түгээмэл үгсийн жагсаалтаас ('+({en:"New General Service List",ko:"Солонгосын Үндэсний хэлний хүрээлэн",zh:"HSK албан ёсны жагсаалт"})[k]+') нэмсэн үгс. Дээрх хичээлүүдтэй зэрэгцүүлэн өдөрт нэгийг үзээд, «🔁 Өнөөдрийн давталт»-аар давтаарай.</p><ul class="lg-list lg-xl">'+ext.join("")+'</ul>':'');
  var ys=(YT[k]||{})[v]||[];if(ys.length){var yh='<h3 class="lg-h3">▶ YouTube, видео хичээл</h3><div class="lg-yt">'+ys.map(function(y,j){return '<button data-yt="'+j+'"><span style="font-size:1.8em">▶️</span><span><b>'+e(y[0])+'</b><small>'+e(y[2])+'</small></span></button>'}).join("")+'</div><p class="lg-note" style="margin-top:0">Интернэт хэрэгтэй. Хүүхдүүд эцэг эх, багштайгаа хамт үзээрэй.</p>';app.querySelector(".lg-list").insertAdjacentHTML("beforebegin",yh+'<h3 class="lg-h3">📘 Хичээлүүд</h3>');
    $$("[data-yt]").forEach(function(b){b.onclick=function(){openOut(ys[+b.dataset.yt][1])}})}
  $1("lgB").onclick=up;
  $$("[data-i]").forEach(function(b){b.onclick=function(){go({k:k,v:v,l:+b.dataset.i})}})}

function firstTodo(k,v,d){for(var i=0;i<d.lessons.length;i++){if(isX(d.lessons[i]))continue;var p=got(k,v,i);if(!p||p.b<70)return i}for(i=0;i<d.lessons.length;i++){var q=got(k,v,i);if(!q||q.b<70)return i}return -1}
function isLong(t){return String(t).length>(S.k==="en"?28:12)}
function row(it,j,kind){var long=isLong(it[0]);return '<div class="lg-row" data-'+kind+'="'+j+'">'+(kind==="dl"?'<span class="lg-spk">'+e(it.spk)+'</span>':'')+(it[5]?'<span class="lg-img">'+it[5]+'</span>':'')+'<div class="lg-gr"><div class="lg-f'+(long?' lg-long':'')+'" lang="'+META[S.k].voice+'">'+e(it[0])+'</div>'+(it[1]?'<div class="lg-r">'+e(it[1])+'</div>':'')+
  '<div class="lg-p"><span>Дуудлага:</span> '+e(it[2])+'</div><div class="lg-m">'+e(it[3])+'</div>'+(it[4]?'<div class="lg-ref">'+e(it[4])+'</div>':'')+'</div><button class="lg-ic'+(auFile(it[0])?' lg-hu" aria-label="Хүний дуу сонсох" title="Хүний дуу">🗣️':'" aria-label="Сонсох">🔊')+'</button></div>'}
function qOrder(q){var a=[];for(var i=1;i<q.length;i++)a.push(i);return shuf(a)}
function dl(L){return L.d.map(function(x){var o=[x[1],x[2],x[3],x[4]];o.spk=x[0];return o})}

function lesson(d){var k=S.k,v=S.v,i=S.l,L=d.lessons[i];if(!L){S={k:k,v:v};return draw()}
  var tab=S.t||"w",hide=!!S.h,p=prog(k,v,i);p.s=1;P._last={k:k,v:v,l:i};save();var x=p.x||{},D=dl(L);
  var tabs=[["w","📘 Үгс ("+L.w.length+")"],["d","💬 Харилцан яриа"],["g","📝 Дүрэм"],["s","📚 Хамт уншъя"],["e","✍ Дасгал"]].filter(function(t){return t[0]!=="d"||D.length}).filter(function(t){return t[0]!=="g"||L.g.length}).filter(function(t){return t[0]!=="s"||(L.s&&L.s.length)});
  var body="";
  if(tab==="w")body='<div id="lgItems"'+(hide?' class="lg-hide"':'')+'>'+L.w.map(function(it,j){return row(it,j,"wi")}).join("")+'</div><div class="lg-act"><button class="lg-2" id="lgH">'+(hide?'👁 Утгыг харуулах':'🙈 Утгыг нууж өөрийгөө шалгах')+'</button><button class="lg-2" id="lgPr">📺 Ангид үзүүлэх (том дэлгэц)</button></div>';
  if(tab==="d")body='<div class="lg-act"><button id="lgPA">▶ Яриаг бүхэлд нь сонсох</button></div><div id="lgItems"'+(hide?' class="lg-hide"':'')+'>'+D.map(function(it,j){return row(it,j,"dl")}).join("")+'</div><div class="lg-act"><button class="lg-2" id="lgH">'+(hide?'👁 Утгыг харуулах':'🙈 Утгыг нууж өөрийгөө шалгах')+'</button></div>';
  if(tab==="s")body=(L.s||[]).map(function(st,si){return '<div class="lg-story"><div class="lg-st"><span class="lg-img">'+e(st.i)+'</span><b>'+e(st.t)+'</b></div>'+
    '<div class="lg-say"><button data-sa="'+si+'">▶ Бүгдийг сонсох</button><button class="lg-slow" data-sz="'+si+'">🐢 Удаан</button><button class="lg-slow" data-sp="'+si+'">📺 Ангид</button></div>'+
    '<div'+(hide?' class="lg-hide"':'')+' style="margin-top:12px">'+st.l.map(function(it,j){return row(it,si+'-'+j,"sl")}).join("")+'</div>'+
    (st.q&&st.q.length?'<h3 class="lg-h3">❓ Ойлгосон уу?</h3>'+st.q.map(function(q,qi){var o=qOrder(q);return '<div class="lg-q" style="text-align:left"><div style="font-weight:700;margin-bottom:10px">'+(qi+1)+'. '+e(q[0])+'</div><div class="lg-opts">'+o.map(function(a){return '<button class="lg-opt" data-qa="'+(a===1?1:0)+'">'+e(q[a])+'</button>'}).join("")+'</div></div>'}).join(""):'')+'</div>'}).join("")+
    '<div class="lg-act"><button class="lg-2" id="lgH">'+(hide?'👁 Утгыг харуулах':'🙈 Утгыг нууж өөрийгөө шалгах')+'</button></div><p class="lg-note">Өгүүлбэр бүрийг дарж сонсоорой. Эхлээд утгыг нь харж уншаад, дараа нь нууж дахин уншаарай. Хүүхдүүдтэй хамт чанга дуудаж уншаарай.</p>';
  if(tab==="g")body='<div class="lg-tip">'+L.g.map(function(g){return '<p>'+e(g)+'</p>'}).join("")+'</div>';
  if(tab==="e"){var ex=[["l","🎧 Сонсох","Дуу сонсоод утгыг ол"],["r","📖 Унших","Уншаад утгыг ол"],["m","🧩 Хос тааруулах","Үг ба утгыг холбо"],["wr","✍ Бичих","Монгол утгаар нь бич"],["lw","🎧✍ Сонсоод бичих","Сонссоноо угсар"],["s","🗣 Ярих",canListen()?"🎤 Микрофоноор шалгана":"Сонсоод чанга давт"]];if(k!=="en")ex.push(["hw","✏️ Гараар бичих","Үсгийг хуруугаар зур"]);
    body='<div class="lg-ex">'+ex.map(function(z){var s=x[z[0]];return '<button data-x="'+z[0]+'">'+z[1]+'<small>'+z[2]+(s!=null?' · '+(z[0]==="s"||z[0]==="hw"?'✓':s+'%'):'')+'</small></button>'}).join("")+'</div>'+
    '<div class="lg-act"><button id="lgT">✎ Хичээлийн шалгалт'+(p.b?' ('+p.b+'%)':'')+'</button></div><p class="lg-note">Шалгалтад 70%-иас дээш авбал хичээл дууссанд тооцогдоно. Дасгалуудыг хэдэн ч удаа давтаж болно.</p>'}
  app.innerHTML='<button class="lg-bk" id="lgB">‹ '+e(LEVELS[v-1][1])+'</button><h2 class="lg-h">'+(i+1)+'. '+e(L.t)+'</h2>'+
   '<div class="lg-tabs">'+tabs.map(function(t){return '<button data-t="'+t[0]+'" aria-pressed="'+(t[0]===tab)+'">'+t[1]+'</button>'}).join("")+'</div>'+
   '<p class="lg-tip" id="lgHint" hidden></p>'+stepTip(tab,tabs)+body+
   (nextTab(tab,tabs)?'<div class="lg-act"><button id="lgNS">Дараагийн алхам: '+nextTab(tab,tabs)[1]+' ›</button></div>':'')+
   (i+1<d.lessons.length?'<div class="lg-act"><button class="lg-2" id="lgN">Дараагийн хичээл ›</button></div>':'')+
   '<p class="lg-note">Кирилл дуудлага ойролцоо. Жинхэнэ дуудлагыг 🔊 товчоор сонсоорой.</p>';
  $1("lgB").onclick=up;
  $$("[data-t]").forEach(function(b){b.onclick=function(){S.t=b.dataset.t;draw()}});
  $$("[data-wi]").forEach(function(b){b.onclick=function(){speak(L.w[+b.dataset.wi][0])}});
  $$("[data-dl]").forEach(function(b){b.onclick=function(){speak(D[+b.dataset.dl][0])}});
  var h=$1("lgH");if(h)h.onclick=function(){S.h=!hide;draw()};
  var pr=$1("lgPr");if(pr)pr.onclick=function(){present(L.w,0)};
  $$("[data-sl]").forEach(function(b){b.onclick=function(){var z=b.dataset.sl.split("-");speak(L.s[+z[0]].l[+z[1]][0])}});
  $$("[data-sa]").forEach(function(b){b.onclick=function(){playAll(L.s[+b.dataset.sa].l.map(function(z){return z[0]}))}});
  $$("[data-sz]").forEach(function(b){b.onclick=function(){queue=L.s[+b.dataset.sz].l.map(function(z){return z[0]});(function nx(){if(!queue.length)return;speak(queue.shift(),true,nx)})()}});
  $$("[data-sp]").forEach(function(b){b.onclick=function(){present(L.s[+b.dataset.sp].l,0)}});
  $$("[data-qa]").forEach(function(b){b.onclick=function(){var box=b.parentNode;if(box.dataset.done)return;box.dataset.done=1;
    box.querySelectorAll("[data-qa]").forEach(function(x){if(x.dataset.qa==="1")x.classList.add("ok")});if(b.dataset.qa!=="1")b.classList.add("bad")}});
  var pa=$1("lgPA");if(pa)pa.onclick=function(){playAll(D.map(function(z){return z[0]}))};
  $$("[data-x]").forEach(function(b){b.onclick=function(){go({k:k,v:v,l:i,x:b.dataset.x})}});
  var t=$1("lgT");if(t)t.onclick=function(){go({k:k,v:v,l:i,x:"t"})};
  var ns=$1("lgNS");if(ns)ns.onclick=function(){S.t=nextTab(tab,tabs)[0];S.h=false;draw()};
  var nx=$1("lgN");if(nx)nx.onclick=function(){S={k:k,v:v,l:i+1};draw()}}

var STEP={w:"Үг бүрийн 🔊 товчийг дарж сонсоод 3 удаа чанга давт. Том үсгээр бичсэн нь тухайн хэлээр, «Дуудлага» нь кирилл үсгээр, доод мөр нь монгол утга. Бүгдийг давтсаны дараа «🙈 Утгыг нууж» өөрийгөө шалга.",
 d:"«▶ Яриаг бүхэлд нь сонсох» товчийг дар. Дараа нь мөр бүрийг дарж сонсоод дуурайж хэл. Гэр бүл, найзтайгаа дүр бүрээр нь тоглоорой.",
 g:"Дүрмийн тайлбарыг уншаад, үгс болон харилцан ярианаас жишээг нь олоорой. Бүгдийг цээжлэх шаардлагагүй, ойлгоход л болно.",
 s:"Үлгэрийг эхлээд сонс, дараа нь өгүүлбэр бүрийг чанга унш. Эцэст нь асуултад хариулж ойлгосноо шалга.",
 e:"Дасгалуудыг дарааллаар нь хий: сонсох, унших, хос тааруулах, бичих, сонсоод бичих, ярих, (солонгос, хятадад) гараар бичих. Ярих дасгалд 🎤 товч дарж хэлбэл дуудлагыг тань шалгана. Эцэст нь «Хичээлийн шалгалт» өг. 70%-иас дээш авбал хичээл дуусна."};
function stepTip(tab,tabs){var n=0;tabs.forEach(function(t,j){if(t[0]===tab)n=j+1});return '<p class="lg-tip"><b>Одоо юу хийх вэ? ('+n+'/'+tabs.length+'-р алхам)</b><br>'+STEP[tab]+'</p>'}
function nextTab(tab,tabs){for(var j=0;j<tabs.length-1;j++)if(tabs[j][0]===tab)return tabs[j+1];return null}

/* Ангид үзүүлэх: том дэлгэц, нэг үг нэг хуудас. Утгыг дарж нээнэ. */
function present(list,ix){var o=document.getElementById("lgPres");if(!o){o=document.createElement("div");o.id="lgPres";o.className="lg-pres";o.setAttribute("data-notr","");document.body.appendChild(o)}
  function show(){var it=list[ix],shown=false;
    o.innerHTML='<div class="pc">'+(ix+1)+' / '+list.length+'</div><button class="px" id="lgPx">✕</button><div class="pi">'+(it[5]||'')+'</div><div class="pf'+(isLong(it[0])?' lg-long':'')+'" lang="'+curVoice+'">'+e(it[0])+'</div>'+(it[1]?'<div class="pp">'+e(it[1])+'</div>':'')+'<div class="pp">'+e(it[2])+'</div><div class="pm" id="lgPm">👆 Утгыг харах</div>'+
    '<div class="pn"><button id="lgPp">‹</button><button id="lgPs">🔊</button><button id="lgPz">🐢</button><button id="lgPn">›</button></div>';
    $1("lgPx").onclick=function(){stopSpeak();o.remove()};
    $1("lgPm").onclick=function(){shown=!shown;this.textContent=shown?it[3]:"👆 Утгыг харах"};
    $1("lgPs").onclick=function(){speak(it[0])};$1("lgPz").onclick=function(){speak(it[0],true)};
    $1("lgPp").onclick=function(){if(ix>0){ix--;show()}};$1("lgPn").onclick=function(){if(ix<list.length-1){ix++;show()}};
    setTimeout(function(){speak(it[0])},200)}
  show()}

function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function norm(s){return String(s).toLowerCase().replace(/[’']/g,"'").replace(/[.,!?;:"«»。，！？、]/g,"").replace(/\s+/g," ").trim()}
function units(t){var k=S.k,s=String(t).replace(/[.,!?。，！？、]/g,"").trim();
  if(k==="zh")return s.replace(/\s+/g,"").split("");
  if(k==="ko"&&s.indexOf(" ")<0)return s.split("");
  return s.split(/\s+/)}

// ---- өдрийн зорилго, дараалсан өдөр (🔥), давталт (SRS), алдаа ----
var GAP=[0,1,3,7,16,35],GOAL=20;
function dayN(){return Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/864e5)}
function gst(){var g=P._g||{day:0,n:0,xp:0},t=dayN();return {n:g.day>=t-1?g.n:0,xp:g.day===t?g.xp:0}}
function award(a){var g=P._g=P._g||{day:0,n:0,xp:0},t=dayN(),before=g.day===t?g.xp:0;
  if(g.day!==t){g.n=g.day===t-1?g.n+1:1;g.day=t;g.xp=0}g.xp+=a;save();return before<GOAL&&g.xp>=GOAL}
function srs(k,id,ok){if(!k||!id)return;var R=P._r=P._r||{},r=R[k]=R[k]||{},x=r[id]||[0,0,0],t=dayN();
  if(ok){if(x[1]<=t){x[0]=Math.min(x[0]+1,GAP.length-1);x[1]=t+GAP[x[0]]}x[2]=0}else{x[0]=0;x[1]=t;x[2]=1}r[id]=x;save()}
function dueIds(k,mis){var r=(P._r||{})[k]||{},t=dayN(),o=[];for(var id in r){var x=r[id];if(mis?x[2]:x[1]<=t)o.push(id)}return o}
function itemOf(k,id){var z=id.split("."),d=DATA[k+"/"+z[0]],L=d&&d.lessons[+z[1]];if(!L)return null;
  var kind=z[2].charAt(0),j=+z[2].slice(1),it=kind==="w"?L.w[j]:dl(L)[j];if(!it)return null;it.id=id;return it}
function tagIds(L,v,i,D){L.w.forEach(function(o,j){o.id=v+"."+i+".w"+j});D.forEach(function(o,j){o.id=v+"."+i+".d"+j})}

// ---- микрофоноор дуудлага шалгах ----
function canListen(){return !!((window.Native&&Native.listen)||window.SpeechRecognition||window.webkitSpeechRecognition)}
function listen(lang,cb){
  if(window.Native&&Native.listen){window.onHeard=function(a){window.onHeard=null;cb(a)};try{Native.listen(lang)}catch(x){cb(null)}return}
  var R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R)return cb(null);
  var r=new R(),fin=0;r.lang=lang;r.maxAlternatives=5;r.interimResults=false;
  r.onresult=function(ev){if(fin)return;fin=1;var a=[],x=ev.results[0];for(var j=0;j<x.length;j++)a.push(x[j].transcript);cb(a)};
  r.onerror=function(ev){if(fin)return;fin=1;cb(ev&&ev.error==="no-speech"?[]:null)};r.onend=function(){if(!fin){fin=1;cb([])}};
  try{r.start()}catch(x){fin=1;cb(null)}}
function sim(a,b){a=norm(a).replace(/\s/g,"");b=norm(b).replace(/\s/g,"");if(!a||!b)return 0;
  var m=a.length,n=b.length,p=[],i,j;for(j=0;j<=n;j++)p[j]=j;
  for(i=1;i<=m;i++){var prev=p[0];p[0]=i;for(j=1;j<=n;j++){var tmp=p[j];p[j]=Math.min(p[j]+1,p[j-1]+1,prev+(a[i-1]===b[j-1]?0:1));prev=tmp}}
  return 1-p[n]/Math.max(m,n)}

// ---- гараар бичих (солонгос, хятад) ----
var CHO="ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ",JUNG="ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ",JONG=["","ㄱ","ㄲ","ㄳ","ㄴ","ㄵ","ㄶ","ㄷ","ㄹ","ㄺ","ㄻ","ㄼ","ㄽ","ㄾ","ㄿ","ㅀ","ㅁ","ㅂ","ㅄ","ㅅ","ㅆ","ㅇ","ㅈ","ㅊ","ㅋ","ㅌ","ㅍ","ㅎ"];
function jamo(ch){var c=ch.charCodeAt(0)-0xAC00;if(c<0||c>11171)return "";return [CHO[Math.floor(c/588)],JUNG[Math.floor(c%588/28)],JONG[c%28]].filter(Boolean).join(" + ")}
function hwList(L){var re=S.k==="ko"?/[가-힣]/:/[\u4e00-\u9fff]/,seen={},out=[];
  L.w.concat(dl(L)).forEach(function(it){String(it[0]).split("").forEach(function(ch){if(re.test(ch)&&!seen[ch]&&out.length<8){seen[ch]=1;out.push({t:"hw",ch:ch,it:it})}})});return out}
function pad(cv,ch,guide){var x=cv.getContext("2d"),W=cv.width;x.clearRect(0,0,W,W);x.strokeStyle="rgba(127,127,127,.35)";x.lineWidth=2;x.setLineDash([8,8]);
  x.beginPath();x.moveTo(W/2,0);x.lineTo(W/2,W);x.moveTo(0,W/2);x.lineTo(W,W/2);x.stroke();x.setLineDash([]);
  if(guide){x.fillStyle="rgba(127,127,127,.28)";x.font=Math.round(W*.78)+"px sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText(ch,W/2,W/2+W*.04)}
  x.strokeStyle=getComputedStyle(app).color||"#123";x.lineWidth=W/26;x.lineCap="round";x.lineJoin="round"}
function drawable(cv){var x=cv.getContext("2d"),on=false;function pt(ev){var r=cv.getBoundingClientRect();return [(ev.clientX-r.left)*cv.width/r.width,(ev.clientY-r.top)*cv.height/r.height]}
  cv.onpointerdown=function(ev){on=true;try{cv.setPointerCapture(ev.pointerId)}catch(z){}var p=pt(ev);x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(p[0]+.1,p[1]+.1);x.stroke();ev.preventDefault()};
  cv.onpointermove=function(ev){if(!on)return;var p=pt(ev);x.lineTo(p[0],p[1]);x.stroke();ev.preventDefault()};
  cv.onpointerup=cv.onpointercancel=function(){on=false}}

// ---- дасгал үүсгэх ----
function allW(d){var a=[];d.lessons.forEach(function(M){a=a.concat(M.w)});return a}
function opts(it,pool,more){var others=shuf(pool.filter(function(o){return o!==it&&norm(o[3])!==norm(it[3])}));var seen={},out=[];
  others.forEach(function(o){var kk=norm(o[3]);if(!seen[kk]&&out.length<3){seen[kk]=1;out.push(o)}});
  if(out.length<3)shuf(more).forEach(function(o){if(out.length<3&&o!==it&&out.indexOf(o)<0&&norm(o[3])!==norm(it[3])&&!seen[norm(o[3])]){seen[norm(o[3])]=1;out.push(o)}});
  return shuf([it].concat(out))}
function mkQ(t,it,pool,more){
  if(t==="wr"||t==="lw"){var u=units(it[0]);if(u.length<1||u.length>9||(S.k==="en"&&u.length===1&&it[0].length>14))return null;
    var cm=S.k!=="en"&&String(it[0]).trim().indexOf(" ")<0;
    var extra=shuf(pool.filter(function(o){return o!==it}).reduce(function(a,o){return a.concat(cm?String(o[0]).replace(/[\s.,!?。，！？、…]/g,"").split(""):units(o[0]))},[]).filter(function(x){return x&&u.indexOf(x)<0}));
    var ex2=[];extra.forEach(function(x){if(ex2.indexOf(x)<0&&ex2.length<Math.min(3,Math.max(1,6-u.length)))ex2.push(x)});
    return {t:t,it:it,u:u,tiles:shuf(u.concat(ex2)),typing:S.k==="en"&&u.length===1}}
  if(t==="s")return {t:t,it:it};
  return {t:t,it:it,opts:opts(it,pool,more)}}
function matchSets(src,n){var s=shuf(src.filter(function(o){return String(o[0]).length<=22&&String(o[3]).length<=40})),out=[];if(s.length<4)s=shuf(src);
  for(var r=0;r<n;r++){var set=[],seen={};for(var j=0;j<s.length&&set.length<5;j++){var o=s[(r*5+j)%s.length],a=norm(o[0]),b="m"+norm(o[3]);if(!seen[a]&&!seen[b]){seen[a]=seen[b]=1;set.push(o)}}
    if(set.length>=3){var ix=set.map(function(z,q){return q});out.push({t:"m",items:set,Lo:shuf(ix),Ro:shuf(ix)})}}
  return out}
function buildQ(d,L,type){var v=S.v,i=S.l,D=dl(L),pool=L.w.concat(D),list=[],more=allW(d);tagIds(L,v,i,D);
  if(type==="m")return {n:0,ok:0,list:matchSets(L.w.length>=4?L.w:pool,3),type:type};
  if(type==="hw")return {n:0,ok:0,list:hwList(L),type:type};
  var n=type==="t"?12:8,types=type==="t"?["l","r","wr","lw"]:[type];
  var src=type==="r"?shuf(D).concat(shuf(L.w)):type==="s"?shuf(D).slice(0,4).concat(shuf(L.w)):type==="lw"?shuf(L.w).concat(shuf(D)):shuf(pool);
  var used=[];for(var j=0;list.length<n&&j<src.length*2;j++){var it=src[j%src.length];if(used.indexOf(it)>=0&&j<src.length)continue;var q=mkQ(types[list.length%types.length],it,pool,more);if(q){list.push(q);used.push(it)}}
  return {n:0,ok:0,list:list,type:type}}
function reviewQ(k,ids){var items=ids.map(function(id){return itemOf(k,id)}).filter(Boolean),more=[],seen={};
  ids.forEach(function(id){var v=id.split(".")[0];if(!seen[v]){seen[v]=1;more=more.concat(allW(DATA[k+"/"+v]))}});
  items=shuf(items).slice(0,20);var list=[],types=["r","l","wr","lw"];
  if(items.length>=5)list=list.concat(matchSets(items,1));
  items.forEach(function(it){for(var a=0;a<4;a++){var q=mkQ(types[(list.length+a)%4],it,items,more);if(q){list.push(q);return}}});
  return {n:0,ok:0,list:list,type:"rv"}}

function review(){var k=S.k,ids=dueIds(k,S.rv==="mis"),need={};ids.forEach(function(id){need[id.split(".")[0]]=1});var vs=Object.keys(need);
  (function nx(){if(vs.length)return load(k,+vs.shift(),function(){nx()});
    if(!Q)Q=reviewQ(k,ids);
    if(!Q.list.length){app.innerHTML='<button class="lg-bk" id="lgB">‹ Буцах</button><div class="lg-q"><div class="lg-big">🌿</div><p>'+(S.rv==="mis"?'Засах алдаа алга. Сайн байна!':'Өнөөдөр давтах үг алга. Шинэ хичээл үзээд маргааш дахин ирээрэй.')+'</p></div>';$1("lgB").onclick=up;return}
    exRender(null)})()}

var XN={l:"🎧 Сонсох",r:"📖 Унших",wr:"✍ Бичих",lw:"🎧✍ Сонсоод бичих",m:"🧩 Хос тааруулах",s:"🗣 Ярих",hw:"✏️ Гараар бичих",t:"✎ Хичээлийн шалгалт",rv:"🔁 Давталт"};
function exercise(d){var k=S.k,v=S.v,i=S.l,L=d.lessons[i];if(!L){S={k:k,v:v};return draw()}
  if(!Q)Q=buildQ(d,L,S.x);exRender(d)}
function exRender(d){var k=S.k;
  if(Q.n>=Q.list.length)return S.rv?rvResult():result(d);
  var c=Q.list[Q.n],it=c.it||c.items[0],long=isLong(it[0]),lang=META[k].voice,title=S.rv?(S.rv==="mis"?"❌ Алдаагаа засах":XN.rv):XN[S.x];
  var head='<button class="lg-bk" id="lgB">‹ '+(S.rv?'Буцах':'Хичээл рүү')+'</button><h2 class="lg-h3" style="margin-top:0">'+title+'</h2><div class="lg-bar"><i style="width:'+Math.round(Q.n/Q.list.length*100)+'%"></i></div><p class="lg-tip" id="lgHint" hidden></p>';
  var num=(Q.n+1)+' / '+Q.list.length+' · ',q="";
  if(c.t==="l")q='<div class="lg-q"><div class="lg-ask">'+num+'Сонсоод утгыг нь сонго</div><div class="lg-big">🎧</div><div class="lg-say"><button id="lgS">🔊 Сонсох</button><button class="lg-slow" id="lgZ">🐢 Удаан</button></div><div id="lgRev"></div></div>';
  if(c.t==="r")q='<div class="lg-q"><div class="lg-ask">'+num+'Уншаад утгыг нь сонго</div><div class="lg-f'+(long?' lg-long':'')+'" lang="'+lang+'">'+e(it[0])+'</div><div id="lgRev"></div></div>';
  if(c.t==="l"||c.t==="r")q+='<div class="lg-opts">'+c.opts.map(function(o,j){return '<button class="lg-opt" data-o="'+j+'">'+(o[5]?'<span class="lg-oi">'+o[5]+'</span>':'')+e(o[3])+'</button>'}).join("")+'</div>';
  if(c.t==="wr"||c.t==="lw"){var lw=c.t==="lw";
    q='<div class="lg-q"><div class="lg-ask">'+num+(lw?(c.typing?'Сонсоод англиар бич':'Сонсоод зөв дарааллаар нь угсар'):(c.typing?'Үүнийг англиар бич':'Зөв дарааллаар нь дарж угсар'))+'</div>'+
      (lw?'<div class="lg-big">🎧</div><div class="lg-say"><button id="lgS">🔊 Сонсох</button><button class="lg-slow" id="lgZ">🐢 Удаан</button></div>':
      (it[5]?'<div class="lg-big">'+it[5]+'</div>':'')+'<div class="lg-m" style="font-size:1.35em">'+e(it[3])+'</div>'+(it[2]?'<div class="lg-p"><span>Дуудлага:</span> '+e(it[2])+'</div>':''))+'</div>';
    q+=c.typing?'<input class="lg-in" id="lgIn" autocomplete="off" autocapitalize="off" spellcheck="false" lang="en" placeholder="Энд бич…">':'<div class="lg-ans" id="lgAns" lang="'+lang+'"></div><div class="lg-tiles">'+c.tiles.map(function(t,j){return '<button class="lg-tile" data-tl="'+j+'" lang="'+lang+'">'+e(t)+'</button>'}).join("")+'</div>';
    q+='<div class="lg-act"><button id="lgChk">Шалгах</button>'+(c.typing?'':'<button class="lg-2" id="lgClr">↺ Арилгах</button>')+'</div>'}
  if(c.t==="s")q='<div class="lg-q"><div class="lg-ask">'+num+'Сонсоод чанга давтаж хэлээрэй</div><div class="lg-f'+(long?' lg-long':'')+'" lang="'+lang+'">'+e(it[0])+'</div>'+(it[1]?'<div class="lg-r">'+e(it[1])+'</div>':'')+'<div class="lg-p"><span>Дуудлага:</span> '+e(it[2])+'</div><div class="lg-m">'+e(it[3])+'</div><div class="lg-say"><button id="lgS">🔊 Сонсох</button><button class="lg-slow" id="lgZ">🐢 Удаан</button></div>'+
    (canListen()?'<div class="lg-act"><button id="lgMic">🎤 Хэлээд шалгуулах</button></div><div class="lg-fb" id="lgMicR"></div>':'')+'</div><div class="lg-act"><button class="lg-2" id="lgNb2">Давтаж хэлсэн ✓ Дараах ›</button></div>';
  if(c.t==="m")q='<div class="lg-q"><div class="lg-ask">'+num+'Үгийг утгатай нь хосло: зүүн талаас нэгийг, баруун талаас нэгийг дар</div></div><div class="lg-match"><div>'+
    c.Lo.map(function(j){return '<button class="lg-opt" data-ml="'+j+'" lang="'+lang+'">'+e(c.items[j][0])+'</button>'}).join("")+'</div><div>'+
    c.Ro.map(function(j){return '<button class="lg-opt" data-mr="'+j+'">'+(c.items[j][5]?'<span class="lg-oi">'+c.items[j][5]+'</span>':'')+e(c.items[j][3])+'</button>'}).join("")+'</div></div>';
  if(c.t==="hw")q='<div class="lg-q"><div class="lg-ask">'+num+'Хуруугаараа саарал үсгийг дагаж зур</div><div class="lg-hwc" lang="'+lang+'">'+e(c.ch)+'</div>'+(k==="ko"&&jamo(c.ch)?'<div class="lg-p"><span>Бүрэлдэхүүн:</span> '+e(jamo(c.ch))+'</div>':'')+
    '<div class="lg-p"><span>Үг:</span> <b lang="'+lang+'">'+e(it[0])+'</b> · '+e(it[2])+' · '+e(it[3])+'</div><canvas id="lgCv" class="lg-cv" width="560" height="560"></canvas>'+
    '<div class="lg-say"><button id="lgS">🔊 Сонсох</button><button class="lg-slow" id="lgCl">↺ Арилгах</button><button class="lg-slow" id="lgGd2">👁 Загваргүй</button></div>'+
    '<p class="lg-note" style="margin-top:10px">Дүрэм: дээрээс доош, зүүнээс баруун тийш зурна. Эхлээд загвар дээр 3 удаа, дараа нь «Загваргүй» болгоод өөрөө бич.</p></div><div class="lg-act"><button id="lgNb2">Бичлээ ✓ Дараах ›</button></div>';
  app.innerHTML=head+q+'<div class="lg-fb" id="lgF"></div><div class="lg-act" id="lgNx" hidden><button id="lgNb">Дараах ›</button></div>';
  $1("lgB").onclick=up;
  var sb=$1("lgS");if(sb){sb.onclick=function(){speak(it[0])};var zb=$1("lgZ");if(zb)zb.onclick=function(){speak(it[0],true)};if(c.t!=="hw")setTimeout(function(){speak(it[0])},250)}
  var answered=false;
  function finish(right,msg){answered=true;if(right)Q.ok++;if(c.t!=="m")srs(k,it.id,right);var goal=right&&award(1);
    $1("lgF").innerHTML=msg+(goal?'<br>🎯 Өнөөдрийн зорилго биеллээ! 🔥':'');$1("lgNx").hidden=false;$1("lgNb").onclick=function(){Q.n++;draw()};$1("lgNb").focus();if(c.t!=="l"&&c.t!=="m")speak(it[0])}
  function reveal(){var r=$1("lgRev");if(r)r.innerHTML=(c.t==="l"?'<div class="lg-f'+(long?' lg-long':'')+'" style="margin-top:10px" lang="'+lang+'">'+e(it[0])+'</div>':'')+'<div class="lg-p" style="margin-top:6px"><span>Дуудлага:</span> '+e(it[2])+'</div>'}
  $$("[data-o]").forEach(function(b){b.onclick=function(){if(answered)return;var o=c.opts[+b.dataset.o],right=o===it||norm(o[3])===norm(it[3]);
    $$("[data-o]").forEach(function(x2){var oo=c.opts[+x2.dataset.o];if(oo===it)x2.classList.add("ok")});if(!right)b.classList.add("bad");reveal();
    finish(right,right?"Зөв! ✓":"Буруу. Зөв хариулт: "+e(it[3]))}});
  if(c.t==="wr"||c.t==="lw"){var pick=[],joiner=(k==="en"||(k==="ko"&&String(it[0]).indexOf(" ")>=0))?" ":"";
    function showAns(){$1("lgAns").textContent=pick.map(function(j){return c.tiles[j]}).join(joiner)}
    $$("[data-tl]").forEach(function(b){b.onclick=function(){if(answered)return;pick.push(+b.dataset.tl);b.disabled=true;showAns()}});
    var cl=$1("lgClr");if(cl)cl.onclick=function(){if(answered)return;pick=[];$$("[data-tl]").forEach(function(b){b.disabled=false});showAns()};
    var inp=$1("lgIn");if(inp){inp.focus();inp.onkeydown=function(ev){if(ev.key==="Enter")$1("lgChk").click()}}
    $1("lgChk").onclick=function(){if(answered)return;
      var right=inp?norm(inp.value)===norm(it[0]):norm(pick.map(function(j){return c.tiles[j]}).join("|"))===norm(c.u.join("|"));
      var extra=c.t==="lw"?'<div class="lg-p" style="margin-top:6px">'+e(it[2])+' · <b>'+e(it[3])+'</b></div>':'';
      finish(right,(right?"Зөв! ✓ <span lang=\""+lang+"\">"+e(it[0])+"</span>":"Буруу. Зөв нь: <span lang=\""+lang+"\">"+e(it[0])+"</span>")+extra)}}
  if(c.t==="m"){var sel=null,miss=0,left=c.items.length,bad={};
    function selL(b){$$("[data-ml]").forEach(function(x){x.style.outline=""});sel=b;b.style.outline="4px solid var(--coral)";speak(c.items[+b.dataset.ml][0])}
    $$("[data-ml]").forEach(function(b){b.onclick=function(){if(b.disabled)return;selL(b)}});
    $$("[data-mr]").forEach(function(b){b.onclick=function(){if(b.disabled||!sel)return;var a=+sel.dataset.ml,r=+b.dataset.mr;
      if(a===r){sel.classList.add("ok");b.classList.add("ok");sel.disabled=b.disabled=true;sel.style.outline="";sel=null;if(!bad[a])srs(k,c.items[a].id,true);if(--left===0)finish(miss===0,miss===0?"Бүгд зөв! ✓":"Дууслаа. "+miss+" удаа андуурсан.")}
      else{miss++;bad[a]=1;srs(k,c.items[a].id,false);b.classList.add("bad");setTimeout(function(){b.classList.remove("bad")},600)}}})}
  if(c.t==="hw"){var cv=$1("lgCv"),gd=true;pad(cv,c.ch,gd);drawable(cv);
    $1("lgCl").onclick=function(){pad(cv,c.ch,gd)};$1("lgGd2").onclick=function(){gd=!gd;this.textContent=gd?"👁 Загваргүй":"👁 Загвартай";pad(cv,c.ch,gd)}}
  var mic=$1("lgMic");if(mic)mic.onclick=function(){var out=$1("lgMicR");stopSpeak();mic.disabled=true;mic.textContent="🎤 Сонсож байна… одоо хэлээрэй";out.innerHTML="";
    listen(lang,function(a){mic.disabled=false;mic.textContent="🎤 Дахин хэлэх";
      if(a===null){out.innerHTML="Энэ төхөөрөмжид дуу таних боломж алга. Чанга давтаад «Дараах» дарна уу.";return}
      if(!a.length){out.innerHTML="Юу ч сонсогдсонгүй. Микрофонд ойртоод дахин хэлээрэй.";return}
      var best=0,bt=a[0];a.forEach(function(t){var s2=sim(t,it[0]);if(s2>best){best=s2;bt=t}});var pc=Math.round(best*100);
      out.innerHTML='<div class="lg-p">Таны хэлсэн: <b lang="'+lang+'">'+e(bt)+'</b></div>'+(pc>=80?'🌟 Маш сайн! ('+pc+'%)':pc>=55?'👍 Ойролцоо байна ('+pc+'%). 🔊 сонсоод дахин хэлээрэй.':'🙂 Таарсангүй ('+pc+'%). Удаан сонсоод дахин оролдоорой.');
      if(pc>=80&&!c.ok){c.ok=1;srs(k,it.id,true);if(award(2))out.innerHTML+='<br>🎯 Өнөөдрийн зорилго биеллээ! 🔥'}})};
  var n2=$1("lgNb2");if(n2)n2.onclick=function(){Q.ok++;if(c.t==="s"&&!c.ok)award(1);Q.n++;draw()}}

function result(d){var k=S.k,v=S.v,i=S.l,pct=Math.round(Q.ok/Math.max(1,Q.list.length)*100),p=prog(k,v,i);p.x=p.x||{};
  if(S.x==="t"){if(pct>p.b)p.b=pct;if(pct>=70)award(5)}else if(S.x==="s"||S.x==="hw")p.x[S.x]=100;else p.x[S.x]=Math.max(p.x[S.x]||0,pct);save();
  var msg=S.x==="s"?"Ярих дасгал дууслаа. Өдөр бүр чанга давтаарай! 🗣":S.x==="hw"?"Бичих дасгал дууслаа. Дэвтэртээ бас 5 удаа бичээрэй! ✏️":pct>=90?"Маш сайн! 🎉":pct>=70?(S.x==="t"?"Сайн байна! Хичээл дууслаа ✓":"Сайн байна! ✓"):"Дахин нэг давтаад үзээрэй.";
  var g=gst(),free=S.x==="s"||S.x==="hw";
  app.innerHTML='<div class="lg-q"><div class="lg-big">'+(pct>=70?"⭐":"💪")+'</div><h2 class="lg-h lg-c">'+(free?'':Q.ok+' / '+Q.list.length+' зөв ('+pct+'%)')+'</h2><p class="lg-c">'+msg+'</p><p class="lg-c lg-sub" style="margin:0">🔥 '+g.n+' өдөр · Өнөөдөр ⭐ '+g.xp+' / '+GOAL+'</p></div>'+
  '<div class="lg-act"><button id="lgR">↻ Дахин хийх</button>'+(S.x==="t"&&pct>=70&&i+1<d.lessons.length?'<button class="lg-2" id="lgN">Дараагийн хичээл ›</button>':'')+'<button class="lg-2" id="lgL">Хичээл рүү буцах</button></div>';
  $1("lgR").onclick=function(){Q=null;draw()};
  var nx=$1("lgN");if(nx)nx.onclick=function(){Q=null;S={k:k,v:v,l:i+1};draw()};
  $1("lgL").onclick=function(){Q=null;S={k:k,v:v,l:i,t:"e"};draw()}}
function rvResult(){var k=S.k,pct=Math.round(Q.ok/Math.max(1,Q.list.length)*100),g=gst(),left=dueIds(k,S.rv==="mis").length;award(3);
  app.innerHTML='<div class="lg-q"><div class="lg-big">'+(pct>=70?"🌟":"💪")+'</div><h2 class="lg-h lg-c">'+Q.ok+' / '+Q.list.length+' зөв</h2><p class="lg-c">'+(pct>=70?'Сайн давтлаа! Зөв хариулсан үгс хэдэн өдрийн дараа дахин гарч ирнэ.':'Буруу хариулсан үгс «Алдаагаа засах» хэсэгт хадгалагдлаа.')+'</p><p class="lg-c lg-sub" style="margin:0">🔥 '+g.n+' өдөр · Өнөөдөр ⭐ '+gst().xp+' / '+GOAL+'</p></div>'+
  '<div class="lg-act">'+(left?'<button id="lgR">↻ Үргэлжлүүлэх ('+left+')</button>':'')+'<button class="lg-2" id="lgL">Буцах</button></div>';
  var r=$1("lgR");if(r)r.onclick=function(){Q=null;draw()};$1("lgL").onclick=function(){Q=null;S={k:k};draw()}}

window.renderLang();
})();
