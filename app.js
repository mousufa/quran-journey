/* Quran Journey — daily reading, recitation, tajweed practice, memorisation. All data stays on the device. */
{
/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const qday = () => ymd(new Date(Date.now() - 3*3600e3)); // a "Quran day" runs 3am→3am so late-night reading counts for that evening
const addDays = (key, n) => { const [y,m,d] = key.split('-').map(Number); return ymd(new Date(y, m-1, d+n)); };
const toMin = t => { const [h,m] = (t||'0:0').split(':').map(Number); return h*60+m; };
const TOTAL = 6236;
const svg = d => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = {
  check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  play: svg('<path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/>'),
  pause: svg('<path d="M8 5v14M16 5v14" stroke-width="3"/>'),
  more: svg('<circle cx="5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="19" cy="12" r="1.6" fill="currentColor"/>'),
  mic: svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
  heart: svg('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'),
  pen: svg('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'),
  share: svg('<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>'),
  aa: svg('<path d="M3 18l5-12 5 12M4.8 14h6.4M15 18l3-7.5 3 7.5M15.9 16h4.2"/>'),
  next: svg('<path d="M9 6l6 6-6 6"/>'),
  down: svg('<path d="M6 9l6 6 6-6"/>'),
  moon: svg('<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'),
  book: svg('<path d="M2 5c3-1 7-1 10 1 3-2 7-2 10-1v14c-3-1-7-1-10 1-3-2-7-2-10-1z"/><path d="M12 6v14"/>')
};
const SEAL = (done, n) => `<span class="seal">${done
  ? '<svg viewBox="0 0 40 40"><path d="M20 2l4.2 4.6 6.1-1 1.2 6.1 5.5 2.9-2.7 5.6 2.7 5.6-5.5 2.9-1.2 6.1-6.1-1L20 38l-4.2-4.6-6.1 1-1.2-6.1L3 25.4l2.7-5.6L3 14.2l5.5-2.9 1.2-6.1 6.1 1z" fill="#f5c451"/><path d="M13.5 20.5l4.5 4.5 8.5-9" stroke="#1d1400" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  : `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="#1f1630" stroke="#3a2c57" stroke-width="1.5"/></svg><b>${n}</b>`}</span>`;
const ANGEL = {
  en: [['MashaAllah','That was beautiful.'],['Barakallahu feek','May Allah bless your recitation.'],['MashaAllah','Every letter brings ten rewards.'],['Keep going','The angels are recording every ayah.'],['Alhamdulillah','Your heart is being nourished.']],
  ml: [['മാഷാ അല്ലാഹ്','വളരെ മനോഹരമായി.'],['ബാറകല്ലാഹു ഫീക്','അല്ലാഹു നിങ്ങളുടെ പാരായണം അനുഗ്രഹിക്കട്ടെ.'],['മാഷാ അല്ലാഹ്','ഓരോ അക്ഷരത്തിനും പത്ത് പ്രതിഫലം.'],['തുടരുക','ഓരോ ആയത്തും രേഖപ്പെടുത്തപ്പെടുന്നു.'],['അൽഹംദുലില്ലാഹ്','നിങ്ങളുടെ ഹൃദയം പോഷിപ്പിക്കപ്പെടുന്നു.']]
};

/* ---------- content ---------- */
const RECITERS = [
  {id:'ar.alafasy', br:128, n:'Mishary Rashid Alafasy'},
  {id:'ar.husary', br:128, n:'Mahmoud Khalil Al-Husary (clear, for learning)'},
  {id:'ar.husarymujawwad', br:128, n:'Al-Husary (Mujawwad)'},
  {id:'ar.minshawi', br:128, n:'Muhammad Siddiq Al-Minshawi'},
  {id:'ar.abdulbasitmurattal', br:64, n:'Abdul Basit Abdus Samad (Murattal)'},
  {id:'ar.mahermuaiqly', br:64, n:'Maher Al-Muaiqly'}
];
const NEAR = [[2,186],[50,16],[57,4],[20,46],[2,152],[13,28],[65,3],[94,5],[39,53],[9,40],[40,60],[2,286],[12,87],[3,173],[11,61],[8,46]];
const HADITH = [
 {en:"The best of you are those who learn the Qur'an and teach it.",ml:"നിങ്ങളിൽ ഏറ്റവും ഉത്തമർ ഖുർആൻ പഠിക്കുകയും അത് പഠിപ്പിക്കുകയും ചെയ്യുന്നവരാണ്.",ref:"Sahih al-Bukhari 5027"},
 {en:"Whoever reads a letter from the Book of Allah earns a good deed, and a good deed is multiplied tenfold. I do not say that Alif-Lam-Mim is one letter; rather Alif is a letter, Lam is a letter and Mim is a letter.",ml:"അല്ലാഹുവിന്റെ ഗ്രന്ഥത്തിൽ നിന്ന് ഒരു അക്ഷരം ആരെങ്കിലും ഓതിയാൽ അവന് ഒരു നന്മയുണ്ട്; ഒരു നന്മ പത്തിരട്ടിയായി വർധിപ്പിക്കപ്പെടും. 'അലിഫ് ലാം മീം' ഒരക്ഷരമാണെന്ന് ഞാൻ പറയുന്നില്ല; അലിഫ് ഒരക്ഷരം, ലാം ഒരക്ഷരം, മീം ഒരക്ഷരം.",ref:"Jami at-Tirmidhi 2910"},
 {en:"Read the Qur'an, for it will come on the Day of Resurrection as an intercessor for its companions.",ml:"നിങ്ങൾ ഖുർആൻ ഓതുക; അന്ത്യദിനത്തിൽ അത് അതിന്റെ കൂട്ടുകാർക്ക് ശുപാർശകനായി വരുന്നതാണ്.",ref:"Sahih Muslim 804"},
 {en:"The one who is skilled in the Qur'an will be with the noble, righteous scribes (the angels). And the one who reads it, stumbling over it because it is hard for him, will have a double reward.",ml:"ഖുർആനിൽ നൈപുണ്യമുള്ളവൻ ആദരണീയരും പുണ്യവാന്മാരുമായ മലക്കുകളോടൊപ്പമായിരിക്കും. പ്രയാസപ്പെട്ട്, തടഞ്ഞുതടഞ്ഞ് ഓതുന്നവന് ഇരട്ടി പ്രതിഫലമുണ്ട്.",ref:"Sahih al-Bukhari 4937, Sahih Muslim 798"},
 {en:"It will be said to the companion of the Qur'an: Recite and rise, and recite as you used to recite in the world, for your rank will be at the last verse you recite.",ml:"ഖുർആനിന്റെ കൂട്ടുകാരനോട് പറയപ്പെടും: ഓതുക, ഉയരുക; ദുനിയാവിൽ നീ ഓതിയിരുന്നത് പോലെ സാവധാനം ഓതുക. നീ ഓതുന്ന അവസാനത്തെ ആയത്തിലാണ് നിന്റെ സ്ഥാനം.",ref:"Sunan Abi Dawud 1464, Jami at-Tirmidhi 2914"},
 {en:"No people gather in one of the houses of Allah, reciting the Book of Allah and studying it together, except that tranquillity descends upon them, mercy covers them, the angels surround them, and Allah mentions them to those who are with Him.",ml:"അല്ലാഹുവിന്റെ ഭവനങ്ങളിലൊന്നിൽ ഒരു വിഭാഗം ഒരുമിച്ചുകൂടി അല്ലാഹുവിന്റെ ഗ്രന്ഥം ഓതുകയും പരസ്പരം പഠിക്കുകയും ചെയ്താൽ അവരുടെ മേൽ ശാന്തി ഇറങ്ങും, കാരുണ്യം അവരെ മൂടും, മലക്കുകൾ അവരെ വലയം ചെയ്യും, അല്ലാഹു തന്റെ അടുക്കലുള്ളവരോട് അവരെ സ്മരിക്കുകയും ചെയ്യും.",ref:"Sahih Muslim 2699"},
 {en:"The example of a believer who recites the Qur'an is like a citron: its fragrance is pleasant and its taste is pleasant.",ml:"ഖുർആൻ ഓതുന്ന വിശ്വാസിയുടെ ഉപമ ഉത്‌റുജ്ജ് (നാരകഫലം) പോലെയാണ്: അതിന്റെ സുഗന്ധവും നല്ലത്, രുചിയും നല്ലത്.",ref:"Sahih al-Bukhari 5427, Sahih Muslim 797"},
 {en:"There is a surah in the Qur'an of thirty verses which interceded for a man until he was forgiven: 'Blessed is He in whose hand is the dominion' (Surah Al-Mulk).",ml:"ഖുർആനിൽ മുപ്പത് ആയത്തുകളുള്ള ഒരു സൂറത്തുണ്ട്; ഒരു മനുഷ്യന് പാപമോചനം ലഭിക്കുന്നത് വരെ അത് അയാൾക്ക് വേണ്ടി ശുപാർശ ചെയ്തു: 'തബാറകല്ലദീ ബിയദിഹിൽ മുൽക്' (സൂറത്തുൽ മുൽക്).",ref:"Sunan Abi Dawud 1400, Jami at-Tirmidhi 2891"},
 {en:"When you go to your bed, recite Ayat al-Kursi; a guardian from Allah will stay with you and no devil will come near you until morning.",ml:"നീ ഉറങ്ങാൻ കിടക്കുമ്പോൾ ആയത്തുൽ കുർസിയ്യ് ഓതുക; അല്ലാഹുവിൽ നിന്നുള്ള ഒരു കാവൽക്കാരൻ നിന്നോടൊപ്പമുണ്ടാകും, പ്രഭാതം വരെ പിശാച് നിന്നെ സമീപിക്കുകയില്ല.",ref:"Sahih al-Bukhari 2311"},
 {en:"Whoever recites the last two verses of Surah Al-Baqarah at night, they will be sufficient for him.",ml:"സൂറത്തുൽ ബഖറയുടെ അവസാനത്തെ രണ്ട് ആയത്തുകൾ രാത്രിയിൽ ആരെങ്കിലും ഓതിയാൽ അവ അവന് മതിയാകുന്നതാണ്.",ref:"Sahih al-Bukhari 5009, Sahih Muslim 807"},
 {en:"The most beloved deeds to Allah are those done consistently, even if they are small.",ml:"അല്ലാഹുവിന് ഏറ്റവും പ്രിയപ്പെട്ട കർമങ്ങൾ, കുറവാണെങ്കിലും സ്ഥിരമായി ചെയ്യുന്നവയാണ്.",ref:"Sahih al-Bukhari 6464, Sahih Muslim 783"}
];
const PROMPTS = {
 en:["Which ayah touched your heart today, and why?","What is Allah teaching you in what you read?","Is there one small thing you will change today because of these ayahs?","What did these ayahs tell you about Allah?","Write a short du'a inspired by your reading."],
 ml:["ഇന്ന് ഏത് ആയത്താണ് നിങ്ങളുടെ ഹൃദയത്തെ സ്പർശിച്ചത്? എന്തുകൊണ്ട്?","വായിച്ചതിലൂടെ അല്ലാഹു നിങ്ങളെ എന്താണ് പഠിപ്പിക്കുന്നത്?","ഈ ആയത്തുകൾ കാരണം ഇന്ന് നിങ്ങൾ മാറ്റാൻ പോകുന്ന ഒരു ചെറിയ കാര്യം?","ഈ ആയത്തുകൾ അല്ലാഹുവിനെക്കുറിച്ച് എന്താണ് പറഞ്ഞുതന്നത്?","വായനയിൽ നിന്ന് പ്രചോദനം ഉൾക്കൊണ്ട് ഒരു ചെറിയ ദുആ എഴുതുക."]};
const LEVELS = {en:["Seeker","Beginner reciter","Steady reader","Reflector","Lover of the Quran","Companion of the Quran","Carrier of light","People of the Quran"],
 ml:["അന്വേഷകൻ","തുടക്കക്കാരൻ","സ്ഥിരവായനക്കാരൻ","ചിന്തകൻ","ഖുർആൻ സ്നേഹി","ഖുർആനിന്റെ കൂട്ടുകാരൻ","പ്രകാശവാഹകൻ","അഹ്‌ലുൽ ഖുർആൻ"]};
const LV = [0,150,500,1200,2500,4500,7500,12000];

/* tajweed rules: code → [colour class, en name, en how, ml name, ml how] */
const RULES = {
 q:['Qalqalah','Bounce the sound on ق ط ب ج د when it has sukun.','ഖൽഖല','ق ط ب ج د സുകൂനോടെ വരുമ്പോൾ ശബ്ദം ചെറുതായി കുലുക്കി ഉച്ചരിക്കുക.'],
 g:['Ghunnah','Hold the nasal sound for 2 counts on نّ and مّ.','ഗുന്ന','നൂൻ, മീം ശദ്ദോടെ വരുമ്പോൾ 2 ഹറകത്ത് മൂക്കിലൂടെ ഗുന്ന.'],
 f:['Ikhfa','Hide the noon sakinah / tanween with a light nasal sound.','ഇഖ്ഫാഅ്','നൂൻ സാകിനും തൻവീനും നേരിയ ഗുന്നയോടെ മറച്ച് ഉച്ചരിക്കുക.'],
 a:['Idgham with ghunnah','Merge noon sakinah / tanween into ي ن م و with a nasal sound.','ഗുന്നയോടെ ഇദ്ഗാം','നൂൻ സാകിൻ / തൻവീൻ ي ن م و എന്നിവയിൽ ഗുന്നയോടെ ലയിപ്പിക്കുക.'],
 u:['Idgham without ghunnah','Merge noon sakinah / tanween into ل or ر with no nasal sound.','ഗുന്നയില്ലാത്ത ഇദ്ഗാം','ل, ر എന്നിവയിൽ ഗുന്നയില്ലാതെ ലയിപ്പിക്കുക.'],
 i:['Iqlab','Before ب, noon sakinah / tanween turns into a hidden م with ghunnah.','ഇഖ്‌ലാബ്','ب ന് മുമ്പ് നൂൻ സാകിൻ / തൻവീൻ ഗുന്നയോടെ മീം ആയി മാറുന്നു.'],
 c:['Ikhfa shafawi','Meem sakinah before ب: hide it with ghunnah.','ഇഖ്ഫാഅ് ശഫവി','ب ന് മുമ്പുള്ള മീം സാകിൻ ഗുന്നയോടെ മറയ്ക്കുക.'],
 w:['Idgham shafawi','Meem sakinah merges into the next م with ghunnah.','ഇദ്ഗാം ശഫവി','മീം സാകിൻ അടുത്ത മീമിൽ ഗുന്നയോടെ ലയിപ്പിക്കുക.'],
 n:['Madd tabee\'i (2)','Natural stretch: 2 counts.','മദ്ദ് ത്വബീഈ (2)','സ്വാഭാവിക നീട്ടൽ: 2 ഹറകത്ത്.'],
 p:['Madd jaa\'iz (2/4/6)','Permissible stretch: 2, 4 or 6 counts — keep it consistent.','മദ്ദ് ജാഇസ് (2/4/6)','അനുവദനീയ നീട്ടൽ: 2, 4 അല്ലെങ്കിൽ 6 — ഒരേ രീതി പാലിക്കുക.'],
 o:['Madd waajib (4–5)','Obligatory stretch: 4–5 counts.','മദ്ദ് വാജിബ് (4–5)','നിർബന്ധ നീട്ടൽ: 4–5 ഹറകത്ത്.'],
 m:['Madd laazim (6)','Necessary stretch: 6 counts.','മദ്ദ് ലാസിം (6)','അനിവാര്യ നീട്ടൽ: 6 ഹറകത്ത്.'],
 h:['Silent letters','Grey letters are not pronounced (hamzat al-wasl, lam shamsiyyah, silent letters).','നിശ്ശബ്ദ അക്ഷരങ്ങൾ','ചാരനിറത്തിലുള്ള അക്ഷരങ്ങൾ ഉച്ചരിക്കുന്നില്ല (ഹംസത്തുൽ വസ്ൽ, ലാം ശംസിയ്യ).'],
 d:['Idgham of similar letters','Merge letters that share a point of articulation.','സമാന അക്ഷര ഇദ്ഗാം','ഒരേ ഉച്ചാരണ സ്ഥാനമുള്ള അക്ഷരങ്ങൾ ലയിപ്പിക്കുക.']
};
const RULEMAP = {l:'h', s:'h', b:'d'};
const RCOL = {q:'#ff4d5e',g:'#ff9a3c',f:'#e879f9',a:'#34d399',u:'#a3e635',i:'#38bdf8',c:'#e879f9',w:'#34d399',n:'#7fb0ff',p:'#4f7bff',o:'#2fd0ff',m:'#ff6fb5',h:'#8d8499',d:'#8d8499'};
const ALWAYS = [['mk','Makharij','Every letter from its correct point of articulation.','മഖാരിജ്','ഓരോ അക്ഷരവും ശരിയായ ഉച്ചാരണ സ്ഥാനത്തുനിന്ന്.'],['tr','Tartil','Calm, measured pace — not rushed.','തർതീൽ','ധൃതിയില്ലാതെ, സാവധാനം.']];

const T = {en:{streak:"day streak",noor:"Noor points",todayq:"today's quests",quests:"Today's quests",near:"Allah is always near",benefit:"Why we read",another:"Another reminder",sharecopy:"Share",both:"Both",hifzT:"Memorise",addh:"Start memorising",addhint:"Or tap “Memorise” on any ayah while reading.",myhifz:"My memorisation",journeyT:"My Quran journey",last12:"Last 12 weeks",heatkey:"Light: 1 session · Violet: 2+ · Gold: daily target met",khatam:"Khatam progress by Juz",badgesT:"Rewards",tjlogT:"Tajweed practice",reflT:"Reflections",writeRefl:"Write a reflection",sharej:"Share my journey",prefsT:"Settings",yourname:"Your name",uilang:"App language",meaning:"Meaning shown with the Arabic",dailyT:"Daily target (ayahs)",reciter:"Reciter",speed:"Recitation speed",remT:"Daily reminders",remHow:"The calendar reminders are the most reliable: they ring at your times every day, even when the app is closed.",tm:"Morning (after Fajr)",te:"After Maghrib",tn:"Before sleep",addcal:"Add reminders to my calendar",notif:"Turn on notifications",installT:"Install on your phone",installNow:"Install now",srcT:"Trusted sources",dataT:"Your data",dataNote:"Your progress is saved on this phone. Make a backup now and then, and restore it on a new phone.",backup:"Download backup",restore:"Restore backup",reset:"Reset all progress",tToday:"Today",tRead:"Read",tHifz:"Memorise",tJourney:"Journey",tPrefs:"Settings",chooseS:"Choose a surah",reflQ:"Reflect",yourrefl:"Your reflection",save:"Save (+5 Noor)",later:"Later",
 st1:"1 · Listen to the reciter",listen:"Listen",slow:"Listen slowly",loop3:"Repeat ×3",st2:"2 · Record yourself",record:"Record",stopRec:"Stop",mine:"Play mine",compare:"Reciter, then me",st3:"3 · Word check",wcHow:"Recite aloud and the app listens for each word. It checks the words, not the tajweed rules.",checkWords:"Check my words",listening:"Listening… recite now",st4:"4 · Check your tajweed",ckHow:"Compare your recording with the reciter, then tick each rule you applied correctly.",tjSave:"Save practice (+5 Noor)",tajweed:"Tajweed",
 qm:"Morning light",qe:"After Maghrib",qn:"Before sleep",qmD:"Begin the day with the words of Allah",qeD:"As the sun sets, return to the Quran",qnD:"End the day in peace",start:"Start",cont:"Continue",done:"Done",now:"Now",mulk:"Al-Mulk",kursi:"Ayat al-Kursi",baqend:"End of Al-Baqarah",
 recited:"Recited",recite:"Mark recited",memo:"Memorise",refl:"Reflect",share:"Share",prev:"Previous surah",next:"Next surah",play:"Play",playFrom:"Play from here",
 title:"Your Quran journey",greetM:"Good morning",greetE:"Good evening",greetN:"A peaceful night",greetA:"Good afternoon",days:"days",
 celeSess:"Quest complete!",celePerf:"Daily target reached!",reveal:"Reveal all",again:"Need practice",good:"I know it",due:"due",noDue:"Nothing due right now. Add an ayah or come back later.",remove:"Remove",
 bStreak:"Current streak",bBest:"Best streak",bNoor:"Noor points",bLevel:"Level",bAyahs:"Ayahs recited",bKhatam:"Khatam",bHasanat:"Est. hasanat",bHifz:"Ayahs memorised",noRefl:"No reflections yet. After each quest you'll be asked one gentle question.",noTj:"No tajweed practice yet. Tap “Tajweed” on any ayah to start.",
 missed:"The {s} time has passed. It's not too late — Allah loves deeds done consistently, even if small.",nowNudge:"It's time for your {s} quest.",copied:"Copied — paste it to share",added:"Added to memorisation",
 icsOk:"Open the downloaded file and tap “Add” or “Import”. You'll be reminded every day.",notifOn:"Notifications are on. Your phone may still limit them, so keep the calendar reminders too.",notifNo:"Notifications aren't available or were blocked. Use the calendar reminders instead.",
 confirmReset:"Tap reset again to erase everything.",resetDone:"Progress reset.",ayahs:"ayahs",restored:"Backup restored",badFile:"That file isn't a Quran Journey backup",
 remind:"Daily reminder",display:"Display",tjCol:"Tajweed colours",tjShow:"Show tajweed colours",tsize:"Arabic text size",more:"More",nearLbl:"Allah is always near",whyLbl:"Why we read",surahDone:"Surah complete!",tenMore:"{n} ayahs today",planT:"Today's target",planOf:"of",planLeft:"ayahs left in the Quran",planEnd:"Khatam by",planDays:"days at this pace",planNext:"Next",planGo:"Continue reading",planDone:"Today's target is done. Alhamdulillah!",khatamDone:"You completed the whole Quran! Start a new khatam?",newKhatam:"Start a new khatam",
 dailyNote:"At {n} ayahs a day you'll finish the whole Quran in {d} days.",audioErr:"Couldn't play the recitation. Check your internet connection.",micErr:"Microphone not available. Allow microphone access in your browser settings.",noSR:"Word check needs Chrome on Android or Safari on iPhone.",heard:"Heard",matched:"words matched",offline:"You're offline — reading works, recitation needs internet.",tjSaved:"Practice saved",score:"score"},
 ml:{streak:"ദിവസ തുടർച്ച",noor:"നൂർ പോയിന്റ്",todayq:"ഇന്നത്തെ ദൗത്യം",quests:"ഇന്നത്തെ ദൗത്യങ്ങൾ",near:"അല്ലാഹു എപ്പോഴും അടുത്തുണ്ട്",benefit:"എന്തിന് നാം ഓതുന്നു",another:"മറ്റൊരു ഓർമപ്പെടുത്തൽ",sharecopy:"പങ്കുവെക്കുക",both:"രണ്ടും",hifzT:"മനഃപാഠം",addh:"മനഃപാഠം തുടങ്ങാം",addhint:"അല്ലെങ്കിൽ വായിക്കുമ്പോൾ ഏത് ആയത്തിലും “മനഃപാഠം” അമർത്തുക.",myhifz:"എന്റെ മനഃപാഠം",journeyT:"എന്റെ ഖുർആൻ യാത്ര",last12:"കഴിഞ്ഞ 12 ആഴ്ച",heatkey:"ഇളം: 1 · വയലറ്റ്: 2+ · സ്വർണം: ദിവസ ലക്ഷ്യം നേടി",khatam:"ജുസ്അ് തിരിച്ചുള്ള ഖത്മ് പുരോഗതി",badgesT:"സമ്മാനങ്ങൾ",tjlogT:"തജ്‌വീദ് പരിശീലനം",reflT:"ചിന്തകൾ",writeRefl:"ഒരു ചിന്ത എഴുതുക",sharej:"എന്റെ യാത്ര പങ്കുവെക്കുക",prefsT:"ക്രമീകരണം",yourname:"നിങ്ങളുടെ പേര്",uilang:"ആപ്പിന്റെ ഭാഷ",meaning:"അറബിയോടൊപ്പം കാണിക്കേണ്ട അർഥം",dailyT:"ദിവസ ലക്ഷ്യം (ആയത്തുകൾ)",reciter:"ഖാരിഅ്",speed:"പാരായണ വേഗത",remT:"ദിവസേനയുള്ള ഓർമപ്പെടുത്തൽ",remHow:"കലണ്ടർ ഓർമപ്പെടുത്തലുകളാണ് ഏറ്റവും വിശ്വസനീയം: ആപ്പ് അടച്ചിരുന്നാലും എല്ലാ ദിവസവും നിങ്ങളുടെ സമയത്ത് ഓർമിപ്പിക്കും.",tm:"പ്രഭാതം (ഫജ്റിന് ശേഷം)",te:"മഗ്‌രിബിന് ശേഷം",tn:"ഉറങ്ങും മുമ്പ്",addcal:"കലണ്ടറിൽ ഓർമപ്പെടുത്തൽ ചേർക്കുക",notif:"നോട്ടിഫിക്കേഷൻ ഓണാക്കുക",installT:"ഫോണിൽ ഇൻസ്റ്റാൾ ചെയ്യുക",installNow:"ഇപ്പോൾ ഇൻസ്റ്റാൾ ചെയ്യുക",srcT:"വിശ്വസനീയ ഉറവിടങ്ങൾ",dataT:"നിങ്ങളുടെ വിവരങ്ങൾ",dataNote:"നിങ്ങളുടെ പുരോഗതി ഈ ഫോണിൽ സൂക്ഷിക്കുന്നു. ഇടയ്ക്ക് ബാക്കപ്പ് എടുക്കുക; പുതിയ ഫോണിൽ അത് പുനഃസ്ഥാപിക്കാം.",backup:"ബാക്കപ്പ് ഡൗൺലോഡ്",restore:"ബാക്കപ്പ് പുനഃസ്ഥാപിക്കുക",reset:"എല്ലാ പുരോഗതിയും മായ്ക്കുക",tToday:"ഇന്ന്",tRead:"ഓതുക",tHifz:"മനഃപാഠം",tJourney:"യാത്ര",tPrefs:"ക്രമീകരണം",chooseS:"സൂറത്ത് തിരഞ്ഞെടുക്കുക",reflQ:"ചിന്തിക്കുക",yourrefl:"നിങ്ങളുടെ ചിന്ത",save:"സൂക്ഷിക്കുക (+5 നൂർ)",later:"പിന്നീട്",
 st1:"1 · ഖാരിഇനെ കേൾക്കുക",listen:"കേൾക്കുക",slow:"സാവധാനം കേൾക്കുക",loop3:"3 തവണ ആവർത്തിക്കുക",st2:"2 · നിങ്ങളുടെ ഓത്ത് റെക്കോർഡ് ചെയ്യുക",record:"റെക്കോർഡ്",stopRec:"നിർത്തുക",mine:"എന്റേത് കേൾക്കുക",compare:"ഖാരിഅ്, പിന്നെ ഞാൻ",st3:"3 · വാക്ക് പരിശോധന",wcHow:"ഉറക്കെ ഓതുക; ഓരോ വാക്കും ആപ്പ് ശ്രദ്ധിക്കും. ഇത് വാക്കുകൾ മാത്രമാണ് പരിശോധിക്കുന്നത്, തജ്‌വീദ് നിയമങ്ങളല്ല.",checkWords:"എന്റെ വാക്കുകൾ പരിശോധിക്കുക",listening:"ശ്രദ്ധിക്കുന്നു… ഇപ്പോൾ ഓതുക",st4:"4 · തജ്‌വീദ് പരിശോധിക്കുക",ckHow:"നിങ്ങളുടെ റെക്കോർഡിംഗ് ഖാരിഇന്റേതുമായി താരതമ്യം ചെയ്ത്, ശരിയായി പാലിച്ച നിയമങ്ങൾ ടിക്ക് ചെയ്യുക.",tjSave:"പരിശീലനം സൂക്ഷിക്കുക (+5 നൂർ)",tajweed:"തജ്‌വീദ്",
 qm:"പ്രഭാത വെളിച്ചം",qe:"മഗ്‌രിബിന് ശേഷം",qn:"ഉറങ്ങും മുമ്പ്",qmD:"അല്ലാഹുവിന്റെ വചനങ്ങളോടെ ദിവസം തുടങ്ങാം",qeD:"സൂര്യൻ അസ്തമിക്കുമ്പോൾ ഖുർആനിലേക്ക് മടങ്ങാം",qnD:"ശാന്തിയോടെ ദിവസം അവസാനിപ്പിക്കാം",start:"തുടങ്ങുക",cont:"തുടരുക",done:"പൂർത്തിയായി",now:"ഇപ്പോൾ",mulk:"അൽ മുൽക്",kursi:"ആയത്തുൽ കുർസിയ്യ്",baqend:"ബഖറയുടെ അവസാനം",
 recited:"ഓതി",recite:"ഓതിയതായി അടയാളപ്പെടുത്തുക",memo:"മനഃപാഠം",refl:"ചിന്ത",share:"പങ്കുവെക്കുക",prev:"മുമ്പത്തെ സൂറത്ത്",next:"അടുത്ത സൂറത്ത്",play:"കേൾക്കുക",playFrom:"ഇവിടെ നിന്ന് കേൾക്കുക",
 title:"നിങ്ങളുടെ ഖുർആൻ യാത്ര",greetM:"ശുഭ പ്രഭാതം",greetE:"ശുഭ സന്ധ്യ",greetN:"ശാന്തമായ രാത്രി",greetA:"ശുഭ ഉച്ച",days:"ദിവസം",
 celeSess:"ദൗത്യം പൂർത്തിയായി!",celePerf:"ദിവസ ലക്ഷ്യം നേടി!",reveal:"എല്ലാം കാണിക്കുക",again:"ഇനിയും പരിശീലിക്കണം",good:"എനിക്കറിയാം",due:"ആവർത്തിക്കാൻ",noDue:"ഇപ്പോൾ ആവർത്തിക്കാനൊന്നുമില്ല. ഒരു ആയത്ത് ചേർക്കുക, അല്ലെങ്കിൽ പിന്നീട് വരിക.",remove:"നീക്കുക",
 bStreak:"ഇപ്പോഴത്തെ തുടർച്ച",bBest:"മികച്ച തുടർച്ച",bNoor:"നൂർ പോയിന്റ്",bLevel:"നില",bAyahs:"ഓതിയ ആയത്തുകൾ",bKhatam:"ഖത്മ്",bHasanat:"ഏകദേശ ഹസനാത്ത്",bHifz:"മനഃപാഠമാക്കിയവ",noRefl:"ഇതുവരെ ചിന്തകളൊന്നുമില്ല. ഓരോ ദൗത്യത്തിന് ശേഷവും ഒരു ചോദ്യം ചോദിക്കും.",noTj:"ഇതുവരെ തജ്‌വീദ് പരിശീലനമില്ല. ഏത് ആയത്തിലും “തജ്‌വീദ്” അമർത്തി തുടങ്ങുക.",
 missed:"{s} സമയം കഴിഞ്ഞു. വൈകിയിട്ടില്ല — കുറവാണെങ്കിലും സ്ഥിരമായ കർമങ്ങളാണ് അല്ലാഹുവിന് പ്രിയം.",nowNudge:"{s} ദൗത്യത്തിന്റെ സമയമായി.",copied:"പകർത്തി — പങ്കുവെക്കാൻ പേസ്റ്റ് ചെയ്യുക",added:"മനഃപാഠ പട്ടികയിൽ ചേർത്തു",
 icsOk:"ഡൗൺലോഡ് ചെയ്ത ഫയൽ തുറന്ന് “Add” അല്ലെങ്കിൽ “Import” അമർത്തുക. എല്ലാ ദിവസവും ഓർമിപ്പിക്കും.",notifOn:"നോട്ടിഫിക്കേഷൻ ഓണായി. ഫോൺ ചിലപ്പോൾ അവ പരിമിതപ്പെടുത്തിയേക്കാം; കലണ്ടർ ഓർമപ്പെടുത്തലും നിലനിർത്തുക.",notifNo:"നോട്ടിഫിക്കേഷൻ ലഭ്യമല്ല / തടഞ്ഞിരിക്കുന്നു. കലണ്ടർ ഓർമപ്പെടുത്തൽ ഉപയോഗിക്കുക.",
 confirmReset:"എല്ലാം മായ്ക്കാൻ വീണ്ടും അമർത്തുക.",resetDone:"പുരോഗതി മായ്ച്ചു.",ayahs:"ആയത്തുകൾ",restored:"ബാക്കപ്പ് പുനഃസ്ഥാപിച്ചു",badFile:"ഇത് ഖുർആൻ ജേർണി ബാക്കപ്പ് ഫയലല്ല",
 remind:"ഇന്നത്തെ ഓർമപ്പെടുത്തൽ",display:"പ്രദർശനം",tjCol:"തജ്‌വീദ് നിറങ്ങൾ",tjShow:"തജ്‌വീദ് നിറങ്ങൾ കാണിക്കുക",tsize:"അറബി അക്ഷര വലുപ്പം",more:"കൂടുതൽ",nearLbl:"അല്ലാഹു എപ്പോഴും അടുത്തുണ്ട്",whyLbl:"എന്തിന് നാം ഓതുന്നു",surahDone:"സൂറത്ത് പൂർത്തിയായി!",tenMore:"ഇന്ന് {n} ആയത്തുകൾ",planT:"ഇന്നത്തെ ലക്ഷ്യം",planOf:"/",planLeft:"ആയത്തുകൾ ബാക്കി",planEnd:"ഖത്മ് പൂർത്തിയാകുന്നത്",planDays:"ദിവസം ഈ വേഗതയിൽ",planNext:"അടുത്തത്",planGo:"വായന തുടരുക",planDone:"ഇന്നത്തെ ലക്ഷ്യം പൂർത്തിയായി. അൽഹംദുലില്ലാഹ്!",khatamDone:"നിങ്ങൾ ഖുർആൻ മുഴുവൻ പൂർത്തിയാക്കി! പുതിയ ഖത്മ് തുടങ്ങട്ടെ?",newKhatam:"പുതിയ ഖത്മ് തുടങ്ങുക",
 dailyNote:"ദിവസം {n} ആയത്ത് വീതം ഓതിയാൽ {d} ദിവസം കൊണ്ട് ഖുർആൻ മുഴുവൻ പൂർത്തിയാകും.",audioErr:"പാരായണം പ്ലേ ചെയ്യാനായില്ല. ഇന്റർനെറ്റ് പരിശോധിക്കുക.",micErr:"മൈക്ക് ലഭ്യമല്ല. ബ്രൗസർ ക്രമീകരണത്തിൽ മൈക്ക് അനുവദിക്കുക.",noSR:"വാക്ക് പരിശോധനയ്ക്ക് ആൻഡ്രോയിഡിൽ Chrome അല്ലെങ്കിൽ ഐഫോണിൽ Safari വേണം.",heard:"കേട്ടത്",matched:"വാക്കുകൾ ശരി",offline:"ഓഫ്‌ലൈനാണ് — വായിക്കാം, പാരായണം കേൾക്കാൻ ഇന്റർനെറ്റ് വേണം.",tjSaved:"പരിശീലനം സൂക്ഷിച്ചു",score:"സ്കോർ"}};

const BADGES = [
 {id:"first",en:["First step","Completed your first quest"],ml:["ആദ്യ ചുവട്","ആദ്യ ദൗത്യം പൂർത്തിയാക്കി"],c:"#8b5cf6"},
 {id:"target",en:["On target","Met your daily target"],ml:["ലക്ഷ്യത്തിൽ","ദിവസ ലക്ഷ്യം നേടി"],c:"#f5c451"},
 {id:"t7",en:["7 targets in a row","Daily target 7 days running"],ml:["തുടർച്ചയായി 7 ലക്ഷ്യം","7 ദിവസം തുടർച്ചയായി ലക്ഷ്യം"],c:"#f5c451"},
 {id:"s3",en:["3-day streak","Three days in a row"],ml:["3 ദിവസ തുടർച്ച","തുടർച്ചയായി മൂന്ന് ദിവസം"],c:"#8b5cf6"},
 {id:"s7",en:["Week of light","7-day streak"],ml:["പ്രകാശ വാരം","7 ദിവസ തുടർച്ച"],c:"#a78bfa"},
 {id:"s30",en:["Month of Quran","30-day streak"],ml:["ഖുർആൻ മാസം","30 ദിവസ തുടർച്ച"],c:"#f5c451"},
 {id:"s100",en:["Steadfast","100-day streak"],ml:["ഉറച്ച മനസ്സ്","100 ദിവസ തുടർച്ച"],c:"#f472b6"},
 {id:"perfect",en:["Three lights","All three quests in one day"],ml:["മൂന്ന് വെളിച്ചം","ഒരു ദിവസം മൂന്ന് ദൗത്യങ്ങളും"],c:"#f5c451"},
 {id:"mulk",en:["Night guardian","Recited all of Al-Mulk"],ml:["രാത്രിയുടെ കാവൽ","സൂറത്തുൽ മുൽക് മുഴുവൻ ഓതി"],c:"#6366f1"},
 {id:"kursi",en:["Protected","Recited Ayat al-Kursi"],ml:["സംരക്ഷിതൻ","ആയത്തുൽ കുർസിയ്യ് ഓതി"],c:"#6366f1"},
 {id:"a1000",en:["1000 ayahs","Recited 1000 ayahs"],ml:["1000 ആയത്ത്","1000 ആയത്തുകൾ ഓതി"],c:"#f5c451"},
 {id:"juz",en:["One Juz","Completed a full Juz"],ml:["ഒരു ജുസ്അ്","ഒരു ജുസ്അ് പൂർത്തിയാക്കി"],c:"#8b5cf6"},
 {id:"juz10",en:["A third of the Quran","Completed 10 Juz"],ml:["ഖുർആനിന്റെ മൂന്നിലൊന്ന്","10 ജുസ്അ് പൂർത്തിയാക്കി"],c:"#a78bfa"},
 {id:"khatam",en:["Khatam","Completed the whole Quran"],ml:["ഖത്മ്","ഖുർആൻ മുഴുവൻ പൂർത്തിയാക്കി"],c:"#f472b6"},
 {id:"tj1",en:["Tajweed student","First tajweed practice"],ml:["തജ്‌വീദ് വിദ്യാർഥി","ആദ്യ തജ്‌വീദ് പരിശീലനം"],c:"#2fd0ff"},
 {id:"tj25",en:["Beautiful voice","25 tajweed practices"],ml:["മനോഹര ശബ്ദം","25 തജ്‌വീദ് പരിശീലനങ്ങൾ"],c:"#2fd0ff"},
 {id:"h1",en:["First ayah by heart","Memorised an ayah"],ml:["ആദ്യ മനഃപാഠം","ഒരു ആയത്ത് മനഃപാഠമാക്കി"],c:"#e879f9"},
 {id:"h10",en:["Heart of light","Memorised 10 ayahs"],ml:["പ്രകാശ ഹൃദയം","10 ആയത്തുകൾ മനഃപാഠം"],c:"#e879f9"},
 {id:"r1",en:["Thinker","First reflection"],ml:["ചിന്തകൻ","ആദ്യ ചിന്ത"],c:"#38bdf8"},
 {id:"r10",en:["Deep reflector","10 reflections"],ml:["ആഴമുള്ള ചിന്ത","10 ചിന്തകൾ"],c:"#38bdf8"}];
const QUICK = [[1,"Al-Fatiha"],[112,"Al-Ikhlas"],[113,"Al-Falaq"],[114,"An-Nas"],[103,"Al-Asr"],[108,"Al-Kawthar"],[[2,255],"Ayat al-Kursi"],[67,"Al-Mulk"]];
const BOXDAYS = [0,1,2,4,7,15,30];

/* ---------- state (saved on the device) ---------- */
const DEF = () => ({v:2, lang:'en', tr:'both', daily:30, fs:30, tj:true, rec:'ar.alafasy', speed:1, name:'', times:{m:'05:45',e:'18:40',n:'22:00'},
  read:'', pos:{s:1,a:1}, days:{}, noor:0, letters:0, total:0, best:0, hifz:{}, badges:{}, refl:0, tjlog:[], khatams:0, planStart:''});
let S = DEF(), JOURNAL = [];
const LK = 'qj.state.v2', JK = 'qj.journal.v1';
try { const x = JSON.parse(localStorage.getItem(LK) || 'null'); if (x) S = Object.assign(DEF(), x); } catch(e) {}
try { JOURNAL = JSON.parse(localStorage.getItem(JK) || '[]'); } catch(e) {}
if (!S.planStart) S.planStart = qday();
const t = k => (T[S.lang] && T[S.lang][k]) || T.en[k] || k;
const ML = () => S.lang === 'ml';
function save() { try { localStorage.setItem(LK, JSON.stringify(S)); } catch(e) {} }
function saveJournal() { try { localStorage.setItem(JK, JSON.stringify(JOURNAL)); } catch(e) {} }
try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch(e) {}

/* bitset of which of the 6236 ayahs have been recited in the current khatam */
let bits = new Uint8Array(780);
function loadBits() { bits = new Uint8Array(780); try { if (S.read) { const b = atob(S.read); for (let i = 0; i < b.length && i < 780; i++) bits[i] = b.charCodeAt(i); } } catch(e) {} }
function storeBits() { let s = ''; for (const x of bits) s += String.fromCharCode(x); S.read = btoa(s); }
const getBit = i => (bits[i>>3] >> (i&7)) & 1, setBit = i => bits[i>>3] |= 1 << (i&7);
const countBits = (a=0, b=TOTAL) => { let n = 0; for (let i = a; i < b; i++) n += getBit(i); return n; };
loadBits();

/* ---------- Quran data ---------- */
let META = null, OFF = [];
const loaded = {};
async function getJSON(name) { if (loaded[name]) return loaded[name]; const r = await fetch('data/' + name + '.json'); if (!r.ok) throw new Error(name); return loaded[name] = await r.json(); }
async function ensureMeta() { if (META) return; META = await getJSON('meta'); let o = 0; OFF = META.map(m => { const x = o; o += m.c; return x; }); }
async function ensureText() {
  await ensureMeta();
  const need = ['ar'];
  if (S.tj) need.push('tj');
  if (S.tr === 'en' || S.tr === 'both') need.push('en');
  if (S.tr === 'ml' || S.tr === 'both') need.push('ml');
  await Promise.all(need.map(getJSON));
}
const gidx = (s, a) => OFF[s-1] + a - 1;
const letterCount = txt => (txt.match(/[\u0621-\u064A\u0671]/g) || []).length;
const tjHTML = txt => esc(txt).replace(/\[([a-z])(?::\d+)?\[([^\]]*)\]/g, (m, c, x) => `<span class="tj-${c}">${x}</span>`);
const arHTML = (s, a) => (S.tj && loaded.tj) ? tjHTML(loaded.tj[s-1][a-1]) : esc(loaded.ar[s-1][a-1]);
const nextPos = (s, a) => a < META[s-1].c ? {s, a:a+1} : (s < 114 ? {s:s+1, a:1} : null);

/* ---------- time & days ---------- */
function period() { const now = new Date(), m = now.getHours()*60 + now.getMinutes(), e = toMin(S.times.e);
  if (m >= 180 && m < 720) return 'm'; if (m >= e-20 && m < e+120) return 'e'; if (m >= e+120 || m < 180) return 'n'; return 'a'; }
function day(k = qday()) { const d = S.days[k] || (S.days[k] = {m:0,e:0,n:0,c:{m:0,e:0,n:0},a:0}); d.seen = d.seen || {}; return d; }
const doneCount = d => d ? (d.m?1:0) + (d.e?1:0) + (d.n?1:0) : 0;
const active = d => d && (doneCount(d) || d.t);
const sessGoal = () => Math.max(1, Math.ceil(S.daily / 3));
function streak() { let k = qday(), n = 0; if (!active(S.days[k])) k = addDays(k, -1); while (active(S.days[k])) { n++; k = addDays(k, -1); } return n; }
function targetRun() { let k = qday(), n = 0; if (!(S.days[k] && S.days[k].t)) k = addDays(k, -1); while (S.days[k] && S.days[k].t) { n++; k = addDays(k, -1); } return n; }
function level() { let i = 0; while (i < LV.length-1 && S.noor >= LV[i+1]) i++; return i; }
const memCount = () => Object.values(S.hifz).filter(h => h.b >= 4).length;

/* ---------- rewards ---------- */
function award(id) { if (S.badges[id]) return; S.badges[id] = qday(); const b = BADGES.find(x => x.id === id); toast((ML() ? 'പുതിയ സമ്മാനം: ' : 'New reward: ') + (b[S.lang] || b.en)[0]); }
function checkBadges() {
  const st = streak(); S.best = Math.max(S.best || 0, st);
  const days = Object.values(S.days);
  if (days.some(d => doneCount(d))) award('first');
  if (days.some(d => d.t)) award('target');
  if (targetRun() >= 7) award('t7');
  if (S.best >= 3) award('s3'); if (S.best >= 7) award('s7'); if (S.best >= 30) award('s30'); if (S.best >= 100) award('s100');
  if (days.some(d => doneCount(d) === 3)) award('perfect');
  if (S.total >= 1000) award('a1000');
  if (META) {
    if (countBits(OFF[66], OFF[66]+30) === 30) award('mulk');
    if (getBit(gidx(2,255))) award('kursi');
    const jp = juzProgress(), full = jp.filter(p => p >= 1).length;
    if (full >= 1) award('juz'); if (full >= 10) award('juz10');
    if (countBits() === TOTAL) award('khatam');
  }
  if (S.tjlog.length >= 1) award('tj1'); if (S.tjlog.length >= 25) award('tj25');
  const mc = memCount(); if (mc >= 1) award('h1'); if (mc >= 10) award('h10');
  if (S.refl >= 1) award('r1'); if (S.refl >= 10) award('r10');
}
function juzProgress() { const tot = Array(30).fill(0), rd = Array(30).fill(0);
  META.forEach((m, si) => m.juz.forEach((j, ai) => { tot[j-1]++; if (getBit(OFF[si]+ai)) rd[j-1]++; }));
  return tot.map((x, i) => x ? rd[i]/x : 0); }

let activeSess = null;
function autoSess() { const p = period(), d = day(); if (p !== 'a' && !d[p]) return p; return ['m','e','n'].find(k => !d[k]) || (p === 'a' ? 'n' : p); }
function recite(s, a, el) {
  const i = gidx(s, a), d = day();
  if (d.seen[i]) { toast(t('recited') + ' ✓'); return; }
  const k = activeSess || autoSess(); activeSess = k;
  d.seen[i] = 1; d.c[k] = (d.c[k] || 0) + 1; d.a++; S.total++; S.noor += 1;
  S.letters += letterCount(loaded.ar[s-1][a-1]);
  if (!getBit(i)) { setBit(i); storeBits(); }
  const np = nextPos(s, a); if (np) S.pos = np;
  if (el) { el.classList.add('read'); const sl = el.querySelector('.seal'); if (sl) sl.outerHTML = SEAL(true, a); }
  const msgs = [];
  if (!d[k] && d.c[k] >= sessGoal()) { d[k] = 1; let pts = 10 + (period() === k ? 5 : 0); S.noor += pts; msgs.push([t('celeSess'), `+${pts} Noor` + (period() === k ? (ML() ? ' · കൃത്യസമയ ബോണസ്' : ' · on-time bonus') : '')]); }
  if (!d.t && d.a >= S.daily) { d.t = 1; S.noor += 30; msgs.push([t('celePerf'), `+30 Noor · ${d.a} ${t('ayahs')}`]); }
  checkBadges(); save(); renderSessBar();
  if (!msgs.length) {
    if (a === META[s-1].c && META[s-1].c >= 3) angel(t('surahDone'), META[s-1].en);
    else if (d.a % 10 === 0) { const [h, p] = pickAngel(); angel(h, t('tenMore').replace('{n}', d.a) + ' · ' + p); }
  }
  if (msgs.length) { const last = msgs[msgs.length-1]; celebrate((ML() ? 'മാഷാ അല്ലാഹ് · ' : 'MashaAllah · ') + last[0], msgs.map(m => m[1]).join(' · ') + ` · ${streak()} ${t('days')} ${t('streak')}`, () => openRefl()); }
}

/* ---------- Today ---------- */
function applyLang() { document.documentElement.lang = S.lang; document.body.classList.toggle('ml', ML()); document.querySelectorAll('[data-t]').forEach(e => e.textContent = t(e.dataset.t)); }
function ring(p) { const r = 50, c = 2*Math.PI*r, off = c*(1-Math.min(1,p));
  return `<svg class="ring" viewBox="0 0 120 120"><circle cx="60" cy="60" r="${r}" stroke="#2c2142" stroke-width="12" fill="none"/><circle cx="60" cy="60" r="${r}" stroke="url(#rg)" stroke-width="12" fill="none" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 60 60)"/><defs><linearGradient id="rg"><stop offset="0" stop-color="#a78bfa"/><stop offset="1" stop-color="#f5c451"/></linearGradient></defs></svg>`; }
function renderPlan() {
  const d = S.days[qday()], got = d ? d.a : 0, rd = META ? countBits() : 0, left = TOTAL - rd;
  // if today's target is still open, today counts as one of the reading days; otherwise reading resumes tomorrow
  const need = Math.ceil(left / S.daily);
  const eta = new Date(); eta.setDate(eta.getDate() + Math.max(0, got >= S.daily ? need : need - 1));
  const etaStr = eta.toLocaleDateString(ML() ? 'ml-IN' : 'en-GB', {day:'numeric', month:'long', year:'numeric'});
  const pos = S.pos, pm = META ? META[pos.s-1] : null;
  if (META && left === 0) { $('#planCard').innerHTML = `<div class="plan">${ring(1)}<div><h3>${t('khatamDone')}</h3><div class="row"><button class="btn gold" id="newKhatam">${t('newKhatam')}</button></div></div></div>`; return; }
  $('#planCard').innerHTML = `<div class="plan">${ring(got / S.daily)}<div>
    <h3>${t('planT')}: ${Math.min(got, S.daily)} ${t('planOf')} ${S.daily}</h3>
    <p>${got >= S.daily ? t('planDone') : (pm ? `${t('planNext')}: ${esc(pm.en)} ${pos.s}:${pos.a}` : '')}</p>
    <p>${left.toLocaleString()} ${t('planLeft')} · ${t('planEnd')} <b style="color:var(--gold)">${etaStr}</b></p>
    <div class="row"><button class="btn${got >= S.daily ? ' ghost' : ' gold'}" data-go="pos" data-s="">${t('planGo')}</button></div></div></div>`;
}
function renderToday() {
  const p = period(), d = S.days[qday()], st = streak();
  $('#greet').textContent = `Assalamu alaikum${S.name ? ', ' + S.name : ''} · ${t({m:'greetM',e:'greetE',n:'greetN',a:'greetA'}[p])}`;
  $('#heroTitle').textContent = t('title');
  $('#dateLine').textContent = new Date().toLocaleDateString(ML() ? 'ml-IN' : 'en-GB', {weekday:'long', day:'numeric', month:'long'});
  $('#sStreak').textContent = st; $('#sNoor').textContent = S.noor.toLocaleString(); $('#sToday').textContent = doneCount(d) + '/3';
  const L = level(), lo = LV[L], hi = LV[L+1];
  $('#lvlName').textContent = (ML() ? 'നില ' : 'Level ') + (L+1) + ' · ' + LEVELS[S.lang][L];
  $('#lvlNext').textContent = hi ? `${S.noor-lo}/${hi-lo}` : '∞';
  $('#lvlBar').style.width = (hi ? Math.min(100, (S.noor-lo)/(hi-lo)*100) : 100) + '%';
  drawGarden(st, Object.values(S.days).filter(x => x.t).length, Object.values(S.days).filter(active).length, p);
  renderPlan();
  const icons = {m:'<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="14" r="4"/><path d="M12 4v3M4 14H2M22 14h-2M5.6 7.6l1.5 1.5M18.4 7.6l-1.5 1.5M3 20h18"/></svg>',
    e:'<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 17a5 5 0 0 1 10 0M2 17h20M5 21h14M12 3v4M4.2 9.2l1.4 1.4M19.8 9.2l-1.4 1.4"/></svg>',
    n:'<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/><path d="M17 3l.6 1.4L19 5l-1.4.6L17 7l-.6-1.4L15 5l1.4-.6z"/></svg>'};
  const g = sessGoal();
  $('#quests').innerHTML = ['m','e','n'].map(k => {
    const dn = d && d[k], c = (d && d.c[k]) || 0, isNow = p === k && !dn;
    const extra = k === 'n' && !dn ? `<div class="qb"><button class="chip" data-go="67:1" data-s="n">${t('mulk')}</button><button class="chip" data-go="2:255" data-s="n">${t('kursi')}</button><button class="chip" data-go="2:285" data-s="n">${t('baqend')}</button></div>` : '';
    return `<div class="quest${dn?' done':''}${isNow?' now':''}"><div class="ic">${icons[k]}</div><div><h3>${t('q'+k)} <span class="mute small">· ${esc(S.times[k])}${isNow?' · '+t('now'):''}</span></h3><p>${dn ? t('done')+' ✓' : `${t('q'+k+'D')} · ${Math.min(c,g)}/${g} ${t('ayahs')}`}</p>${extra}</div>
    <div>${dn ? '<span class="tick"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 12l5 5 9-10"/></svg></span>' : `<button class="btn${isNow?' gold':''} sm" data-go="pos" data-s="${k}">${c ? t('cont') : t('start')}</button>`}</div></div>`; }).join('');
  renderNear(); renderHadith();
}
let hIdx = Math.floor(Date.now()/864e5) % HADITH.length;
function renderHadith() { const h = HADITH[hIdx];
  $('#hadithCard').innerHTML = `<div class="lbl">${IC.book}${t('whyLbl')}</div><p class="${ML()?'mlt':''}">${esc(ML()?h.ml:h.en)}</p>${ML()?`<p class="small mute" style="margin:0">${esc(h.en)}</p>`:''}
  <div class="foot"><span class="ref" style="margin:0">${esc(h.ref)}</span><span class="row"><button class="ibtn ghost" id="nextHadith" aria-label="${t('another')}">${IC.next}</button><button class="ibtn ghost" data-share="h" aria-label="${t('share')}">${IC.share}</button></span></div>`; }
async function renderNear() {
  const [s, a] = NEAR[Math.floor(Date.now()/864e5) % NEAR.length];
  try { await ensureMeta(); const ar = await getJSON('ar'), tr = await getJSON(ML() ? 'ml' : 'en');
    $('#nearCard').innerHTML = `<div class="lbl">${IC.moon}${t('nearLbl')}</div><div class="ar">${esc(ar[s-1][a-1])}</div><div class="tl ${ML()?'mlt':''}">${esc(tr[s-1][a-1])}</div>
    <div class="foot"><span class="ref" style="margin:0">Quran ${s}:${a} · ${esc(META[s-1].en)}</span><button class="ibtn ghost" data-share="n" aria-label="${t('share')}" style="color:#fff">${IC.share}</button></div>`;
    $('#nearCard').dataset.txt = `${ar[s-1][a-1]}\n\n${tr[s-1][a-1]}\n— Quran ${s}:${a}`;
  } catch(e) { $('#nearCard').innerHTML = '<p>“And when My servants ask you concerning Me — indeed I am near.” (Quran 2:186)</p>'; }
}
function drawGarden(st, tgt, act, p) {
  const W = 400, H = 210, sky = {m:['#c084fc','#3b0764'], e:['#f472b6','#2e1065'], n:['#1e0b3d','#000000'], a:['#a78bfa','#2e1065']}[p];
  let r = Math.min(1, 0.35 + st/30), seed = 7; const rnd = () => (seed = (seed*16807) % 2147483647) / 2147483647;
  let g = `<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[0]}"/></linearGradient><radialGradient id="gl"><stop offset="0" stop-color="#ffe7a3" stop-opacity=".9"/><stop offset="1" stop-color="#ffe7a3" stop-opacity="0"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#sk)"/>`;
  for (let i = 0; i < (p === 'n' ? 60 : 25); i++) g += `<circle cx="${(rnd()*W).toFixed(1)}" cy="${(rnd()*120).toFixed(1)}" r="${(rnd()*1.3+.3).toFixed(1)}" fill="#fff" opacity="${(rnd()*.7+.2).toFixed(2)}"/>`;
  if (p === 'm') g += `<circle cx="70" cy="150" r="60" fill="url(#gl)"/><circle cx="70" cy="150" r="20" fill="#ffe7a3"/>`;
  else g += `<circle cx="330" cy="44" r="18" fill="#fbe7a6"/><circle cx="338" cy="38" r="16" fill="${sky[1]}"/>`;
  g += `<path d="M0 165 Q100 140 200 158 T400 150 V210 H0z" fill="#12061f"/><path d="M0 180 Q120 165 230 178 T400 172 V210 H0z" fill="#000"/>`;
  const sp = Math.min(act, 36); for (let i = 0; i < sp; i++) { const x = 12 + ((i*37) % 376), y = 186 + ((i*13) % 16), h = 6 + (i%4)*2; g += `<path d="M${x} ${y}v-${h}" stroke="#7c3aed" stroke-width="2"/><circle cx="${x}" cy="${y-h}" r="2.6" fill="${i%5===0?'#f5c451':'#c4b5fd'}"/>`; }
  const cx = 200, base = 172, th = 40 + 50*r;
  g += `<path d="M${cx-6} ${base} Q${cx-4} ${base-th/2} ${cx-2} ${base-th} L${cx+2} ${base-th} Q${cx+4} ${base-th/2} ${cx+7} ${base}z" fill="#3b2a4f"/>`;
  const leaves = Math.min(70, 6 + st*3), R = 26 + 44*r; seed = 11;
  for (let i = 0; i < leaves; i++) { const an = rnd()*Math.PI*2, d = Math.sqrt(rnd()); const x = cx + Math.cos(an)*R*d*1.25, y = base - th - 6 + Math.sin(an)*R*d*.75; g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(7+rnd()*7*r).toFixed(1)}" fill="${['#6d28d9','#7c3aed','#8b5cf6','#5b21b6'][i%4]}" opacity=".95"/>`; }
  const fr = Math.min(tgt, 24); seed = 23; for (let i = 0; i < fr; i++) { const an = rnd()*Math.PI*2, d = Math.sqrt(rnd())*.9; g += `<circle cx="${(cx+Math.cos(an)*R*d*1.2).toFixed(1)}" cy="${(base-th-6+Math.sin(an)*R*d*.7).toFixed(1)}" r="4" fill="#f5c451"/>`; }
  g += `<text x="16" y="200" font-size="12" font-weight="700" fill="#e9defc" font-family="Figtree,sans-serif">${ML() ? `${st} ദിവസം · ${tgt} സ്വർണ ഫലങ്ങൾ` : `${st}-day tree · ${tgt} golden fruits`}</text>`;
  $('#garden').innerHTML = g;
}

/* ---------- Recitation audio ---------- */
const audio = new Audio(); audio.preload = 'auto';
let playing = null, cont = false, loops = 0, afterPlay = null;
const reciter = () => RECITERS.find(r => r.id === S.rec) || RECITERS[0];
const audioURL = (s, a) => { const r = reciter(); return `https://cdn.islamic.network/quran/audio/${r.br}/${r.id}/${OFF[s-1]+a}.mp3`; };
function markPlaying() { document.querySelectorAll('.ayah.playing').forEach(e => e.classList.remove('playing'));
  if (playing && view === 'read' && curS === playing.s) { const el = document.getElementById('a' + playing.a); if (el) { el.classList.add('playing'); if (cont) el.scrollIntoView({block:'center', behavior:'smooth'}); } } }
function playAyah(s, a, opts = {}) {
  cont = !!opts.cont; loops = opts.loops || 0; afterPlay = opts.after || null;
  playing = {s, a}; audio.src = audioURL(s, a); audio.playbackRate = opts.rate || +S.speed || 1;
  audio.play().catch(() => toast(navigator.onLine ? t('audioErr') : t('offline')));
  $('#player').classList.add('on'); $('#plTitle').textContent = `${META[s-1].en} ${s}:${a} · ${reciter().n.split(' (')[0]}`; $('#plPlay').innerHTML = IC.pause;
  markPlaying();
}
function stopAudio() { audio.pause(); playing = null; cont = false; afterPlay = null; $('#player').classList.remove('on'); markPlaying(); }
audio.addEventListener('ended', () => {
  if (loops > 1) { loops--; audio.currentTime = 0; audio.play().catch(()=>{}); return; }
  if (afterPlay) { const f = afterPlay; afterPlay = null; f(); return; }
  if (cont && playing) { const np = nextPos(playing.s, playing.a); if (np && np.s === playing.s) { playAyah(np.s, np.a, {cont:true}); return; } }
  stopAudio();
});
audio.addEventListener('error', () => { if (playing) toast(navigator.onLine ? t('audioErr') : t('offline')); });
audio.addEventListener('pause', () => { $('#plPlay').innerHTML = IC.play; $('#playAll').innerHTML = IC.play; $('#playAll').classList.remove('on'); });
audio.addEventListener('play', () => { $('#plPlay').innerHTML = IC.pause; $('#playAll').innerHTML = IC.pause; $('#playAll').classList.add('on'); });
$('#plPlay').onclick = () => { if (audio.paused) audio.play().catch(()=>{}); else audio.pause(); };
$('#plStop').onclick = stopAudio;
$('#plNext').innerHTML = IC.next; $('#plStop').innerHTML = svg('<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/>'); $('#plPlay').innerHTML = IC.pause;
$('#plNext').onclick = () => { if (!playing) return; const np = nextPos(playing.s, playing.a); if (np) playAyah(np.s, np.a, {cont}); };

/* ---------- Reader ---------- */
let curS = S.pos.s;
async function renderReader(s = curS, scrollA) {
  curS = s; const box = $('#reader');
  try { await ensureText(); } catch(e) { box.innerHTML = '<p class="banner">Could not load the Quran text. Check your connection and reopen.</p>'; return; }
  const m = META[s-1]; $('#pickSurah').innerHTML = `${s}. ${esc(m.en)} ${IC.down}`;
  $('#trSeg').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === S.tr));
  syncDisp();
  document.documentElement.style.setProperty('--afs', S.fs + 'px');
  const d = day(), EN = loaded.en, MLT = loaded.ml;
  const rows = loaded.ar[s-1].map((_, ix) => { const a = ix+1, i = gidx(s, a), rd = getBit(i), today = d.seen[i];
    let tl = '';
    if ((S.tr === 'en' || S.tr === 'both') && EN) tl += `<p class="tl">${esc(EN[s-1][ix])}${S.tr === 'both' ? '<small>Saheeh International</small>' : ''}</p>`;
    if ((S.tr === 'ml' || S.tr === 'both') && MLT) tl += `<p class="tl mlt">${esc(MLT[s-1][ix])}${S.tr === 'both' ? '<small>ചെറിയമുണ്ടം അബ്ദുൽ ഹമീദ്, പറപ്പൂർ</small>' : ''}</p>`;
    return `<article class="ayah${rd?' read':''}" id="a${a}" data-a="${a}"><div class="head">${SEAL(rd, a)}<span class="small mute">${s}:${a}</span></div><div class="ar">${arHTML(s, a)}</div>${tl}
    <div class="acts"><button class="rd" data-act="r">${today ? IC.check + t('recited') : IC.check + t('recite')}</button>
    <span class="grp"><button class="ibtn" data-act="p" aria-label="${t('playFrom')} ${a}">${IC.play}</button><button class="ibtn" data-act="m" aria-label="${t('more')}" aria-expanded="false">${IC.more}</button></span></div>
    <div class="more"><button data-act="t">${IC.mic}${t('tajweed')}</button><button data-act="h">${IC.heart}${S.hifz[s+':'+a] ? '✓ ' : ''}${t('memo')}</button><button data-act="f">${IC.pen}${t('refl')}</button><button data-act="c">${IC.share}${t('share')}</button></div></article>`; }).join('');
  box.innerHTML = `<div class="shead"><div class="ar">${esc(m.ar)}</div><h2>${esc(m.en)}</h2><p class="mute small" style="margin:4px 0 0">${esc(m.tr)} · ${m.c} ${t('ayahs')} · ${m.type === 'Meccan' ? 'Makki' : 'Madani'}</p>
</div>
    ${s !== 1 && s !== 9 ? '<div class="ar bism">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>' : ''}${rows}
    <div class="pager"><button class="btn ghost sm" data-nav="${s-1}" ${s === 1 ? 'disabled' : ''}>← ${t('prev')}</button><button class="btn sm" data-nav="${s+1}" ${s === 114 ? 'disabled' : ''}>${t('next')} →</button></div>`;
  renderSessBar(); markPlaying();
  if (scrollA && scrollA > 1) { const el = document.getElementById('a' + scrollA); if (el) requestAnimationFrame(() => el.scrollIntoView({block:'start'})); } else window.scrollTo(0, 0);
}
function renderSessBar() {
  const b = $('#sessBox'), d = day(), got = d.a;
  const k = activeSess, g = sessGoal();
  b.innerHTML = `<div class="sess"><b>${k ? t('q'+k) + ' · ' + (d[k] ? '✓' : Math.min(d.c[k]||0, g) + '/' + g) : t('planT')}</b><div class="bar"><i style="width:${Math.min(100, got/S.daily*100)}%"></i></div><span>${Math.min(got, S.daily)}/${S.daily}</span></div>`;
}
$('#reader').addEventListener('click', e => {
  const nb = e.target.closest('[data-nav]'); if (nb) { renderReader(+nb.dataset.nav); return; }
  const btn = e.target.closest('[data-act]'); if (!btn) return;
  const art = btn.closest('.ayah'), a = +art.dataset.a, s = curS, act = btn.dataset.act;
  if (act === 'r') { recite(s, a, art); btn.innerHTML = IC.check + t('recited'); }
  if (act === 'm') { const o = art.classList.toggle('open'); btn.setAttribute('aria-expanded', o); }
  if (act === 'p') { if (playing && playing.s === s && playing.a === a && !audio.paused) audio.pause(); else playAyah(s, a, {cont:true}); }
  if (act === 't') openTajweed(s, a);
  if (act === 'h') { addHifz(s, a); btn.innerHTML = IC.heart + '✓ ' + t('memo'); }
  if (act === 'f') openRefl(s, a);
  if (act === 'c') shareText(ayahShareText(s, a));
});
function ayahShareText(s, a) {
  let txt = `﴿${loaded.ar[s-1][a-1]}﴾\n\n`;
  if (loaded.en && S.tr !== 'ml') txt += `${loaded.en[s-1][a-1]}\n`;
  if (loaded.ml && S.tr !== 'en') txt += `${loaded.ml[s-1][a-1]}\n`;
  return txt + `\n— Quran ${s}:${a} (${META[s-1].en})`;
}
async function shareText(txt) {
  if (navigator.share) { try { await navigator.share({text: txt}); return; } catch(e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(txt); toast(t('copied')); } catch(e) { toast('Copy not allowed'); }
}
function syncDisp() { $('#trSeg').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === S.tr)); $('#tjToggle').classList.toggle('on', S.tj); $('#fsPreview').style.fontSize = S.fs + 'px'; document.documentElement.style.setProperty('--afs', S.fs + 'px'); }
$('#playAll').innerHTML = IC.play; $('#dispBtn').innerHTML = IC.aa;
$('#dispBtn').onclick = () => { syncDisp(); openSheet('#dispSheet'); };
$('#playAll').onclick = () => { if (playing && playing.s === curS && !audio.paused) { audio.pause(); return; } playAyah(curS, 1, {cont:true}); };
$('#trSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.tr = b.dataset.v; save(); syncDisp(); renderReader(curS, firstVisible()); });
$('#tjToggle').onclick = () => { S.tj = !S.tj; save(); syncDisp(); renderReader(curS, firstVisible()); };
$('#fsMinus').onclick = () => { S.fs = Math.max(20, S.fs-2); save(); syncDisp(); };
$('#fsPlus').onclick = () => { S.fs = Math.min(52, S.fs+2); save(); syncDisp(); };
function firstVisible() { const el = [...document.querySelectorAll('#reader .ayah')].find(x => x.getBoundingClientRect().bottom > 80); return el ? +el.dataset.a : 1; }
$('#pickSurah').onclick = async () => { await ensureMeta(); renderSList(''); openSheet('#surahSheet'); };
$('#sSearch').addEventListener('input', e => renderSList(e.target.value));
function renderSList(q) { q = q.trim().toLowerCase();
  $('#sList').innerHTML = META.filter(m => !q || String(m.n) === q || m.en.toLowerCase().includes(q) || m.tr.toLowerCase().includes(q)).map(m => { const r = countBits(OFF[m.n-1], OFF[m.n-1]+m.c);
    return `<button data-s="${m.n}"><span class="num">${m.n}</span><span><b>${esc(m.en)}</b><br><span class="small mute">${esc(m.tr)} · ${r}/${m.c}</span></span><span class="ar">${esc(m.ar.replace('سُورَةُ ',''))}</span></button>`; }).join(''); }
$('#sList').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; closeSheets(); renderReader(+b.dataset.s); });
function openSheet(id) { $(id).classList.add('on'); }
function closeSheets() { document.querySelectorAll('.sheet.on').forEach(s => s.classList.remove('on')); stopListening(); }
document.querySelectorAll('.sheet').forEach(sh => sh.addEventListener('click', e => { if (e.target === sh || e.target.closest('[data-close]')) closeSheets(); }));
addEventListener('keydown', e => { if (e.key === 'Escape') closeSheets(); });

function goRead(s, a, k) { activeSess = k || null; if (view === 'read') renderReader(s, a); else { pend = [s, a]; location.hash = 'read'; } }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-go]'); if (!b || !b.closest('#v-today')) return;
  let s, a; if (b.dataset.go === 'pos') { s = S.pos.s; a = S.pos.a; } else [s, a] = b.dataset.go.split(':').map(Number);
  goRead(s, a, b.dataset.s || null);
});
document.addEventListener('click', e => { if (e.target.id === 'newKhatam') { S.khatams = (S.khatams||0) + 1; bits = new Uint8Array(780); storeBits(); S.pos = {s:1, a:1}; save(); renderToday(); } });

/* ---------- Tajweed practice ---------- */
let tjCur = null, recorder = null, recChunks = [], myURL = null, sr = null;
const myAudio = new Audio();
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
async function openTajweed(s, a) {
  await ensureMeta(); await getJSON('tj'); await getJSON('ar');
  tjCur = {s, a}; if (myURL) { URL.revokeObjectURL(myURL); myURL = null; }
  $('#tjMine').disabled = true; $('#tjCompare').disabled = true; $('#tjRecNote').textContent = ''; $('#tjWordOut').innerHTML = '';
  $('#tjTitle').textContent = `${t('tajweed')} · ${META[s-1].en} ${s}:${a}`;
  const raw = loaded.tj[s-1][a-1];
  $('#tjText').innerHTML = tjHTML(raw);
  const codes = [...new Set([...raw.matchAll(/\[([a-z])/g)].map(m => RULEMAP[m[1]] || m[1]))].filter(c => RULES[c]);
  $('#tjLegend').innerHTML = codes.map(c => `<span><i style="background:${RCOL[c]}"></i>${esc(RULES[c][ML() ? 2 : 0])}</span>`).join('');
  const L = ML() ? [2,3] : [0,1];
  $('#tjChecks').innerHTML = [...codes.map(c => [c, RULES[c][L[0]], RULES[c][L[1]], RCOL[c]]), ...ALWAYS.map(x => [x[0], x[ML()?3:1], x[ML()?4:2], '#a78bfa'])]
    .map(([c, n, how, col]) => `<label class="cb"><input type="checkbox" data-rule="${c}"><span><b style="color:${col}">${esc(n)}</b>${esc(how)}</span></label>`).join('');
  $('#tjWordBox').hidden = false;
  openSheet('#tjSheet');
}
$('#tjListen').onclick = () => tjCur && playAyah(tjCur.s, tjCur.a);
$('#tjSlow').onclick = () => tjCur && playAyah(tjCur.s, tjCur.a, {rate:0.7});
$('#tjLoop').onclick = () => tjCur && playAyah(tjCur.s, tjCur.a, {loops:3});
$('#tjRec').onclick = async () => {
  if (recorder && recorder.state === 'recording') { recorder.stop(); return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({audio:true});
    stopAudio(); recChunks = [];
    recorder = new MediaRecorder(stream);
    recorder.ondataavailable = e => e.data.size && recChunks.push(e.data);
    recorder.onstop = () => { stream.getTracks().forEach(tr => tr.stop());
      if (myURL) URL.revokeObjectURL(myURL);
      myURL = URL.createObjectURL(new Blob(recChunks, {type: recorder.mimeType || 'audio/webm'}));
      $('#tjMine').disabled = false; $('#tjCompare').disabled = false; $('#tjRec').textContent = t('record'); $('#tjRecNote').textContent = ML() ? 'റെക്കോർഡ് ചെയ്തു. ഇനി താരതമ്യം ചെയ്യുക.' : 'Recorded. Now compare with the reciter.'; };
    recorder.start(); $('#tjRec').textContent = '■ ' + t('stopRec'); $('#tjRecNote').textContent = ML() ? 'റെക്കോർഡ് ചെയ്യുന്നു… ഓതുക' : 'Recording… recite now';
  } catch(e) { $('#tjRecNote').textContent = t('micErr'); }
};
$('#tjMine').onclick = () => { if (myURL) { stopAudio(); myAudio.src = myURL; myAudio.play().catch(()=>{}); } };
$('#tjCompare').onclick = () => { if (!tjCur || !myURL) return; playAyah(tjCur.s, tjCur.a, {after: () => { $('#player').classList.remove('on'); playing = null; markPlaying(); myAudio.src = myURL; myAudio.play().catch(()=>{}); }}); };
const norm = w => w.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u200c]/g, '').replace(/[ٱأإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[^\u0621-\u064A]/g, '');
function lev(a, b) { const m = a.length, n = b.length; if (!m) return n; if (!n) return m; let p = Array.from({length:n+1}, (_, i) => i);
  for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j]+1, c[j-1]+1, p[j-1] + (a[i-1] === b[j-1] ? 0 : 1)); p = c; } return p[n]; }
function stopListening() { try { sr && sr.abort(); } catch(e) {} sr = null; }
$('#tjWords').onclick = () => {
  if (!SR) { $('#tjWordOut').innerHTML = `<p class="small mute" style="direction:ltr">${esc(t('noSR'))}</p>`; return; }
  if (sr) { sr.stop(); return; }
  stopAudio();
  const target = loaded.ar[tjCur.s-1][tjCur.a-1].split(/\s+/).filter(w => norm(w));
  sr = new SR(); sr.lang = 'ar-SA'; sr.interimResults = true; sr.continuous = true; sr.maxAlternatives = 1;
  let heard = '';
  const show = final => {
    const hw = heard.split(/\s+/).map(norm).filter(Boolean); const used = new Set(); let ok = 0;
    const html = target.map(w => { const n = norm(w); let hit = -1;
      for (let j = 0; j < hw.length; j++) { if (used.has(j)) continue; const d = lev(n, hw[j]); if (d === 0 || (n.length > 3 && d <= 1) || (n.length > 6 && d <= 2)) { hit = j; break; } }
      if (hit >= 0) { used.add(hit); ok++; }
      return `<span class="${hit >= 0 ? 'ok' : (final ? 'miss' : '')}">${esc(w)}</span>`; }).join('');
    $('#tjWordOut').innerHTML = html + (final ? `<p class="small" style="direction:ltr;width:100%;margin:6px 0 0"><b>${ok}/${target.length}</b> ${t('matched')}</p>` : '');
  };
  sr.onresult = e => { heard = ''; for (let i = 0; i < e.results.length; i++) heard += ' ' + e.results[i][0].transcript; show(false); };
  sr.onerror = e => { $('#tjWordOut').innerHTML = `<p class="small mute" style="direction:ltr">${esc(e.error === 'not-allowed' ? t('micErr') : t('noSR'))}</p>`; };
  sr.onend = () => { sr = null; $('#tjWords').textContent = t('checkWords'); if (heard.trim()) show(true); };
  try { sr.start(); $('#tjWords').textContent = '■ ' + t('listening'); show(false); } catch(e) { sr = null; }
};
$('#tjSave').onclick = () => {
  if (!tjCur) return;
  const cbs = [...document.querySelectorAll('#tjChecks input')], ok = cbs.filter(c => c.checked).length;
  S.tjlog.unshift({t: Date.now(), day: qday(), ref: tjCur.s + ':' + tjCur.a, ok, of: cbs.length});
  S.tjlog = S.tjlog.slice(0, 500); S.noor += 5; checkBadges(); save();
  closeSheets(); const [ah] = pickAngel(); angel(ah, `${t('tjSaved')} · ${ok}/${cbs.length} · +5 Noor`);
};

/* ---------- Memorise ---------- */
function addHifz(s, a) { const k = s + ':' + a; if (!S.hifz[k]) { S.hifz[k] = {b:0, due:qday(), add:qday()}; save(); toast(t('added')); } }
async function addSurahHifz(x) { await ensureMeta(); if (Array.isArray(x)) addHifz(x[0], x[1]); else { for (let a = 1; a <= META[x-1].c; a++) { const k = x + ':' + a; if (!S.hifz[k]) S.hifz[k] = {b:0, due:qday(), add:qday()}; } save(); toast(t('added')); } renderHifz(); }
let hq = [];
async function renderHifz() {
  $('#hifzQuick').innerHTML = QUICK.map((q, i) => `<button class="chip" data-q="${i}">${esc(q[1])}</button>`).join('');
  try { await ensureMeta(); await getJSON('ar'); } catch(e) { return; }
  const tr = await getJSON(ML() ? 'ml' : 'en');
  $('#hifzVerse').textContent = tr[53][16]; $('#hifzVerse').className = ML() ? 'mlt' : '';
  const keys = Object.keys(S.hifz).sort((x, y) => { const [a1,b1] = x.split(':').map(Number), [a2,b2] = y.split(':').map(Number); return a1-a2 || b1-b2; });
  const today = qday(); hq = keys.filter(k => S.hifz[k].due <= today);
  $('#hifzList').innerHTML = keys.map(k => { const h = S.hifz[k], [s] = k.split(':').map(Number);
    return `<div class="hitem"><span><b>${esc(META[s-1].en)} ${k}</b><br><span class="boxes">${[1,2,3,4,5,6].map(i => `<i class="${h.b >= i ? 'f' : ''}"></i>`).join('')}</span></span><span class="row"><span class="small mute">${h.due <= today ? t('due') : h.due}</span><button class="btn ghost sm" data-rm="${k}" aria-label="${t('remove')} ${k}">×</button></span></div>`; }).join('');
  renderPractice(tr);
}
function renderPractice(tr) {
  const box = $('#hifzPractice');
  if (!hq.length) { box.innerHTML = `<div class="card"><p style="margin:0">${t('noDue')}</p></div>`; return; }
  const k = hq[0], [s, a] = k.split(':').map(Number), words = loaded.ar[s-1][a-1].split(/\s+/).filter(Boolean), h = S.hifz[k];
  const show = Math.max(1, Math.round(words.length * (h.b >= 3 ? 0.1 : h.b >= 1 ? 0.3 : 0.5)));
  box.innerHTML = `<div class="card"><div class="row" style="justify-content:space-between"><b>${esc(META[s-1].en)} ${k}</b><span class="small mute">${hq.length} ${t('due')}</span></div>
  <p class="${ML()?'mlt':''} mute" style="margin:8px 0 0">${esc(tr[s-1][a-1])}</p>
  <div class="mask" id="mask">${words.map((w, i) => `<button class="${i < show ? '' : 'h'}" aria-label="word ${i+1}">${esc(w)}</button>`).join('')}</div>
  <div class="row"><button class="btn ghost sm" id="hListen">▶ ${t('loop3')}</button><button class="btn ghost sm" id="hReveal">${t('reveal')}</button><button class="btn ghost" id="hAgain">${t('again')}</button><button class="btn gold" id="hGood">${t('good')}</button></div></div>`;
  $('#mask').onclick = e => { const b = e.target.closest('button'); if (b) b.classList.remove('h'); };
  $('#hListen').onclick = () => playAyah(s, a, {loops:3});
  $('#hReveal').onclick = () => $('#mask').querySelectorAll('.h').forEach(b => b.classList.remove('h'));
  $('#hAgain').onclick = () => { h.b = Math.max(0, h.b-1); h.due = qday(); hq.push(hq.shift()); S.noor += 1; save(); renderPractice(tr); };
  $('#hGood').onclick = () => { const was = h.b; h.b = Math.min(6, h.b+1); h.due = addDays(qday(), BOXDAYS[h.b]); S.noor += 3;
    if (was < 4 && h.b >= 4) { S.noor += 15; angel(ML() ? 'മാഷാ അല്ലാഹ്' : 'MashaAllah', ML() ? 'മനഃപാഠമായി! +15 നൂർ' : 'Memorised by heart · +15 Noor'); } hq.shift(); checkBadges(); save(); renderHifz(); };
}
$('#hifzQuick').addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (b) addSurahHifz(QUICK[+b.dataset.q][0]); });
$('#hifzList').addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (b) { delete S.hifz[b.dataset.rm]; save(); renderHifz(); } });

/* ---------- Reflections ---------- */
let reflRef = null;
async function openRefl(s, a) {
  reflRef = s ? `${s}:${a}` : null; const P = PROMPTS[S.lang]; $('#reflPrompt').textContent = P[Math.floor(Math.random()*P.length)];
  $('#reflText').value = ''; $('#reflAyah').innerHTML = '';
  if (s) { await getJSON('ar'); $('#reflAyah').innerHTML = `<div class="card"><div class="ar" style="font-size:22px">${esc(loaded.ar[s-1][a-1])}</div><div class="small mute">Quran ${s}:${a}</div></div>`; }
  openSheet('#reflSheet');
}
$('#reflSkip').onclick = closeSheets;
$('#reflSave').onclick = () => {
  const txt = $('#reflText').value.trim(); if (!txt) { closeSheets(); return; }
  JOURNAL.unshift({id:'r'+Date.now(), t:Date.now(), day:qday(), ref:reflRef, q:$('#reflPrompt').textContent, text:txt});
  saveJournal(); S.refl++; S.noor += 5; checkBadges(); save();
  closeSheets(); toast(ML() ? 'സൂക്ഷിച്ചു · +5 നൂർ' : 'Saved · +5 Noor');
  if (view === 'journey') renderJourney();
};
$('#newRefl').onclick = () => openRefl();

/* ---------- Journey ---------- */
async function renderJourney() {
  try { await ensureMeta(); } catch(e) {}
  const rd = META ? countBits() : 0;
  const items = [[t('bStreak'), streak(), 'g'], [t('bBest'), Math.max(S.best||0, streak())], [t('bNoor'), S.noor.toLocaleString(), 'g'], [t('bLevel'), level()+1],
    [t('bAyahs'), S.total.toLocaleString()], [t('bKhatam'), (rd/TOTAL*100).toFixed(1) + '%' + (S.khatams ? ` (+${S.khatams})` : '')], [t('bHasanat'), (S.letters*10).toLocaleString(), 'g'], [t('bHifz'), memCount()]];
  $('#bigStats').innerHTML = items.map(([l, v, c]) => `<div><b class="${c||''}">${v}</b><span>${l}</span></div>`).join('');
  const k = qday(); const [y, m, dd] = k.split('-').map(Number); const dow = new Date(y, m-1, dd).getDay(); const start = addDays(k, -(7*11 + dow)); let cells = '';
  for (let i = 0; i < 84; i++) { const kk = addDays(start, i), D = S.days[kk], n = D && D.t ? 3 : Math.min(2, doneCount(D)), fut = kk > k; cells += `<i class="${!fut && n ? 'l'+n : ''}" title="${kk}" style="${fut ? 'opacity:.25' : ''}"></i>`; }
  $('#heat').innerHTML = cells;
  if (META) $('#juz').innerHTML = juzProgress().map((p, i) => `<div title="Juz ${i+1}: ${(p*100).toFixed(0)}%"><i style="height:${(p*100).toFixed(1)}%"></i><span>${i+1}</span></div>`).join('');
  $('#badges').innerHTML = BADGES.map(b => { const on = S.badges[b.id], [n, dsc] = b[S.lang] || b.en;
    return `<div class="badge${on ? '' : ' off'}"><svg viewBox="0 0 48 48"><path d="M24 3l5 9 10-2-2 10 8 6-8 6 2 10-10-2-5 9-5-9-10 2 2-10-8-6 8-6-2-10 10 2z" fill="${b.c}"/><circle cx="24" cy="24" r="9" fill="#0b0710" opacity=".85"/><path d="M19 24l4 4 7-8" stroke="${b.c}" stroke-width="3" fill="none"/></svg><b>${esc(n)}</b><span>${on ? esc(on) : esc(dsc)}</span></div>`; }).join('');
  const tl = S.tjlog;
  $('#tjlog').innerHTML = tl.length ? `<div class="card"><div class="big" style="margin-bottom:10px"><div><b>${tl.length}</b><span>${ML() ? 'പരിശീലനങ്ങൾ' : 'practices'}</span></div><div><b class="g">${Math.round(tl.reduce((s, x) => s + x.ok/(x.of||1), 0)/tl.length*100)}%</b><span>${ML() ? 'ശരാശരി സ്കോർ' : 'average self-check'}</span></div></div>`
    + tl.slice(0, 8).map(x => `<div class="jent small"><b>Quran ${esc(x.ref)}</b> · ${esc(x.day)} · ${x.ok}/${x.of}</div>`).join('') + '</div>' : `<p class="mute">${t('noTj')}</p>`;
  $('#journal').innerHTML = JOURNAL.length ? JOURNAL.slice(0, 60).map(j => `<div class="jent"><div class="small mute">${esc(j.day)}${j.ref ? ' · Quran ' + esc(j.ref) : ''} · ${esc(j.q||'')}</div><p>${esc(j.text)}</p></div>`).join('') : `<p class="mute">${t('noRefl')}</p>`;
}
$('#shareJourney').onclick = () => { const rd = META ? countBits() : 0, url = location.href.split('#')[0];
  shareText(ML() ? `എന്റെ ഖുർആൻ യാത്ര\n${streak()} ദിവസ തുടർച്ച · ${S.total} ആയത്തുകൾ ഓതി · ഖത്മ് ${(rd/TOTAL*100).toFixed(1)}% · ${memCount()} ആയത്തുകൾ മനഃപാഠം\n\n“നിങ്ങളിൽ ഏറ്റവും ഉത്തമർ ഖുർആൻ പഠിക്കുകയും പഠിപ്പിക്കുകയും ചെയ്യുന്നവരാണ്.” (ബുഖാരി 5027)\nദിവസവും 30 ആയത്ത് — നമുക്ക് ഒരുമിച്ച് ഓതാം: ${url}`
    : `My Quran journey\n${streak()}-day streak · ${S.total} ayahs recited · Khatam ${(rd/TOTAL*100).toFixed(1)}% · ${memCount()} ayahs memorised\n\n“The best of you are those who learn the Qur'an and teach it.” (Bukhari 5027)\n30 ayahs a day — join me: ${url}`); };
$('#rem').addEventListener('click', e => {
  if (e.target.closest('#nextHadith')) { hIdx = (hIdx+1) % HADITH.length; renderHadith(); return; }
  const sb = e.target.closest('[data-share]'); if (!sb) return; const url = location.href.split('#')[0];
  if (sb.dataset.share === 'n') shareText(`${$('#nearCard').dataset.txt || ''}\n\n${url}`);
  else { const h = HADITH[hIdx]; shareText(`${ML() ? h.ml : h.en}\n— ${h.ref}\n\n${url}`); }
});
$('#rem').addEventListener('scroll', () => { const r = $('#rem'), i = Math.round(r.scrollLeft / Math.max(1, r.clientWidth)); document.querySelectorAll('#remDots button').forEach((b, j) => b.classList.toggle('on', j === Math.abs(i))); }, {passive:true});
document.querySelectorAll('#remDots button').forEach((b, j) => b.onclick = () => { const r = $('#rem'); r.children[j].scrollIntoView({behavior:'smooth', block:'nearest', inline:'start'}); });

/* ---------- Settings ---------- */
$('#pRec').innerHTML = RECITERS.map(r => `<option value="${r.id}">${esc(r.n)}</option>`).join('');
function syncPrefs() {
  $('#pName').value = S.name; $('#pLang').value = S.lang; $('#pTr').value = S.tr; $('#pDaily').value = String(S.daily); $('#pRec').value = S.rec; $('#pSpeed').value = String(S.speed);
  $('#tM').value = S.times.m; $('#tE').value = S.times.e; $('#tN').value = S.times.n;
  $('#dailyNote').textContent = t('dailyNote').replace('{n}', S.daily).replace('{d}', Math.ceil(TOTAL / S.daily));
}
$('#pName').addEventListener('change', e => { S.name = e.target.value.trim().slice(0, 40); save(); });
$('#pLang').addEventListener('change', e => { S.lang = e.target.value; save(); applyLang(); syncPrefs(); });
$('#pTr').addEventListener('change', e => { S.tr = e.target.value; save(); });
$('#pDaily').addEventListener('change', e => { S.daily = +e.target.value || 30; save(); syncPrefs(); });
$('#pRec').addEventListener('change', e => { S.rec = e.target.value; save(); });
$('#pSpeed').addEventListener('change', e => { S.speed = +e.target.value || 1; save(); });
[['tM','m'],['tE','e'],['tN','n']].forEach(([id, k]) => $('#'+id).addEventListener('change', e => { if (e.target.value) { S.times[k] = e.target.value; save(); } }));
function download(name, text, type) { const url = URL.createObjectURL(new Blob([text], {type})); const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); }
function ics() {
  const d = new Date(); d.setDate(d.getDate()+1); const ds = `${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}`, url = location.href.split('#')[0];
  const ev = [['m','Morning Quran — begin the day with the words of Allah', `Read your morning ayahs after Fajr. ${url}`],
    ['e','After Maghrib — return to the Quran', `Complete your evening quest. ${url}`],
    ['n','Before sleep — Al-Mulk and Ayat al-Kursi', `End the day with the Quran. Allah is always near (2:186). ${url}`]];
  const L = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Quran Journey//EN','CALSCALE:GREGORIAN'];
  ev.forEach(([k, sum, desc]) => { const [h, m] = S.times[k].split(':'); L.push('BEGIN:VEVENT', `UID:quran-journey-${k}@quranjourney`, `DTSTAMP:${ds}T000000Z`, `DTSTART:${ds}T${h}${m}00`, 'DURATION:PT15M', 'RRULE:FREQ=DAILY', `SUMMARY:${sum}`, `DESCRIPTION:${desc.replace(/,/g,'\\,')}`, `URL:${url}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${sum}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT'); });
  L.push('END:VCALENDAR'); return L.join('\r\n');
}
$('#icsBtn').onclick = () => { download('quran-journey-reminders.ics', ics(), 'text/calendar'); $('#remNote').textContent = t('icsOk'); };
$('#notifBtn').onclick = async () => {
  try {
    if (!('Notification' in window)) throw 0;
    const p = await Notification.requestPermission(); if (p !== 'granted') throw 0;
    const reg = await navigator.serviceWorker.ready;
    if ('periodicSync' in reg) { try { await reg.periodicSync.register('qj-daily', {minInterval: 8*3600e3}); } catch(e) {} }
    reg.showNotification('Quran Journey', {body: ML() ? 'അല്ലാഹു എപ്പോഴും അടുത്തുണ്ട്. ഇന്നത്തെ ആയത്തുകൾ കാത്തിരിക്കുന്നു.' : 'Allah is always near. Your ayahs for today are waiting.', icon: 'icons/icon-192.png', badge: 'icons/icon-192.png'});
    $('#remNote').textContent = t('notifOn');
  } catch(e) { $('#remNote').textContent = t('notifNo'); }
};
$('#expBtn').onclick = () => download(`quran-journey-backup-${qday()}.json`, JSON.stringify({app:'quran-journey', v:2, state:S, journal:JOURNAL}), 'application/json');
$('#impFile').addEventListener('change', async e => {
  const f = e.target.files[0]; if (!f) return;
  try { const x = JSON.parse(await f.text()); if (x.app !== 'quran-journey' || !x.state) throw 0;
    S = Object.assign(DEF(), x.state); JOURNAL = Array.isArray(x.journal) ? x.journal : []; loadBits(); save(); saveJournal(); applyLang(); syncPrefs(); toast(t('restored'));
  } catch(err) { toast(t('badFile')); }
  e.target.value = '';
});
let resetArm = false;
$('#resetBtn').onclick = () => { if (!resetArm) { resetArm = true; toast(t('confirmReset')); setTimeout(() => resetArm = false, 4000); return; }
  const keep = {lang:S.lang, tr:S.tr, times:S.times, name:S.name, rec:S.rec, daily:S.daily}; S = Object.assign(DEF(), keep); S.planStart = qday(); bits = new Uint8Array(780); JOURNAL = []; saveJournal(); save(); toast(t('resetDone')); render(); };
let deferredInstall = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; $('#installBtn').hidden = false; });
$('#installBtn').onclick = async () => { if (!deferredInstall) return; deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall = null; $('#installBtn').hidden = true; };

/* ---------- misc UI ---------- */
let toastT; function toast(m) { const e = $('#toast'); e.textContent = m; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2600); }
let angelT = null, aIdx = Math.floor(Math.random()*5);
const pickAngel = () => ANGEL[S.lang][(aIdx++) % ANGEL[S.lang].length];
function angel(h, p) { $('#angelT').textContent = h; $('#angelP').textContent = p ? ' ' + p : ''; const el = $('#angel'); el.classList.add('on'); clearTimeout(angelT); angelT = setTimeout(() => el.classList.remove('on'), 3400); }
let celeCb = null; function celebrate(h, p, cb) { $('#celeT').textContent = h; $('#celeP').textContent = p; celeCb = cb; $('#cele').classList.add('on'); $('#celeOk').focus(); }
$('#celeOk').onclick = () => { $('#cele').classList.remove('on'); if (view === 'today') renderToday(); if (celeCb) { const c = celeCb; celeCb = null; c(); } };

/* ---------- routing ---------- */
const VIEWS = ['today','read','hifz','journey','prefs']; let view = 'today', pend = null;
function render() {
  const h = location.hash.slice(1); view = VIEWS.includes(h) ? h : 'today';
  VIEWS.forEach(x => $('#v-'+x).classList.toggle('on', x === view));
  document.querySelectorAll('nav.tabs a').forEach(a => a.classList.toggle('on', a.dataset.v === view));
  applyLang();
  if (view === 'today') renderToday();
  if (view === 'read' && pend) { const [ps, pa] = pend; pend = null; renderReader(ps, pa); }
  else if (view === 'read' && !$('#reader .ayah')) renderReader(S.pos.s, S.pos.a);
  else if (view === 'read') renderSessBar();
  if (view === 'hifz') renderHifz();
  if (view === 'journey') renderJourney();
  if (view === 'prefs') syncPrefs();
}
addEventListener('hashchange', () => { render(); if (view !== 'read') window.scrollTo(0, 0); });
save(); render();
ensureMeta().then(() => { checkBadges(); save(); if (view === 'today') renderToday(); }).catch(() => {});
setInterval(() => { if (view === 'today' && !document.querySelector('.sheet.on')) renderToday(); }, 5*60e3);
document.addEventListener('visibilitychange', () => { if (!document.hidden && view === 'today') renderToday(); });

/* offline support */
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
