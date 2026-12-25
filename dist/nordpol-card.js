/* Nordpol Card – a Christmas dashboard for Home Assistant (countdown, elf cams, nice list, elf of the day, sleigh tracker).
   https://github.com/DKAnord/nordpol-card · MIT License.
   Cam clips stream from CAM_REMOTE_DIR (GitHub Pages) by default. Your own /local/nordpol clips are used with
   cams.prefer_files: true (local first) or cams.remote: false (local only, never contacts github.io). */
(() => {
const VER = "2.10.0";
const REPO_URL = "https://github.com/DKAnord/nordpol-card";
/* === Camera periods (override in card config: periods / file_dir). Each period starts at "from" (local time). === */
const CAM_PERIODS = [
  { name: "morning", from: "05:00" },
  { name: "day",     from: "08:00" },
  { name: "evening", from: "17:00" },
];
const CAM_FILE_DIR = "/local/nordpol";
const CAM_REMOTE_DIR = "https://dkanord.github.io/nordpol-card/media";        // files: cam1_morning.mp4 … cam4_evening.mp4
const CAM_RECHECK_MIN = 10;                    // re-check for new/removed files every 10 min
const FONT_X = `"Mountains of Christmas","Apple Chancery","Brush Script MT","Segoe Script","Snell Roundhand",cursive`;
const BASE_CSS = `
:host{display:block}
ha-card{display:block}
.np{position:relative;overflow:hidden;border-radius:22px;color:#fff8e7;
 background:radial-gradient(120% 90% at 20% 0%,rgba(190,25,45,.55),transparent 60%),
 radial-gradient(120% 90% at 100% 100%,rgba(15,110,60,.55),transparent 60%),
 linear-gradient(160deg,#0d1836 0%,#081026 100%);
 border:1.5px solid rgba(255,214,120,.55);box-shadow:0 0 0 1px rgba(0,0,0,.4),0 10px 30px rgba(0,0,0,.45),inset 0 0 40px rgba(255,214,120,.08);
 font-family:var(--paper-font-body1_-_font-family,system-ui,sans-serif)}
.np:before{content:"";position:absolute;left:0;right:0;top:0;height:7px;
 background:repeating-linear-gradient(135deg,#d6202f 0 14px,#fff 14px 28px);opacity:.9}
.hd{display:flex;align-items:center;gap:10px;padding:18px 18px 6px;font-family:${FONT_X};
 font-size:26px;font-weight:700;color:#ffd878;text-shadow:0 0 12px rgba(255,200,90,.55),0 2px 0 #7a1010;letter-spacing:.5px;user-select:none;-webkit-user-select:none}
.hd small{font-family:system-ui,sans-serif;font-size:12px;color:#cfe8d8;font-weight:500;margin-left:auto;text-shadow:none;letter-spacing:0}
.bd{padding:6px 18px 18px}
.gold{color:#ffd878}.red{color:#ff5a64}.green{color:#7ef0a8}
:focus-visible{outline:2px solid #ffd878;outline-offset:2px}
@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
`;
const pad = n => String(n).padStart(2,"0");
/* ===== Sprog / language (config: language: da|en|fr|de|es|sv|nb|nl|fi|pl|it|pt|cs|hu, strings: {...} to override) ===== */
const I18N = {
 da: {
  hero_title:"🎅 Nordpolen", hero_sub:"Julemandens hemmelige kontrolrum", until:"⏳ Juleaften om",
  u_d:"dage", u_h:"timer", u_m:"min", u_s:"sek",
  n_many:"{n} nætter tilbage", n_one:"Kun 1 nat tilbage! 😴", n_zero:"I aften kommer julemanden! 🎅", n_title:"{n} nætter",
  party:"🎉 Glædelig jul! 🎉", party_sub:"Julemanden har været her – kig under træet! 🎁",
  cam_title:"📹 Nordpol-overvågning", cam_live:"● LIVE", cam_tap:"tryk for fuld skærm", cam_lost:"⚠ SIGNAL TABT", cam_restore:"genopretter…",
  cam_lost_label:"CAM 01 – RENSDYRSTALDEN", cam_foot:"🔒 Hemmeligt nisse-kamera · kun for artige børn", cam_close:"tryk for at lukke ✕",
  periods:{morning:"🌅 morgen", day:"☀️ dag", evening:"🌙 aften", flight:"🛷 i luften", morgen:"🌅 morgen", dag:"☀️ dag", aften:"🌙 aften"},
  nice_title:"⭐ Artig-listen", nice_sub:"Julemandens notesbog", parent:"🔓 Forældre-tilstand (lukker selv efter {t})",
  why:"Hvad skete der? (fx hjalp med at dække bord)", log_title:"📜 Nisseloggen", no_log:"Ingen notater endnu…", hold:"🔒 hold på overskriften i 1 sek.",
  hold_pin:"🔒 hold 1 sek. · PIN", pin_title:"🔒 Forældre-PIN", pin_wrong:"Forkert PIN – prøv igen", pin_ph:"Indtast PIN", pin_unlock:"Lås op", pin_back:"Slet",
  lv:["Uh-oh… kul i sokken? 🪨","Nisserne holder øje 👀","Næsten artig 🙂","Artig ⭐","SUPER-artig 🌟"],
  reset:"🔄 Nulstil artig-listen", reset_q:"Nulstil artig-listen?", reset_txt:"Alle børn sættes til deres startpoint, og nisseloggen starter forfra.",
  yes_reset:"Ja, nulstil", cancel:"Annullér", new_start:"Ny start – nisserne holder øje! 👀",
  edit:"✏️ Rediger børn", edit_done:"✔ Færdig", e_emoji:"Emoji", e_name:"Navn", e_start:"Start", add:"➕ Tilføj", save:"💾", del:"🗑",
  del_q:"Slet {name}?", del_txt:"{name} fjernes fra artig-listen. Det kan ikke fortrydes.", yes_del:"Ja, slet", new_name:"Nyt barn",
  no_kids:"Ingen børn på listen endnu.", add_kid:"➕ Tilføj barn", loading:"Henter børnene fra julemandens notesbog…",
  load_err:"Kunne ikke hente børnene fra {store}: {err}", no_entity:"findes ikke i Home Assistant", retry:"🔄 Prøv igen",
  stale:"🔄 Ny version af Nordpolen – genindlæser siden…", no_store:"Opret en <b>Local To-do</b>-liste kaldet <code>Nordpol nice list</code>, eller vælg en to-do-liste i kortets visuelle editor.",
  elf_title:"🧝 Dagens nisse", elf_date:"{d}. december", elf_trial:"Prøve-nisse (rigtig nisse fra 1. december)", elf_duty:"vagthavende nisse i dag",
  elf_joke:"Dagens nissevittighed:", elf_tap:"(tryk for svar)", elf_task:"Dagens nisse-opgave:",
  elves:[["Nissen Pip", "Hvad lærer nisser i skolen? Nisse-alfabetet!", "Tegn en julestjerne"],
    ["Nissen Snøvs", "Hvorfor synger rensdyr så rent? De rammer altid den rene tone!", "Hjælp med at dække bord"],
    ["Nissen Klister", "Hvad kalder man en nisse med høretelefoner? Hvad som helst – han kan ikke høre dig!", "Ryd op på dit værelse"],
    ["Nissen Grød", "Hvad spiser snemænd til morgenmad? Snefnug!", "Giv en du holder af et kram"],
    ["Nissen Bjælde", "Hvorfor gik julemanden til lægen? Han havde for meget ho-ho-hosten!", "Lav en julepynt"],
    ["Nissen Kanel", "Hvor bor julemandens kat? I en kat-nisse-hule!", "Sig tak tre gange i dag"],
    ["Nissen Funkel", "Hvad er rødt og hvidt og rødt og hvidt og rødt og hvidt? En julemand, der triller ned ad en bakke!", "Skriv eller tegn et julekort til en du kender"],
    ["Nissen Kardemomme", "Hvor opbevarer snemænd deres penge? I en snebank!", "Hjælp med at bage eller lave mad"],
    ["Nissen Kristtorn", "Hvad sagde det store lys til det lille lys? Jeg går ud i aften!", "Drik et ekstra glas vand som en sund nisse"],
    ["Nissen Glimmer", "Hvorfor bliver snemænd aldrig vrede? De holder hovedet koldt!", "Syng en julesang højt"],
    ["Nissen Kugle", "Hvad kalder man en snemand i juli? En vandpyt!", "Giv nogen en ægte kompliment"],
    ["Nissen Frost", "Hvorfor skulle juletræet til frisøren? Det skulle have en nåle-klipning!", "Kom udenfor og få frisk luft i 15 minutter"],
    ["Nissen Budding", "Hvad er den bedste julegave? En ødelagt tromme – den kan man ikke slå!", "Læs en historie i 10 minutter"],
    ["Nissen Ingefær", "Hvorfor sidder julemanden i skorstenen? Han gider ikke ringe på!", "Red din seng helt selv"],
    ["Nissen Gnist", "Hvad er nissens yndlingsfag i skolen? Nisse-matik!", "Del et stykke legetøj eller slik med nogen"],
    ["Nissen Slikkepind", "Hvorfor har Rudolf rød næse? Fordi han aldrig husker lommetørklædet!", "Fortæl nogen om én ting, du er taknemmelig for"],
    ["Nissen Kakao", "Hvad sagde den ene snemand til den anden? Kan du også lugte gulerødder?", "Stil sko og jakke pænt på plads"],
    ["Nissen Marcipan", "Hvor mange gaver kan julemanden have i en tom sæk? Kun én – så er den ikke tom mere!", "Gør en venlig tjeneste uden at blive bedt om det"],
    ["Nissen Snebold", "Hvorfor var kyllingen med i bandet? Den havde trommestikker!", "Byg noget af klodser, papir eller sne"],
    ["Nissen Peber", "Hvad får man, når man krydser julemanden med en and? En jule-and!", "Ring eller skriv til en bedsteforælder eller ven"],
    ["Nissen Vaffel", "Hvad er nissers yndlingsmusik? Pakke-rap!", "Hjælp med at pakke en gave ind"],
    ["Nissen Ahorn", "Hvorfor var pebernødden ked af det? Den følte sig knust!", "Tegn dit bedste juleminde"],
    ["Nissen Kiks", "Hvorfor gemmer man en mandel i risengrøden? Så der er en mandelgave til den heldige!", "Vælg ét stykke legetøj, du vil give videre"],
    ["Nissen Lakrids", "Hvad står i stuen, er grønt og har masser af kugler? Juletræet!", "Fortæl en vittighed, så nogen kan grine"],
    ["Nissen Istap", "Hvad kalder man en nisse uden hue? En nisse med kold isse!", "Lav 10 hampelmænd som nissernes lærlinge"],
    ["Nissen Karamel", "Hvorfor har nissen sko med bjælder? Så han ikke farer vild i sneen!", "Børst tænder ekstra godt – nisserne kigger med!"],
    ["Nissen Vante", "Hvorfor kan rensdyr ikke lege gemmeleg? Fordi gevirerne altid stikker op!", "Hjælp nogen med at bære noget"],
    ["Nissen Tranebær", "Hvorfor går nissen aldrig sulten i seng? Fordi han altid får risengrød ved skorstenen!", "Sig tak og værsgo hele dagen"],
    ["Nissen Pebermynte", "Hvad er julemandens yndlingskage? Hindbærsnitter – ho-ho-hindbær!", "Hold en time uden skærm"],
    ["Nissen Fudge", "Hvor sover rensdyr? I en rens-dyne!", "Dans til din yndlingssang"]],
  sl_title:"🛷 Kane-tracker", sl_radar:"NORAD-nisse-radar", sl_status:"Status fra værkstedet", sl_demo_mode:"PRØVETUR (simuleret)", sl_live:"LIVE {date}",
  sl_rows:["🎁 Pakker pakket","📜 Ønskesedler læst","🦌 Rensdyr i form","✨ Magisk støv i tanken","🍪 Småkager smagt"],
  sl_after_rows:["🎁 Gaver leveret","😴 Julemanden","🦌 Rensdyr i stalden"],
  sl_after:"🎅 Julemanden er hjemme igen og sover længe. Tak for i år! 💤",
  sl_parked:"🛷 Kanen er parkeret på Nordpolen. Den {date} kan I følge den live her – den regner med at være i {home} ca. kl. {eta}.",
  sl_pre:"🛷 Kanen bliver læsset på Nordpolen… afgang kl. {t}", sl_done:"🏁 Julemanden er landet på Nordpolen igen. Godnat! 💤",
  sl_land:"📍 Julemanden lander i <b>{a}</b>", sl_fly:"✈️ På vej fra <b>{a}</b> til <b>{b}</b>", sl_here:"🎅🏠 Julemanden er i <b>{home}</b> lige nu! Kig ud ad vinduet ✨",
  sl_in_h:"om {h} t {m} min", sl_in_m:"om {m} min!", sl_now:"NU! 👀 Kig ud ad vinduet!", sl_been:"Har været her ✔",
  sl_gifts:"🎁 Gaver leveret: {n} mio.", sl_speed:"⚡ Fart: {s} km/s", sl_rudolf:"🦌 Rudolf: lyser klart", sl_eta:"🏠 ETA {home}",
  sl_hint:"hold på overskriften for prøvetur ✈️", sl_np:"Nordpolen", sl_home:"Hjem",
  sl_news:["Nisserne lakerer de sidste træheste 🐴","Rudolf øver landinger på hustage 🏠","Mor Julemand tester nye pebernødder 🍪",
   "Kanen får nye bjælder monteret 🔔","Nissebanden sorterer ønskesedler 📜","Gavepapir: 4.812 km rullet ud 🎁",
   "Julemanden prøver sin nye røde dragt 🎅","Rensdyrene får ekstra havre 🌾","Nisse-radaren kalibreres 📡","Slæde-GPS opdateres med nye veje 🗺️"],
  sl_btn_demo:"✈️ Prøvetur", sl_btn_stop:"⏹ Stop prøvetur", cam_conn:"Forbinder…", elf_prog:"⭐ {done}/24", elf_today:"I dag", elf_prev:"Forrige dag", elf_next:"Næste dag",
  tab_sleigh:"Kanen", tab_nice:"Artig", tab_elf:"Nissen", cam_view_grid:"4-delt gitter", cam_view_cycle:"1-delt cyklus", cam_letter_btn:"Send et brev til julemanden", cam_letter_title:"📮 Brev til julemanden", cam_letter_name:"Dit navn", cam_letter_name_ph:"Valgfrit (fx Freja)", cam_letter_msg:"Kære julemand…", cam_letter_msg_ph:"Skriv dit juleønske…", cam_letter_send:"Send til postrummet", cam_letter_item:"Brev fra {name} ({time})", cam_letter_item_anon:"Brev til julemanden ({time})", cam_letter_incoming:"📮 NYT BREV · POSTRUMMET", cam_letter_reading:"✨ Nisserne læser dit brev…", cam_letter_dear:"Kære julemand,", cam_letter_from:"— {name}", cam_letter_approved:"★ MODTAGET · NORDPOLEN ★", cam_letter_back:"Tilbage", cam_sleigh_btn:"Kane-cam", cam_sleigh_label:"KANE-CAM – LIVE", cam_sleigh_back:"4 kameraer",
  prank_snowball:"❄️ {elf} kastede en snebold på {cam}! Tryk 3× for at tørre den væk!",
  prank_flip:"🙃 Hov! {elf} vendte {cam} på hovedet!",
  prank_countdown:"😜 {elf} pillede ved nedtællingen… bare rolig!",
  prank_nice:"🤭 {elf} sneg sig på Artig-listen! Tryk for at fange!",
  prank_nice_lvl:"1000% EKSTRA ARTIG! ✨",
  prank_nice_tap:"Tryk for at fange!",
  prank_stickers:"🎨 {elf} klistrede tavlen til med klistermærker! Prik dem alle!",
  prank_peek:"👀 Pst! {elf} kigger ind i {cam}!",
  prank_shoo:"Væk med dig! 🧹",
  prank_caught:"🎉 Fangede {elf}! ({n} fanget i dag)",
  prank_tag:"NISSEN VAR HER",
  ticker_early:["📜 Nisserne sorterer ønskesedler i postrummet", "🧹 Nissevagten fejer sne væk fra kanens rampe", "🦌 Rensdyrene varmer op med lette løbeture"],
  ticker_mid:["🎁 Gavepapir-status: 2.400 km pakket ind", "🦌 Rensdyrene løber intervalløb i sneen", "🍪 Pebernødde-ovnene kører på fuldt tryk"],
  ticker_late:["🛷 Kanen bliver vokset og poleret til højglans", "🔴 Rudolfs næse kalibreret til 100% lysstyrke", "🎒 Nisserne dobbelttjekker de store gavesække"],
  ticker_final:["🛷 Alle gavesække læsses på kanen nu", "🗺️ Sidste rutetjek på nisse-radaren", "🌦️ Tjekker tagvejr over {home}!"],
  ticker_eve:["✅ Sidste tjekliste før afgang gennemgås", "🔔 Bjælderne på kanen er stemt og klar", "🛷 Afgang fra Nordpolen lige om lidt!"],
  ticker_fly:["🛷 Kanen er i luften – juleudbringningen er i gang!", "📡 Nisse-radaren følger kanen live verden rundt", "🔴 Rudolfs næse lyser vejen op gennem natten"],
  ticker_off:["📐 Værkstedet tegner næste års legetøj", "☕ Nisserne slapper af med varm kakao"],
  eve_title:"🎄 Juleaftens-tjekliste",
  eve_ready:"✨ Alt klar til julemanden!",
  eve_items:["🥣 Risengrød sat frem til nissen", "🥕 Gulerødder klar til Rudolf", "🧦 Strømper eller plads under træet klar", "📮 Ønskeseddel sendt til Nordpolen"],
  flurry_tip:"Tryk for et snevejr ❄️",
  sl_tel_dist:"Afstand", sl_tel_alt:"Højde", sl_tel_lead:"Rudolfs næse", sl_tel_nose:"🔴 100%",
  sl_recent:"Lige leveret: {stops}", eve_prog:"{done}/{total} klar",
  sl_rooftop_near:"✨ Julemanden er næsten her — nærmer sig {home} ({m} min)! 🔔",
  sl_rooftop_over:"🌟 Julemanden er lige over {home}! Lyt efter bjælderne! 🎅",
  locale:"da-DK"
 },
 sv: {
  hero_title:"🎅 Nordpolen", hero_sub:"Tomtens hemliga kontrollrum", until:"⏳ Julafton om",
  u_d:"dagar", u_h:"timmar", u_m:"min", u_s:"sek",
  n_many:"{n} nätter kvar", n_one:"Bara 1 natt kvar! 😴", n_zero:"I kväll kommer tomten! 🎅", n_title:"{n} nätter",
  party:"🎉 God jul! 🎉", party_sub:"Tomten har varit här – titta under granen! 🎁",
  cam_title:"📹 Nordpolskamerorna", cam_live:"● LIVE", cam_tap:"tryck för helskärm", cam_lost:"⚠ SIGNAL BORTA", cam_restore:"återansluter…",
  cam_lost_label:"CAM 01 – RENSTALLET", cam_foot:"🔒 Hemlig nissekamera · bara för snälla barn", cam_close:"tryck för att stänga ✕",
  periods:{morning:"🌅 morgon", day:"☀️ dag", evening:"🌙 kväll", flight:"🛷 i luften", morgen:"🌅 morgon", dag:"☀️ dag", aften:"🌙 kväll"},
  nice_title:"⭐ Snällistan", nice_sub:"Tomtens anteckningsbok", parent:"🔓 Föräldraläge (stängs efter {t})",
  why:"Vad hände? (t.ex. hjälpte till att duka)", log_title:"📜 Nisseloggbok", no_log:"Inga anteckningar än…", hold:"🔒 håll på rubriken i 1 sek.",
  hold_pin:"🔒 håll 1 sek. · PIN", pin_title:"🔒 Föräldra-PIN", pin_wrong:"Fel PIN – försök igen", pin_ph:"Ange PIN", pin_unlock:"Lås upp", pin_back:"Radera",
  lv:["Oj då… kol i strumpan? 🪨","Nissarna håller koll 👀","Nästan snäll 🙂","Snäll ⭐","SUPERsnäll 🌟"],
  reset:"🔄 Nollställ snällistan", reset_q:"Nollställa snällistan?", reset_txt:"Alla barn får tillbaka sin startpoäng och nisseloggen börjar om.",
  yes_reset:"Ja, nollställ", cancel:"Avbryt", new_start:"Nystart – nissarna håller koll! 👀",
  edit:"✏️ Redigera barn", edit_done:"✔ Klar", e_emoji:"Emoji", e_name:"Namn", e_start:"Startpoäng", add:"➕ Lägg till", save:"💾", del:"🗑",
  del_q:"Ta bort {name}?", del_txt:"{name} tas bort från snällistan. Det går inte att ångra.", yes_del:"Ja, ta bort", new_name:"Nytt barn",
  no_kids:"Inga barn på listan än.", add_kid:"➕ Lägg till barn", loading:"Hämtar barnen från tomtens anteckningsbok…",
  load_err:"Kunde inte hämta barnen från {store}: {err}", no_entity:"finns inte i Home Assistant", retry:"🔄 Försök igen",
  stale:"🔄 Ny version av Nordpolen – laddar om sidan…", no_store:"Skapa en <b>Local To-do</b>-lista med namnet <code>Nordpol nice list</code>, eller välj en att göra-lista i kortets visuella redigerare.",
  elf_title:"🧝 Dagens nisse", elf_date:"{d} december", elf_trial:"Provnisse (den riktiga nissen kommer 1 december)", elf_duty:"dagens jourhavande nisse",
  elf_joke:"Dagens nissevits:", elf_tap:"(tryck för svaret)", elf_task:"Dagens nisseuppdrag:",
  elves:[["Nisse Pip", "Varför sjunger renar så bra? De sjunger alltid rent!", "Rita en julstjärna"],
    ["Nisse Snorre", "Vad kallar man en nisse med hörlurar? Vad du vill – han hör dig ändå inte!", "Hjälp till att duka"],
    ["Nisse Klister", "Vad äter snögubbar till frukost? Snöflingor!", "Städa ditt rum"],
    ["Nisse Gröt", "Varför går nissen aldrig hungrig i säng? Han får alltid tomtegröt på julafton!", "Ge någon du tycker om en kram"],
    ["Nisse Bjällra", "Varför gick tomten till doktorn? Han hade för mycket ho-ho-hosta!", "Pyssla en julprydnad"],
    ["Nisse Kanel", "Vad får man om man korsar tomten med en anka? Kalle Anka på julafton!", "Säg tack tre gånger i dag"],
    ["Nisse Glitter", "Vad är rött och vitt och rött och vitt och rött och vitt? Tomten som rullar nerför en backe!", "Skriv eller rita ett julkort till någon du känner"],
    ["Nisse Kardemumma", "Var förvarar snögubbar sina pengar? På snöbanken!", "Hjälp till att baka eller laga mat"],
    ["Nisse Lussekatt", "Varför fick snögubben skäll? Han var så näsvis!", "Drick ett extra glas vatten som en pigg nisse"],
    ["Nisse Polkagris", "Varför blir snögubbar aldrig arga? De håller huvudet kallt!", "Sjung en julsång högt"],
    ["Nisse Kula", "Vad kallas en snögubbe i juli? En vattenpöl!", "Ge någon en ärlig komplimang"],
    ["Nisse Frost", "Varför gick granen till frisören? Den behövde en barrklippning!", "Gå ut och få frisk luft i 15 minuter"],
    ["Nisse Pepparkaka", "Vilken är den bästa julklappen? En trasig trumma – den går inte att slå!", "Läs en saga i 10 minuter"],
    ["Nisse Ingefära", "Varför åker tomten ner genom skorstenen? Han orkar inte ringa på dörren!", "Bädda din säng helt själv"],
    ["Nisse Gnista", "Vilket är nissens favoritämne i skolan? Nisse-matik!", "Dela en leksak eller lite godis med någon"],
    ["Nisse Klubba", "Varför har Rudolf röd nos? Han glömmer alltid näsduken!", "Berätta för någon om en sak du är tacksam för"],
    ["Nisse Kakao", "Vad sa den ena snögubben till den andra? Känner du också lukten av morötter?", "Ställ undan skor och jacka snyggt"],
    ["Nisse Marsipan", "Hur många paket får plats i en tom säck? Bara ett – sedan är den inte tom längre!", "Gör en snäll tjänst utan att någon ber dig"],
    ["Nisse Snöboll", "Vad säger en snögubbe som är kär? Jag smälter för dig!", "Bygg något av klossar, papper eller snö"],
    ["Nisse Peppar", "Vilken kaka gillar tomten mest? Ho-ho-hallongrottor!", "Ring eller skriv till en mor- eller farförälder eller en kompis"],
    ["Nisse Våffla", "Varför är tomten så bra på trädgårdsarbete? Han älskar att ho-ho-hacka!", "Hjälp till att slå in en julklapp"],
    ["Nisse Saffran", "Varför gick pepparkaksgubben till doktorn? Han kände sig lite smulig!", "Rita ditt bästa julminne"],
    ["Nisse Knäck", "Varför gömmer man en mandel i risgrynsgröten? Så att någon får mandelgåvan!", "Välj en leksak som du vill ge vidare"],
    ["Nisse Lakrits", "Vad står i vardagsrummet, är grönt och har massor av kulor? Julgranen!", "Berätta ett skämt så att någon skrattar"],
    ["Nisse Istapp", "Vad kallas en nisse utan luva? En nisse med kall skalle!", "Gör 10 hampelmän som nisselärlingarna"],
    ["Nisse Kola", "Varför har nissen bjällror på skorna? Så att han inte går vilse i snön!", "Borsta tänderna extra noga – nissarna kollar!"],
    ["Nisse Vante", "Varför kan renar inte leka kurragömma? Hornen sticker alltid upp!", "Hjälp någon att bära något"],
    ["Nisse Lingon", "Varför luktar renar alltid så gott? De är ju rena!", "Säg tack och varsågod hela dagen"],
    ["Nisse Pepparmint", "Varför är tomten så glad hela tiden? Han jobbar bara en dag om året!", "Ha en skärmfri timme"],
    ["Nisse Mandel", "Varför är det så mörkt i december? Solen har också jullov!", "Dansa till din favoritlåt"]],
  sl_title:"🛷 Slädspårare", sl_radar:"Nisseradar", sl_status:"Status från verkstaden", sl_demo_mode:"PROVTUR (simulerad)", sl_live:"LIVE {date}",
  sl_rows:["🎁 Paket inslagna","📜 Önskelistor lästa","🦌 Renarnas form","✨ Magiskt stoft i tanken","🍪 Pepparkakor provsmakade"],
  sl_after_rows:["🎁 Paket levererade","😴 Tomten","🦌 Renar i stallet"],
  sl_after:"🎅 Tomten är hemma igen och sover länge. Tack för i år! 💤",
  sl_parked:"🛷 Släden står parkerad på Nordpolen. Den {date} kan ni följa den live här – den räknar med att vara i {home} runt kl. {eta}.",
  sl_pre:"🛷 Släden lastas på Nordpolen… avgång kl. {t}", sl_done:"🏁 Tomten har landat på Nordpolen igen. God natt! 💤",
  sl_land:"📍 Tomten landar i <b>{a}</b>", sl_fly:"✈️ På väg från <b>{a}</b> till <b>{b}</b>", sl_here:"🎅🏠 Tomten är i <b>{home}</b> just nu! Titta ut genom fönstret ✨",
  sl_in_h:"om {h} h {m} min", sl_in_m:"om {m} min!", sl_now:"NU! 👀 Titta ut genom fönstret!", sl_been:"Har redan varit här ✔",
  sl_gifts:"🎁 Paket levererade: {n} miljoner", sl_speed:"⚡ Fart: {s} km/s", sl_rudolf:"🦌 Rudolf: lyser klart", sl_eta:"🏠 ETA {home}",
  sl_hint:"håll på rubriken för en provtur ✈️", sl_np:"Nordpolen", sl_home:"Hem",
  sl_news:["Nissarna målar de sista dalahästarna 🐴","Rudolf övar landningar på hustak 🏠","Tomtemor provbakar nya pepparkakor 🍪",
   "Släden får nya bjällror monterade 🔔","Nissarna sorterar önskelistor 📜","Presentpapper: 4 812 km utrullat 🎁",
   "Tomten provar sin nya röda dräkt 🎅","Renarna får extra havre 🌾","Nisseradarn kalibreras 📡","Slädens GPS får nya kartor 🗺️"],
  sl_btn_demo:"✈️ Provtur", sl_btn_stop:"⏹ Stoppa provtur", cam_conn:"Ansluter…", elf_prog:"⭐ {done}/24", elf_today:"I dag", elf_prev:"Föregående dag", elf_next:"Nästa dag",
  tab_sleigh:"Släden", tab_nice:"Snäll", tab_elf:"Nissen", cam_view_grid:"4-rutnätsvy", cam_view_cycle:"1-vycykel", cam_letter_btn:"Skicka ett brev till tomten", cam_letter_title:"📮 Brev till tomten", cam_letter_name:"Ditt namn", cam_letter_name_ph:"Valfritt (t.ex. Maja)", cam_letter_msg:"Kära tomte…", cam_letter_msg_ph:"Skriv din julönskan…", cam_letter_send:"Skicka till postrummet", cam_letter_item:"Brev från {name} ({time})", cam_letter_item_anon:"Brev till tomten ({time})", cam_letter_incoming:"📮 INKOMMANDE BREV · POSTRUMMET", cam_letter_reading:"✨ Nissarna läser ditt brev…", cam_letter_dear:"Kära tomte,", cam_letter_from:"— {name}", cam_letter_approved:"★ MOTTAGET · NORDPOLEN ★", cam_letter_back:"Tillbaka", cam_sleigh_btn:"Slädkamera", cam_sleigh_label:"SLÄDKAMERA – LIVE", cam_sleigh_back:"4 kameror",
  prank_snowball:"❄️ {elf} kastade en snöboll på {cam}! Tryck 3× för att torka bort!",
  prank_flip:"🙃 Hoppsan! {elf} vände {cam} upp och ner!",
  prank_countdown:"😜 {elf} busade med nedräkningen… skojar bara!",
  prank_nice:"🤭 {elf} smög sig in på Snällistan! Tryck för att fånga!",
  prank_nice_lvl:"1000% EXTRA SNÄLL! ✨",
  prank_nice_tap:"Tryck för att fånga!",
  prank_stickers:"🎨 {elf} satte klistermärken överallt! Peta bort alla!",
  prank_peek:"👀 Psst! {elf} kikar in i {cam}!",
  prank_shoo:"Schas! 🧹",
  prank_caught:"🎉 Fångade {elf}! ({n} fångade idag)",
  prank_tag:"NISSEN VAR HÄR",
  ticker_early:["📜 Nissarna sorterar önskelistor i postrummet", "🧹 Vaktmästarnissen sopar snö från slädrampen", "🦌 Renarna värmer upp med lätta språng"],
  ticker_mid:["🎁 Presentpapper: 2 400 km inslaget", "🦌 Renarna kör konditionsträning i snön", "🍪 Pepparkaksugnarna går på högvarv"],
  ticker_late:["🛷 Släden vallas och poleras till spegelglans", "🔴 Rudolfs mule kalibrerad till 100% ljusstyrka", "🎒 Nissarna dubbelkollar de stora klappsäckarna"],
  ticker_final:["🛷 Alla julklappssäckar lastas på släden nu", "🗺️ Sista ruttkollen på tomteradarn", "🌦️ Kollar takvädret över {home}!"],
  ticker_eve:["✅ Sista checklistan före avfärd gås igenom", "🔔 Slädens bjällror är stämda och klara", "🛷 Avfärd från Nordpolen alldeles strax!"],
  ticker_fly:["🛷 Släden är i luften – julklappsutdelningen är igång!", "📡 Tomteradarn följer släden live jorden runt", "🔴 Rudolfs mule lyser upp vägen genom natten"],
  ticker_off:["📐 Verkstaden ritar nästa års leksaker", "☕ Nissarna vilar ut med varm choklad"],
  eve_title:"🎄 Julaftons checklista",
  eve_ready:"✨ Allt klart för tomten!",
  eve_items:["🥣 Risgrynsgröt framställd till tomten", "🥕 Morötter klara till Rudolf", "🧦 Julstrumpor eller plats under granen klar", "📮 Önskelista skickad till Nordpolen"],
  flurry_tip:"Tryck för en snöby ❄️",
  sl_tel_dist:"Avstånd", sl_tel_alt:"Höjd", sl_tel_lead:"Rudolfs mule", sl_tel_nose:"🔴 100%",
  sl_recent:"Nyss levererat: {stops}", eve_prog:"{done}/{total} klara",
  sl_rooftop_near:"✨ Tomten är nästan här — närmar sig {home} ({m} min)! 🔔",
  sl_rooftop_over:"🌟 Tomten är rakt över {home}! Lyssna efter bjällrorna! 🎅",
  locale:"sv-SE"
 },
 en: {
  hero_title:"🎅 North Pole", hero_sub:"Santa's secret control room", until:"⏳ Christmas Eve in",
  u_d:"days", u_h:"hours", u_m:"min", u_s:"sec",
  n_many:"{n} nights to go", n_one:"Only 1 night to go! 😴", n_zero:"Santa comes tonight! 🎅", n_title:"{n} nights",
  party:"🎉 Merry Christmas! 🎉", party_sub:"Santa has been here – look under the tree! 🎁",
  cam_title:"📹 North Pole cams", cam_live:"● LIVE", cam_tap:"tap for full screen", cam_lost:"⚠ SIGNAL LOST", cam_restore:"reconnecting…",
  cam_lost_label:"CAM 01 – REINDEER PADDOCK", cam_foot:"🔒 Secret elf cam · nice kids only", cam_close:"tap to close ✕",
  periods:{morning:"🌅 morning", day:"☀️ day", evening:"🌙 evening", flight:"🛷 in flight", morgen:"🌅 morning", dag:"☀️ day", aften:"🌙 evening"},
  nice_title:"⭐ Nice list", nice_sub:"Santa's notebook", parent:"🔓 Parent mode (closes after {t})",
  why:"What happened? (e.g. helped set the table)", log_title:"📜 Elf log", no_log:"No notes yet…", hold:"🔒 hold the title for 1 sec.",
  hold_pin:"🔒 hold 1 sec. · PIN", pin_title:"🔒 Parent PIN", pin_wrong:"Wrong PIN – try again", pin_ph:"Enter PIN", pin_unlock:"Unlock", pin_back:"Backspace",
  lv:["Uh-oh… coal in the stocking? 🪨","The elves are watching 👀","Almost nice 🙂","Nice ⭐","SUPER nice 🌟"],
  reset:"🔄 Reset nice list", reset_q:"Reset the nice list?", reset_txt:"Every child goes back to their starting score and the elf log starts over.",
  yes_reset:"Yes, reset", cancel:"Cancel", new_start:"Fresh start – the elves are watching! 👀",
  edit:"✏️ Edit children", edit_done:"✔ Done", e_emoji:"Emoji", e_name:"Name", e_start:"Start", add:"➕ Add", save:"💾", del:"🗑",
  del_q:"Delete {name}?", del_txt:"{name} will be removed from the nice list. This cannot be undone.", yes_del:"Yes, delete", new_name:"New child",
  no_kids:"No children on the list yet.", add_kid:"➕ Add child", loading:"Fetching the children from Santa's notebook…",
  load_err:"Could not load the children from {store}: {err}", no_entity:"does not exist in Home Assistant", retry:"🔄 Try again",
  stale:"🔄 New Nordpol version – reloading the page…", no_store:"Create a <b>Local To-do</b> list named <code>Nordpol nice list</code>, or pick a to-do list in the card’s visual editor.",
  elf_title:"🧝 Elf of the day", elf_date:"December {d}", elf_trial:"Trial elf (the real elf arrives December 1st)", elf_duty:"elf on duty today",
  elf_joke:"Elf joke of the day:", elf_tap:"(tap for the answer)", elf_task:"Elf task of the day:",
  elves:[["Elf Pip", "What do elves learn in school? The elf-abet!", "Draw a Christmas star"],
    ["Elf Sniffles", "Why are reindeer so good at singing? They always hit the right deer-tone!", "Help set the table"],
    ["Elf Sticky", "What do snowmen eat for breakfast? Snowflakes!", "Tidy your room"],
    ["Elf Porridge", "What's every elf's favourite music? Wrap music!", "Give someone you love a hug"],
    ["Elf Jingle", "Why did Santa go to the doctor? His ho-ho-hos were hoarse!", "Make a Christmas decoration"],
    ["Elf Cinnamon", "What do you call a cat on the beach at Christmas? Sandy Claws!", "Say thank you three times today"],
    ["Elf Twinkle", "What do you call Santa when he stops moving? Santa Pause!", "Write or draw a Christmas card for someone"],
    ["Elf Nutmeg", "Why did the gingerbread man go to the doctor? He was feeling crumby!", "Help bake or prepare something in the kitchen"],
    ["Elf Holly", "What do you call a snowman in July? A puddle!", "Drink an extra glass of water like a healthy elf"],
    ["Elf Tinsel", "What do reindeer say before they tell a joke? This will sleigh you!", "Sing a Christmas song out loud"],
    ["Elf Bauble", "Why is it so cold at Christmas? Because it's Decembrrr!", "Give someone a genuine compliment"],
    ["Elf Frosty", "How do snowmen travel around? By icicle!", "Go outside for fresh air for 15 minutes"],
    ["Elf Pudding", "Where do snowmen keep their money? In a snow bank!", "Read a story for 10 minutes"],
    ["Elf Ginger", "What do you call a reindeer with no eyes? No-eye-deer!", "Make your bed all by yourself"],
    ["Elf Sparkle", "What's an elf's favourite subject at school? Elf-gebra!", "Share a toy or a treat with someone"],
    ["Elf Candy", "Why did the Christmas tree go to the barber? It needed a trim!", "Tell someone one thing you are grateful for"],
    ["Elf Cocoa", "What's red and white and red and white and red and white? Santa rolling down a hill!", "Put your shoes and jacket away neatly"],
    ["Elf Marzipan", "What did the big candle say to the little candle? I'm going out tonight!", "Do a kind favour without being asked"],
    ["Elf Snowball", "What do you get if you eat Christmas decorations? Tinsel-itis!", "Build something from blocks, paper or snow"],
    ["Elf Pepper", "Why does Santa have three gardens? So he can ho-ho-ho!", "Call or message a grandparent or a friend"],
    ["Elf Waffle", "What's the best Christmas present? A broken drum – you just can't beat it!", "Help wrap a present"],
    ["Elf Maple", "What did one snowman say to the other? Can you smell carrots?", "Draw your favourite Christmas memory"],
    ["Elf Biscuit", "Why was the turkey in the band? Because it had the drumsticks!", "Pick one toy to give to someone else"],
    ["Elf Gumdrop", "What do you get when you cross Santa with a duck? A Christmas quacker!", "Tell someone a joke to make them laugh"],
    ["Elf Icicle", "What did Adam say on the day before Christmas? It's Christmas, Eve!", "Do 10 jumping jacks like the elf trainees"],
    ["Elf Fudge", "Why was Santa's little helper feeling low? He had low elf-esteem!", "Brush your teeth extra well – elves check!"],
    ["Elf Toffee", "What do you call a reindeer wearing earmuffs? Anything you like – he can't hear you!", "Help someone carry something"],
    ["Elf Mittens", "How many presents can Santa fit in an empty sack? Just one – after that it isn't empty!", "Say please and thank you all day"],
    ["Elf Cranberry", "Which of Santa's reindeer has the worst manners? Rude-olph!", "Have a screen-free hour"],
    ["Elf Peppermint", "What do snowmen wear on their heads? Ice caps!", "Dance to your favourite song"]],
  sl_title:"🛷 Sleigh tracker", sl_radar:"Elf radar", sl_status:"Workshop status", sl_demo_mode:"TEST FLIGHT (simulated)", sl_live:"LIVE {date}",
  sl_rows:["🎁 Presents wrapped","📜 Wish lists read","🦌 Reindeer fitness","✨ Magic dust in the tank","🍪 Cookies tasted"],
  sl_after_rows:["🎁 Presents delivered","😴 Santa","🦌 Reindeer in the stable"],
  sl_after:"🎅 Santa is back home sleeping in. Thanks for this year! 💤",
  sl_parked:"🛷 The sleigh is parked at the North Pole. On {date} you can follow it live here – it expects to reach {home} around {eta}.",
  sl_pre:"🛷 The sleigh is being loaded at the North Pole… departure at {t}", sl_done:"🏁 Santa has landed at the North Pole again. Good night! 💤",
  sl_land:"📍 Santa is landing in <b>{a}</b>", sl_fly:"✈️ Flying from <b>{a}</b> to <b>{b}</b>", sl_here:"🎅🏠 Santa is in <b>{home}</b> right now! Look out the window ✨",
  sl_in_h:"in {h} h {m} min", sl_in_m:"in {m} min!", sl_now:"NOW! 👀 Look out the window!", sl_been:"Already been here ✔",
  sl_gifts:"🎁 Presents delivered: {n} million", sl_speed:"⚡ Speed: {s} km/s", sl_rudolf:"🦌 Rudolph: shining bright", sl_eta:"🏠 ETA {home}",
  sl_hint:"hold the title for a test flight ✈️", sl_np:"North Pole", sl_home:"Home",
  sl_news:["The elves are painting the last rocking horses 🐴","Rudolph is practising rooftop landings 🏠","Mrs. Claus is testing new cookies 🍪",
   "New bells are fitted to the sleigh 🔔","The elves are sorting wish lists 📜","Wrapping paper: 4,812 km rolled out 🎁",
   "Santa is trying on his new red suit 🎅","The reindeer get extra oats 🌾","The elf radar is being calibrated 📡","Sleigh GPS is getting new maps 🗺️"],
  sl_btn_demo:"✈️ Test flight", sl_btn_stop:"⏹ Stop test flight", cam_conn:"Connecting…", elf_prog:"⭐ {done}/24", elf_today:"Today", elf_prev:"Previous day", elf_next:"Next day",
  tab_sleigh:"Sleigh", tab_nice:"Nice list", tab_elf:"Elf", cam_view_grid:"4-view grid", cam_view_cycle:"1-view cycle", cam_letter_btn:"Send a letter to Santa", cam_letter_title:"📮 Letter to Santa", cam_letter_name:"Your name", cam_letter_name_ph:"Optional (e.g. Ella)", cam_letter_msg:"Dear Santa…", cam_letter_msg_ph:"Write your Christmas wish…", cam_letter_send:"Send to Mailroom", cam_letter_item:"Letter from {name} ({time})", cam_letter_item_anon:"Letter to Santa ({time})", cam_letter_incoming:"📮 INCOMING LETTER · MAILROOM", cam_letter_reading:"✨ Elves are reading your letter…", cam_letter_dear:"Dear Santa,", cam_letter_from:"— {name}", cam_letter_approved:"★ RECEIVED · NORTH POLE ★", cam_letter_back:"Back", cam_sleigh_btn:"Sleigh Cam", cam_sleigh_label:"SLEIGH CAM – LIVE", cam_sleigh_back:"4 cams",
  prank_snowball:"❄️ {elf} threw a snowball at {cam}! Tap 3× to wipe it off!",
  prank_flip:"🙃 Oops! {elf} flipped {cam} upside down!",
  prank_countdown:"😜 {elf} messed with the countdown… just kidding!",
  prank_nice:"🤭 {elf} snuck onto the Nice List! Tap to catch!",
  prank_nice_lvl:"1000% EXTRA NICE! ✨",
  prank_nice_tap:"Tap to catch!",
  prank_stickers:"🎨 {elf} bombed the board with stickers! Pop them all!",
  prank_peek:"👀 Psst! {elf} is peeking into {cam}!",
  prank_shoo:"Shoo! 🧹",
  prank_caught:"🎉 Caught {elf}! ({n} caught today)",
  prank_tag:"ELF WAS HERE",
  ticker_early:["📜 Elves are sorting wish lists in the Mailroom", "🧹 Duty elves sweeping snow off the sleigh ramp", "🦌 Reindeer warming up with brisk morning laps"],
  ticker_mid:["🎁 Wrapping paper report: 2,400 km rolled out", "🦌 Reindeer doing cardio sprints in the snow", "🍪 Gingerbread ovens running at full warmth"],
  ticker_late:["🛷 Sleigh runners waxed and polished to a mirror shine", "🔴 Rudolph’s nose calibrated to 100% brightness", "🎒 Elves double-checking every giant gift sack"],
  ticker_final:["🛷 Loading final gift sacks onto the sleigh", "🗺️ Final route check on the North Pole radar", "🌦️ Checking rooftop weather over {home}!"],
  ticker_eve:["✅ Running the final pre-flight checklist", "🔔 Sleigh bells tuned and harness buckled", "🛷 Departure from the North Pole is imminent!"],
  ticker_fly:["🛷 The sleigh is airborne — deliveries are underway!", "📡 North Pole radar is tracking the sleigh live", "🔴 Rudolph’s nose is lighting the way through the night"],
  ticker_off:["📐 Workshop sketching blueprints for next year’s toys", "☕ Elves resting by the fire with hot cocoa"],
  eve_title:"🎄 Christmas Eve Checklist",
  eve_ready:"✨ All set for Santa!",
  eve_items:["🍪 Cookies & milk set out for Santa", "🥕 Carrots ready for Rudolph", "🧦 Stockings & tree spot ready", "📮 Wish list sent to the North Pole"],
  flurry_tip:"Tap for a snow flurry ❄️",
  sl_tel_dist:"Distance", sl_tel_alt:"Altitude", sl_tel_lead:"Rudolph's nose", sl_tel_nose:"🔴 100%",
  sl_recent:"Just delivered: {stops}", eve_prog:"{done}/{total} done",
  sl_rooftop_near:"✨ Santa is almost here — approaching {home} ({m} min)! 🔔",
  sl_rooftop_over:"🌟 Santa is overhead at {home}! Listen for the sleigh bells! 🎅",
  locale:"en-GB"
 },
 fr: {
  hero_title:"🎅 Pôle Nord", hero_sub:"La salle de contrôle secrète du Père Noël", until:"⏳ Noël dans",
  u_d:"jours", u_h:"heures", u_m:"min", u_s:"sec",
  n_many:"Encore {n} dodos", n_one:"Plus qu’un dodo ! 😴", n_zero:"Le Père Noël passe cette nuit ! 🎅", n_title:"{n} nuits",
  party:"🎉 Joyeux Noël ! 🎉", party_sub:"Le Père Noël est passé – regarde sous le sapin ! 🎁",
  cam_title:"📹 Caméras du Pôle Nord", cam_live:"● EN DIRECT", cam_tap:"toucher pour plein écran", cam_lost:"⚠ SIGNAL PERDU", cam_restore:"reconnexion…",
  cam_lost_label:"CAM 01 – ENCLOS DES RENNES", cam_foot:"🔒 Caméra secrète des lutins · réservé aux enfants sages", cam_close:"toucher pour fermer ✕",
  periods:{morning:"🌅 matin", day:"☀️ journée", evening:"🌙 soir", flight:"🛷 en vol", morgen:"🌅 matin", dag:"☀️ journée", aften:"🌙 soir"},
  nice_title:"⭐ Liste des enfants sages", nice_sub:"Le carnet du Père Noël", parent:"🔓 Mode parents (se ferme après {t})",
  why:"Que s’est-il passé ? (ex. a aidé à mettre la table)", log_title:"📜 Journal des lutins", no_log:"Aucune note pour l’instant…", hold:"🔒 maintenir le titre 1 sec.",
  hold_pin:"🔒 maintenir 1 s · PIN", pin_title:"🔒 Code PIN parents", pin_wrong:"Code PIN incorrect – réessayez", pin_ph:"Saisir le code PIN", pin_unlock:"Déverrouiller", pin_back:"Effacer",
  lv:["Oups… du charbon dans la chaussette ? 🪨","Les lutins observent 👀","Presque sage 🙂","Sage ⭐","SUPER sage 🌟"],
  reset:"🔄 Réinitialiser la liste", reset_q:"Réinitialiser la liste des enfants sages ?", reset_txt:"Chaque enfant revient à son score de départ et le journal des lutins repart à zéro.",
  yes_reset:"Oui, réinitialiser", cancel:"Annuler", new_start:"Nouveau départ – les lutins observent ! 👀",
  edit:"✏️ Modifier les enfants", edit_done:"✔ Terminé", e_emoji:"Emoji", e_name:"Prénom", e_start:"Score initial", add:"➕ Ajouter", save:"💾", del:"🗑",
  del_q:"Supprimer {name} ?", del_txt:"{name} sera retiré(e) de la liste des enfants sages. Cette action est irréversible.", yes_del:"Oui, supprimer", new_name:"Nouvel enfant",
  no_kids:"Aucun enfant sur la liste pour l’instant.", add_kid:"➕ Ajouter un enfant", loading:"Lecture du carnet du Père Noël…",
  load_err:"Impossible de charger les enfants depuis {store} : {err}", no_entity:"n’existe pas dans Home Assistant", retry:"🔄 Réessayer",
  stale:"🔄 Nouvelle version de Nordpol – rechargement…", no_store:"Créez une liste <b>Local To-do</b> nommée <code>Nordpol nice list</code>, ou sélectionnez une liste dans l’éditeur visuel de la carte.",
  elf_title:"🧝 Le lutin du jour", elf_date:"{d} décembre", elf_trial:"Lutin d’essai (le vrai lutin arrive le 1er décembre)", elf_duty:"lutin de garde aujourd’hui",
  elf_joke:"La blague du lutin du jour :", elf_tap:"(toucher pour la réponse)", elf_task:"Mission du lutin du jour :",
  elves:[["Lutin Pipou", "Que dit un lutin quand il compte ? Un, deux, trois… lutin !", "Dessine une étoile de Noël"],
    ["Lutin Reniflou", "Pourquoi les rennes chantent-ils si bien ? Parce qu’ils ont toujours le bon bois de voix !", "Aide à mettre la table"],
    ["Lutin Collant", "Comment appelle-t-on un lutin avec un casque audio ? Comme tu veux, il ne t’entend pas !", "Range ta chambre"],
    ["Lutin Bouillie", "Que mangent les bonshommes de neige au petit-déjeuner ? Des flocons !", "Fais un gros câlin à quelqu’un que tu aimes"],
    ["Lutin Clochette", "Pourquoi le Père Noël est-il allé chez le médecin ? Il avait trop de ho-ho-hoquet !", "Fabrique une décoration de Noël"],
    ["Lutin Cannelle", "Comment appelle-t-on un chat sur la plage à Noël ? Le Père Griffes !", "Dis merci trois fois aujourd’hui"],
    ["Lutin Étincelle", "Comment appelle-t-on le Père Noël quand il s’arrête ? Le Père Pause !", "Écris ou dessine une carte de Noël pour quelqu’un"],
    ["Lutin Muscade", "Pourquoi le bonhomme en pain d’épices est-il allé chez le docteur ? Il se sentait tout émietté !", "Aide à préparer ou cuisiner quelque chose"],
    ["Lutin Houx", "Comment appelle-t-on un bonhomme de neige en juillet ? Une flaque d’eau !", "Bois un grand verre d’eau comme un lutin en pleine forme"],
    ["Lutin Guirlande", "Que disent les rennes avant de raconter une blague ? Celle-ci va vous faire traîner de rire !", "Chante une chanson de Noël à voix haute"],
    ["Lutin Boule-de-Neige", "Pourquoi fait-il si froid à Noël ? Parce qu’on est en décem-brrr !", "Fais un vrai compliment à quelqu’un"],
    ["Lutin Givre", "Comment voyagent les bonshommes de neige ? En glaçon-cycle !", "Sors prendre l’air frais pendant 15 minutes"],
    ["Lutin Bûchette", "Quel est le meilleur cadeau de Noël ? Un tambour cassé – impossible de le battre !", "Lis une histoire pendant 10 minutes"],
    ["Lutin Gingembre", "Pourquoi le Père Noël passe-t-il par la cheminée ? Il a la flemme de sonner !", "Fais ton lit tout seul comme un grand"],
    ["Lutin Éclat", "Quelle est la matière préférée des lutins ? La lutin-ématique !", "Partage un jouet ou une friandise avec quelqu’un"],
    ["Lutin Sucre-d’Orge", "Pourquoi le sapin de Noël est-il allé chez le coiffeur ? Il avait besoin d’une petite coupe d’aiguilles !", "Dis à quelqu’un une chose pour laquelle tu es reconnaissant"],
    ["Lutin Cacao", "Qu’est-ce qui est rouge et blanc et rouge et blanc et rouge et blanc ? Le Père Noël qui dévale une colline !", "Range bien tes chaussures et ton manteau"],
    ["Lutin Massepain", "Qu’a dit la grande bougie à la petite bougie ? Ce soir, je m’éteins !", "Rends service à quelqu’un sans qu’on te le demande"],
    ["Lutin Flocon", "Qu’attrape-t-on si l’on mange des décorations de Noël ? Une guirlandite !", "Construis quelque chose avec des blocs, du papier ou de la neige"],
    ["Lutin Pain-d’Épices", "Pourquoi le Père Noël a-t-il trois jardins ? Pour pouvoir faire ho-ho-ho !", "Appelle ou envoie un message à un grand-parent ou à un ami"],
    ["Lutin Gaufre", "Quelle est la musique préférée des lutins ? Le papier-cadeau rap !", "Aide à emballer un cadeau"],
    ["Lutin Érable", "Qu’a dit un bonhomme de neige à l’autre ? Tu sens la carotte toi aussi ?", "Dessine ton plus beau souvenir de Noël"],
    ["Lutin Biscuit", "Pourquoi la dinde jouait-elle dans l’orchestre ? Parce qu’elle avait déjà les baguettes !", "Choisis un jouet à offrir à quelqu’un d’autre"],
    ["Lutin Caramel", "Qu’obtient-on en croisant le Père Noël avec un canard ? Un Père Coin-coin !", "Raconte une blague pour faire rire quelqu’un"],
    ["Lutin Glaçon", "Que faut-il faire quand un lutin éternue ? Lui souhaiter joyeux nez-l !", "Fais 10 sauts en étoile comme les apprentis lutins"],
    ["Lutin Praline", "Pourquoi les lutins ont-ils des clochettes sur leurs chaussures ? Pour ne pas se perdre dans la neige !", "Brosse-toi très bien les dents – les lutins vérifient !"],
    ["Lutin Moufle", "Pourquoi les rennes ne savent-ils pas jouer à cache-cache ? Parce que leurs bois dépassent toujours !", "Aide quelqu’un à porter quelque chose"],
    ["Lutin Canneberge", "Pourquoi un lutin ne va-t-il jamais dormir le ventre vide ? Parce qu’il laisse toujours une part du goûter !", "Dis s’il te plaît et merci toute la journée"],
    ["Lutin Menthe", "Quel est le gâteau préféré du Père Noël ? Le moelleux au ho-ho-chocolat !", "Passe une heure sans écran"],
    ["Lutin Truffe", "Où dorment les bonshommes de neige ? Sur des matelas d’eau !", "Danse sur ta chanson préférée"]],
  sl_title:"🛷 Suivi du traîneau", sl_radar:"Radar des lutins", sl_status:"État de l’atelier", sl_demo_mode:"VOL D’ESSAI (simulé)", sl_live:"EN DIRECT {date}",
  sl_rows:["🎁 Cadeaux emballés","📜 Listes de souhaits lues","🦌 Forme des rennes","✨ Poussière magique dans le réservoir","🍪 Biscuits goûtés"],
  sl_after_rows:["🎁 Cadeaux livrés","😴 Père Noël","🦌 Rennes à l’écurie"],
  sl_after:"🎅 Le Père Noël est rentré et fait la grasse matinée. Merci et à l’année prochaine ! 💤",
  sl_parked:"🛷 Le traîneau est garé au Pôle Nord. Le {date}, suivez-le en direct ici – arrivée prévue à {home} vers {eta}.",
  sl_pre:"🛷 Chargement du traîneau au Pôle Nord… décollage à {t}", sl_done:"🏁 Le Père Noël a atterri au Pôle Nord. Bonne nuit ! 💤",
  sl_land:"📍 Le Père Noël atterrit à <b>{a}</b>", sl_fly:"✈️ En vol de <b>{a}</b> vers <b>{b}</b>", sl_here:"🎅🏠 Le Père Noël est à <b>{home}</b> en ce moment ! Regarde par la fenêtre ✨",
  sl_in_h:"dans {h} h {m} min", sl_in_m:"dans {m} min !", sl_now:"MAINTENANT ! 👀 Regarde par la fenêtre !", sl_been:"Déjà passé par ici ✔",
  sl_gifts:"🎁 Cadeaux livrés : {n} millions", sl_speed:"⚡ Vitesse : {s} km/s", sl_rudolf:"🦌 Rodolphe : nez bien brillant", sl_eta:"🏠 Arrivée {home}",
  sl_hint:"maintenir le titre pour un vol d’essai ✈️", sl_np:"Pôle Nord", sl_home:"Maison",
  sl_news:["Les lutins peignent les derniers chevaux à bascule 🐴","Rodolphe s’entraîne aux atterrissages sur les toits 🏠","Mère Noël teste de nouveaux biscuits 🍪",
   "De nouveaux grelots sont posés sur le traîneau 🔔","Les lutins trient les listes de souhaits 📜","Papier cadeau : 4 812 km déroulés 🎁",
   "Le Père Noël essaie son nouveau costume rouge 🎅","Les rennes ont droit à une ration extra d’avoine 🌾","Le radar des lutins est en cours de calibrage 📡","Le GPS du traîneau met ses cartes à jour 🗺️"],
  sl_btn_demo:"✈️ Vol d’essai", sl_btn_stop:"⏹ Arrêter le vol", cam_conn:"Connexion…", elf_prog:"⭐ {done}/24", elf_today:"Aujourd’hui", elf_prev:"Jour précédent", elf_next:"Jour suivant",
  tab_sleigh:"Traîneau", tab_nice:"Sages", tab_elf:"Lutin", cam_view_grid:"Grille 4 vues", cam_view_cycle:"Cycle 1 vue", cam_letter_btn:"Envoyer une lettre au Père Noël", cam_letter_title:"📮 Lettre au Père Noël", cam_letter_name:"Ton prénom", cam_letter_name_ph:"Optionnel (ex. Léa)", cam_letter_msg:"Cher Père Noël…", cam_letter_msg_ph:"Écris ton vœu de Noël…", cam_letter_send:"Envoyer au tri postal", cam_letter_item:"Lettre de {name} ({time})", cam_letter_item_anon:"Lettre au Père Noël ({time})", cam_letter_incoming:"📮 LETTRE REÇUE · TRI POSTAL", cam_letter_reading:"✨ Les lutins lisent ta lettre…", cam_letter_dear:"Cher Père Noël,", cam_letter_from:"— {name}", cam_letter_approved:"★ REÇU · PÔLE NORD ★", cam_letter_back:"Retour", cam_sleigh_btn:"Cam traîneau", cam_sleigh_label:"CAM TRAÎNEAU – DIRECT", cam_sleigh_back:"4 caméras",
  prank_snowball:"❄️ {elf} a lancé une boule de neige sur {cam} ! Touchez 3× pour essuyer !",
  prank_flip:"🙃 Oups ! {elf} a retourné {cam} à l’envers !",
  prank_countdown:"😜 {elf} a trafiqué le compte à rebours… poisson de Noël !",
  prank_nice:"🤭 {elf} s’est glissé dans la liste des sages ! Touchez pour l’attraper !",
  prank_nice_lvl:"1000% ULTRA SAGE ! ✨",
  prank_nice_tap:"Touchez pour attraper !",
  prank_stickers:"🎨 {elf} a collé des autocollants partout ! Éclatez-les tous !",
  prank_peek:"👀 Chut ! {elf} espionne par {cam} !",
  prank_shoo:"Ouste ! 🧹",
  prank_caught:"🎉 {elf} attrapé ! ({n} attrapé(s) aujourd’hui)",
  prank_tag:"LE LUTIN ÉTAIT LÀ",
  ticker_early:["📜 Les lutins trient les lettres au bureau de poste", "🧹 L’équipe de garde déneige la rampe du traîneau", "🦌 Les rennes s’échauffent sur la piste enneigée"],
  ticker_mid:["🎁 Papier cadeau : 2 400 km déjà déroulés", "🦌 Entraînement cardio pour tous les rennes", "🍪 Les fours à pain d’épices tournent à plein régime"],
  ticker_late:["🛷 Les patins du traîneau sont cirés et lustrés", "🔴 Le nez de Rodolphe est calibré à 100 %", "🎒 Vérification finale des grands sacs de cadeaux"],
  ticker_final:["🛷 Chargement des derniers sacs sur le traîneau", "🗺️ Dernier contrôle d’itinéraire sur le radar", "🌦️ Vérification météo des toits sur {home} !"],
  ticker_eve:["✅ Vérification de la liste avant décollage", "🔔 Clochettes du traîneau accordées et prêtes", "🛷 Départ imminent du Pôle Nord !"],
  ticker_fly:["🛷 Le traîneau a décollé — la tournée est en cours !", "📡 Le radar du Pôle Nord suit le traîneau en direct", "🔴 Le nez de Rodolphe éclaire la route dans la nuit"],
  ticker_off:["📐 L’atelier dessine les jouets de l’an prochain", "☕ Les lutins se reposent avec un chocolat chaud"],
  eve_title:"🎄 Liste du Réveillon",
  eve_ready:"✨ Tout est prêt pour le Père Noël !",
  eve_items:["🍪 Biscuits et lait prêts pour le Père Noël", "🥕 Carottes prêtes pour Rodolphe", "🧦 Chaussettes ou souliers sous le sapin", "📮 Lettre envoyée au Pôle Nord"],
  flurry_tip:"Touchez pour une bourrasque de neige ❄️",
  sl_tel_dist:"Distance", sl_tel_alt:"Altitude", sl_tel_lead:"Nez de Rodolphe", sl_tel_nose:"🔴 100 %",
  sl_recent:"Livré à l'instant : {stops}", eve_prog:"{done}/{total} prêts",
  sl_rooftop_near:"✨ Le Père Noël arrive — approche de {home} ({m} min) ! 🔔",
  sl_rooftop_over:"🌟 Le Père Noël survole {home} ! Écoutez les grelots ! 🎅",
  locale:"fr-FR"
 },
 de: {
  hero_title:"🎅 Nordpol", hero_sub:"Geheimer Kontrollraum des Weihnachtsmanns", until:"⏳ Heiligabend in",
  u_d:"Tage", u_h:"Std", u_m:"Min", u_s:"Sek",
  n_many:"Noch {n} Nächte schlafen", n_one:"Nur noch 1 Nacht schlafen! 😴", n_zero:"Heute Abend kommt der Weihnachtsmann! 🎅", n_title:"{n} Nächte",
  party:"🎉 Frohe Weihnachten! 🎉", party_sub:"Der Weihnachtsmann war da – schau unter den Baum! 🎁",
  cam_title:"📹 Nordpol-Kameras", cam_live:"● LIVE", cam_tap:"tippen für Vollbild", cam_lost:"⚠ KEIN SIGNAL", cam_restore:"verbinde neu…",
  cam_lost_label:"CAM 01 – RENTIERSTALL", cam_foot:"🔒 Geheime Wichtel-Kamera · nur für artige Kinder", cam_close:"zum Schließen tippen ✕",
  periods:{morning:"🌅 Morgen", day:"☀️ Tag", evening:"🌙 Abend", flight:"🛷 im Flug", morgen:"🌅 Morgen", dag:"☀️ Tag", aften:"🌙 Abend"},
  nice_title:"⭐ Artig-Liste", nice_sub:"Notizbuch des Weihnachtsmanns", parent:"🔓 Elternmodus (schließt nach {t})",
  why:"Was ist passiert? (z. B. beim Tischdecken geholfen)", log_title:"📜 Wichtel-Logbuch", no_log:"Noch keine Einträge…", hold:"🔒 Titel 1 Sek. gedrückt halten",
  hold_pin:"🔒 1 Sek. halten · PIN", pin_title:"🔒 Eltern-PIN", pin_wrong:"Falsche PIN – nochmal versuchen", pin_ph:"PIN eingeben", pin_unlock:"Entsperren", pin_back:"Löschen",
  lv:["Oh-oh… Kohle im Stiefel? 🪨","Die Wichtel schauen zu 👀","Fast artig 🙂","Artig ⭐","SUPER artig 🌟"],
  reset:"🔄 Liste zurücksetzen", reset_q:"Artig-Liste zurücksetzen?", reset_txt:"Alle Kinder werden auf ihren Startwert zurückgesetzt und das Wichtel-Logbuch beginnt von vorn.",
  yes_reset:"Ja, zurücksetzen", cancel:"Abbrechen", new_start:"Neustart – die Wichtel schauen zu! 👀",
  edit:"✏️ Kinder bearbeiten", edit_done:"✔ Fertig", e_emoji:"Emoji", e_name:"Name", e_start:"Start", add:"➕ Hinzufügen", save:"💾", del:"🗑",
  del_q:"{name} löschen?", del_txt:"{name} wird von der Artig-Liste entfernt. Dies kann nicht rückgängig gemacht werden.", yes_del:"Ja, löschen", new_name:"Neues Kind",
  no_kids:"Noch keine Kinder auf der Liste.", add_kid:"➕ Kind hinzufügen", loading:"Lade Kinder aus dem Notizbuch des Weihnachtsmanns…",
  load_err:"Kinder konnten nicht aus {store} geladen werden: {err}", no_entity:"existiert nicht in Home Assistant", retry:"🔄 Erneut versuchen",
  stale:"🔄 Neue Nordpol-Version – Seite wird neu geladen…", no_store:"Erstelle eine <b>Local To-do</b>-Liste namens <code>Nordpol nice list</code> oder wähle eine Liste im visuellen Karten-Editor.",
  elf_title:"🧝 Wichtel des Tages", elf_date:"{d}. Dezember", elf_trial:"Probe-Wichtel (der echte Wichtel kommt am 1. Dezember)", elf_duty:"heute diensthabender Wichtel",
  elf_joke:"Wichtelwitz des Tages:", elf_tap:"(für die Antwort tippen)", elf_task:"Wichtelaufgabe des Tages:",
  elves:[["Wichtel Pieps", "Was sagen Wichtel beim Zählen? Eins, zwei, drei… wichtelig!", "Male einen Weihnachtsstern"],
    ["Wichtel Schnief", "Warum können Rentiere so gut singen? Sie treffen immer den richtigen Geweih-Ton!", "Hilf beim Tischdecken"],
    ["Wichtel Kleber", "Wie nennt man einen Wichtel mit Kopfhörern? Egal – er hört dich sowieso nicht!", "Räum dein Zimmer auf"],
    ["Wichtel Haferbrei", "Was essen Schneemänner zum Frühstück? Schneeflocken!", "Umarme jemanden, den du lieb hast"],
    ["Wichtel Klingel", "Warum ging der Weihnachtsmann zum Arzt? Er hatte zu viel Ho-ho-Husten!", "Bastle eine Weihnachtsdekoration"],
    ["Wichtel Zimt", "Was sagt die Katze in der Weihnachtsnacht? Miau-nacht!", "Sag heute dreimal Danke"],
    ["Wichtel Funkel", "Wie heißt der Weihnachtsmann, wenn er sich nicht bewegt? Der Pause-Mann!", "Schreib oder male eine Weihnachtskarte für jemanden"],
    ["Wichtel Muskat", "Warum ging der Lebkuchenmann zum Arzt? Er fühlte sich ganz zerkrümelt!", "Hilf beim Backen oder Kochen in der Küche"],
    ["Wichtel Stechpalme", "Wie nennt man einen Schneemann im Juli? Eine Pfütze!", "Trink ein extra Glas Wasser wie ein fitter Wichtel"],
    ["Wichtel Lametta", "Was sagen Rentiere vor einem Witz? Der haut dich vom Schlitten!", "Sing laut ein Weihnachtslied"],
    ["Wichtel Kugel", "Warum ist es an Weihnachten so kalt? Weil es Dezem-brrr ist!", "Mach jemandem ein ehrliches Kompliment"],
    ["Wichtel Frost", "Wie reisen Schneemänner durch die Stadt? Mit dem Eiszapfen-Rad!", "Geh 15 Minuten an die frische Luft"],
    ["Wichtel Pudding", "Wo bewahren Schneemänner ihr Geld auf? In einer Schneebank!", "Lies 10 Minuten lang eine Geschichte"],
    ["Wichtel Ingwer", "Warum sitzt der Weihnachtsmann im Schornstein? Weil er keine Lust hat zu klingeln!", "Mach dein Bett ganz alleine"],
    ["Wichtel Glitzer", "Was ist das Lieblingsfach der Wichtel in der Schule? Wichtel-matik!", "Teile ein Spielzeug oder eine Süßigkeit mit jemandem"],
    ["Wichtel Zuckerstange", "Warum ging der Weihnachtsbaum zum Friseur? Er brauchte einen Nadelschnitt!", "Erzähl jemandem eine Sache, für die du dankbar bist"],
    ["Wichtel Kakao", "Was ist rot und weiß und rot und weiß und rot und weiß? Der Weihnachtsmann, der einen Hügel hinunterrollt!", "Stell deine Schuhe und deine Jacke ordentlich weg"],
    ["Wichtel Marzipan", "Was sagte die große Kerze zur kleinen Kerze? Ich gehe heute Abend aus!", "Tu jemandem einen Gefallen, ohne gefragt zu werden"],
    ["Wichtel Schneeball", "Was passiert, wenn man Weihnachtsdeko isst? Man bekommt Lametta-itis!", "Bau etwas aus Bausteinen, Papier oder Schnee"],
    ["Wichtel Pfeffer", "Warum hat der Weihnachtsmann drei Gärten? Damit er ho-ho-hacken kann!", "Ruf Oma, Opa oder einen Freund an oder schreib ihnen"],
    ["Wichtel Waffel", "Was ist das beste Weihnachtsgeschenk? Eine kaputte Trommel – unschlagbar!", "Hilf beim Einpacken eines Geschenks"],
    ["Wichtel Ahorn", "Was sagte ein Schneemann zum anderen? Riechst du auch Möhren?", "Male deine schönste Weihnachtserinnerung"],
    ["Wichtel Keks", "Wo schläft der Weihnachtsmann auf Reisen? In einem Tannen-Bett!", "Wähl ein Spielzeug aus, das du weiterschenken möchtest"],
    ["Wichtel Bonbon", "Was bekommt man, wenn man den Weihnachtsmann mit einer Ente kreuzt? Ein Weihnachts-Quak!", "Erzähl jemandem einen Witz zum Lachen"],
    ["Wichtel Eiszapfen", "Wie nennt man einen Wichtel ohne Mütze? Einen Wichtel mit kaltem Scheitel!", "Mach 10 Hampelmänner wie die Wichtel-Azubis"],
    ["Wichtel Karamell", "Warum tragen Wichtel Schuhe mit Glöckchen? Damit sie sich im Schnee nicht verlaufen!", "Putz dir besonders gründlich die Zähne – die Wichtel schauen zu!"],
    ["Wichtel Fäustling", "Warum können Rentiere schlecht Verstecken spielen? Weil ihre Geweihe immer herausschauen!", "Hilf jemandem beim Tragen"],
    ["Wichtel Preiselbeere", "Warum geht ein Wichtel nie hungrig ins Bett? Weil immer Kekse am Kamin stehen!", "Sag den ganzen Tag freundlich Bitte und Danke"],
    ["Wichtel Pfefferminz", "Was tragen Schneemänner auf dem Kopf? Eiskappen!", "Mach eine Stunde lang bildschirmfreie Zeit"],
    ["Wichtel Nougat", "Wo schlafen Rentiere? Im Rentier-Bett!", "Tanz zu deinem Lieblingslied"]],
  sl_title:"🛷 Schlitten-Tracker", sl_radar:"Wichtel-Radar", sl_status:"Werkstatt-Status", sl_demo_mode:"TESTFLUG (simuliert)", sl_live:"LIVE {date}",
  sl_rows:["🎁 Geschenke verpackt","📜 Wunschzettel gelesen","🦌 Rentier-Fitness","✨ Zauberstaub im Tank","🍪 Plätzchen probiert"],
  sl_after_rows:["🎁 Geschenke verteilt","😴 Weihnachtsmann","🦌 Rentiere im Stall"],
  sl_after:"🎅 Der Weihnachtsmann ist wieder zu Hause und schläft aus. Danke für dieses Jahr! 💤",
  sl_parked:"🛷 Der Schlitten steht am Nordpol bereit. Am {date} könnt ihr ihn hier live verfolgen – geplante Ankunft in {home} gegen {eta} Uhr.",
  sl_pre:"🛷 Der Schlitten wird am Nordpol beladen… Abflug um {t} Uhr", sl_done:"🏁 Der Weihnachtsmann ist wieder am Nordpol gelandet. Gute Nacht! 💤",
  sl_land:"📍 Der Weihnachtsmann landet in <b>{a}</b>", sl_fly:"✈️ Unterwegs von <b>{a}</b> nach <b>{b}</b>", sl_here:"🎅🏠 Der Weihnachtsmann ist gerade in <b>{home}</b>! Schau aus dem Fenster ✨",
  sl_in_h:"in {h} Std. {m} Min.", sl_in_m:"in {m} Min.!", sl_now:"JETZT! 👀 Schau aus dem Fenster!", sl_been:"War schon hier ✔",
  sl_gifts:"🎁 Geschenke verteilt: {n} Mio.", sl_speed:"⚡ Tempo: {s} km/s", sl_rudolf:"🦌 Rudolf: leuchtet hell", sl_eta:"🏠 Ankunft {home}",
  sl_hint:"Titel gedrückt halten für Testflug ✈️", sl_np:"Nordpol", sl_home:"Zuhause",
  sl_news:["Die Wichtel lackieren die letzten Schaukelpferde 🐴","Rudolf übt Landungen auf Hausdächern 🏠","Die Weihnachtsfrau testet neue Plätzchen 🍪",
   "Neue Glöckchen werden am Schlitten montiert 🔔","Die Wichtel sortieren Wunschzettel 📜","Geschenkpapier: 4.812 km ausgerollt 🎁",
   "Der Weihnachtsmann probiert seinen neuen roten Mantel 🎅","Die Rentiere bekommen extra Hafer 🌾","Das Wichtel-Radar wird kalibriert 📡","Das Schlitten-Navi lädt neue Karten 🗺️"],
  sl_btn_demo:"✈️ Testflug", sl_btn_stop:"⏹ Testflug stoppen", cam_conn:"Verbinde…", elf_prog:"⭐ {done}/24", elf_today:"Heute", elf_prev:"Vorheriger Tag", elf_next:"Nächster Tag",
  tab_sleigh:"Schlitten", tab_nice:"Artig", tab_elf:"Wichtel", cam_view_grid:"4-fach-Gitter", cam_view_cycle:"1-Ansicht-Zyklus", cam_letter_btn:"Brief an den Weihnachtsmann senden", cam_letter_title:"📮 Brief an den Weihnachtsmann", cam_letter_name:"Dein Name", cam_letter_name_ph:"Optional (z. B. Mia)", cam_letter_msg:"Lieber Weihnachtsmann…", cam_letter_msg_ph:"Schreib deinen Weihnachtswunsch…", cam_letter_send:"An die Poststelle senden", cam_letter_item:"Brief von {name} ({time})", cam_letter_item_anon:"Brief an den Weihnachtsmann ({time})", cam_letter_incoming:"📮 NEUER BRIEF · POSTSTELLE", cam_letter_reading:"✨ Die Wichtel lesen deinen Brief…", cam_letter_dear:"Lieber Weihnachtsmann,", cam_letter_from:"— {name}", cam_letter_approved:"★ ERHALTEN · NORDPOL ★", cam_letter_back:"Zurück", cam_sleigh_btn:"Schlitten-Cam", cam_sleigh_label:"SCHLITTEN-CAM – LIVE", cam_sleigh_back:"4 Kameras",
  prank_snowball:"❄️ {elf} hat einen Schneeball auf {cam} geworfen! 3× tippen zum Abwischen!",
  prank_flip:"🙃 Ups! {elf} hat {cam} auf den Kopf gestellt!",
  prank_countdown:"😜 {elf} hat am Countdown gedreht… reingelegt!",
  prank_nice:"🤭 {elf} hat sich auf die Artig-Liste geschummelt! Tippen zum Fangen!",
  prank_nice_lvl:"1000% EXTRA ARTIG! ✨",
  prank_nice_tap:"Tippen zum Fangen!",
  prank_stickers:"🎨 {elf} hat alles mit Stickern beklebt! Alle wegpoppen!",
  prank_peek:"👀 Psst! {elf} schaut in {cam}!",
  prank_shoo:"Husch! 🧹",
  prank_caught:"🎉 {elf} erwischt! ({n} heute gefangen)",
  prank_tag:"WICHTEL WAR HIER",
  ticker_early:["📜 Wichtel sortieren Wunschzettel in der Poststelle", "🧹 Schnee wird von der Schlittenrampe gefegt", "🦌 Rentiere wärmen sich auf der Piste auf"],
  ticker_mid:["🎁 Geschenkpapier-Stand: 2.400 km verbraucht", "🦌 Rentiere machen Ausdauertraining im Schnee", "🍪 Lebkuchenöfen laufen auf Hochtouren"],
  ticker_late:["🛷 Schlittenkufen frisch gewachst und poliert", "🔴 Rudolfs Nase auf 100 % Leuchtkraft kalibriert", "🎒 Letzte Kontrolle der großen Geschenksäcke"],
  ticker_final:["🛷 Alle Geschenksäcke werden jetzt verladen", "🗺️ Letzter Routencheck auf dem Wichtelradar", "🌦️ Dachwetter-Check über {home}!"],
  ticker_eve:["✅ Letzte Checkliste vor dem Abflug läuft", "🔔 Schlittenglöckchen gestimmt und bereit", "🛷 Abflug vom Nordpol steht kurz bevor!"],
  ticker_fly:["🛷 Der Schlitten ist abgehoben – die Bescherung läuft!", "📡 Das Nordpol-Radar verfolgt den Schlitten live", "🔴 Rudolfs Nase leuchtet den Weg durch die Nacht"],
  ticker_off:["📐 Werkstatt entwirft neue Spielzeuge", "☕ Wichtel ruhen sich bei heißem Kakao aus"],
  eve_title:"🎄 Heiligabend-Checkliste",
  eve_ready:"✨ Alles bereit für den Weihnachtsmann!",
  eve_items:["🍪 Plätzchen & Milch bereitgestellt", "🥕 Möhren für Rudolf bereitgelegt", "🧦 Strümpfe oder Platz unterm Baum bereit", "📮 Wunschzettel an den Nordpol geschickt"],
  flurry_tip:"Tippen für ein Schneegestöber ❄️",
  sl_tel_dist:"Entfernung", sl_tel_alt:"Höhe", sl_tel_lead:"Rudolfs Nase", sl_tel_nose:"🔴 100 %",
  sl_recent:"Gerade geliefert: {stops}", eve_prog:"{done}/{total} fertig",
  sl_rooftop_near:"✨ Der Weihnachtsmann ist fast da — Anflug auf {home} ({m} Min.)! 🔔",
  sl_rooftop_over:"🌟 Der Weihnachtsmann ist über {home}! Lauscht den Glöckchen! 🎅",
  locale:"de-DE"
 },
 es: {
  hero_title:"🎅 Polo Norte", hero_sub:"La sala de control secreta de Papá Noel", until:"⏳ Navidad en",
  u_d:"días", u_h:"horas", u_m:"min", u_s:"seg",
  n_many:"Faltan {n} noches", n_one:"¡Solo falta 1 noche! 😴", n_zero:"¡Papá Noel viene esta noche! 🎅", n_title:"{n} noches",
  party:"🎉 ¡Feliz Navidad! 🎉", party_sub:"Papá Noel ya ha pasado – ¡mira debajo del árbol! 🎁",
  cam_title:"📹 Cámaras del Polo Norte", cam_live:"● EN VIVO", cam_tap:"toca para pantalla completa", cam_lost:"⚠ SEÑAL PERDIDA", cam_restore:"reconectando…",
  cam_lost_label:"CAM 01 – ESTABLO DE RENOS", cam_foot:"🔒 Cámara secreta de los elfos · solo para niños buenos", cam_close:"toca para cerrar ✕",
  periods:{morning:"🌅 mañana", day:"☀️ día", evening:"🌙 noche", flight:"🛷 en vuelo", morgen:"🌅 mañana", dag:"☀️ día", aften:"🌙 noche"},
  nice_title:"⭐ Lista de niños buenos", nice_sub:"El cuaderno de Papá Noel", parent:"🔓 Modo padres (se cierra en {t})",
  why:"¿Qué pasó? (p. ej. ayudó a poner la mesa)", log_title:"📜 Diario de los elfos", no_log:"Aún no hay notas…", hold:"🔒 mantén pulsado el título 1 seg.",
  hold_pin:"🔒 mantén 1 s · PIN", pin_title:"🔒 PIN de padres", pin_wrong:"PIN incorrecto – inténtalo de nuevo", pin_ph:"Introduce el PIN", pin_unlock:"Desbloquear", pin_back:"Borrar",
  lv:["Uy… ¿carbón en el calcetín? 🪨","Los elfos están mirando 👀","Casi bueno 🙂","Bueno ⭐","¡SÚPER bueno! 🌟"],
  reset:"🔄 Reiniciar lista", reset_q:"¿Reiniciar la lista de niños buenos?", reset_txt:"Todos los niños volverán a su puntuación inicial y el diario de los elfos empezará de cero.",
  yes_reset:"Sí, reiniciar", cancel:"Cancelar", new_start:"¡Nuevo comienzo – los elfos están mirando! 👀",
  edit:"✏️ Editar niños", edit_done:"✔ Listo", e_emoji:"Emoji", e_name:"Nombre", e_start:"Inicio", add:"➕ Añadir", save:"💾", del:"🗑",
  del_q:"¿Eliminar a {name}?", del_txt:"Se eliminará a {name} de la lista. Esta acción no se puede deshacer.", yes_del:"Sí, eliminar", new_name:"Nuevo niño",
  no_kids:"Aún no hay niños en la lista.", add_kid:"➕ Añadir niño", loading:"Cargando los niños del cuaderno de Papá Noel…",
  load_err:"No se pudieron cargar los niños desde {store}: {err}", no_entity:"no existe en Home Assistant", retry:"🔄 Reintentar",
  stale:"🔄 Nueva versión de Nordpol – recargando…", no_store:"Crea una lista <b>Local To-do</b> llamada <code>Nordpol nice list</code> o elige una lista en el editor visual de la tarjeta.",
  elf_title:"🧝 El elfo del día", elf_date:"{d} de diciembre", elf_trial:"Elfo de prueba (el elfo real llega el 1 de diciembre)", elf_duty:"elfo de guardia hoy",
  elf_joke:"El chiste del elfo del día:", elf_tap:"(toca para ver la respuesta)", elf_task:"Misión del elfo del día:",
  elves:[["Elfo Pipo", "¿Qué dice un elfo cuando cuenta? ¡Uno, dos, tres… elfo!", "Dibuja una estrella de Navidad"],
    ["Elfo Moquitos", "¿Por qué cantan tan bien los renos? ¡Porque siempre afinan con sus cuernos!", "Ayuda a poner la mesa"],
    ["Elfo Pegote", "¿Cómo llamas a un elfo con auriculares? Como quieras, ¡no te puede oír!", "Ordena tu habitación"],
    ["Elfo Gachas", "¿Qué desayunan los muñecos de nieve? ¡Copos de nieve!", "Dale un abrazo fuerte a alguien que quieras"],
    ["Elfo Cascabel", "¿Por qué fue Papá Noel al médico? ¡Porque tenía demasiada tos de jo-jo-jo!", "Haz un adorno de Navidad"],
    ["Elfo Canela", "¿Cómo se llama un gato en la playa por Navidad? ¡Santa Garras!", "Da las gracias tres veces hoy"],
    ["Elfo Destello", "¿Cómo se llama Papá Noel cuando se detiene? ¡Santa Pausa!", "Escribe o dibuja una tarjeta de Navidad para alguien"],
    ["Elfo Nuez-Moscada", "¿Por qué fue el muñeco de jengibre al médico? ¡Porque se sentía hecho migas!", "Ayuda a cocinar o preparar algo rico"],
    ["Elfo Acebo", "¿Cómo se llama un muñeco de nieve en julio? ¡Un charco!", "Bebe un vaso extra de agua como un elfo sano"],
    ["Elfo Espumillón", "¿Qué dicen los renos antes de contar un chiste? ¡Este os va a tirar del trineo!", "Canta un villancico bien alto"],
    ["Elfo Bolita", "¿Por qué hace tanto frío en Navidad? ¡Porque es diciem-brrr!", "Hazle un cumplido sincero a alguien"],
    ["Elfo Escarcha", "¿Cómo viajan los muñecos de nieve? ¡En bici-hielo!", "Sal a tomar aire fresco durante 15 minutos"],
    ["Elfo Turrón", "¿Dónde guardan su dinero los muñecos de nieve? ¡En un banco de nieve!", "Lee un cuento durante 10 minutos"],
    ["Elfo Jengibre", "¿Por qué baja Papá Noel por la chimenea? ¡Porque le da pereza llamar al timbre!", "Haz tu cama tú solo"],
    ["Elfo Chispa", "¿Cuál es la asignatura favorita de los elfos? ¡Elfo-máticas!", "Comparte un juguete o un dulce con alguien"],
    ["Elfo Caramelo", "¿Por qué fue el árbol de Navidad a la peluquería? ¡Necesitaba un corte de puntas!", "Cuéntale a alguien una cosa por la que das gracias"],
    ["Elfo Cacao", "¿Qué es rojo y blanco y rojo y blanco y rojo y blanco? ¡Papá Noel rodando cuesta abajo!", "Guarda bien tus zapatos y tu abrigo"],
    ["Elfo Mazapán", "¿Qué le dijo la vela grande a la vela pequeña? ¡Esta noche salgo!", "Haz un favor amable sin que te lo pidan"],
    ["Elfo Copito", "¿Cuál es el animal más navideño? ¡El reno-ceronte!", "Construye algo con bloques, papel o nieve"],
    ["Elfo Pimienta", "¿Por qué tiene Papá Noel tres jardines? ¡Para poder decir jo-jo-jo!", "Llama o escribe a un abuelo o a un amigo"],
    ["Elfo Gofre", "¿Cuál es el mejor regalo de Navidad? Un tambor roto: ¡no hay quien lo toque!", "Ayuda a envolver un regalo"],
    ["Elfo Arce", "¿Qué le dijo un muñeco de nieve al otro? ¿Tú también hueles a zanahoria?", "Dibuja tu mejor recuerdo de Navidad"],
    ["Elfo Galleta", "¿Dónde duerme Papá Noel cuando viaja? ¡En una cama de pinos!", "Elige un juguete para regalar a otro niño"],
    ["Elfo Gominola", "¿Qué sale si cruzas a Papá Noel con un pato? ¡Un Papá Cuac-el!", "Cuenta un chiste para hacer reír a alguien"],
    ["Elfo Carámbano", "¿Qué hace un elfo cuando estornuda? ¡A-chús-vidad!", "Haz 10 saltos de tijera como los aprendices de elfo"],
    ["Elfo Dulce", "¿Por qué llevan cascabeles los zapatos de los elfos? ¡Para no perderse en la nieve!", "Cepíllate muy bien los dientes: ¡los elfos miran!"],
    ["Elfo Manopla", "¿Por qué no saben jugar al escondite los renos? ¡Porque siempre se les ven los cuernos!", "Ayuda a alguien a llevar algo"],
    ["Elfo Arándano", "¿Por qué nunca se acuesta con hambre un elfo? ¡Porque siempre dejan galletas junto a la chimenea!", "Di por favor y gracias todo el día"],
    ["Elfo Menta", "¿Qué llevan los muñecos de nieve en la cabeza? ¡Gorros de hielo!", "Pasa una hora sin pantallas"],
    ["Elfo Polvorón", "¿Cuál es la música favorita de los elfos? ¡El papel de regalo rap!", "Baila tu canción favorita"]],
  sl_title:"🛷 Rastreador del trineo", sl_radar:"Radar de los elfos", sl_status:"Estado del taller", sl_demo_mode:"VUELO DE PRUEBA (simulado)", sl_live:"EN VIVO {date}",
  sl_rows:["🎁 Regalos envueltos","📜 Cartas leídas","🦌 Forma de los renos","✨ Polvo mágico en el tanque","🍪 Galletas probadas"],
  sl_after_rows:["🎁 Regalos entregados","😴 Papá Noel","🦌 Renos en el establo"],
  sl_after:"🎅 Papá Noel ya está en casa durmiendo hasta tarde. ¡Gracias y hasta el año que viene! 💤",
  sl_parked:"🛷 El trineo está aparcado en el Polo Norte. El {date} podrás seguirlo en vivo aquí – llegada prevista a {home} hacia las {eta}.",
  sl_pre:"🛷 Cargando el trineo en el Polo Norte… salida a las {t}", sl_done:"🏁 Papá Noel ha aterrizado de nuevo en el Polo Norte. ¡Buenas noches! 💤",
  sl_land:"📍 Papá Noel está aterrizando en <b>{a}</b>", sl_fly:"✈️ Volando de <b>{a}</b> a <b>{b}</b>", sl_here:"🎅🏠 ¡Papá Noel está en <b>{home}</b> ahora mismo! Mira por la ventana ✨",
  sl_in_h:"en {h} h {m} min", sl_in_m:"¡en {m} min!", sl_now:"¡AHORA! 👀 ¡Mira por la ventana!", sl_been:"Ya pasó por aquí ✔",
  sl_gifts:"🎁 Regalos entregados: {n} millones", sl_speed:"⚡ Velocidad: {s} km/s", sl_rudolf:"🦌 Rodolfo: nariz brillante", sl_eta:"🏠 Llegada {home}",
  sl_hint:"mantén pulsado el título para un vuelo de prueba ✈️", sl_np:"Polo Norte", sl_home:"Casa",
  sl_news:["Los elfos están pintando los últimos caballitos de madera 🐴","Rodolfo practica aterrizajes en los tejados 🏠","Mamá Noel prueba nuevas galletas 🍪",
   "Colocan cascabeles nuevos en el trineo 🔔","Los elfos ordenan las cartas de deseos 📜","Papel de regalo: 4.812 km desenrollados 🎁",
   "Papá Noel se prueba su traje rojo nuevo 🎅","Los renos reciben avena extra 🌾","Calibrando el radar de los elfos 📡","El GPS del trineo descarga nuevos mapas 🗺️"],
  sl_btn_demo:"✈️ Vuelo de prueba", sl_btn_stop:"⏹ Detener vuelo", cam_conn:"Conectando…", elf_prog:"⭐ {done}/24", elf_today:"Hoy", elf_prev:"Día anterior", elf_next:"Día siguiente",
  tab_sleigh:"Trineo", tab_nice:"Lista", tab_elf:"Elfo", cam_view_grid:"Cuadrícula 4 vistas", cam_view_cycle:"Ciclo 1 vista", cam_letter_btn:"Enviar una carta a Papá Noel", cam_letter_title:"📮 Carta a Papá Noel", cam_letter_name:"Tu nombre", cam_letter_name_ph:"Opcional (p. ej. Lucía)", cam_letter_msg:"Querido Papá Noel…", cam_letter_msg_ph:"Escribe tu deseo de Navidad…", cam_letter_send:"Enviar a la sala postal", cam_letter_item:"Carta de {name} ({time})", cam_letter_item_anon:"Carta a Papá Noel ({time})", cam_letter_incoming:"📮 CARTA ENTRANTE · CORREO", cam_letter_reading:"✨ Los elfos leen tu carta…", cam_letter_dear:"Querido Papá Noel,", cam_letter_from:"— {name}", cam_letter_approved:"★ RECIBIDA · POLO NORTE ★", cam_letter_back:"Volver", cam_sleigh_btn:"Cám. trineo", cam_sleigh_label:"CÁMARA TRINEO – EN VIVO", cam_sleigh_back:"4 cámaras",
  prank_snowball:"❄️ ¡{elf} lanzó una bola de nieve a {cam}! ¡Toca 3× para limpiarla!",
  prank_flip:"🙃 ¡Ups! ¡{elf} puso {cam} boca abajo!",
  prank_countdown:"😜 ¡{elf} tocó la cuenta atrás… es broma!",
  prank_nice:"🤭 ¡{elf} se coló en la lista de buenos! ¡Toca para atraparlo!",
  prank_nice_lvl:"¡1000% EXTRA BUENO! ✨",
  prank_nice_tap:"¡Toca para atraparlo!",
  prank_stickers:"🎨 ¡{elf} llenó el tablero de pegatinas! ¡Explótalas todas!",
  prank_peek:"👀 ¡Psst! ¡{elf} se asoma por {cam}!",
  prank_shoo:"¡Fuera! 🧹",
  prank_caught:"🎉 ¡Atrapaste a {elf}! ({n} hoy)",
  prank_tag:"EL ELFO ESTUVO AQUÍ",
  ticker_early:["📜 Los elfos ordenan cartas en la oficina postal", "🧹 El turno de guardia limpia nieve de la rampa", "🦌 Los renos calientan con carreras suaves"],
  ticker_mid:["🎁 Papel de regalo: 2.400 km desenrollados", "🦌 Los renos hacen entrenamiento cardiovascular", "🍪 Los hornos de galletas están a máxima potencia"],
  ticker_late:["🛷 Trineo encerado y pulido como un espejo", "🔴 Nariz de Rodolfo calibrada al 100 %", "🎒 Revisión final de los sacos de regalos"],
  ticker_final:["🛷 Cargando los últimos sacos en el trineo", "🗺️ Última revisión de ruta en el radar", "🌦️ ¡Comprobando el clima sobre {home}!"],
  ticker_eve:["✅ Repasando la lista final antes de despegar", "🔔 Cascabeles del trineo afinados y listos", "🛷 ¡Salida inminente desde el Polo Norte!"],
  ticker_fly:["🛷 ¡El trineo ya despegó — el reparto está en marcha!", "📡 El radar del Polo Norte sigue el trineo en directo", "🔴 La nariz de Rodolfo ilumina el camino en la noche"],
  ticker_off:["📐 El taller diseña los juguetes del próximo año", "☕ Los elfos descansan con chocolate caliente"],
  eve_title:"🎄 Lista de Nochebuena",
  eve_ready:"✨ ¡Todo listo para Papá Noel!",
  eve_items:["🍪 Galletas y leche para Papá Noel", "🥕 Zanahorias listas para Rodolfo", "🧦 Calcetines o sitio bajo el árbol listo", "📮 Carta enviada al Polo Norte"],
  flurry_tip:"Toca para una ráfaga de nieve ❄️",
  sl_tel_dist:"Distancia", sl_tel_alt:"Altitud", sl_tel_lead:"Nariz de Rodolfo", sl_tel_nose:"🔴 100 %",
  sl_recent:"Recién entregado: {stops}", eve_prog:"{done}/{total} listos",
  sl_rooftop_near:"✨ ¡Papá Noel casi llega — rumbo a {home} ({m} min)! 🔔",
  sl_rooftop_over:"🌟 ¡Papá Noel sobrevuela {home}! ¡Escucha los cascabeles! 🎅",
  locale:"es-ES"
 },
 nb: {
  hero_title:"🎅 Nordpolen", hero_sub:"Julenissens hemmelige kontrollrom", until:"⏳ Julaften om",
  u_d:"dager", u_h:"timer", u_m:"min", u_s:"sek",
  n_many:"{n} netter igjen", n_one:"Bare 1 natt igjen! 😴", n_zero:"I kveld kommer julenissen! 🎅", n_title:"{n} netter",
  party:"🎉 God jul! 🎉", party_sub:"Julenissen har vært her – se under treet! 🎁",
  cam_title:"📹 Nordpol-kameraene", cam_live:"● LIVE", cam_tap:"trykk for fullskjerm", cam_lost:"⚠ SIGNAL MISTET", cam_restore:"kobler til på nytt…",
  cam_lost_label:"CAM 01 – JULENISSENS KONTOR", cam_foot:"🔒 Hemmelig nissekamera · bare for snille barn", cam_close:"trykk for å lukke ✕",
  periods:{morning:"🌅 morgen",day:"☀️ dag",evening:"🌙 kveld",flight:"🛷 i luften",morgen:"🌅 morgen",dag:"☀️ dag",aften:"🌙 kveld"},
  nice_title:"⭐ Snillelisten", nice_sub:"Julenissens notatbok", parent:"🔓 Foreldremodus (lukkes etter {t})",
  why:"Hva skjedde? (f.eks. hjalp til med å dekke bordet)", log_title:"📜 Nisselogg", no_log:"Ingen notater ennå…", hold:"🔒 hold inne tittelen i 1 sek.",
  hold_pin:"🔒 hold 1 sek. · PIN", pin_title:"🔒 Foreldre-PIN", pin_wrong:"Feil PIN – prøv igjen", pin_ph:"Skriv inn PIN", pin_unlock:"Lås opp", pin_back:"Slett",
  lv:["Uh-oh… kull i strømpen? 🪨","Nissene holder øye 👀","Nesten snill 🙂","Snill ⭐","SUPER-snill 🌟"],
  reset:"🔄 Nullstill snillelisten", reset_q:"Nullstille snillelisten?",
  reset_txt:"Hvert barn settes tilbake til startpoengsummen, og nisselogen starter på nytt.",
  yes_reset:"Ja, nullstill", cancel:"Avbryt", new_start:"Ny start – nissene holder øye! 👀",
  edit:"✏️ Rediger barn", edit_done:"✔ Ferdig", e_emoji:"Emoji", e_name:"Navn", e_start:"Start", add:"➕ Legg til", save:"💾", del:"🗑",
  del_q:"Slette {name}?", del_txt:"{name} fjernes fra snillelisten. Dette kan ikke angres.", yes_del:"Ja, slett", new_name:"Nytt barn",
  no_kids:"Ingen barn på listen ennå.", add_kid:"➕ Legg til barn", loading:"Henter barna fra julenissens notatbok…",
  load_err:"Kunne ikke laste barna fra {store}: {err}",
  no_entity:"finnes ikke i Home Assistant", retry:"🔄 Prøv igjen",
  stale:"🔄 Ny Nordpol-versjon – laster siden på nytt…",
  no_store:"Opprett en <b>Local To-do</b>-liste med navnet <code>Nordpol nice list</code>, eller velg en gjøremålsliste i kortets visuelle editor.",
  elf_title:"🧝 Dagens nisse", elf_date:"{d}. desember",
  elf_trial:"Prøvenisse (den ekte nissen kommer 1. desember)",
  elf_duty:"nisse på vakt i dag", elf_joke:"Dagens nissevits:", elf_tap:"(trykk for svaret)", elf_task:"Dagens nisseoppdrag:",
  elves:[["Nisse Pip","Hva lærer nissene på skolen? Nissealfabetet – det begynner med ho-ho-ho!","Tegn en julestjerne"],["Nisse Snøfnugg","Hvorfor synger reinen så fint? De treffer alltid den rette rein-tonen!","Hjelp til med å dekke bordet"],["Nisse Klister","Hva spiser snømenn til frokost? Iskrem – den holder seg kald!","Rydd rommet ditt"],["Nisse Grøt","Hva er nissens favorittmusikk? Pakke-rap!","Gi noen du er glad i en klem"],["Nisse Bjelle","Hvorfor gikk julenissen til legen? Han hadde ho-ho-hoste!","Lag en julepynt"],["Nisse Kanel","Hvorfor liker katten julen så godt? Fordi det er esker overalt!","Si takk tre ganger i dag"],["Nisse Gnist","Hva kaller du julenissen når han står stille? En nissepause!","Skriv eller tegn et julekort til noen"],["Nisse Muskat","Hvorfor gikk pepperkakemannen til legen? Han følte seg smuldrete!","Hjelp til å bake pepperkaker"],["Nisse Kristtorn","Hva kaller du en snømann i juli? En vannpøl!","Drikk et ekstra glass vann som en sunn nisse"],["Nisse Glitter","Hva sier reinen før de forteller en vits? Hold deg fast i sleden – nå blir det løyer!","Syng en julesang høyt"],["Nisse Kule","Hvorfor er det så kaldt til jul? Fordi det er desem-brrr!","Gi noen et ekte kompliment"],["Nisse Frost","Hvordan reiser snømenn rundt? Med is-sykkel!","Gå ut i frisk luft i 15 minutter"],["Nisse Pudding","Hvor oppbevarer snømenn pengene sine? I en snøbank!","Les en historie i 10 minutter"],["Nisse Ingefær","Hva kaller du en rein uten øyne? Ingen anelse!","Redd sengen din helt selv"],["Nisse Glimmer","Hva er nissens favorittfag? Nisse-matikk!","Del en leke eller noe godt med noen"],["Nisse Sukkertøy","Hvorfor gikk juletreet til frisøren? Det trengte en klipp!","Fortell noen én ting du er takknemlig for"],["Nisse Kakao","Hva er rødt og hvitt og rødt og hvitt og rødt og hvitt? Julenissen som ruller ned en bakke!","Sett sko og jakke pent på plass"],["Nisse Marsipan","Hva sa det store lyset til det lille lyset? Jeg går ut i kveld!","Gjør en vennlig tjeneste uten å bli spurt"],["Nisse Snøball","Hva får du hvis du spiser julepynt? Glitteritt!","Bygg noe av klosser, papir eller snø"],["Nisse Pepper","Hvorfor rører julenissen risengrøten selv? Fordi han alltid gjemmer mandelen!","Ring eller send en melding til en besteforelder eller en venn"],["Nisse Vaffel","Hva er den beste julegaven? En ødelagt tromme – den kan du bare ikke slå!","Hjelp til med å pakke inn en gave"],["Nisse Lønn","Hva sa den ene snømannen til den andre? Kjenner du lukten av gulrøtter?","Tegn det fineste juleminnet ditt"],["Nisse Kjeks","Hvorfor danset pepperkakemannen på kjøkkenet? Han hadde endelig fått beina å stå på!","Velg en leke du kan gi til noen andre"],["Nisse Seigmann","Hva får du hvis du krysser julenissen med en and? En julekvakker!","Fortell noen en vits så de ler"],["Nisse Istapp","Hvorfor smiler den som finner mandelen i grøten? Fordi mandelgaven venter!","Sett ut en skål risengrøt til nissen"],["Nisse Karamell","Hvorfor var nissehjelperen litt lei seg? Han hadde dårlig nisseselvfølelse!","Puss tennene ekstra godt – nissene sjekker!"],["Nisse Vott","Hva kaller du en rein med øreklokker? Hva du vil – han hører deg ikke!","Hjelp noen med å bære noe"],["Nisse Tyttebær","Hvor mange gaver får plass i julenissens tomme sekk? Bare én – etter det er den ikke tom!","Si vær så snill og takk hele dagen"],["Nisse Peppermynte","Hvilken av reinen har dårligst manerer? Rå-dolf!","Ha en skjermfri time"],["Nisse Mandel","Hva har snømenn på hodet? Iskalotter!","Dans til favorittsangen din"]],
  sl_title:"🛷 Sledesporing", sl_radar:"Nisseradar", sl_status:"Verkstedstatus", sl_demo_mode:"PRØVEFLUKT (simulert)", sl_live:"DIREKTE {date}",
  sl_rows:["🎁 Gaver pakket inn","📜 Ønskelister lest","🦌 Reinform","✨ Magisk støv på tanken","🍪 Pepperkaker smakt"],
  sl_after_rows:["🎁 Gaver levert","😴 Julenissen","🦌 Reinen i stallen"],
  sl_after:"🎅 Julenissen sover lenge hjemme igjen. Takk for i år! 💤",
  sl_parked:"🛷 Sleden står parkert på Nordpolen. Den {date} kan du følge den live her – den skal nå {home} rundt {eta}.",
  sl_pre:"🛷 Sleden lastes på Nordpolen… avgang kl. {t}", sl_done:"🏁 Julenissen har landet på Nordpolen igjen. God natt! 💤",
  sl_land:"📍 Julenissen lander i <b>{a}</b>", sl_fly:"✈️ Flyr fra <b>{a}</b> til <b>{b}</b>", sl_here:"🎅🏠 Julenissen er i <b>{home}</b> akkurat nå! Se ut av vinduet ✨",
  sl_in_h:"om {h} t {m} min", sl_in_m:"om {m} min!", sl_now:"NÅ! 👀 Se ut av vinduet!", sl_been:"Har allerede vært her ✔",
  sl_gifts:"🎁 Gaver levert: {n} millioner", sl_speed:"⚡ Fart: {s} km/s", sl_rudolf:"🦌 Rudolf: lyser sterkt", sl_eta:"🏠 Ankomst {home}",
  sl_hint:"hold inne tittelen for en prøveflukt ✈️", sl_np:"Nordpolen", sl_home:"Hjem",
  sl_news:["Nissene lakker de siste gyngehestene 🐴","Rudolf øver på taklandinger 🏠","Mor Julenisse tester nye pepperkaker 🍪","Fjøsnissen får en skål risengrøt – mandelen er gjemt 🍚","Nissene sorterer ønskelister 📜","Gavepapir: 4 812 km rullet ut 🎁","Julenissen prøver den nye røde drakten 🎅","Reinen får ekstra havre 🌾","Noen øver på å gå julebukk med sang og masker 🐐","Slede-GPS-en får nye kart 🗺️"],
  sl_btn_demo:"✈️ Prøvetur", sl_btn_stop:"⏹ Stopp prøvetur", cam_conn:"Kobler til…", elf_prog:"⭐ {done}/24", elf_today:"I dag", elf_prev:"Forrige dag", elf_next:"Neste dag",
  tab_sleigh:"Slede", tab_nice:"Snill", tab_elf:"Nissen", cam_view_grid:"4-rutenett", cam_view_cycle:"1-visningssyklus", cam_letter_btn:"Send et brev til julenissen", cam_letter_title:"📮 Brev til julenissen", cam_letter_name:"Ditt navn", cam_letter_name_ph:"Valgfritt (f.eks. Nora)", cam_letter_msg:"Kjære julenisse…", cam_letter_msg_ph:"Skriv juleønsket ditt…", cam_letter_send:"Send til postrommet", cam_letter_item:"Brev fra {name} ({time})", cam_letter_item_anon:"Brev til julenissen ({time})", cam_letter_incoming:"📮 NYTT BREV · POSTROMMET", cam_letter_reading:"✨ Nissene leser brevet ditt…", cam_letter_dear:"Kjære julenisse,", cam_letter_from:"— {name}", cam_letter_approved:"★ MOTTATT · NORDPOLEN ★", cam_letter_back:"Tilbake", cam_sleigh_btn:"Sledekamer", cam_sleigh_label:"SLEDEKAMERA – LIVE", cam_sleigh_back:"4 kameraer",
  prank_snowball:"❄️ {elf} kastet en snøball på {cam}! Trykk 3× for å tørke den bort!",
  prank_flip:"🙃 Oisann! {elf} snudde {cam} opp ned!",
  prank_countdown:"😜 {elf} tullet med nedtellingen… bare tuller!",
  prank_nice:"🤭 {elf} snek seg inn på Snillelisten! Trykk for å fange!",
  prank_nice_lvl:"1000% EKSTRA SNILL! ✨",
  prank_nice_tap:"Trykk for å fange!",
  prank_stickers:"🎨 {elf} klistret merker over hele tavlen! Spikk alle bort!",
  prank_peek:"👀 Pst! {elf} titter inn i {cam}!",
  prank_shoo:"Bort med deg! 🧹",
  prank_caught:"🎉 Fanget {elf}! ({n} fanget i dag)",
  prank_tag:"NISSEN VAR HER",
  ticker_early:["📜 Nissene sorterer ønskelister i postrommet", "🧹 Vakt-nissen måker snø av slederampen", "🦌 Reinsdyrene varmer opp med lette runder"],
  ticker_mid:["🎁 Gavepapir-status: 2 400 km pakket inn", "🦌 Reinsdyrene trener intervaller i snøen", "🍪 Pepperkakeovnene går for fullt"],
  ticker_late:["🛷 Sleden vokses og poleres til speilglans", "🔴 Rudolfs nese kalibrert til 100 % lysstyrke", "🎒 Nissene dobbeltsjekker de store gavesekkene"],
  ticker_final:["🛷 Alle gavesekkene lastes på sleden nå", "🗺️ Siste rutesjekk på nisseradaren", "🌦️ Sjekker takværet over {home}!"],
  ticker_eve:["✅ Siste sjekkliste før avgang gjennomgås", "🔔 Sledebjellene er stemt og klare", "🛷 Avgang fra Nordpolen straks!"],
  ticker_fly:["🛷 Sleden er i luften – gaveutdelingen er i gang!", "📡 Nisseradaren følger sleden direkte verden rundt", "🔴 Rudolfs nese lyser opp veien gjennom natten"],
  ticker_off:["📐 Verkstedet tegner neste års leker", "☕ Nissene slapper av med varm kakao"],
  eve_title:"🎄 Julaftens sjekkliste",
  eve_ready:"✨ Alt klart for julenissen!",
  eve_items:["🥣 Risgrøt satt frem til nissen", "🥕 Gulrøtter klare til Rudolf", "🧦 Julestrømper eller plass under treet klar", "📮 Ønskeliste sendt til Nordpolen"],
  flurry_tip:"Trykk for en snøbyge ❄️",
  sl_tel_dist:"Avstand", sl_tel_alt:"Høyde", sl_tel_lead:"Rudolfs nese", sl_tel_nose:"🔴 100 %",
  sl_recent:"Nettopp levert: {stops}", eve_prog:"{done}/{total} klar",
  sl_rooftop_near:"✨ Julenissen er snart her — nærmer seg {home} ({m} min)! 🔔",
  sl_rooftop_over:"🌟 Julenissen er rett over {home}! Lytt etter bjellene! 🎅",
  locale:"nb-NO"
 },
 nl: {
  hero_title:"🎅 Noordpool", hero_sub:"De geheime controlekamer van de Kerstman", until:"⏳ Kerstmis over",
  u_d:"dagen", u_h:"uur", u_m:"min", u_s:"sec",
  n_many:"nog {n} nachten", n_one:"Nog maar 1 nacht! 😴", n_zero:"De Kerstman komt vannacht! 🎅", n_title:"{n} nachten",
  party:"🎉 Vrolijk kerstfeest! 🎉", party_sub:"De Kerstman is geweest – kijk onder de boom! 🎁",
  cam_title:"📹 Noordpoolcamera's", cam_live:"● LIVE", cam_tap:"tik voor volledig scherm", cam_lost:"⚠ SIGNAAL VERLOREN", cam_restore:"opnieuw verbinden…",
  cam_lost_label:"CAM 01 – KANTOOR VAN DE KERSTMAN", cam_foot:"🔒 Geheime elfcamera · alleen voor lieve kinderen", cam_close:"tik om te sluiten ✕",
  periods:{morning:"🌅 ochtend",day:"☀️ dag",evening:"🌙 avond",flight:"🛷 in de lucht",morgen:"🌅 ochtend",dag:"☀️ dag",aften:"🌙 avond"},
  nice_title:"⭐ Lieve lijst", nice_sub:"Het notitieboek van de Kerstman", parent:"🔓 Oudermodus (sluit na {t})",
  why:"Wat gebeurde er? (bijv. hielp de tafel te dekken)", log_title:"📜 Elfenlogboek", no_log:"Nog geen aantekeningen…", hold:"🔒 houd de titel 1 sec. ingedrukt.",
  hold_pin:"🔒 houd 1 sec. · PIN", pin_title:"🔒 Ouder-PIN", pin_wrong:"Verkeerde PIN – probeer opnieuw", pin_ph:"Voer PIN in", pin_unlock:"Ontgrendelen", pin_back:"Wissen",
  lv:["Uh-oh… kool in de sok? 🪨","De elfen kijken mee 👀","Bijna lief 🙂","Lief ⭐","SUPER lief 🌟"],
  reset:"🔄 Lieve lijst resetten", reset_q:"De lieve lijst resetten?",
  reset_txt:"Elk kind gaat terug naar de startscore en het elfenlogboek begint opnieuw.",
  yes_reset:"Ja, resetten", cancel:"Annuleren", new_start:"Nieuwe start – de elfen kijken mee! 👀",
  edit:"✏️ Kinderen bewerken", edit_done:"✔ Klaar", e_emoji:"Emoji", e_name:"Naam", e_start:"Start", add:"➕ Toevoegen", save:"💾", del:"🗑",
  del_q:"{name} verwijderen?", del_txt:"{name} wordt van de lieve lijst gehaald. Dit kan niet ongedaan worden gemaakt.", yes_del:"Ja, verwijderen", new_name:"Nieuw kind",
  no_kids:"Nog geen kinderen op de lijst.", add_kid:"➕ Kind toevoegen", loading:"Kinderen ophalen uit het notitieboek van de Kerstman…",
  load_err:"Kon de kinderen niet laden van {store}: {err}",
  no_entity:"bestaat niet in Home Assistant", retry:"🔄 Opnieuw proberen",
  stale:"🔄 Nieuwe Nordpol-versie – pagina wordt herladen…",
  no_store:"Maak een <b>Local To-do</b>-lijst met de naam <code>Nordpol nice list</code>, of kies een takenlijst in de visuele editor van de kaart.",
  elf_title:"🧝 Elf van de dag", elf_date:"{d} december",
  elf_trial:"Proefelf (de echte elf komt op 1 december)",
  elf_duty:"elf van dienst vandaag", elf_joke:"Elfgrap van de dag:", elf_tap:"(tik voor het antwoord)", elf_task:"Elfopdracht van de dag:",
  elves:[["Elf Pip","Wat leren elfen op school? Het elfabet!","Teken een kerstster"],["Elf Sneeuwvlok","Waarom zingen rendieren zo goed? Ze raken altijd de juiste beltoon!","Help de tafel te dekken"],["Elf Klever","Wat eten sneeuwpoppen bij het ontbijt? Sneeuwvlokken!","Ruim je kamer op"],["Elf Pap","Wat is de favoriete muziek van elfen? Inpak-rap!","Geef iemand van wie je houdt een knuffel"],["Elf Belletje","Waarom ging de Kerstman naar de dokter? Zijn ho-ho-ho's waren schor!","Maak een kerstversiering"],["Elf Kaneel","Waarom is de kat zo blij met kerst? Overal staan doosjes!","Zeg vandaag drie keer dankjewel"],["Elf Sprankel","Hoe noem je de Kerstman als hij stilstaat? Een kerstpauze!","Schrijf of teken een kerstkaart voor iemand"],["Elf Nootmuskaat","Waarom ging de peperkoekman naar de dokter? Hij voelde zich kruimelig!","Help kerststol bakken of iets in de keuken klaarmaken"],["Elf Hulst","Hoe noem je een sneeuwpop in juli? Een plas!","Drink een extra glas water als een gezonde elf"],["Elf Slinger","Wat zeggen rendieren voor een grap? Houd je vast – dit gaat als een slee!","Zing een kerstlied hardop"],["Elf Bal","Waarom is het zo koud met kerst? Omdat het decembrrr is!","Geef iemand een echt compliment"],["Elf Vries","Hoe reizen sneeuwpoppen? Met een ijs-fiets!","Ga 15 minuten naar buiten in de frisse lucht"],["Elf Pudding","Waar bewaren sneeuwpoppen hun geld? In een sneeuwbank!","Lees 10 minuten een verhaal"],["Elf Gember","Hoe noem je een rendier zonder ogen? Geen idee!","Maak je bed helemaal zelf op"],["Elf Glitter","Wat is het favoriete vak van elfen? Elf-gebra!","Deel een speeltje of een snoepje met iemand"],["Elf Snoep","Waarom ging de kerstboom naar de kapper? Hij moest getrimd worden!","Vertel iemand één ding waar je dankbaar voor bent"],["Elf Cacao","Wat is rood en wit en rood en wit en rood en wit? De Kerstman die van een heuvel rolt!","Zet je schoenen en jas netjes weg"],["Elf Marsepein","Wat zei de grote kaars tegen de kleine kaars? Ik ga vanavond uit!","Doe een vriendelijk gebaar zonder dat iemand erom vraagt"],["Elf Sneeuwbal","Wat krijg je als je kerstversiering opeet? Slinger-itis!","Bouw iets van blokken, papier of sneeuw"],["Elf Peper","Waarom eet de Kerstman zo graag kerststol? Daar zit al een verrassing in!","Bel of app een opa, oma of een vriend"],["Elf Wafel","Wat is het beste kerstcadeau? Een kapotte trommel – je kunt 'm niet meer slaan!","Help een cadeau in te pakken"],["Elf Esdoorn","Wat zei de ene sneeuwpop tegen de andere? Ruik jij ook wortels?","Teken je mooiste kerstherinnering"],["Elf Koekje","Waarom zat de kalkoen in de band? Omdat hij al drumsticks had!","Kies één speeltje om aan iemand anders te geven"],["Elf Drop","Wat krijg je als je de Kerstman met een eend kruist? Een kerstkwaker!","Vertel iemand een grap om te laten lachen"],["Elf IJspegel","Wat zei de kerststol tegen het mes? Snijd maar – ik zit vol amandelspijs!","Doe 10 jumping jacks zoals de elfjes in opleiding"],["Elf Fudge","Waarom voelde het hulpje van de Kerstman zich somber? Hij had last van een laag elfvertrouwen!","Poets je tanden extra goed – de elfen controleren!"],["Elf Wanten","Hoe noem je een rendier met oorkappen? Wat je wilt – hij hoort je niet!","Help iemand iets te tillen"],["Elf Veenbes","Hoeveel cadeaus passen in de lege zak van de Kerstman? Maar één – daarna is hij niet meer leeg!","Zeg de hele dag alsjeblieft en dankjewel"],["Elf Pepermunt","Welk rendier van de Kerstman heeft de slechtste manieren? Lomp-dolf!","Houd een uur zonder scherm"],["Elf Steranijs","Wat dragen sneeuwpoppen op hun hoofd? IJskapjes!","Dans op je lievelingslied"]],
  sl_title:"🛷 Arrenslee-tracker", sl_radar:"Elfenradar", sl_status:"Werkplaatsstatus", sl_demo_mode:"PROEFVLUCHT (gesimuleerd)", sl_live:"LIVE {date}",
  sl_rows:["🎁 Cadeaus ingepakt","📜 Verlanglijstjes gelezen","🦌 Rendierenconditie","✨ Magisch stof in de tank","🍪 Koekjes geproefd"],
  sl_after_rows:["🎁 Cadeaus bezorgd","😴 De Kerstman","🦌 Rendieren in de stal"],
  sl_after:"🎅 De Kerstman slaapt weer lekker uit thuis. Dankjewel voor dit jaar! 💤",
  sl_parked:"🛷 De arrenslee staat geparkeerd op de Noordpool. Op {date} kun je hem hier live volgen – aankomst bij {home} rond {eta}.",
  sl_pre:"🛷 De arrenslee wordt geladen op de Noordpool… vertrek om {t}", sl_done:"🏁 De Kerstman is weer geland op de Noordpool. Welterusten! 💤",
  sl_land:"📍 De Kerstman landt in <b>{a}</b>", sl_fly:"✈️ Vliegt van <b>{a}</b> naar <b>{b}</b>", sl_here:"🎅🏠 De Kerstman is nu in <b>{home}</b>! Kijk uit het raam ✨",
  sl_in_h:"over {h} u {m} min", sl_in_m:"over {m} min!", sl_now:"NU! 👀 Kijk uit het raam!", sl_been:"Is hier al geweest ✔",
  sl_gifts:"🎁 Cadeaus bezorgd: {n} miljoen", sl_speed:"⚡ Snelheid: {s} km/s", sl_rudolf:"🦌 Rudolf: schijnt helder", sl_eta:"🏠 Aankomst {home}",
  sl_hint:"houd de titel ingedrukt voor een proefvlucht ✈️", sl_np:"Noordpool", sl_home:"Thuis",
  sl_news:["De elfen lakken de laatste hobbelpaarden 🐴","Rudolf oefent landingen op daken 🏠","Mevrouw Kerstman proeft een plakje kerststol 🍞","Er komen nieuwe bellen aan de arrenslee 🔔","De elfen sorteren verlanglijstjes 📜","Inpakpapier: 4.812 km uitgerold 🎁","De Kerstman past zijn nieuwe rode pak 🎅","De rendieren krijgen extra haver 🌾","De oliebollenpan staat al klaar voor oud en nieuw 🍩","De GPS van de arrenslee krijgt nieuwe kaarten 🗺️"],
  sl_btn_demo:"✈️ Testvlucht", sl_btn_stop:"⏹ Stop testvlucht", cam_conn:"Verbinden…", elf_prog:"⭐ {done}/24", elf_today:"Vandaag", elf_prev:"Vorige dag", elf_next:"Volgende dag",
  tab_sleigh:"Slee", tab_nice:"Lief", tab_elf:"Elf", cam_view_grid:"4-vaksraster", cam_view_cycle:"1-beeldcyclus", cam_letter_btn:"Stuur een brief naar de Kerstman", cam_letter_title:"📮 Brief aan de Kerstman", cam_letter_name:"Je naam", cam_letter_name_ph:"Optioneel (bijv. Emma)", cam_letter_msg:"Lieve Kerstman…", cam_letter_msg_ph:"Schrijf je kerstwens…", cam_letter_send:"Stuur naar de postkamer", cam_letter_item:"Brief van {name} ({time})", cam_letter_item_anon:"Brief aan de Kerstman ({time})", cam_letter_incoming:"📮 NIEUWE BRIEF · POSTKAMER", cam_letter_reading:"✨ De elfen lezen je brief…", cam_letter_dear:"Lieve Kerstman,", cam_letter_from:"— {name}", cam_letter_approved:"★ ONTVANGEN · NOORDPOOL ★", cam_letter_back:"Terug", cam_sleigh_btn:"Slee-cam", cam_sleigh_label:"SLEE-CAM – LIVE", cam_sleigh_back:"4 camera’s",
  prank_snowball:"❄️ {elf} gooide een sneeuwbal op {cam}! Tik 3× om schoon te vegen!",
  prank_flip:"🙃 Oeps! {elf} zette {cam} ondersteboven!",
  prank_countdown:"😜 {elf} knoei­de met het aftellen… grapje!",
  prank_nice:"🤭 {elf} sloop op de Lieve lijst! Tik om te vangen!",
  prank_nice_lvl:"1000% EXTRA LIEF! ✨",
  prank_nice_tap:"Tik om te vangen!",
  prank_stickers:"🎨 {elf} plakte het bord vol stickers! Prik ze allemaal weg!",
  prank_peek:"👀 Psst! {elf} gluurt in {cam}!",
  prank_shoo:"Wegwezen! 🧹",
  prank_caught:"🎉 {elf} gevangen! ({n} vandaag gevangen)",
  prank_tag:"ELF WAS HIER",
  ticker_early:["📜 Elfen sorteren verlanglijstjes in de postkamer", "🧹 Sneeuw wordt van de arrenslee-helling geveegd", "🦌 Rendieren warmen op met frisse rondjes"],
  ticker_mid:["🎁 Cadeaupapier-stand: 2.400 km gebruikt", "🦌 Rendieren doen conditietraining in de sneeuw", "🍪 Peperkoekovens draaien op volle toeren"],
  ticker_late:["🛷 Slee wordt gewaxt en opgepoetst tot spiegelglans", "🔴 Rudolfs neus gekalibreerd op 100% helderheid", "🎒 Elfen controleren alle grote cadeautaszakken"],
  ticker_final:["🛷 Alle cadeautaszakken worden nu opgeladen", "🗺️ Laatste routecheck op de Noordpool-radar", "🌦️ Dakweer checken boven {home}!"],
  ticker_eve:["✅ Laatste checklist voor vertrek wordt afgevinkt", "🔔 Sleebellen gestemd en tuigage vast", "🛷 Vertrek vanaf de Noordpool is aanstaande!"],
  ticker_fly:["🛷 De arrenslee is opgestegen – de bezorging is bezig!", "📡 De Noordpool-radar volgt de slee live", "🔴 Rudolfs neus verlicht de weg door de nacht"],
  ticker_off:["📐 Werkplaats tekent plannen voor volgend jaar", "☕ Elfen rusten uit met warme chocolademelk"],
  eve_title:"🎄 Kerstavond-checklist",
  eve_ready:"✨ Helemaal klaar voor de Kerstman!",
  eve_items:["🍪 Koekjes & melk klaargezet voor de Kerstman", "🥕 Wortels klaar voor Rudolf", "🧦 Sokken of plek onder de boom klaar", "📮 Verlanglijstje naar de Noordpool gestuurd"],
  flurry_tip:"Tik voor een sneeuwbui ❄️",
  sl_tel_dist:"Afstand", sl_tel_alt:"Hoogte", sl_tel_lead:"Neus van Rudolf", sl_tel_nose:"🔴 100%",
  sl_recent:"Zojuist bezorgd: {stops}", eve_prog:"{done}/{total} klaar",
  sl_rooftop_near:"✨ De Kerstman is er bijna — nadert {home} ({m} min)! 🔔",
  sl_rooftop_over:"🌟 De Kerstman vliegt boven {home}! Luister naar de belletjes! 🎅",
  locale:"nl-NL"
 },
 fi: {
  hero_title:"🎅 Pohjoisnapa", hero_sub:"Joulupukin salainen valvomo", until:"⏳ Jouluaattoon",
  u_d:"päivää", u_h:"tuntia", u_m:"min", u_s:"sek",
  n_many:"{n} yötä jäljellä", n_one:"Vain 1 yö jäljellä! 😴", n_zero:"Joulupukki tulee tänä iltana! 🎅", n_title:"{n} yötä",
  party:"🎉 Hyvää joulua! 🎉", party_sub:"Joulupukki on käynyt – kurkista kuusen alle! 🎁",
  cam_title:"📹 Pohjoisnavan kamerat", cam_live:"● LIVE", cam_tap:"napauta koko näytölle", cam_lost:"⚠ SIGNAALI KADONNUT", cam_restore:"yhdistetään uudelleen…",
  cam_lost_label:"CAM 01 – JOULUPUKIN TOIMISTO", cam_foot:"🔒 Salainen tonttukamera · vain kilttejä lapsia varten", cam_close:"napauta sulkeaksesi ✕",
  periods:{morning:"🌅 aamu",day:"☀️ päivä",evening:"🌙 ilta",flight:"🛷 lennossa",morgen:"🌅 aamu",dag:"☀️ päivä",aften:"🌙 ilta"},
  nice_title:"⭐ Kilttilista", nice_sub:"Joulupukin muistikirja", parent:"🔓 Vanhempien tila (sulkeutuu {t} kuluttua)",
  why:"Mitä tapahtui? (esim. auttoi kattamaan pöydän)", log_title:"📜 Tonttuloki", no_log:"Ei merkintöjä vielä…", hold:"🔒 pidä otsikkoa painettuna 1 s.",
  hold_pin:"🔒 pidä 1 s · PIN", pin_title:"🔒 Vanhempien PIN", pin_wrong:"Väärä PIN – yritä uudelleen", pin_ph:"Syötä PIN", pin_unlock:"Avaa", pin_back:"Poista",
  lv:["Voi ei… kiviä sukkaan? 🪨","Tontut tarkkailevat 👀","Melkein kiltti 🙂","Kiltti ⭐","SUPER-kiltti 🌟"],
  reset:"🔄 Nollaa kilttilista", reset_q:"Nollataanko kilttilista?",
  reset_txt:"Jokainen lapsi palaa aloituspisteisiin, ja tonttuloki alkaa alusta.",
  yes_reset:"Kyllä, nollaa", cancel:"Peruuta", new_start:"Uusi alku – tontut tarkkailevat! 👀",
  edit:"✏️ Muokkaa lapsia", edit_done:"✔ Valmis", e_emoji:"Emoji", e_name:"Nimi", e_start:"Alku", add:"➕ Lisää", save:"💾", del:"🗑",
  del_q:"Poistetaanko {name}?", del_txt:"{name} poistetaan kilttilistalta. Tätä ei voi perua.", yes_del:"Kyllä, poista", new_name:"Uusi lapsi",
  no_kids:"Listalla ei ole vielä lapsia.", add_kid:"➕ Lisää lapsi", loading:"Haetaan lapsia joulupukin muistikirjasta…",
  load_err:"Lapsia ei voitu ladata lähteestä {store}: {err}",
  no_entity:"ei ole olemassa Home Assistantissa", retry:"🔄 Yritä uudelleen",
  stale:"🔄 Uusi Nordpol-versio – sivu ladataan uudelleen…",
  no_store:"Luo <b>Local To-do</b>-lista nimeltä <code>Nordpol nice list</code> tai valitse tehtävälista kortin visuaalisessa editorissa.",
  elf_title:"🧝 Päivän tonttu", elf_date:"{d}. joulukuuta",
  elf_trial:"Harjoitustonttu (oikea tonttu saapuu 1. joulukuuta)",
  elf_duty:"päivystävä tonttu tänään", elf_joke:"Päivän tonttuvitsi:", elf_tap:"(napauta nähdäksesi vastauksen)", elf_task:"Päivän tonttutehtävä:",
  elves:[["Tonttu Pipsa","Mikä on tonttujen lempiaine koulussa? Korvatunturin aakkoset!","Piirrä joulutähti"],["Tonttu Hiutale","Miksi porot laulavat niin hyvin? Koska niillä on täydellinen korva – Korvatunturin korva!","Auta kattamaan pöytä"],["Tonttu Tahma","Mitä lumiukot syövät aamupalaksi? Lumihiutaleita!","Siivoa huoneesi"],["Tonttu Puuro","Mikä on tonttujen lempimusiikki? Paketti-räppi!","Anna rakkaalle ihmiselle halaus"],["Tonttu Kulkunen","Miksi joulupukki meni lääkäriin? Hänen ho-ho-honsa olivat käheät!","Tee joulukoriste"],["Tonttu Kaneli","Mikä on kissa rannalla jouluna? Hiekkapukki!","Sano kiitos kolme kertaa tänään"],["Tonttu Kipinä","Mikä on joulupukki, kun hän pysähtyy? Joulupukkipaussi!","Kirjoita tai piirrä joulukortti jollekulle"],["Tonttu Muskotti","Miksi piparkakku-ukko meni lääkäriin? Hän oli ihan muruina!","Auta leipomaan piparkakkuja"],["Tonttu Orjanlaakeri","Mikä on lumiukko heinäkuussa? Lätäkkö!","Juo ylimääräinen lasillinen vettä kuin kiltti tonttu"],["Tonttu Hopealanka","Mitä porot sanovat ennen vitsiä? Tämä naurattaa sinut rekivauhdilla!","Laula joululaulu ääneen"],["Tonttu Pallo","Miksi jouluna on niin kylmä? Koska on joulukuu – ja kuu on jäässä!","Anna jollekulle aito kehu"],["Tonttu Huurre","Miten lumiukot matkustavat? Jääpyörällä!","Mene ulos raittiiseen ilmaan 15 minuutiksi"],["Tonttu Vanukas","Missä lumiukot säilyttävät rahansa? Lumipankissa!","Lue tarina 10 minuuttia"],["Tonttu Inkivääri","Mikä on poro ilman silmiä? Ei aavistustakaan!","Petaa sänkysi ihan itse"],["Tonttu Säihke","Mikä on tonttujen lempiaine? Tonttumatiikka!","Jaa lelu tai herkku jonkun kanssa"],["Tonttu Karamelli","Miksi joulukuusi meni kampaajalle? Se tarvitsi leikkauksen!","Kerro jollekulle yksi asia, josta olet kiitollinen"],["Tonttu Kaakao","Mikä on punaista ja valkoista ja punaista ja valkoista ja punaista ja valkoista? Joulupukki, joka vierii mäkeä alas!","Laita kengät ja takki siististi paikoilleen"],["Tonttu Marsipaani","Mitä iso kynttilä sanoi pienelle? Minä sammun tänä iltana!","Tee ystävällinen palvelus pyytämättä"],["Tonttu Lumipallo","Mitä saat, jos syöt joulukoristeita? Hopealankatulehduksen!","Rakenna jotain palikoista, paperista tai lumesta"],["Tonttu Pippuri","Miksi joulupukki tykkää joulupuurosta? Koska sieltä voi löytyä manteli!","Soita tai viestitä isovanhemmalle tai kaverille"],["Tonttu Vohveli","Mikä on paras joululahja? Rikkoutunut rumpu – lyömätön lahja!","Auta paketoida lahja"],["Tonttu Vaahtera","Mitä yksi lumiukko sanoi toiselle? Haistatko sinäkin porkkanoita?","Piirrä mieluisin joulumuistosi"],["Tonttu Keksi","Miksi joulutortut jonottivat uuniin? Ne odottivat tähtikeikkaa!","Valitse yksi lelu annettavaksi jollekulle toiselle"],["Tonttu Laku","Mitä syntyy, kun risteytät joulupukin ja ankan? Jouluvaakkuja!","Kerro jollekulle vitsi, jotta hän nauraa"],["Tonttu Jääpuikko","Mitä piparkakku sanoi uunille? Älä paista liikaa – haluan pysyä piparina, en hiilenä!","Etsi manteli joulupuurosta"],["Tonttu Toffee","Miksi tonttuapu oli hetken down? Hänellä oli matala tonttuitsetunto!","Harjaa hampaat erityisen hyvin – tontut tarkistavat!"],["Tonttu Lapaset","Mikä on poro, jolla on korvaläpät? Ihan mitä vain – se ei kuule sinua!","Auta jotakuta kantamaan jotain"],["Tonttu Puolukka","Montako lahjaa mahtuu joulupukin tyhjään säkkiin? Vain yksi – sen jälkeen se ei ole tyhjä!","Sano ole hyvä ja kiitos koko päivän"],["Tonttu Piparminttu","Millä joulupukin poroista on huonoimmat tavat? Törttö-dolf!","Pidä tunti ilman ruutua"],["Tonttu Manteli","Mitä lumiukot pitävät päässään? Napalakkeja!","Tanssi lempikappaleesi tahtiin"]],
  sl_title:"🛷 Rekiseuranta", sl_radar:"Tonttututka", sl_status:"Pajan tilanne", sl_demo_mode:"KOELENTO (simuloitu)", sl_live:"LIVE {date}",
  sl_rows:["🎁 Lahjat paketoitu","📜 Toivelistat luettu","🦌 Porojen kunto","✨ Taikapölyä tankissa","🍪 Piparit maistettu"],
  sl_after_rows:["🎁 Lahjat toimitettu","😴 Joulupukki","🦌 Porot tallissa"],
  sl_after:"🎅 Joulupukki nukkuu taas kotona pitkään. Kiitos tästä vuodesta! 💤",
  sl_parked:"🛷 Reki on pysäköity Pohjoisnavalle. {date} voit seurata sitä täällä livenä – sen pitäisi saapua kohteeseen {home} noin {eta}.",
  sl_pre:"🛷 Rekeä lastataan Pohjoisnavalla… lähtö klo {t}", sl_done:"🏁 Joulupukki on laskeutunut taas Pohjoisnavalle. Hyvää yötä! 💤",
  sl_land:"📍 Joulupukki laskeutuu kohteeseen <b>{a}</b>", sl_fly:"✈️ Lennossa kohteesta <b>{a}</b> kohteeseen <b>{b}</b>", sl_here:"🎅🏠 Joulupukki on juuri nyt paikassa <b>{home}</b>! Katso ikkunasta ✨",
  sl_in_h:"{h} t {m} min päästä", sl_in_m:"{m} min päästä!", sl_now:"NYT! 👀 Katso ikkunasta!", sl_been:"Käynyt täällä jo ✔",
  sl_gifts:"🎁 Lahjoja toimitettu: {n} miljoonaa", sl_speed:"⚡ Nopeus: {s} km/s", sl_rudolf:"🦌 Rudolf: loistaa kirkkaasti", sl_eta:"🏠 Saapuminen {home}",
  sl_hint:"pidä otsikkoa pohjassa koelentoa varten ✈️", sl_np:"Pohjoisnapa", sl_home:"Koti",
  sl_news:["Tontut maalaavat viimeisiä keinuhevosia 🐴","Rudolf harjoittelee laskeutumista katoille 🏠","Joulumuori testailee uusia pipareita 🍪","Joulupukki tarkistaa reittinsä Korvatunturilla 🗺️","Tontut järjestävät toivelistoja 📜","Paketointipaperia: 4 812 km rullattuna 🎁","Joulupukki sovittaa uutta punaista nuttuaan 🎅","Joulupuuro porisee ja manteli on piilossa 🍚","Joulusauna lämpenee 🔥","Reen GPS saa uudet kartat 🗺️"],
  sl_btn_demo:"✈️ Koelento", sl_btn_stop:"⏹ Pysäytä koelento", cam_conn:"Yhdistetään…", elf_prog:"⭐ {done}/24", elf_today:"Tänään", elf_prev:"Edellinen päivä", elf_next:"Seuraava päivä",
  tab_sleigh:"Reki", tab_nice:"Kiltti", tab_elf:"Tonttu", cam_view_grid:"4 ruudun ruudukko", cam_view_cycle:"1 kuvan kierto", cam_letter_btn:"Lähetä kirje joulupukille", cam_letter_title:"📮 Kirje joulupukille", cam_letter_name:"Nimesi", cam_letter_name_ph:"Valinnainen (esim. Aino)", cam_letter_msg:"Rakas joulupukki…", cam_letter_msg_ph:"Kirjoita joulutoiveesi…", cam_letter_send:"Lähetä postihuoneeseen", cam_letter_item:"Kirje lähettäjältä {name} ({time})", cam_letter_item_anon:"Kirje joulupukille ({time})", cam_letter_incoming:"📮 SAAPUVA KIRJE · POSTIHUONE", cam_letter_reading:"✨ Tontut lukevat kirjettäsi…", cam_letter_dear:"Rakas joulupukki,", cam_letter_from:"— {name}", cam_letter_approved:"★ VASTAANOTETTU · POHJOISNAPA ★", cam_letter_back:"Takaisin", cam_sleigh_btn:"Rekikamera", cam_sleigh_label:"REKIKAMERA – LIVE", cam_sleigh_back:"4 kameraa",
  prank_snowball:"❄️ {elf} heitti lumipallon kameraan {cam}! Napauta 3× pyyhkiäksesi!",
  prank_flip:"🙃 Hups! {elf} käänsi kameran {cam} ylösalaisin!",
  prank_countdown:"😜 {elf} sotki laskurin… vitsi vain!",
  prank_nice:"🤭 {elf} livahti Kilttilistalle! Napauta ja nappaa kiinni!",
  prank_nice_lvl:"1000% EXTRA KILTTI! ✨",
  prank_nice_tap:"Napauta ja nappaa!",
  prank_stickers:"🎨 {elf} liimasi tarroja kaikkialle! Puhkaise kaikki!",
  prank_peek:"👀 Psst! {elf} kurkistaa kameraan {cam}!",
  prank_shoo:"Hus pois! 🧹",
  prank_caught:"🎉 {elf} napattu! ({n} tänään)",
  prank_tag:"TONTTU KÄVI TÄÄLLÄ",
  ticker_early:["📜 Tontut lajittelevat toivelistoja postihuoneessa", "🧹 Päivystävä tonttu lakaisee lunta rekiluiskalta", "🦌 Porot verryttelevät kevyillä kierroksilla"],
  ticker_mid:["🎁 Lahjapaperitilanne: 2 400 km kääritty", "🦌 Porot juoksevat kuntotreenejä lumessa", "🍪 Piparkakku-uunit käyvät täysillä"],
  ticker_late:["🛷 Reen jalakset vahattu ja kiillotettu", "🔴 Petteri Punakuonon nenä kalibroitu 100 %:iin", "🎒 Tontut tarkistavat suuret lahjasäkit"],
  ticker_final:["🛷 Viimeisiä lahjasäkkejä lastataan rekeen", "🗺️ Viimeinen reittitarkistus tonttututkassa", "🌦️ Tarkistetaan kattosää kohteessa {home}!"],
  ticker_eve:["✅ Lähtölistaa käydään läpi viimeistä kertaa", "🔔 Reen kulkuset viritetty ja valjaat kiinni", "🛷 Lähtö Korvatunturilta aivan pian!"],
  ticker_fly:["🛷 Reki on noussut ilmaan – lahjakierros on käynnissä!", "📡 Korvatunturin tutka seuraa rekeä suorana", "🔴 Petteri Punakuonon nenä valaisee yötaivaan"],
  ticker_off:["📐 Paja piirtää ensi vuoden leluja", "☕ Tontut lepäävät kaakaon ääressä"],
  eve_title:"🎄 Jouluaaton muistilista",
  eve_ready:"✨ Kaikki valmiina Joulupukille!",
  eve_items:["🥣 Joulupuuro jätetty tontulle", "🥕 Porkkanat valmiina Petterille", "🧦 Sukat tai paikka kuusen alla valmiina", "📮 Toivelista lähetetty Korvatunturille"],
  flurry_tip:"Napauta lumipyryyn ❄️",
  sl_tel_dist:"Etäisyys", sl_tel_alt:"Korkeus", sl_tel_lead:"Rudolfin nenä", sl_tel_nose:"🔴 100 %",
  sl_recent:"Juuri jaettu: {stops}", eve_prog:"{done}/{total} valmis",
  sl_rooftop_near:"✨ Joulupukki on melkein täällä — lähestyy paikkaa {home} ({m} min)! 🔔",
  sl_rooftop_over:"🌟 Joulupukki on kohteen {home} yläpuolella! Kuuntele kulkusia! 🎅",
  locale:"fi-FI"
 },
 pl: {
  hero_title:"🎅 Biegun Północny", hero_sub:"Tajna sterownia Świętego Mikołaja", until:"⏳ Wigilia za",
  u_d:"dni", u_h:"godz.", u_m:"min", u_s:"sek",
  n_many:"zostało {n} nocy", n_one:"Została tylko 1 noc! 😴", n_zero:"Święty Mikołaj przychodzi dziś wieczorem! 🎅", n_title:"{n} nocy",
  party:"🎉 Wesołych Świąt! 🎉", party_sub:"Święty Mikołaj tu był – zajrzyj pod choinkę! 🎁",
  cam_title:"📹 Kamery Bieguna Północnego", cam_live:"● NA ŻYWO", cam_tap:"dotknij, aby otworzyć pełny ekran", cam_lost:"⚠ UTRATA SYGNAŁU", cam_restore:"ponowne łączenie…",
  cam_lost_label:"CAM 01 – BIURO ŚWIĘTEGO MIKOŁAJA", cam_foot:"🔒 Tajna kamera elfów · tylko dla grzecznych dzieci", cam_close:"dotknij, aby zamknąć ✕",
  periods:{morning:"🌅 poranek",day:"☀️ dzień",evening:"🌙 wieczór",flight:"🛷 w locie",morgen:"🌅 poranek",dag:"☀️ dzień",aften:"🌙 wieczór"},
  nice_title:"⭐ Lista grzecznych", nice_sub:"Notatnik Świętego Mikołaja", parent:"🔓 Tryb rodzica (zamyka się po {t})",
  why:"Co się stało? (np. pomógł nakryć do stołu)", log_title:"📜 Dziennik elfów", no_log:"Na razie brak notatek…", hold:"🔒 przytrzymaj tytuł przez 1 s.",
  hold_pin:"🔒 przytrzymaj 1 s · PIN", pin_title:"🔒 PIN rodzica", pin_wrong:"Błędny PIN – spróbuj ponownie", pin_ph:"Wpisz PIN", pin_unlock:"Odblokuj", pin_back:"Usuń",
  lv:["Ojej… węgiel w skarpecie? 🪨","Elfy patrzą 👀","Prawie grzeczny 🙂","Grzeczny ⭐","SUPER-grzeczny 🌟"],
  reset:"🔄 Resetuj listę grzecznych", reset_q:"Zresetować listę grzecznych?",
  reset_txt:"Każde dziecko wraca do swojej punktacji startowej, a dziennik elfów zaczyna się od nowa.",
  yes_reset:"Tak, resetuj", cancel:"Anuluj", new_start:"Nowy start – elfy patrzą! 👀",
  edit:"✏️ Edytuj dzieci", edit_done:"✔ Gotowe", e_emoji:"Emoji", e_name:"Imię", e_start:"Start", add:"➕ Dodaj", save:"💾", del:"🗑",
  del_q:"Usunąć {name}?", del_txt:"{name} zostanie usunięte z listy grzecznych. Tej operacji nie można cofnąć.", yes_del:"Tak, usuń", new_name:"Nowe dziecko",
  no_kids:"Na liście nie ma jeszcze dzieci.", add_kid:"➕ Dodaj dziecko", loading:"Pobieranie dzieci z notatnika Świętego Mikołaja…",
  load_err:"Nie udało się wczytać dzieci z {store}: {err}",
  no_entity:"nie istnieje w Home Assistant", retry:"🔄 Spróbuj ponownie",
  stale:"🔄 Nowa wersja Nordpol – odświeżanie strony…",
  no_store:"Utwórz listę <b>Local To-do</b> o nazwie <code>Nordpol nice list</code> albo wybierz listę zadań w wizualnym edytorze karty.",
  elf_title:"🧝 Elf dnia", elf_date:"{d} grudnia",
  elf_trial:"Elf na próbę (prawdziwy elf przychodzi 1 grudnia)",
  elf_duty:"elf na służbie dzisiaj", elf_joke:"Żart elfa dnia:", elf_tap:"(dotknij, aby zobaczyć odpowiedź)", elf_task:"Zadanie elfa dnia:",
  elves:[["Elf Pip","Czego elfy uczą się w szkole? Pakowania na szóstkę!","Narysuj świąteczną gwiazdę"],["Elf Płatek","Dlaczego renifery tak dobrze śpiewają? Bo zawsze trafiają w róg!","Pomóż nakryć do Wigilii i zostaw wolne miejsce"],["Elf Kleik","Co jedzą bałwany na śniadanie? Płatki śniegu!","Posprzątaj swój pokój"],["Elf Kasza","Jaka jest ulubiona muzyka elfów? Owija-rap!","Przytul kogoś, kogo lubisz"],["Elf Dzwoneczek","Dlaczego Święty Mikołaj poszedł do lekarza? Bo jego ho-ho-ho było zachrypnięte!","Zrób świąteczną ozdobę"],["Elf Cynamon","Dlaczego kot tak lubi święta? Bo wszędzie stoi mnóstwo pudełek!","Powiedz dzisiaj dziękuję trzy razy"],["Elf Iskierka","Jak nazywa się Święty Mikołaj, gdy stanie w miejscu? Mikołaj-pauza!","Napisz lub narysuj kartkę świąteczną dla kogoś"],["Elf Gałka","Dlaczego piernikowy ludzik poszedł do lekarza? Bo czuł się pokruszony!","Pomóż lepić pierogi"],["Elf Ostrokrzew","Jak nazywa się bałwan w lipcu? Kałuża!","Wypij dodatkową szklankę wody jak grzeczny elf"],["Elf Sople","Co mówią renifery przed żartem? Ten żart zwali cię z sań!","Zaśpiewaj kolędę na głos"],["Elf Bombka","Dlaczego w święta jest tak zimno? Bo w grudniu aż zęby szczękają: brrr!","Zrób komuś szczery komplement"],["Elf Mróz","Jak podróżują bałwany? Na lodowym rowerze!","Wyjdź na świeże powietrze na 15 minut"],["Elf Pudding","Gdzie bałwany trzymają pieniądze? W śnieżnym banku!","Poczytaj historię przez 10 minut"],["Elf Imbir","Jak nazywa się renifer bez oczu? Nie mam pojęcia!","Pościel łóżko całkiem sam"],["Elf Blask","Jaki jest ulubiony przedmiot elfów? Elf-ematyka!","Podziel się zabawką albo smakołykiem"],["Elf Cukierek","Dlaczego choinka poszła do fryzjera? Bo potrzebowała przycięcia!","Powiedz komuś jedną rzecz, za którą jesteś wdzięczny"],["Elf Kakao","Co jest czerwono-białe, czerwono-białe i znów czerwono-białe? Mikołaj staczający się ze wzgórza!","Schowaj buty i kurtkę na miejsce"],["Elf Marcepan","Co duża świeca powiedziała małej? Dziś zgasnę wieczorem!","Zrób komuś przysługę, zanim cię poproszą"],["Elf Śnieżka","Co dostaniesz, gdy zjesz ozdoby choinkowe? Łańcuchowicę!","Zbuduj coś z klocków, papieru albo śniegu"],["Elf Pieprz","Co robi Mikołaj, gdy zgubi opłatek? Łamie się… ze śmiechu!","Zadzwoń lub napisz do dziadka, babci albo kolegi"],["Elf Gofrownik","Jaki prezent jest najlepszy? Zepsuty bęben – nie pobijesz tego!","Pomóż zapakować prezent"],["Elf Klon","Co jeden bałwan powiedział drugiemu? Też czujesz zapach marchewek?","Narysuj swoje ulubione świąteczne wspomnienie"],["Elf Herbatnik","Dlaczego pierogi poszły na koncert? Bo były już dobrze zlepione w zespół!","Wybierz jedną zabawkę, którą możesz komuś oddać"],["Elf Żelka","Co powstanie z Mikołaja i kaczki? Świąteczny kwakacz!","Opowiedz komuś dowcip, żeby się roześmiał"],["Elf Sopel","Co powiedział opłatek do opłatka? Łamiemy się – i składamy życzenia!","Wypatrz pierwszą gwiazdkę"],["Elf Kajmak","Dlaczego pomocnik Mikołaja był smutny? Miał niskie poczucie elfowartości!","Umyj zęby szczególnie starannie – elfy sprawdzają!"],["Elf Rękawiczka","Jak nazywa się renifer w nausznikach? Jak chcesz – i tak cię nie słyszy!","Pomóż komuś coś przenieść"],["Elf Żurawina","Ile prezentów zmieści się w pustym worku Świętego Mikołaja? Tylko jeden – potem już nie jest pusty!","Mów proszę i dziękuję przez cały dzień"],["Elf Mięta","Który renifer Mikołaja ma najgorsze maniery? Niegrzecz-dolf!","Spędź godzinę bez ekranu"],["Elf Migdałek","Co bałwany noszą na głowie? Czapy lodowe!","Zatańcz do swojej ulubionej piosenki"]],
  sl_title:"🛷 Śledzenie sań", sl_radar:"Radar elfów", sl_status:"Status warsztatu", sl_demo_mode:"LOT PRÓBNY (symulacja)", sl_live:"NA ŻYWO {date}",
  sl_rows:["🎁 Prezenty zapakowane","📜 Listy życzeń przeczytane","🦌 Kondycja reniferów","✨ Magiczny pył w baku","🍪 Ciasteczka spróbowane"],
  sl_after_rows:["🎁 Prezenty doręczone","😴 Święty Mikołaj","🦌 Renifery w stajni"],
  sl_after:"🎅 Święty Mikołaj śpi już w domu do późna. Dzięki za ten rok! 💤",
  sl_parked:"🛷 Sanie stoją na Biegunie Północnym. {date} możesz śledzić je tutaj na żywo – do {home} powinny dotrzeć około {eta}.",
  sl_pre:"🛷 Sanie są ładowane na Biegunie Północnym… wylot o {t}", sl_done:"🏁 Święty Mikołaj wylądował z powrotem na Biegunie Północnym. Dobranoc! 💤",
  sl_land:"📍 Święty Mikołaj ląduje w: <b>{a}</b>", sl_fly:"✈️ Leci z <b>{a}</b> do <b>{b}</b>", sl_here:"🎅🏠 Święty Mikołaj jest teraz w <b>{home}</b>! Wyjrzyj przez okno ✨",
  sl_in_h:"za {h} godz. {m} min", sl_in_m:"za {m} min!", sl_now:"TERAZ! 👀 Wyjrzyj przez okno!", sl_been:"Już tu był ✔",
  sl_gifts:"🎁 Doręczone prezenty: {n} mln", sl_speed:"⚡ Prędkość: {s} km/s", sl_rudolf:"🦌 Rudolf: świeci jasno", sl_eta:"🏠 Przyjazd {home}",
  sl_hint:"przytrzymaj tytuł, aby zrobić lot próbny ✈️", sl_np:"Biegun Północny", sl_home:"Dom",
  sl_news:["Elfy malują ostatnie koniki na biegunach 🐴","Rudolf ćwiczy lądowania na dachach 🏠","W kuchni pachnie pierogami na Wigilię 🥟","Elfy przygotowują opłatki do składania życzeń ✨","Elfy sortują listy z życzeniami 📜","Papier do pakowania: 4 812 km rozwinięte 🎁","Święty Mikołaj przymierza nowy czerwony strój 🎅","Renifery dostają dodatkowy owies 🌾","Wolne miejsce przy wigilijnym stole jest już nakryte 🍽️","GPS sań pobiera nowe mapy 🗺️"],
  sl_btn_demo:"✈️ Lot próbny", sl_btn_stop:"⏹ Zatrzymaj lot", cam_conn:"Łączenie…", elf_prog:"⭐ {done}/24", elf_today:"Dzisiaj", elf_prev:"Poprzedni dzień", elf_next:"Następny dzień",
  tab_sleigh:"Sanie", tab_nice:"Grzeczni", tab_elf:"Elf", cam_view_grid:"Siatka 4 widoków", cam_view_cycle:"Cykl 1 widoku", cam_letter_btn:"Wyślij list do Świętego Mikołaja", cam_letter_title:"📮 List do Świętego Mikołaja", cam_letter_name:"Twoje imię", cam_letter_name_ph:"Opcjonalnie (np. Zuzia)", cam_letter_msg:"Drogi Święty Mikołaju…", cam_letter_msg_ph:"Napisz swoje świąteczne życzenie…", cam_letter_send:"Wyślij na pocztę", cam_letter_item:"List od {name} ({time})", cam_letter_item_anon:"List do Świętego Mikołaja ({time})", cam_letter_incoming:"📮 NOWY LIST · POCZTA ELFÓW", cam_letter_reading:"✨ Elfy czytają Twój list…", cam_letter_dear:"Drogi Święty Mikołaju,", cam_letter_from:"— {name}", cam_letter_approved:"★ ODEBRANO · BIEGUN PÓŁNOCNY ★", cam_letter_back:"Wstecz", cam_sleigh_btn:"Kamera sań", cam_sleigh_label:"KAMERA SAŃ – NA ŻYWO", cam_sleigh_back:"4 kamery",
  prank_snowball:"❄️ {elf} rzucił śnieżką w {cam}! Stuknij 3×, żeby wytrzeć!",
  prank_flip:"🙃 Ups! {elf} obrócił {cam} do góry nogami!",
  prank_countdown:"😜 {elf} namieszał w odliczaniu… żarcik!",
  prank_nice:"🤭 {elf} wkradł się na Listę grzecznych! Stuknij, żeby złapać!",
  prank_nice_lvl:"1000% EKSTRA GRZECZNY! ✨",
  prank_nice_tap:"Stuknij, żeby złapać!",
  prank_stickers:"🎨 {elf} obkleił tablicę naklejkami! Zbij je wszystkie!",
  prank_peek:"👀 Psst! {elf} zagląda do {cam}!",
  prank_shoo:"A kysz! 🧹",
  prank_caught:"🎉 Złapano {elf}! ({n} złapanych dziś)",
  prank_tag:"TU BYŁ ELF",
  ticker_early:["📜 Elfy sortują listy z życzeniami na poczcie", "🧹 Dyżurny elf odśnieża rampę startową sań", "🦌 Renifery rozgrzewają się na śnieżnym torze"],
  ticker_mid:["🎁 Papier do pakowania: 2 400 km zużyte", "🦌 Renifery robią trening kondycyjny na śniegu", "🍪 Piece do pierników pracują pełną parą"],
  ticker_late:["🛷 Płozy sań nawoskowane na wysoki połysk", "🔴 Nos Rudolfa skalibrowany na 100% jasności", "🎒 Elfy sprawdzają wielkie worki z prezentami"],
  ticker_final:["🛷 Ostatnie worki z prezentami trafiają na sanie", "🗺️ Ostatni test trasy na radarze elfów", "🌦️ Sprawdzamy pogodę nad dachami w {home}!"],
  ticker_eve:["✅ Ostatnia lista kontrolna przed odlotem", "🔔 Dzwoneczki sań nastrojone i gotowe", "🛷 Odlot z Bieguna Północnego już za chwilę!"],
  ticker_fly:["🛷 Sanie wystartowały — rozwożenie prezentów trwa!", "📡 Radar elfów śledzi sanie na żywo", "🔴 Nos Rudolfa oświetla drogę przez noc"],
  ticker_off:["📐 Warsztat projektuje zabawki na przyszły rok", "☕ Elfy odpoczywają przy gorącym kakao"],
  eve_title:"🎄 Lista przedwigilijna",
  eve_ready:"✨ Wszystko gotowe dla Mikołaja!",
  eve_items:["🍪 Ciasteczka i mleko dla Mikołaja", "🥕 Marchewki gotowe dla Rudolfa", "🧦 Skarpety lub miejsce pod choinką gotowe", "📮 List wysłany na Biegun Północny"],
  flurry_tip:"Stuknij, by wywołać śnieżycę ❄️",
  sl_tel_dist:"Odległość", sl_tel_alt:"Wysokość", sl_tel_lead:"Nos Rudolfa", sl_tel_nose:"🔴 100%",
  sl_recent:"Właśnie dostarczono: {stops}", eve_prog:"{done}/{total} gotowe",
  sl_rooftop_near:"✨ Święty Mikołaj już blisko — kurs na {home} ({m} min)! 🔔",
  sl_rooftop_over:"🌟 Święty Mikołaj leci nad {home}! Słuchaj dzwoneczków! 🎅",
  locale:"pl-PL"
 },
 it: {
  hero_title:"🎅 Polo Nord", hero_sub:"La stanza di controllo segreta di Babbo Natale", until:"⏳ Natale tra",
  u_d:"giorni", u_h:"ore", u_m:"min", u_s:"sec",
  n_many:"{n} notti rimaste", n_one:"Solo 1 notte rimasta! 😴", n_zero:"Babbo Natale arriva stanotte! 🎅", n_title:"{n} notti",
  party:"🎉 Buon Natale! 🎉", party_sub:"Babbo Natale è passato – guarda sotto l'albero! 🎁",
  cam_title:"📹 Telecamere del Polo Nord", cam_live:"● LIVE", cam_tap:"tocca per lo schermo intero", cam_lost:"⚠ SEGNALE PERSO", cam_restore:"riconnessione…",
  cam_lost_label:"CAM 01 – UFFICIO DI BABBO NATALE", cam_foot:"🔒 Telecamera segreta degli elfi · solo per i bambini buoni", cam_close:"tocca per chiudere ✕",
  periods:{morning:"🌅 mattina",day:"☀️ giorno",evening:"🌙 sera",flight:"🛷 in volo",morgen:"🌅 mattina",dag:"☀️ giorno",aften:"🌙 sera"},
  nice_title:"⭐ Lista dei buoni", nice_sub:"Il taccuino di Babbo Natale", parent:"🔓 Modalità genitori (si chiude dopo {t})",
  why:"Cos'è successo? (es. ha aiutato a apparecchiare)", log_title:"📜 Diario degli elfi", no_log:"Ancora nessuna nota…", hold:"🔒 tieni premuto il titolo per 1 sec.",
  hold_pin:"🔒 tieni 1 sec. · PIN", pin_title:"🔒 PIN genitori", pin_wrong:"PIN errato – riprova", pin_ph:"Inserisci PIN", pin_unlock:"Sblocca", pin_back:"Cancella",
  lv:["Uh-oh… carbone nella calza? 🪨","Gli elfi stanno guardando 👀","Quasi buono 🙂","Buono ⭐","SUPER buono 🌟"],
  reset:"🔄 Reimposta la lista dei buoni", reset_q:"Reimpostare la lista dei buoni?",
  reset_txt:"Ogni bambino torna al punteggio iniziale e il diario degli elfi riparte da capo.",
  yes_reset:"Sì, reimposta", cancel:"Annulla", new_start:"Nuovo inizio – gli elfi stanno guardando! 👀",
  edit:"✏️ Modifica bambini", edit_done:"✔ Fatto", e_emoji:"Emoji", e_name:"Nome", e_start:"Inizio", add:"➕ Aggiungi", save:"💾", del:"🗑",
  del_q:"Eliminare {name}?", del_txt:"{name} verrà rimosso dalla lista dei buoni. L'operazione non si può annullare.", yes_del:"Sì, elimina", new_name:"Nuovo bambino",
  no_kids:"Non ci sono ancora bambini in lista.", add_kid:"➕ Aggiungi bambino", loading:"Recupero i bambini dal taccuino di Babbo Natale…",
  load_err:"Impossibile caricare i bambini da {store}: {err}",
  no_entity:"non esiste in Home Assistant", retry:"🔄 Riprova",
  stale:"🔄 Nuova versione di Nordpol – ricarico la pagina…",
  no_store:"Crea un elenco <b>Local To-do</b> chiamato <code>Nordpol nice list</code>, oppure scegli un elenco nell'editor visivo della scheda.",
  elf_title:"🧝 Elfo del giorno", elf_date:"{d} dicembre",
  elf_trial:"Elfo in prova (l'elfo vero arriva il 1° dicembre)",
  elf_duty:"elfo di turno oggi", elf_joke:"Barzelletta dell'elfo del giorno:", elf_tap:"(tocca per la risposta)", elf_task:"Compito dell'elfo del giorno:",
  elves:[["Elfo Pipo","Cosa imparano gli elfi a scuola? L'elfabeto!","Disegna una stella di Natale"],["Elfo Fiocco","Perché le renne cantano così bene? Perché sono delle vere coriste!","Aiuta a apparecchiare la tavola"],["Elfo Appiccicoso","Cosa mangiano i pupazzi di neve a colazione? I fiocchi di neve!","Riordina la tua stanza"],["Elfo Pappa","Qual è la musica preferita degli elfi? Il rappacchi!","Fai un grande abbraccio a qualcuno che ami"],["Elfo Campanella","Perché Babbo Natale è andato dal dottore? Aveva il rauco ho-ho-ho!","Prepara una decorazione di Natale"],["Elfo Cannella","Perché il gatto adora il Natale? Ci sono scatole ovunque!","Di' grazie tre volte oggi"],["Elfo Scintilla","Come si chiama Babbo Natale quando si ferma? Babbo Pausa!","Scrivi o disegna un biglietto di Natale per qualcuno"],["Elfo Noce Moscata","Perché l'omino di pan di zenzero è andato dal medico? Si sentiva tutto a briciole!","Aiuta a preparare qualcosa in cucina"],["Elfo Agrifoglio","Come si chiama un pupazzo di neve a luglio? Una pozzanghera!","Bevi un bicchiere d'acqua in più come un elfo in salute"],["Elfo Festone","Cosa dicono le renne prima di una barzelletta? Questa ti fa slittare dal ridere!","Canta una canzone di Natale ad alta voce"],["Elfo Pallina","Perché fa così freddo a Natale? Perché è dicem-brrr!","Fai a qualcuno un complimento sincero"],["Elfo Gelo","Come viaggiano i pupazzi di neve? In ghiaccio-cletta!","Esci all'aria aperta per 15 minuti"],["Elfo Budino","Dove tengono i soldi i pupazzi di neve? In una banca di neve!","Leggi una storia per 10 minuti"],["Elfo Zenzero","Come si chiama una renna senza occhi? Non ho idea!","Fai il letto tutto da solo"],["Elfo Luccichio","Qual è la materia preferita degli elfi? L'elfebra!","Condividi un giocattolo o una leccornia con qualcuno"],["Elfo Caramella","Perché l'albero di Natale è andato dal parrucchiere? Aveva bisogno di una spuntatina!","Racconta a qualcuno una cosa per cui sei grato"],["Elfo Cacao","Cos'è rosso e bianco e rosso e bianco e rosso e bianco? Babbo Natale che rotola giù dalla collina!","Metti a posto scarpe e giacca con ordine"],["Elfo Marzapane","Cosa ha detto la candela grande a quella piccola? Stasera mi spengo!","Fai un favore gentile senza che te lo chiedano"],["Elfo Palla di Neve","Cosa prendi se mangi le decorazioni? La feston-ite!","Costruisci qualcosa con mattoncini, carta o neve"],["Elfo Pepe","Perché Babbo Natale ama il panettone? Perché è già pieno di sorprese!","Chiama o scrivi a un nonno, una nonna o un amico"],["Elfo Cialda","Qual è il miglior regalo di Natale? Un tamburo rotto – non si può battere!","Aiuta a incartare un regalo"],["Elfo Acero","Cosa ha detto un pupazzo di neve all'altro? Senti anche tu odore di carote?","Disegna il tuo ricordo di Natale preferito"],["Elfo Biscotto","Perché il panettone suonava in una band? Perché era già pieno di canditi e di ritmo!","Scegli un giocattolo da regalare a qualcun altro"],["Elfo Gelatina","Cosa ottieni incrociando Babbo Natale e un'anatra? Un qua-qua di Natale!","Racconta una barzelletta a qualcuno per farlo ridere"],["Elfo Ghiacciolo","Cosa dice il presepe ai pastori? State buoni, che arriva Babbo Natale!","Aiuta a sistemare il presepe"],["Elfo Toffee","Perché l'aiutante di Babbo Natale era giù? Aveva poca elfostima!","Lavati i denti extra bene – gli elfi controllano!"],["Elfo Muffola","Come chiami una renna con i paraorecchie? Come vuoi – non ti sente!","Aiuta qualcuno a portare qualcosa"],["Elfo Mirtillo","Quanti regali entrano nel sacco vuoto di Babbo Natale? Solo uno – dopo non è più vuoto!","Di' per favore e grazie tutto il giorno"],["Elfo Menta","Quale renna di Babbo Natale ha le peggiori maniere? Maleducolfo!","Passa un'ora senza schermo"],["Elfo Mandorla","Cosa portano in testa i pupazzi di neve? Le calotte glaciali!","Balla la tua canzone preferita"]],
  sl_title:"🛷 Tracciamento della slitta", sl_radar:"Radar degli elfi", sl_status:"Stato del laboratorio", sl_demo_mode:"VOLO DI PROVA (simulato)", sl_live:"LIVE {date}",
  sl_rows:["🎁 Regali impacchettati","📜 Liste dei desideri lette","🦌 Forma delle renne","✨ Polvere magica nel serbatoio","🍪 Biscotti assaggiati"],
  sl_after_rows:["🎁 Regali consegnati","😴 Babbo Natale","🦌 Renne nella stalla"],
  sl_after:"🎅 Babbo Natale è di nuovo a casa a dormire a lungo. Grazie per quest'anno! 💤",
  sl_parked:"🛷 La slitta è parcheggiata al Polo Nord. Il {date} potrai seguirla dal vivo qui – dovrebbe arrivare a {home} verso le {eta}.",
  sl_pre:"🛷 La slitta viene caricata al Polo Nord… partenza alle {t}", sl_done:"🏁 Babbo Natale è atterrato di nuovo al Polo Nord. Buonanotte! 💤",
  sl_land:"📍 Babbo Natale sta atterrando a <b>{a}</b>", sl_fly:"✈️ In volo da <b>{a}</b> a <b>{b}</b>", sl_here:"🎅🏠 Babbo Natale è a <b>{home}</b> proprio ora! Guarda dalla finestra ✨",
  sl_in_h:"tra {h} h {m} min", sl_in_m:"tra {m} min!", sl_now:"ORA! 👀 Guarda dalla finestra!", sl_been:"È già passato di qui ✔",
  sl_gifts:"🎁 Regali consegnati: {n} milioni", sl_speed:"⚡ Velocità: {s} km/s", sl_rudolf:"🦌 Rudolf: brilla intensamente", sl_eta:"🏠 Arrivo {home}",
  sl_hint:"tieni premuto il titolo per un volo di prova ✈️", sl_np:"Polo Nord", sl_home:"Casa",
  sl_news:["Gli elfi stanno dipingendo gli ultimi cavallini a dondolo 🐴","Rudolf si allena agli atterraggi sui tetti 🏠","Mamma Natale prova il panettone appena sfornato 🍞","Gli elfi stanno preparando il presepe 🏡","Gli elfi ordinano le liste dei desideri 📜","Carta da regalo: 4.812 km srotolati 🎁","Babbo Natale prova il suo nuovo vestito rosso 🎅","Le renne ricevono avena extra 🌾","La Befana controlla la scopa per l'Epifania 🧹","Il GPS della slitta scarica nuove mappe 🗺️"],
  sl_btn_demo:"✈️ Volo di prova", sl_btn_stop:"⏹ Ferma volo", cam_conn:"Connessione…", elf_prog:"⭐ {done}/24", elf_today:"Oggi", elf_prev:"Giorno precedente", elf_next:"Giorno successivo",
  tab_sleigh:"Slitta", tab_nice:"Buoni", tab_elf:"Elfo", cam_view_grid:"Griglia 4 viste", cam_view_cycle:"Ciclo 1 vista", cam_letter_btn:"Invia una lettera a Babbo Natale", cam_letter_title:"📮 Lettera a Babbo Natale", cam_letter_name:"Il tuo nome", cam_letter_name_ph:"Facoltativo (es. Sofia)", cam_letter_msg:"Caro Babbo Natale…", cam_letter_msg_ph:"Scrivi il tuo desiderio di Natale…", cam_letter_send:"Invia all’ufficio postale", cam_letter_item:"Lettera da {name} ({time})", cam_letter_item_anon:"Lettera a Babbo Natale ({time})", cam_letter_incoming:"📮 NUOVA LETTERA · POSTA", cam_letter_reading:"✨ Gli elfi leggono la tua lettera…", cam_letter_dear:"Caro Babbo Natale,", cam_letter_from:"— {name}", cam_letter_approved:"★ RICEVUTA · POLO NORD ★", cam_letter_back:"Indietro", cam_sleigh_btn:"Cam slitta", cam_sleigh_label:"CAM SLITTA – LIVE", cam_sleigh_back:"4 telecamere",
  prank_snowball:"❄️ {elf} ha lanciato una palla di neve su {cam}! Tocca 3× per pulire!",
  prank_flip:"🙃 Ops! {elf} ha capovolto {cam}!",
  prank_countdown:"😜 {elf} ha scherzato col conto alla rovescia… burla!",
  prank_nice:"🤭 {elf} si è intrufolato nella Lista dei buoni! Tocca per prenderlo!",
  prank_nice_lvl:"1000% EXTRA BUONO! ✨",
  prank_nice_tap:"Tocca per prenderlo!",
  prank_stickers:"🎨 {elf} ha riempito la bacheca di adesivi! Scoppiali tutti!",
  prank_peek:"👀 Psst! {elf} sbircia dentro {cam}!",
  prank_shoo:"Via di qui! 🧹",
  prank_caught:"🎉 Preso {elf}! ({n} presi oggi)",
  prank_tag:"L’ELFO È STATO QUI",
  ticker_early:["📜 Gli elfi smistano le letterine all’ufficio postale", "🧹 L’elfo di turno spala la neve dalla rampa", "🦌 Le renne si scaldano con giri di pista"],
  ticker_mid:["🎁 Carta regalo: 2.400 km già srotolati", "🦌 Le renne fanno allenamento cardio nella neve", "🍪 I forni per i biscotti vanno a pieno ritmo"],
  ticker_late:["🛷 Pattini della slitta cerati e lucidati a specchio", "🔴 Naso di Rudolph calibrato al 100%", "🎒 Controllo finale dei grandi sacchi dei regali"],
  ticker_final:["🛷 Caricamento degli ultimi sacchi sulla slitta", "🗺️ Ultimo controllo rotta sul radar polare", "🌦️ Controllo meteo sui tetti di {home}!"],
  ticker_eve:["✅ Verifica finale della lista pre-volo", "🔔 Campanelli della slitta accordati e pronti", "🛷 Partenza dal Polo Nord imminente!"],
  ticker_fly:["🛷 La slitta è decollata — la consegna è in corso!", "📡 Il radar polare segue la slitta in diretta", "🔴 Il naso di Rudolph illumina la rotta nella notte"],
  ticker_off:["📐 Il laboratorio progetta i giocattoli futuri", "☕ Gli elfi si riposano con cioccolata calda"],
  eve_title:"🎄 Lista della Vigilia",
  eve_ready:"✨ Tutto pronto per Babbo Natale!",
  eve_items:["🍪 Biscotti e latte pronti per Babbo Natale", "🥕 Carote pronte per Rudolph", "🧦 Calze o spazio sotto l’albero pronti", "📮 Letterina inviata al Polo Nord"],
  flurry_tip:"Tocca per una folata di neve ❄️",
  sl_tel_dist:"Distanza", sl_tel_alt:"Altitudine", sl_tel_lead:"Naso di Rudolf", sl_tel_nose:"🔴 100%",
  sl_recent:"Appena consegnato: {stops}", eve_prog:"{done}/{total} pronti",
  sl_rooftop_near:"✨ Babbo Natale è quasi qui — verso {home} ({m} min)! 🔔",
  sl_rooftop_over:"🌟 Babbo Natale è sopra {home}! Ascolta i campanelli! 🎅",
  locale:"it-IT"
 },
 pt: {
  hero_title:"🎅 Polo Norte", hero_sub:"A sala de controlo secreta do Pai Natal", until:"⏳ Natal daqui a",
  u_d:"dias", u_h:"horas", u_m:"min", u_s:"s",
  n_many:"faltam {n} noites", n_one:"Falta só 1 noite! 😴", n_zero:"O Pai Natal chega esta noite! 🎅", n_title:"{n} noites",
  party:"🎉 Feliz Natal! 🎉", party_sub:"O Pai Natal já passou – olha para debaixo da árvore! 🎁",
  cam_title:"📹 Câmaras do Polo Norte", cam_live:"● EM DIRETO", cam_tap:"toca para ecrã inteiro", cam_lost:"⚠ SINAL PERDIDO", cam_restore:"a religar…",
  cam_lost_label:"CAM 01 – GABINETE DO PAI NATAL", cam_foot:"🔒 Câmara secreta dos elfos · só para crianças bem-comportadas", cam_close:"toca para fechar ✕",
  periods:{morning:"🌅 manhã",day:"☀️ dia",evening:"🌙 noite",flight:"🛷 em voo",morgen:"🌅 manhã",dag:"☀️ dia",aften:"🌙 noite"},
  nice_title:"⭐ Lista dos bem-comportados", nice_sub:"O caderno do Pai Natal", parent:"🔓 Modo dos pais (fecha após {t})",
  why:"O que aconteceu? (p. ex. ajudou a pôr a mesa)", log_title:"📜 Diário dos elfos", no_log:"Ainda não há notas…", hold:"🔒 mantém o título premido durante 1 s.",
  hold_pin:"🔒 premir 1 s · PIN", pin_title:"🔒 PIN dos pais", pin_wrong:"PIN incorreto – tente novamente", pin_ph:"Introduza o PIN", pin_unlock:"Desbloquear", pin_back:"Apagar",
  lv:["Uh-oh… carvão na meia? 🪨","Os elfos estão a ver 👀","Quase bem-comportado 🙂","Bem-comportado ⭐","SUPER bem-comportado 🌟"],
  reset:"🔄 Repor a lista dos bem-comportados", reset_q:"Repor a lista dos bem-comportados?",
  reset_txt:"Cada criança volta à pontuação inicial e o diário dos elfos recomeça.",
  yes_reset:"Sim, repor", cancel:"Cancelar", new_start:"Recomeço – os elfos estão a ver! 👀",
  edit:"✏️ Editar crianças", edit_done:"✔ Concluído", e_emoji:"Emoji", e_name:"Nome", e_start:"Início", add:"➕ Adicionar", save:"💾", del:"🗑",
  del_q:"Eliminar {name}?", del_txt:"{name} será retirado da lista dos bem-comportados. Isto não pode ser anulado.", yes_del:"Sim, eliminar", new_name:"Nova criança",
  no_kids:"Ainda não há crianças na lista.", add_kid:"➕ Adicionar criança", loading:"A ir buscar as crianças ao caderno do Pai Natal…",
  load_err:"Não foi possível carregar as crianças de {store}: {err}",
  no_entity:"não existe no Home Assistant", retry:"🔄 Tentar novamente",
  stale:"🔄 Nova versão do Nordpol – a recarregar a página…",
  no_store:"Cria uma lista <b>Local To-do</b> chamada <code>Nordpol nice list</code>, ou escolhe uma lista de tarefas no editor visual do cartão.",
  elf_title:"🧝 Elfo do dia", elf_date:"{d} de dezembro",
  elf_trial:"Elfo de ensaio (o verdadeiro chega a 1 de dezembro)",
  elf_duty:"elfo de serviço hoje", elf_joke:"Piada do elfo do dia:", elf_tap:"(toca para ver a resposta)", elf_task:"Tarefa do elfo do dia:",
  elves:[["Elfo Pipo","O que é que os elfos aprendem na escola? O elfabeto!","Desenha uma estrela de Natal"],["Elfo Floco","Porque é que as renas cantam tão bem? Porque acertam sempre no toque certo!","Ajuda a pôr a mesa da Consoada"],["Elfo Cola","O que comem os bonecos de neve ao pequeno-almoço? Flocos de neve!","Arruma o teu quarto"],["Elfo Papas","Qual é a música favorita dos elfos? Embrulho-rap!","Dá um abraço a alguém de quem gostas"],["Elfo Sininho","Porque foi o Pai Natal ao médico? Os ho-ho-hos estavam roucos!","Faz um enfeite de Natal"],["Elfo Canela","Porque é que o gato gosta tanto do Natal? Porque há caixas em todo o lado!","Diz obrigado três vezes hoje"],["Elfo Centelha","Como se chama o Pai Natal quando pára? Pai Pausa!","Escreve ou desenha um postal de Natal para alguém"],["Elfo Noz-moscada","Porque foi o homem de gengibre ao médico? Sentia-se todo esmigalhado!","Ajuda a preparar alguma coisa na cozinha"],["Elfo Azevinho","Como se chama um boneco de neve em julho? Uma poça!","Bebe um copo de água a mais como um elfo saudável"],["Elfo Festão","O que dizem as renas antes de uma piada? Esta mata-te de rir – à velocidade do trenó!","Canta um vilancico em voz alta"],["Elfo Bola","Porque está tanto frio no Natal? Porque é dezem-brrr!","Faz a alguém um elogio sincero"],["Elfo Geada","Como viajam os bonecos de neve? De gelo-bicicleta!","Sai à rua a apanhar ar fresco durante 15 minutos"],["Elfo Pudim","Onde é que os bonecos de neve guardam o dinheiro? Num banco de neve!","Lê uma história durante 10 minutos"],["Elfo Gengibre","Como se chama uma rena sem olhos? Nem ideia!","Faz a cama sozinho"],["Elfo Brilho","Qual é a disciplina favorita dos elfos? Elfo-mática!","Partilha um brinquedo ou um doce com alguém"],["Elfo Rebuçado","Porque foi a árvore de Natal ao cabeleireiro? Precisava de um corte!","Diz a alguém uma coisa por que estás grato"],["Elfo Cacau","O que é vermelho e branco e vermelho e branco e vermelho e branco? O Pai Natal a rolar colina abaixo!","Põe os sapatos e o casaco no sítio, arrumados"],["Elfo Maçapão","O que disse a vela grande à vela pequenina? Esta noite vou-me apagar!","Faz um favor gentil sem que te peçam"],["Elfo Bola de Neve","O que acontece se comeres enfeites de Natal? Festão-ite!","Constrói alguma coisa com blocos, papel ou neve"],["Elfo Pimenta","Porque é que o Pai Natal gosta de bolo-rei? Porque às vezes ainda leva um prémio lá dentro!","Liga ou escreve a um avô, a uma avó ou a um amigo"],["Elfo Waffle","Qual é o melhor presente de Natal? Um tambor partido – não há quem lhe bata!","Ajuda a embrulhar um presente"],["Elfo Bordo","O que disse um boneco de neve ao outro? Também cheiras cenouras?","Desenha a tua memória de Natal preferida"],["Elfo Bolacha","Porque é que o bolo-rei foi ao ensaio? Porque já levava uma fava de prémio!","Escolhe um brinquedo para oferecer a outra pessoa"],["Elfo Goma","O que se obtém se se cruza o Pai Natal com um pato? Um Natal a grasnar!","Conta uma piada a alguém para o fazer rir"],["Elfo Sincelo","O que disse a fava do bolo-rei ao rei? Se me encontrares, ganhas o prémio!","Ajuda a montar o presépio"],["Elfo Toffee","Porque estava o ajudante do Pai Natal triste? Tinha baixa elfo-estima!","Lava os dentes extra bem – os elfos verificam!"],["Elfo Luvas","Como se chama uma rena com protetores de ouvidos? O que quiseres – ela não te ouve!","Ajuda alguém a carregar alguma coisa"],["Elfo Arando","Quantos presentes cabem no saco vazio do Pai Natal? Só um – depois já não está vazio!","Diz por favor e obrigado o dia todo"],["Elfo Hortelã","Qual das renas do Pai Natal tem piores maneiras? Malcriadolfo!","Passa uma hora sem ecrã"],["Elfo Amêndoa","O que usam os bonecos de neve na cabeça? Calotes de gelo!","Dança a tua música preferida"]],
  sl_title:"🛷 Rastreio do trenó", sl_radar:"Radar dos elfos", sl_status:"Estado da oficina", sl_demo_mode:"VOO DE TESTE (simulado)", sl_live:"EM DIRETO {date}",
  sl_rows:["🎁 Presentes embrulhados","📜 Listas de desejos lidas","🦌 Forma das renas","✨ Pó mágico no depósito","🍪 Bolachas provadas"],
  sl_after_rows:["🎁 Presentes entregues","😴 Pai Natal","🦌 Renas na estrebaria"],
  sl_after:"🎅 O Pai Natal está outra vez em casa a dormir até tarde. Obrigado por este ano! 💤",
  sl_parked:"🛷 O trenó está estacionado no Polo Norte. No dia {date} podes segui-lo aqui em direto – deve chegar a {home} por volta das {eta}.",
  sl_pre:"🛷 O trenó está a ser carregado no Polo Norte… partida às {t}", sl_done:"🏁 O Pai Natal aterrou de novo no Polo Norte. Boa noite! 💤",
  sl_land:"📍 O Pai Natal está a aterrar em <b>{a}</b>", sl_fly:"✈️ A voar de <b>{a}</b> para <b>{b}</b>", sl_here:"🎅🏠 O Pai Natal está em <b>{home}</b> neste momento! Olha pela janela ✨",
  sl_in_h:"em {h} h {m} min", sl_in_m:"em {m} min!", sl_now:"AGORA! 👀 Olha pela janela!", sl_been:"Já passou por aqui ✔",
  sl_gifts:"🎁 Presentes entregues: {n} milhões", sl_speed:"⚡ Velocidade: {s} km/s", sl_rudolf:"🦌 Rudolf: a brilhar intensamente", sl_eta:"🏠 Chegada {home}",
  sl_hint:"mantém o título premido para um voo de teste ✈️", sl_np:"Polo Norte", sl_home:"Casa",
  sl_news:["Os elfos estão a pintar os últimos cavalos de baloiço 🐴","O Rudolf está a treinar aterragens nos telhados 🏠","A Senhora Natal prova o bolo-rei 👑","Os elfos estão a montar o presépio 🏡","Os elfos estão a ordenar as listas de desejos 📜","Papel de embrulho: 4 812 km desenrolados 🎁","O Pai Natal está a experimentar o fato vermelho novo 🎅","As renas recebem aveia extra 🌾","O bacalhau da Consoada já está a demolhar 🐟","O GPS do trenó está a receber mapas novos 🗺️"],
  sl_btn_demo:"✈️ Voo de teste", sl_btn_stop:"⏹ Parar voo", cam_conn:"A ligar…", elf_prog:"⭐ {done}/24", elf_today:"Hoje", elf_prev:"Dia anterior", elf_next:"Dia seguinte",
  tab_sleigh:"Trenó", tab_nice:"Bons", tab_elf:"Elfo", cam_view_grid:"Grelha de 4 vistas", cam_view_cycle:"Ciclo de 1 vista", cam_letter_btn:"Enviar uma carta ao Pai Natal", cam_letter_title:"📮 Carta ao Pai Natal", cam_letter_name:"O teu nome", cam_letter_name_ph:"Opcional (ex. Maria)", cam_letter_msg:"Querido Pai Natal…", cam_letter_msg_ph:"Escreve o teu desejo de Natal…", cam_letter_send:"Enviar para os correios", cam_letter_item:"Carta de {name} ({time})", cam_letter_item_anon:"Carta ao Pai Natal ({time})", cam_letter_incoming:"📮 CARTA RECEBIDA · CORREIOS", cam_letter_reading:"✨ Os elfos estão a ler a tua carta…", cam_letter_dear:"Querido Pai Natal,", cam_letter_from:"— {name}", cam_letter_approved:"★ RECEBIDA · POLO NORTE ★", cam_letter_back:"Voltar", cam_sleigh_btn:"Câm. trenó", cam_sleigh_label:"CÂMARA TRENÓ – AO VIVO", cam_sleigh_back:"4 câmaras",
  prank_snowball:"❄️ {elf} atirou uma bola de neve a {cam}! Toca 3× para limpar!",
  prank_flip:"🙃 Ops! {elf} virou {cam} ao contrário!",
  prank_countdown:"😜 {elf} mexeu na contagem… a brincar!",
  prank_nice:"🤭 {elf} entrou às escondidas na lista! Toca para apanhar!",
  prank_nice_lvl:"1000% EXTRA BEM-COMPORTADO! ✨",
  prank_nice_tap:"Toca para apanhar!",
  prank_stickers:"🎨 {elf} encheu o painel de autocolantes! Rebenta todos!",
  prank_peek:"👀 Psiu! {elf} está a espreitar em {cam}!",
  prank_shoo:"Xô! 🧹",
  prank_caught:"🎉 Apanhaste {elf}! ({n} apanhado(s) hoje)",
  prank_tag:"O ELFO ESTEVE AQUI",
  ticker_early:["📜 Os elfos separam cartas na sala de correio", "🧹 Elfo de serviço limpa neve da rampa do trenó", "🦌 As renas aquecem com voltas na pista"],
  ticker_mid:["🎁 Papel de embrulho: 2.400 km usados", "🦌 As renas treinam resistência na neve", "🍪 Os fornos de bolachas estão no máximo"],
  ticker_late:["🛷 Patins do trenó encerados e polidos", "🔴 Nariz do Rodolfo calibrado a 100%", "🎒 Elfos conferem os grandes sacos de prendas"],
  ticker_final:["🛷 A carregar os últimos sacos no trenó", "🗺️ Última verificação da rota no radar", "🌦️ A verificar o tempo nos telhados de {home}!"],
  ticker_eve:["✅ A rever a lista final antes da descolagem", "🔔 Guizos do trenó afinados e prontos", "🛷 Partida do Polo Norte quase a acontecer!"],
  ticker_fly:["🛷 O trenó já descolou — a entrega está a decorrer!", "📡 O radar do Polo Norte acompanha o trenó em direto", "🔴 O nariz do Rodolfo ilumina o caminho pela noite"],
  ticker_off:["📐 A oficina desenha os brinquedos do próximo ano", "☕ Os elfos descansam com chocolate quente"],
  eve_title:"🎄 Lista da Véspera",
  eve_ready:"✨ Tudo pronto para o Pai Natal!",
  eve_items:["🍪 Bolachas e leite para o Pai Natal", "🥕 Cenouras prontas para o Rodolfo", "🧦 Meias ou espaço debaixo da árvore pronto", "📮 Carta enviada para o Polo Norte"],
  flurry_tip:"Toca para uma rajada de neve ❄️",
  sl_tel_dist:"Distância", sl_tel_alt:"Altitude", sl_tel_lead:"Nariz do Rudolf", sl_tel_nose:"🔴 100%",
  sl_recent:"Entregue agora: {stops}", eve_prog:"{done}/{total} prontos",
  sl_rooftop_near:"✨ O Pai Natal está quase a chegar a {home} ({m} min)! 🔔",
  sl_rooftop_over:"🌟 O Pai Natal está sobre {home}! Ouve os guizos! 🎅",
  locale:"pt-PT"
 },
 cs: {
  hero_title:"🎅 Severní pól", hero_sub:"Tajná řídicí místnost Ježíška", until:"⏳ Štědrý den za",
  u_d:"dny", u_h:"hod", u_m:"min", u_s:"s",
  n_many:"zbývá {n} nocí", n_one:"Zbývá jen 1 noc! 😴", n_zero:"Ježíšek přijde dnes večer! 🎅", n_title:"{n} nocí",
  party:"🎉 Veselé Vánoce! 🎉", party_sub:"Ježíšek tu už byl – koukněte pod stromeček! 🎁",
  cam_title:"📹 Kamery Severního pólu", cam_live:"● ŽIVĚ", cam_tap:"klepněte pro celou obrazovku", cam_lost:"⚠ ZTRÁTA SIGNÁLU", cam_restore:"znovu se připojuje…",
  cam_lost_label:"CAM 01 – JEŽÍŠKOVA KANCELÁŘ", cam_foot:"🔒 Tajná elfí kamera · jen pro hodné děti", cam_close:"klepněte pro zavření ✕",
  periods:{morning:"🌅 ráno",day:"☀️ den",evening:"🌙 večer",flight:"🛷 v letu",morgen:"🌅 ráno",dag:"☀️ den",aften:"🌙 večer"},
  nice_title:"⭐ Seznam hodných", nice_sub:"Ježíškův zápisník", parent:"🔓 Režim rodičů (zavře se po {t})",
  why:"Co se stalo? (např. pomohl prostřít stůl)", log_title:"📜 Elfí deník", no_log:"Zatím žádné poznámky…", hold:"🔒 podržte titulek 1 s.",
  hold_pin:"🔒 podržte 1 s · PIN", pin_title:"🔒 Rodičovský PIN", pin_wrong:"Špatný PIN – zkuste to znovu", pin_ph:"Zadejte PIN", pin_unlock:"Odemknout", pin_back:"Smazat",
  lv:["Ouha… uhlí v punčoše? 🪨","Elfové se dívají 👀","Skoro hodný 🙂","Hodný ⭐","SUPER hodný 🌟"],
  reset:"🔄 Resetovat seznam hodných", reset_q:"Resetovat seznam hodných?",
  reset_txt:"Každé dítě se vrátí na svou startovní bodovou hodnotu a elfí deník začne znovu.",
  yes_reset:"Ano, resetovat", cancel:"Zrušit", new_start:"Nový začátek – elfové se dívají! 👀",
  edit:"✏️ Upravit děti", edit_done:"✔ Hotovo", e_emoji:"Emoji", e_name:"Jméno", e_start:"Start", add:"➕ Přidat", save:"💾", del:"🗑",
  del_q:"Smazat {name}?", del_txt:"{name} bude odebráno ze seznamu hodných. Tuto akci nelze vrátit zpět.", yes_del:"Ano, smazat", new_name:"Nové dítě",
  no_kids:"Na seznamu zatím nejsou žádné děti.", add_kid:"➕ Přidat dítě", loading:"Načítám děti z Ježíškova zápisníku…",
  load_err:"Nepodařilo se načíst děti z {store}: {err}",
  no_entity:"v Home Assistant neexistuje", retry:"🔄 Zkusit znovu",
  stale:"🔄 Nová verze Nordpol – stránka se znovu načítá…",
  no_store:"Vytvořte seznam <b>Local To-do</b> s názvem <code>Nordpol nice list</code>, nebo vyberte seznam úkolů ve vizuálním editoru karty.",
  elf_title:"🧝 Elf dne", elf_date:"{d}. prosince",
  elf_trial:"Zkušební elf (ten pravý přijde 1. prosince)",
  elf_duty:"elf dnes ve službě", elf_joke:"Vtip elfa dne:", elf_tap:"(klepněte pro odpověď)", elf_task:"Úkol elfa dne:",
  elves:[["Elf Pípa","Co se elfové učí ve škole? Obalovat dárky na jedničku!","Nakresli vánoční hvězdu"],["Elf Vločka","Proč sobi tak hezky zpívají? Protože mají cit pro parohmonii!","Pomoz prostřít na Štědrý večer"],["Elf Lepík","Co jedí sněhuláci k snídani? Sněhové vločky!","Uklid si pokojíček"],["Elf Kaše","Jakou mají elfové oblíbenou hudbu? Balicí rap!","Pořádně obejmi někoho, koho máš rád"],["Elf Rolnička","Proč šel kapr k doktorovi? Měl trochu šupinatou náladu!","Vyrob vánoční ozdobu"],["Elf Skořice","Proč má kočka ráda Vánoce? Protože je všude plno krabic!","Řekni dnes třikrát děkuji"],["Elf Jiskra","Kdy má Ježíšek přestávku? Až jsou všechny dárky pod stromečkem!","Napiš nebo nakresli někomu vánoční přání"],["Elf Muškát","Proč šel perníček k doktorovi? Byl celý drobivý!","Pomoz upéct vánoční cukroví"],["Elf Cesmína","Jak se jmenuje sněhulák v červenci? Louže!","Vypij sklenici vody navíc jako hodný elf"],["Elf Girlanda","Co říkají sobi před vtipem? Ten vtip tě složí – i se saněmi!","Zazpívej koledu nahlas"],["Elf Baňka","Proč je o Vánocích taková zima? Protože je prosinec, brrr!","Řekni někomu upřímný kompliment"],["Elf Mráz","Jak cestují sněhuláci? Na ledovém kole!","Jdi na 15 minut na čerstvý vzduch"],["Elf Pudink","Kde mají sněhuláci peníze? Ve sněhové bance!","Čti pohádku 10 minut"],["Elf Zázvor","Jak se jmenuje sob bez očí? Nemám tušení!","Ustel si postel úplně sám"],["Elf Třpyt","Jaký je elfí nejoblíbenější předmět? Elfematika!","Sdílej hračku nebo pamlsek s někým"],["Elf Bonbon","Proč šel vánoční stromeček k holiči? Potřeboval zastřihnout!","Řekni někomu jednu věc, za kterou jsi vděčný"],["Elf Kakao","Co je šupinaté a před Vánoci bydlí ve vaně? Kapr!","Uklid si boty a bundu na místo"],["Elf Marcipán","Co řekla velká svíčka malé? Dnes večer zhasnu!","Udělej laskavost, aniž by tě o ni žádali"],["Elf Sněhová koule","Co dostaneš, když sníš ozdoby? Girlanditidu!","Postav něco z kostek, papíru nebo sněhu"],["Elf Pepř","Proč má Ježíšek plné ruce práce? Protože cukroví se musí nejdřív ochutnat!","Zavolej nebo napiš prarodičům nebo kamarádovi"],["Elf Vafa","Jaký je nejlepší vánoční dárek? Rozbitý buben – ten neporazíš, a stejně na něj neuhodíš!","Pomoz zabalit dárek"],["Elf Javor","Co řekl jeden sněhulák druhému? Taky cítíš mrkev?","Nakresli svou nejmilejší vánoční vzpomínku"],["Elf Sušenka","Proč byl krocan v kapele? Protože měl paličky!","Vyber jednu hračku, kterou můžeš někomu dát"],["Elf Želatina","Co vznikne křížením Ježíška a kachny? Vánoční kačer!","Řekni někomu vtip, aby se zasmál"],["Elf Rampouch","Proč bydlí kapr před Vánoci ve vaně? Protože v řece vanu neměl!","S dospělým zkuste lití olova"],["Elf Karamel","Proč byl Ježíškův pomocník smutný? Měl nízké elfovědomí!","Vyčisti si zuby extra pečlivě – elfové to kontrolují!"],["Elf Rukavice","Jak se jmenuje sob s klapkami na uši? Jak chceš – stejně tě neslyší!","Pomoz někomu něco donést"],["Elf Brusinka","Kolik dárků se vejde Ježíškovi do prázdného pytle? Jen jeden – potom už není prázdný!","Říkej prosím a děkuji celý den"],["Elf Máta","Který Ježíškův sob má nejhorší vychování? Drzoudolf!","Stráv hodinu bez obrazovky"],["Elf Mandlík","Co nosí sněhuláci na hlavě? Ledové čepice!","Zatanči si na svou oblíbenou písničku"]],
  sl_title:"🛷 Sledování saní", sl_radar:"Elfí radar", sl_status:"Stav dílny", sl_demo_mode:"ZKUŠEBNÍ LET (simulace)", sl_live:"ŽIVĚ {date}",
  sl_rows:["🎁 Dárky zabalené","📜 Seznamy přání přečtené","🦌 Kondice sobů","✨ Kouzelný prach v nádrži","🍪 Cukroví ochutnané"],
  sl_after_rows:["🎁 Dárky doručené","😴 Ježíšek","🦌 Sobi ve stáji"],
  sl_after:"🎅 Ježíšek už zase spí doma do pozdna. Díky za tenhle rok! 💤",
  sl_parked:"🛷 Saně parkují na Severním pólu. {date} je tu můžete sledovat živě – k {home} by měly dorazit kolem {eta}.",
  sl_pre:"🛷 Saně se nakládají na Severním pólu… odlet v {t}", sl_done:"🏁 Ježíšek znovu přistál na Severním pólu. Dobrou noc! 💤",
  sl_land:"📍 Ježíšek přistává v <b>{a}</b>", sl_fly:"✈️ Letí z <b>{a}</b> do <b>{b}</b>", sl_here:"🎅🏠 Ježíšek je právě v <b>{home}</b>! Koukněte z okna ✨",
  sl_in_h:"za {h} h {m} min", sl_in_m:"za {m} min!", sl_now:"TEĎ! 👀 Koukněte z okna!", sl_been:"Už tu byl ✔",
  sl_gifts:"🎁 Doručené dárky: {n} milionů", sl_speed:"⚡ Rychlost: {s} km/s", sl_rudolf:"🦌 Rudolf: jasně září", sl_eta:"🏠 Příjezd {home}",
  sl_hint:"podržte titulek pro zkušební let ✈️", sl_np:"Severní pól", sl_home:"Domov",
  sl_news:["Elfové natírají poslední houpací koníky 🐴","Rudolf cvičí přistání na střechy 🏠","Peče se poslední várka vánočního cukroví 🍪","Kapr už plave ve vaně 🐟","Elfové třídí seznamy přání 📜","Balicí papír: 4 812 km rozvinuto 🎁","Ježíšek chystá dárky pod stromeček 🎁","Sobi dostávají extra oves 🌾","Formičky na lití olova jsou nachystané ✨","GPS saní stahuje nové mapy 🗺️"],
  sl_btn_demo:"✈️ Zkušební let", sl_btn_stop:"⏹ Zastavit let", cam_conn:"Připojování…", elf_prog:"⭐ {done}/24", elf_today:"Dnes", elf_prev:"Předchozí den", elf_next:"Další den",
  tab_sleigh:"Saně", tab_nice:"Hodní", tab_elf:"Elf", cam_view_grid:"Mřížka 4 pohledů", cam_view_cycle:"Cyklus 1 pohledu", cam_letter_btn:"Poslat dopis Ježíškovi", cam_letter_title:"📮 Dopis Ježíškovi", cam_letter_name:"Tvé jméno", cam_letter_name_ph:"Volitelné (např. Eliška)", cam_letter_msg:"Milý Ježíšku…", cam_letter_msg_ph:"Napiš své vánoční přání…", cam_letter_send:"Poslat na poštu", cam_letter_item:"Dopis od {name} ({time})", cam_letter_item_anon:"Dopis Ježíškovi ({time})", cam_letter_incoming:"📮 PŘÍCHOZÍ DOPIS · POŠTA", cam_letter_reading:"✨ Elfové čtou tvůj dopis…", cam_letter_dear:"Milý Ježíšku,", cam_letter_from:"— {name}", cam_letter_approved:"★ PŘIJATO · SEVERNÍ PÓL ★", cam_letter_back:"Zpět", cam_sleigh_btn:"Kamera saní", cam_sleigh_label:"KAMERA SANÍ – ŽIVĚ", cam_sleigh_back:"4 kamery",
  prank_snowball:"❄️ {elf} hodil sněhovou kouli na {cam}! Klepni 3× a utři to!",
  prank_flip:"🙃 Jejda! {elf} otočil {cam} vzhůru nohama!",
  prank_countdown:"😜 {elf} si pohrál s odpočtem… jen žert!",
  prank_nice:"🤭 {elf} se vplížil na Seznam hodných! Klepni a chyť ho!",
  prank_nice_lvl:"1000% EXTRA HODNÝ! ✨",
  prank_nice_tap:"Klepni a chyť ho!",
  prank_stickers:"🎨 {elf} polepil tabuli samolepkami! Praskni všechny!",
  prank_peek:"👀 Pst! {elf} vykukuje do {cam}!",
  prank_shoo:"Kšá! 🧹",
  prank_caught:"🎉 Chycen {elf}! ({n} dnes)",
  prank_tag:"BYL TU ELF",
  ticker_early:["📜 Elfové třídí dopisy v poštovně", "🧹 Služba odklízí sníh ze sáněvé rampy", "🦌 Sobi se rozcvičují lehkým klusem"],
  ticker_mid:["🎁 Balicí papír: 2 400 km už rozmotáno", "🦌 Sobi trénují vytrvalost ve sněhu", "🍪 Pece na perníčky jedou naplno"],
  ticker_late:["🛷 Skluznice saní navoskovány do zrcadlového lesku", "🔴 Rudolfův nos zkalibrován na 100 % jasu", "🎒 Elfové kontrolují velké pytle s dárky"],
  ticker_final:["🛷 Nakládají se poslední pytle na saně", "🗺️ Poslední kontrola trasy na elfím radaru", "🌦️ Kontrolujeme počasí nad střechami v {home}!"],
  ticker_eve:["✅ Probíhá závěrečná předletová kontrola", "🔔 Zvonečky na saních naladěny a připraveny", "🛷 Odlet ze severního pólu je na spadnutí!"],
  ticker_fly:["🛷 Saně už vzlétly — rozdávání dárků je v plném proudu!", "📡 Elfí radar sleduje saně v přímém přenosu", "🔴 Rudolfův nos svítí na cestu noční oblohou"],
  ticker_off:["📐 Dílna kreslí plány hraček na příští rok", "☕ Elfové odpočívají u horkého kakaa"],
  eve_title:"🎄 Štědrovečerní seznam",
  eve_ready:"✨ Vše připraveno na Ježíška!",
  eve_items:["🍪 Cukroví a mléko připraveno", "🥕 Mrkev nachystána pro soby", "🧦 Punčochy nebo místo pod stromečkem", "📮 Dopis odeslán na severní pól"],
  flurry_tip:"Klepni pro sněhovou vánici ❄️",
  sl_tel_dist:"Vzdálenost", sl_tel_alt:"Výška", sl_tel_lead:"Rudolfův nos", sl_tel_nose:"🔴 100 %",
  sl_recent:"Právě doručeno: {stops}", eve_prog:"{done}/{total} hotovo",
  sl_rooftop_near:"✨ Ježíšek je skoro tady — míří k {home} ({m} min)! 🔔",
  sl_rooftop_over:"🌟 Ježíšek letí nad {home}! Poslouchejte zvonečky! 🎅",
  locale:"cs-CZ"
 },
 hu: {
  hero_title:"🎅 Északi-sark", hero_sub:"A Mikulás titkos irányítóterme", until:"⏳ Szentestéig még",
  u_d:"nap", u_h:"óra", u_m:"perc", u_s:"mp",
  n_many:"még {n} éjszaka", n_one:"Már csak 1 éjszaka! 😴", n_zero:"Ma este jön a Jézuska! 🎄", n_title:"{n} éjszaka",
  party:"🎉 Boldog karácsonyt! 🎉", party_sub:"Itt járt a Jézuska – nézz a fa alá! 🎁",
  cam_title:"📹 Északi-sarki kamerák", cam_live:"● ÉLŐ", cam_tap:"koppints a teljes képernyőhöz", cam_lost:"⚠ NINCS JEL", cam_restore:"újracsatlakozás…",
  cam_lost_label:"CAM 01 – RÉNSZARVAS-KIFUTÓ", cam_foot:"🔒 Titkos manókamera · csak jó gyerekeknek", cam_close:"koppints a bezáráshoz ✕",
  periods:{morning:"🌅 reggel",day:"☀️ nappal",evening:"🌙 este",flight:"🛷 repülés közben",morgen:"🌅 reggel",dag:"☀️ nappal",aften:"🌙 este"},
  nice_title:"⭐ Jók listája", nice_sub:"A Mikulás aranykönyve", parent:"🔓 Szülői mód ({t} után bezárul)",
  why:"Mi történt? (pl. segített megteríteni)", log_title:"📜 Manónapló", no_log:"Még nincs bejegyzés…", hold:"🔒 tartsd lenyomva a címet 1 mp-ig.",
  hold_pin:"🔒 tartsd 1 mp-ig · PIN", pin_title:"🔒 Szülői PIN", pin_wrong:"Hibás PIN – próbáld újra", pin_ph:"Add meg a PIN-kódot", pin_unlock:"Feloldás", pin_back:"Törlés",
  lv:["Jaj… virgács a csizmában? 🪵","A manók figyelnek 👀","Majdnem jó 🙂","Jó ⭐","SZUPER jó 🌟"],
  reset:"🔄 Lista visszaállítása", reset_q:"Visszaállítod a jók listáját?",
  reset_txt:"Minden gyerek visszakapja a kezdő pontszámát, és a manónapló elölről kezdődik.",
  yes_reset:"Igen, visszaállítom", cancel:"Mégse", new_start:"Tiszta lap – a manók figyelnek! 👀",
  edit:"✏️ Gyerekek szerkesztése", edit_done:"✔ Kész", e_emoji:"Emoji", e_name:"Név", e_start:"Kezdő", add:"➕ Hozzáadás", save:"💾", del:"🗑",
  del_q:"{name} törlése?", del_txt:"{name} lekerül a jók listájáról. Ez nem vonható vissza.", yes_del:"Igen, törlöm", new_name:"Új gyerek",
  no_kids:"Még nincs gyerek a listán.", add_kid:"➕ Gyerek hozzáadása", loading:"A gyerekek betöltése a Mikulás aranykönyvéből…",
  load_err:"Nem sikerült betölteni a gyerekeket ({store}): {err}",
  no_entity:"nem létezik a Home Assistantban", retry:"🔄 Újrapróbálás",
  stale:"🔄 Új Nordpol-verzió – az oldal újratöltődik…",
  no_store:"Hozz létre egy <b>Local To-do</b> listát <code>Nordpol nice list</code> néven, vagy válassz egy teendőlistát a kártya vizuális szerkesztőjében.",
  elf_title:"🧝 A nap manója", elf_date:"december {d}.",
  elf_trial:"Próbamanó (az igazi december 1-jén érkezik)",
  elf_duty:"ma ő az ügyeletes manó", elf_joke:"A nap manóvicce:", elf_tap:"(koppints a válaszért)", elf_task:"A nap manófeladata:",
  elves:[["Pötyi manó","Mit tanulnak a manók az iskolában? A manó-ábécét!","Rajzolj egy karácsonyi csillagot"],["Szipogó manó","Mit mond a rénszarvas, mielőtt viccet mesél? Ettől leszánkózol a székről!","Segíts megteríteni"],["Ragacs manó","Mit esznek reggelire a hóemberek? Hópelyhet!","Rakj rendet a szobádban"],["Kása manó","Mi a manók kedvenc zenéje? A csomagolós rap!","Ölelj meg valakit, akit szeretsz"],["Csilingel manó","Miért ment a Mikulás orvoshoz? Berekedt a sok ho-ho-hótól!","Pucold ki a csizmádat, és tedd az ablakba – jön a Mikulás!"],["Virgács manó","Mit kap a Mikulástól, aki rossz volt? Virgácsot – de abban is lóg egy kis csoki!","Köszönd meg a Mikulásnak a csomagot egy rajzzal"],["Csillám manó","Mikor pihen a Mikulás? Amikor már minden ajándék a helyén van!","Írj vagy rajzolj valakinek egy karácsonyi képeslapot"],["Szerecsendió manó","Miért ment orvoshoz a mézeskalács-emberke? Mert egész nap morzsásnak érezte magát!","Segíts sütni vagy főzni valamit a konyhában"],["Magyal manó","Hogy hívják a hóembert júliusban? Tócsának!","Igyál meg egy plusz pohár vizet, mint egy egészséges manó"],["Girland manó","Miért jár a krampusz a Mikulással? Mert valakinek a virgácsot is cipelnie kell!","Énekelj hangosan egy karácsonyi dalt"],["Gömböc manó","Miért olyan hideg karácsonykor? Mert decembrrr van!","Mondj valakinek egy őszinte bókot"],["Dérke manó","Mivel közlekednek a hóemberek? Jégbicajjal!","Menj ki 15 percre friss levegőre"],["Búzaszem manó","Hol tartják a hóemberek a pénzüket? A hóbankban!","Luca-napon ültess búzát egy tálkába – karácsonyra kizöldül!"],["Gyömbér manó","Hogy hívják a szem nélküli rénszarvast? Fogalmam sincs!","Vesd be egyedül az ágyadat"],["Szikra manó","Mi a manók kedvenc tantárgya? A manótematika!","Ossz meg egy játékot vagy egy finomságot valakivel"],["Fenyőke manó","Miért ment a karácsonyfa a fodrászhoz? Mert ráfért egy kis igazítás!","Mondd el valakinek, miért vagy hálás"],["Kakaó manó","Mi az: piros-fehér, piros-fehér, piros-fehér? A Mikulás, ahogy legurul a dombról!","Tedd szépen a helyére a cipődet és a kabátodat"],["Marcipán manó","Hány gyertya ég az adventi koszorún a harmadik vasárnapon? Három – a negyedik még izgul!","Tegyél valakinek egy szívességet kérés nélkül"],["Hógolyó manó","Mi lesz, ha megeszed a karácsonyfadíszeket? Girlandgyulladás!","Építs valamit kockából, papírból vagy hóból"],["Bors manó","Mit csinál a Mikulás a kertben? Ho-ho-hólapátol!","Hívd fel vagy írj a nagyszüleidnek vagy egy barátodnak"],["Kürtös manó","Melyik sütemény tud trombitálni? A kürtőskalács!","Sétálj egyet a karácsonyi fények között vagy egy adventi vásárban"],["Juhar manó","Mit mondott az egyik hóember a másiknak? Te is répaszagot érzel?","Segíts becsomagolni egy ajándékot"],["Mákos manó","Miért szeretik a manók a mákos bejglit? Mert akinek mákja van, az szerencsés!","Segíts elkészíteni a bejglit – vagy legalább kóstold meg!"],["Szaloncukor manó","Kik ünneplik a névnapjukat szenteste? Ádám és Éva – nekik dupla ünnep!","Figyeld, mikor szól a csengő – itt járt a Jézuska!"],["Gumicukor manó","Mi lesz, ha összekeresztezed a Mikulást egy kacsával? Ho-ho-háp!","Mondj valakinek egy viccet, hogy nevessen"],["Karamell manó","Miért volt szomorú a Mikulás kis segítője? Mert alacsony volt az önmanóbecsülése!","Mosd meg a fogad extra alaposan – a manók ellenőrzik!"],["Kesztyű manó","Hogy hívják a fülvédős rénszarvast? Ahogy akarod – úgysem hallja!","Segíts valakinek cipelni valamit"],["Áfonya manó","Hány ajándék fér a Mikulás üres zsákjába? Csak egy – utána már nem üres!","Mondd egész nap, hogy kérem és köszönöm"],["Jégcsap manó","Melyik rénszarvas sértődik meg a legkönnyebben? Rudolf – mert mindig orrol!","Tölts el egy órát képernyő nélkül"],["Borsmenta manó","Mit hordanak a hóemberek a fejükön? Jégsapkát!","Táncolj a kedvenc dalodra"]],
  sl_title:"🛷 Szánkövető", sl_radar:"Manóradar", sl_status:"A műhely állapota", sl_demo_mode:"PRÓBAREPÜLÉS (szimuláció)", sl_live:"ÉLŐ · {date}",
  sl_rows:["🎁 Becsomagolt ajándékok","📜 Elolvasott levelek","🦌 Rénszarvasok erőnléte","✨ Varázspor a tankban","🍬 Szaloncukor-kóstolás"],
  sl_after_rows:["🎁 Kiszállított ajándékok","😴 Mikulás","🦌 Rénszarvasok az istállóban"],
  sl_after:"🎅 A Mikulás hazaért, és most jól kialussza magát. Köszönjük ezt az évet! 💤",
  sl_parked:"🛷 A szán az Északi-sarkon parkol. Élőben itt követheted: {date} – várható érkezés ide: {home}, kb. {eta}.",
  sl_pre:"🛷 Rakodják a szánt az Északi-sarkon… indulás: {t}", sl_done:"🏁 A Mikulás újra leszállt az Északi-sarkon. Jó éjszakát! 💤",
  sl_land:"📍 A Mikulás leszáll: <b>{a}</b>", sl_fly:"✈️ Repülés: <b>{a}</b> → <b>{b}</b>", sl_here:"🎅🏠 A Mikulás most itt van: <b>{home}</b>! Nézz ki az ablakon ✨",
  sl_in_h:"{h} ó {m} perc múlva", sl_in_m:"{m} perc múlva!", sl_now:"MOST! 👀 Nézz ki az ablakon!", sl_been:"Már itt járt ✔",
  sl_gifts:"🎁 Kiszállított ajándék: {n} millió", sl_speed:"⚡ Sebesség: {s} km/s", sl_rudolf:"🦌 Rudolf: fényesen ragyog", sl_eta:"🏠 Érkezés: {home}",
  sl_hint:"tartsd lenyomva a címet egy próbarepüléshez ✈️", sl_np:"Északi-sark", sl_home:"Otthon",
  sl_news:["A manók festik az utolsó hintalovakat 🐴","Rudolf a háztetőkre szállást gyakorolja 🏠","Sül a bejgli – mákos és diós is 🥮","Szaloncukrot kötöznek a fenyőágakra 🍬","A manók válogatják a kívánságlistákat 📜","Csomagolópapír: 4 812 km legöngyölítve 🎁","Fő a halászlé a szentesti vacsorához 🐟","A rénszarvasok extra zabot kapnak 🌾","A manók kürtőskalácsot kóstolnak a budapesti adventi vásárban 🎪","A szán GPS-e új térképeket tölt le 🗺️"],
  sl_btn_demo:"✈️ Próbarepülés", sl_btn_stop:"⏹ Megállítás", cam_conn:"Csatlakozás…", elf_prog:"⭐ {done}/24", elf_today:"Ma", elf_prev:"Előző nap", elf_next:"Következő nap",
  tab_sleigh:"Szán", tab_nice:"Jók", tab_elf:"Manó", cam_view_grid:"4 nézetes rács", cam_view_cycle:"1 nézetes váltás", cam_letter_btn:"Levél küldése a Mikulásnak", cam_letter_title:"📮 Levél a Mikulásnak", cam_letter_name:"A neved", cam_letter_name_ph:"Opcionális (pl. Hanna)", cam_letter_msg:"Kedves Mikulás…", cam_letter_msg_ph:"Írd meg a karácsonyi kívánságodat…", cam_letter_send:"Küldés a postázóba", cam_letter_item:"Levél: {name} ({time})", cam_letter_item_anon:"Levél a Mikulásnak ({time})", cam_letter_incoming:"📮 BEÉRKEZŐ LEVÉL · POSTÁZÓ", cam_letter_reading:"✨ A manók olvassák a leveled…", cam_letter_dear:"Kedves Mikulás,", cam_letter_from:"— {name}", cam_letter_approved:"★ ÁTVÉVE · ÉSZAKI-SARK ★", cam_letter_back:"Vissza", cam_sleigh_btn:"Szánkamera", cam_sleigh_label:"SZÁNKAMERA – ÉLŐ", cam_sleigh_back:"4 kamera",
  prank_snowball:"❄️ {elf} hógolyót dobott erre: {cam}! Koppints 3× a letörléshez!",
  prank_flip:"🙃 Hoppá! {elf} fejre állította ezt: {cam}!",
  prank_countdown:"😜 {elf} átállította a visszaszámlálót… csak vicc!",
  prank_nice:"🤭 {elf} felosont a Jók listájára! Koppints rá!",
  prank_nice_lvl:"1000% EXTRA JÓ! ✨",
  prank_nice_tap:"Koppints rá!",
  prank_stickers:"🎨 {elf} teleragasztotta a táblát matricákkal! Pukkantsd ki mind!",
  prank_peek:"👀 Pszt! {elf} bekukkant ide: {cam}!",
  prank_shoo:"Hess! 🧹",
  prank_caught:"🎉 {elf} elkapva! ({n} ma)",
  prank_tag:"ITT JÁRT A MANÓ",
  ticker_early:["📜 A manók a kívánságlistákat válogatják a postázóban", "🧹 Az ügyeletes manó lesöpri a havat a rámpáról", "🦌 A rénszarvasok könnyű futással melegítenek"],
  ticker_mid:["🎁 Csomagolópapír: már 2 400 km elfogyott", "🦌 A rénszarvasok hóban edzenek", "🍪 A mézeskalács-sütők teljes gőzzel mennek"],
  ticker_late:["🛷 A szán talpai tükörfényesre vannak waxolva", "🔴 Rudolf orra 100%-os fényerőre kalibrálva", "🎒 A manók átnézik a nagy ajándékzsákokat"],
  ticker_final:["🛷 Az utolsó ajándékzsákok felkerülnek a szánra", "🗺️ Utolsó útvonal-ellenőrzés a manóradaron", "🌦️ Tetőidőjárás ellenőrzése itt: {home}!"],
  ticker_eve:["✅ Indulás előtti végső ellenőrzőlista fut", "🔔 A szán csengői behangolva és készen", "🛷 Indulás az Északi-sarkról pillanatokon belül!"],
  ticker_fly:["🛷 A szán már a levegőben — az ajándékosztás elindult!", "📡 A manóradar élőben követi a szán útját", "🔴 Rudolf orra bevilágítja az éjszakai utat"],
  ticker_off:["📐 A műhely a jövő évi játékokat tervezi", "☕ A manók forró kakaóval pihennek"],
  eve_title:"🎄 Szentesti teendőlista",
  eve_ready:"✨ Minden készen áll az ünnepre!",
  eve_items:["🍪 Süti és tej kikészítve", "🥕 Répa előkészítve Rudolfnak", "🧦 Kiscsizma vagy hely a fa alatt készen", "📮 Kívánságlista elküldve"],
  flurry_tip:"Koppints egy hóförgeteghez ❄️",
  sl_tel_dist:"Távolság", sl_tel_alt:"Magasság", sl_tel_lead:"Rudolf orra", sl_tel_nose:"🔴 100%",
  sl_recent:"Épp kézbesítve: {stops}", eve_prog:"{done}/{total} kész",
  sl_rooftop_near:"✨ Mindjárt itt a Mikulás — közelít ide: {home} ({m} perc)! 🔔",
  sl_rooftop_over:"🌟 A szán már itt száll {home} felett! Hallgasd a csengőket! 🎅",
  locale:"hu-HU"
 }
};
function langOf(c){ const l=String((c&&c.language)||document.documentElement.lang||navigator.language||"en").toLowerCase(); if(l.startsWith("nb")||l.startsWith("no")||l.startsWith("nn")) return "nb"; for(const k of ["da","fr","de","es","sv","nl","fi","pl","it","pt","cs","hu"]) if(l.startsWith(k)) return k; return "en"; }
function escVal(v){
  if(Array.isArray(v)) return v.map(escVal);
  if(v && typeof v==="object"){ const o={}; for(const k of Object.keys(v)) o[k]=escVal(v[k]); return o; }
  return esc(v);
}
function TRaw(c){
  const L=I18N[langOf(c)];
  if(!c||!c.strings||typeof c.strings!=="object") return L;
  const o=Object.assign({},L);
  for(const k of Object.keys(c.strings)) if(k!=="__proto__"&&k!=="constructor"&&k!=="prototype") o[k]=c.strings[k];
  return o;
}
function T(c){
  const L=I18N[langOf(c)];
  if(!c||!c.strings||typeof c.strings!=="object") return L;
  const o=Object.assign({},L);
  for(const k of Object.keys(c.strings)) if(k!=="__proto__"&&k!=="constructor"&&k!=="prototype") o[k]=escVal(c.strings[k]);
  return o;
}
function hasDefaultTodo(hass, entities){
  const id="todo.nordpol_nice_list";
  return (Array.isArray(entities)&&entities.includes(id)) || Boolean(hass&&hass.states&&hass.states[id]);
}
function assertObj(c){ if(!c || typeof c!=="object" || Array.isArray(c)) throw new Error("Invalid card configuration"); }
const LANG_OPTS = [{value:"",label:"Auto"},{value:"en",label:"English"},{value:"da",label:"Dansk"},{value:"fr",label:"Français"},{value:"de",label:"Deutsch"},{value:"es",label:"Español"},{value:"sv",label:"Svenska"},{value:"nb",label:"Norsk bokmål"},{value:"nl",label:"Nederlands"},{value:"fi",label:"Suomi"},{value:"pl",label:"Polski"},{value:"it",label:"Italiano"},{value:"pt",label:"Português"},{value:"cs",label:"Čeština"},{value:"hu",label:"Magyar"}];
const OV_OPTS_L = {
 en:[{value:"minimal",label:"Minimal (REC + clock + label)"},{value:"cctv",label:"CCTV (scanlines + vignette)"},{value:"off",label:"Off (video only)"}],
 da:[{value:"minimal",label:"Minimal (REC + ur + navn)"},{value:"cctv",label:"CCTV (scanlinjer + vignet)"},{value:"off",label:"Fra (kun video)"}],
 fr:[{value:"minimal",label:"Minimal (REC + horloge + nom)"},{value:"cctv",label:"CCTV (lignes + vignette)"},{value:"off",label:"Désactivé (vidéo seule)"}],
 de:[{value:"minimal",label:"Minimal (REC + Uhr + Name)"},{value:"cctv",label:"CCTV (Scanlines + Vignette)"},{value:"off",label:"Aus (nur Video)"}],
 es:[{value:"minimal",label:"Mínimo (REC + reloj + nombre)"},{value:"cctv",label:"CCTV (líneas + viñeta)"},{value:"off",label:"Apagado (solo vídeo)"}],
 sv:[{value:"minimal",label:"Minimal (REC + klocka + namn)"},{value:"cctv",label:"CCTV (scanlinjer + vinjett)"},{value:"off",label:"Av (endast video)"}],
 nb:[{value:"minimal",label:"Minimal (REC + klokke + navn)"},{value:"cctv",label:"CCTV (skannlinjer + vignett)"},{value:"off",label:"Av (bare video)"}],
 nl:[{value:"minimal",label:"Minimaal (REC + klok + naam)"},{value:"cctv",label:"CCTV (scanlijnen + vignet)"},{value:"off",label:"Uit (alleen video)"}],
 fi:[{value:"minimal",label:"Minimaalinen (REC + kello + nimi)"},{value:"cctv",label:"CCTV (juovat + vinjetti)"},{value:"off",label:"Pois (vain video)"}],
 pl:[{value:"minimal",label:"Minimalny (REC + zegar + nazwa)"},{value:"cctv",label:"CCTV (linie + winieta)"},{value:"off",label:"Wyłączony (tylko wideo)"}],
 it:[{value:"minimal",label:"Minimale (REC + orologio + nome)"},{value:"cctv",label:"CCTV (linee + vignettatura)"},{value:"off",label:"Disattivo (solo video)"}],
 pt:[{value:"minimal",label:"Mínimo (REC + relógio + nome)"},{value:"cctv",label:"CCTV (linhas + vinheta)"},{value:"off",label:"Desligado (só vídeo)"}],
 cs:[{value:"minimal",label:"Minimální (REC + hodiny + název)"},{value:"cctv",label:"CCTV (linky + viněta)"},{value:"off",label:"Vypnuto (jen video)"}],
 hu:[{value:"minimal",label:"Minimális (REC + óra + név)"},{value:"cctv",label:"CCTV (sorok + vignetta)"},{value:"off",label:"Ki (csak videó)"}]
};
const CCTV_OPTS_L = {
 en:[{value:"color",label:"Color"},{value:"mono",label:"Monochrome"}],
 da:[{value:"color",label:"Farve"},{value:"mono",label:"Sort-hvid"}],
 fr:[{value:"color",label:"Couleur"},{value:"mono",label:"Monochrome"}],
 de:[{value:"color",label:"Farbe"},{value:"mono",label:"Schwarzweiß"}],
 es:[{value:"color",label:"Color"},{value:"mono",label:"Monocromo"}],
 sv:[{value:"color",label:"Färg"},{value:"mono",label:"Svartvit"}],
 nb:[{value:"color",label:"Farge"},{value:"mono",label:"Svart-hvitt"}],
 nl:[{value:"color",label:"Kleur"},{value:"mono",label:"Zwart-wit"}],
 fi:[{value:"color",label:"Väri"},{value:"mono",label:"Mustavalkoinen"}],
 pl:[{value:"color",label:"Kolor"},{value:"mono",label:"Czarno-biały"}],
 it:[{value:"color",label:"Colore"},{value:"mono",label:"Monocromatico"}],
 pt:[{value:"color",label:"Cor"},{value:"mono",label:"Monocromático"}],
 cs:[{value:"color",label:"Barva"},{value:"mono",label:"Černobílá"}],
 hu:[{value:"color",label:"Színes"},{value:"mono",label:"Fekete-fehér"}]
};
const VIEW_OPTS_L = {
 en:[{value:"grid",label:"4-view grid"},{value:"cycle",label:"1-view cycle (4 views)"}],
 da:[{value:"grid",label:"4-delt gitter"},{value:"cycle",label:"1-delt cyklus (4 vinkler)"}],
 fr:[{value:"grid",label:"Grille 4 vues"},{value:"cycle",label:"Cycle 1 vue (4 angles)"}],
 de:[{value:"grid",label:"4-fach-Gitter"},{value:"cycle",label:"1-Ansicht-Zyklus (4 Blickwinkel)"}],
 es:[{value:"grid",label:"Cuadrícula de 4 vistas"},{value:"cycle",label:"Ciclo de 1 vista (4 ángulos)"}],
 sv:[{value:"grid",label:"4-rutnätsvy"},{value:"cycle",label:"1-vycykel (4 vyer)"}],
 nb:[{value:"grid",label:"4-rutenett"},{value:"cycle",label:"1-visningssyklus (4 vinkler)"}],
 nl:[{value:"grid",label:"4-vaksraster"},{value:"cycle",label:"1-beeldcyclus (4 hoeken)"}],
 fi:[{value:"grid",label:"4 ruudun ruudukko"},{value:"cycle",label:"1 kuvan kierto (4 kuvakulmaa)"}],
 pl:[{value:"grid",label:"Siatka 4 widoków"},{value:"cycle",label:"Cykl 1 widoku (4 ujęcia)"}],
 it:[{value:"grid",label:"Griglia 4 viste"},{value:"cycle",label:"Ciclo 1 vista (4 angoli)"}],
 pt:[{value:"grid",label:"Grelha de 4 vistas"},{value:"cycle",label:"Ciclo de 1 vista (4 ângulos)"}],
 cs:[{value:"grid",label:"Mřížka 4 pohledů"},{value:"cycle",label:"Cyklus 1 pohledu (4 úhly)"}],
 hu:[{value:"grid",label:"4 nézetes rács"},{value:"cycle",label:"1 nézetes váltás (4 kameraállás)"}]
};
const MISCHIEF_OPTS_L = {
 en:[{value:"off",label:"Off"},{value:"rare",label:"Rare (18–30 min)"},{value:"normal",label:"Normal (7–14 min)"},{value:"cheeky",label:"Cheeky (2–5 min)"}],
 da:[{value:"off",label:"Fra"},{value:"rare",label:"Sjælden (18–30 min)"},{value:"normal",label:"Normal (7–14 min)"},{value:"cheeky",label:"Fræk (2–5 min)"}],
 fr:[{value:"off",label:"Désactivé"},{value:"rare",label:"Rare (18–30 min)"},{value:"normal",label:"Normal (7–14 min)"},{value:"cheeky",label:"Coquin (2–5 min)"}],
 de:[{value:"off",label:"Aus"},{value:"rare",label:"Selten (18–30 Min.)"},{value:"normal",label:"Normal (7–14 Min.)"},{value:"cheeky",label:"Frech (2–5 Min.)"}],
 es:[{value:"off",label:"Apagado"},{value:"rare",label:"Raro (18–30 min)"},{value:"normal",label:"Normal (7–14 min)"},{value:"cheeky",label:"Travieso (2–5 min)"}],
 sv:[{value:"off",label:"Av"},{value:"rare",label:"Sällan (18–30 min)"},{value:"normal",label:"Normal (7–14 min)"},{value:"cheeky",label:"Busig (2–5 min)"}],
 nb:[{value:"off",label:"Av"},{value:"rare",label:"Sjelden (18–30 min)"},{value:"normal",label:"Normal (7–14 min)"},{value:"cheeky",label:"Rampete (2–5 min)"}],
 nl:[{value:"off",label:"Uit"},{value:"rare",label:"Zelden (18–30 min)"},{value:"normal",label:"Normaal (7–14 min)"},{value:"cheeky",label:"Ondeugend (2–5 min)"}],
 fi:[{value:"off",label:"Pois"},{value:"rare",label:"Harvoin (18–30 min)"},{value:"normal",label:"Normaali (7–14 min)"},{value:"cheeky",label:"Kepponen (2–5 min)"}],
 pl:[{value:"off",label:"Wyłączony"},{value:"rare",label:"Rzadko (18–30 min)"},{value:"normal",label:"Normalnie (7–14 min)"},{value:"cheeky",label:"Psotny (2–5 min)"}],
 it:[{value:"off",label:"Disattivo"},{value:"rare",label:"Raro (18–30 min)"},{value:"normal",label:"Normale (7–14 min)"},{value:"cheeky",label:"Birichino (2–5 min)"}],
 pt:[{value:"off",label:"Desligado"},{value:"rare",label:"Raro (18–30 min)"},{value:"normal",label:"Normal (7–14 min)"},{value:"cheeky",label:"Maroto (2–5 min)"}],
 cs:[{value:"off",label:"Vypnuto"},{value:"rare",label:"Vzácně (18–30 min)"},{value:"normal",label:"Normálně (7–14 min)"},{value:"cheeky",label:"Rošťák (2–5 min)"}],
 hu:[{value:"off",label:"Ki"},{value:"rare",label:"Ritka (18–30 perc)"},{value:"normal",label:"Normál (7–14 perc)"},{value:"cheeky",label:"Csintalan (2–5 perc)"}]
};
const EVE_OPTS_L = {
 en:[{value:"auto",label:"Auto (Dec 22–24)"},{value:"on",label:"Always show"},{value:"off",label:"Off"}],
 da:[{value:"auto",label:"Auto (22.–24. dec.)"},{value:"on",label:"Vis altid"},{value:"off",label:"Fra"}],
 fr:[{value:"auto",label:"Auto (22–24 déc.)"},{value:"on",label:"Toujours afficher"},{value:"off",label:"Désactivé"}],
 de:[{value:"auto",label:"Auto (22.–24. Dez.)"},{value:"on",label:"Immer zeigen"},{value:"off",label:"Aus"}],
 es:[{value:"auto",label:"Auto (22–24 dic.)"},{value:"on",label:"Mostrar siempre"},{value:"off",label:"Apagado"}],
 sv:[{value:"auto",label:"Auto (22–24 dec.)"},{value:"on",label:"Visa alltid"},{value:"off",label:"Av"}],
 nb:[{value:"auto",label:"Auto (22.–24. des.)"},{value:"on",label:"Vis alltid"},{value:"off",label:"Av"}],
 nl:[{value:"auto",label:"Auto (22–24 dec.)"},{value:"on",label:"Altijd tonen"},{value:"off",label:"Uit"}],
 fi:[{value:"auto",label:"Auto (22.–24.12.)"},{value:"on",label:"Näytä aina"},{value:"off",label:"Pois"}],
 pl:[{value:"auto",label:"Auto (22–24 gru.)"},{value:"on",label:"Zawsze pokazuj"},{value:"off",label:"Wyłączony"}],
 it:[{value:"auto",label:"Auto (22–24 dic.)"},{value:"on",label:"Mostra sempre"},{value:"off",label:"Disattivo"}],
 pt:[{value:"auto",label:"Auto (22–24 dez.)"},{value:"on",label:"Mostrar sempre"},{value:"off",label:"Desligado"}],
 cs:[{value:"auto",label:"Auto (22.–24. 12.)"},{value:"on",label:"Vždy zobrazit"},{value:"off",label:"Vypnuto"}],
 hu:[{value:"auto",label:"Auto (dec. 22–24.)"},{value:"on",label:"Mindig látszik"},{value:"off",label:"Ki"}]
};
const TEL_POS_OPTS_L = {
 en:[{value:"bottom",label:"Below map (default)"},{value:"top",label:"Above map"}],
 da:[{value:"bottom",label:"Under kortet (standard)"},{value:"top",label:"Over kortet"}],
 fr:[{value:"bottom",label:"Sous la carte (défaut)"},{value:"top",label:"Au-dessus de la carte"}],
 de:[{value:"bottom",label:"Unter der Karte (Standard)"},{value:"top",label:"Über der Karte"}],
 es:[{value:"bottom",label:"Debajo del mapa (por defecto)"},{value:"top",label:"Encima del mapa"}],
 sv:[{value:"bottom",label:"Under kartan (standard)"},{value:"top",label:"Ovanför kartan"}],
 nb:[{value:"bottom",label:"Under kartet (standard)"},{value:"top",label:"Over kartet"}],
 nl:[{value:"bottom",label:"Onder de kaart (standaard)"},{value:"top",label:"Boven de kaart"}],
 fi:[{value:"bottom",label:"Kartan alla (oletus)"},{value:"top",label:"Kartan yläpuolella"}],
 pl:[{value:"bottom",label:"Pod mapą (domyślnie)"},{value:"top",label:"Nad mapą"}],
 it:[{value:"bottom",label:"Sotto la mappa (predefinito)"},{value:"top",label:"Sopra la mappa"}],
 pt:[{value:"bottom",label:"Abaixo do mapa (predefinido)"},{value:"top",label:"Acima do mapa"}],
 cs:[{value:"bottom",label:"Pod mapou (výchozí)"},{value:"top",label:"Nad mapou"}],
 hu:[{value:"bottom",label:"Térkép alatt (alapértelmezett)"},{value:"top",label:"Térkép felett"}]
};
const CAMS_POS_OPTS_L = {
 en:[{value:"top",label:"Above tabs (default)"},{value:"bottom",label:"Below tabs"}],
 da:[{value:"top",label:"Over faner (standard)"},{value:"bottom",label:"Under faner"}],
 fr:[{value:"top",label:"Au-dessus des onglets (défaut)"},{value:"bottom",label:"Sous les onglets"}],
 de:[{value:"top",label:"Über den Tabs (Standard)"},{value:"bottom",label:"Unter den Tabs"}],
 es:[{value:"top",label:"Encima de las pestañas (por defecto)"},{value:"bottom",label:"Debajo de las pestañas"}],
 sv:[{value:"top",label:"Ovanför flikar (standard)"},{value:"bottom",label:"Under flikar"}],
 nb:[{value:"top",label:"Over faner (standard)"},{value:"bottom",label:"Under faner"}],
 nl:[{value:"top",label:"Boven tabbladen (standaard)"},{value:"bottom",label:"Onder tabbladen"}],
 fi:[{value:"top",label:"Välilehtien yläpuolella (oletus)"},{value:"bottom",label:"Välilehtien alla"}],
 pl:[{value:"top",label:"Nad kartami (domyślnie)"},{value:"bottom",label:"Pod kartami"}],
 it:[{value:"top",label:"Sopra le schede (predefinito)"},{value:"bottom",label:"Sotto le schede"}],
 pt:[{value:"top",label:"Acima dos separadores (predefinido)"},{value:"bottom",label:"Abaixo dos separadores"}],
 cs:[{value:"top",label:"Nad kartami (výchozí)"},{value:"bottom",label:"Pod kartami"}],
 hu:[{value:"top",label:"Fülek felett (alapértelmezett)"},{value:"bottom",label:"Fülek alatt"}]
};
const ovOpts = c => OV_OPTS_L[langOf(c)] || OV_OPTS_L.en;
const mischiefOpts = c => MISCHIEF_OPTS_L[langOf(c)] || MISCHIEF_OPTS_L.en;
const eveOpts = c => EVE_OPTS_L[langOf(c)] || EVE_OPTS_L.en;
const viewOpts = c => VIEW_OPTS_L[langOf(c)] || VIEW_OPTS_L.en;
const cctvOpts = c => CCTV_OPTS_L[langOf(c)] || CCTV_OPTS_L.en;
const telPosOpts = c => TEL_POS_OPTS_L[langOf(c)] || TEL_POS_OPTS_L.en;
const camsPosOpts = c => CAMS_POS_OPTS_L[langOf(c)] || CAMS_POS_OPTS_L.en;
const OV_OPTS = OV_OPTS_L.en;
const CCTV_OPTS = CCTV_OPTS_L.en;
const VIEW_OPTS = VIEW_OPTS_L.en;
const MISCHIEF_OPTS = MISCHIEF_OPTS_L.en;
const EVE_OPTS = EVE_OPTS_L.en;
const TEL_POS_OPTS = TEL_POS_OPTS_L.en;
const CAMS_POS_OPTS = CAMS_POS_OPTS_L.en;
const ED_T = {
 en: {view:"Camera layout",lang:"Language",tab:"Default tab",date:"Celebration date (MM-DD)",target:"Countdown target (MM-DD HH:MM)",until:"Countdown heading",eta:"Sleigh ETA (HH:MM)",store:"Nice list (Local To-do entity)",sel:"Select to-do list",log:"Elf log entity (optional)",dstart:"Default starting score",llines:"Visible log lines",pin:"Parent PIN (optional)",lock:"Parent mode auto-lock (seconds)",pct:"Show percent on Nice list bars",lstore:"Mailroom letter store (optional)",ov:"Camera overlay",cctv:"CCTV filter style",df:"Camera clock format",foot:"Camera footer text",gl:"Camera signal glitch effect",hb:"Home button path (optional)",snow:"Falling snow in hero",tz:"Time zone (optional)",title:"Card title",sub:"Subtitle",elf_ent:"Custom elf entity (optional)",tip:"Tip: Advanced options (custom cams, strings, extra sleigh stops) are preserved in YAML.",mischief:"Naughty elf pranks",mtrig:"Prank trigger entity (optional)",ticker:"North Pole status ticker",atmo:"Progressive December atmosphere",eve:"Christmas Eve checklist",tel_pos:"Sleigh telemetry placement",cams_pos:"Cameras placement (portrait/compact)"},
 da: {view:"Kamera-visning",lang:"Sprog",tab:"Startfane",date:"Festdato (MM-DD)",target:"Nedtællingsmål (MM-DD TT:MM)",until:"Nedtællingstekst",eta:"Kane-ankomst (TT:MM)",store:"Artig-liste (Local To-do entitet)",sel:"Vælg to-do liste",log:"Nisse-log entitet (valgfri)",dstart:"Startpoint som standard",llines:"Synlige loglinjer",pin:"Forældre-PIN (valgfri)",lock:"Automatisk lås af forældre-tilstand (sek.)",pct:"Vis procent på Artig-listen",lstore:"Postrum brev-liste (valgfri)",ov:"Kamera-overlay",cctv:"CCTV-filterstil",df:"Kamera-ur format",foot:"Kamera-bundtekst",gl:"Kamera signal-glitch effekt",hb:"Hjem-knap sti (valgfri)",snow:"Snevejr i toppen",tz:"Tidszone (valgfri)",title:"Korttitel",sub:"Undertitel",elf_ent:"Brugerdefineret nisse-entitet (valgfri)",tip:"Tip: Avancerede felter (kameraer, tekster, ekstra stop) bevares i YAML.",mischief:"Drillenisse-løjer",mtrig:"Løjer-udløser entitet (valgfri)",ticker:"Nordpolens statuslinje",atmo:"Tiltagende december-stemning",eve:"Juleaftens-tjekliste",tel_pos:"Kane-telemetri placering",cams_pos:"Kamera-placering (portræt/kompakt)"},
 fr: {view:"Disposition caméras",lang:"Langue",tab:"Onglet par défaut",date:"Date de fête (MM-JJ)",target:"Cible du compte à rebours (MM-JJ HH:MM)",until:"Titre du compte à rebours",eta:"Arrivée du traîneau (HH:MM)",store:"Liste des enfants sages (entité To-do)",sel:"Choisir une liste",log:"Entité journal des lutins (optionnel)",dstart:"Score de départ par défaut",llines:"Lignes de journal visibles",pin:"Code PIN parents (optionnel)",lock:"Verrouillage auto du mode parents (sec)",pct:"Afficher le pourcentage sur les barres",lstore:"Liste des lettres au Père Noël (optionnel)",ov:"Superposition caméra",cctv:"Style de filtre CCTV",df:"Format de l’horloge caméra",foot:"Texte pied de carte caméra",gl:"Effet de brouillage caméra",hb:"Chemin bouton Accueil (optionnel)",snow:"Neige qui tombe dans l’en-tête",tz:"Fuseau horaire (optionnel)",title:"Titre de la carte",sub:"Sous-titre",elf_ent:"Entité lutin personnalisée (optionnel)",tip:"Astuce : Les options avancées (caméras, textes, arrêts) sont conservées en YAML.",mischief:"Farces de lutin",mtrig:"Entité déclencheur de farce (optionnel)",ticker:"Bandeau d’état du Pôle Nord",atmo:"Ambiance progressive de décembre",eve:"Liste du Réveillon",tel_pos:"Position télémétrie du traîneau",cams_pos:"Position des caméras (portrait/compact)"},
 de: {view:"Kamera-Ansicht",lang:"Sprache",tab:"Start-Tab",date:"Festtag (MM-TT)",target:"Countdown-Ziel (MM-TT HH:MM)",until:"Countdown-Überschrift",eta:"Schlitten-Ankunft (HH:MM)",store:"Artig-Liste (Local-To-do-Entität)",sel:"To-do-Liste wählen",log:"Wichtel-Log-Entität (optional)",dstart:"Standard-Startpunktzahl",llines:"Sichtbare Log-Zeilen",pin:"Eltern-PIN (optional)",lock:"Elternmodus automatisch sperren (Sek.)",pct:"Prozentwert im Artig-Balken anzeigen",lstore:"Wunschzettel-Liste (optional)",ov:"Kamera-Overlay",cctv:"CCTV-Filterstil",df:"Kamera-Uhrformat",foot:"Kamera-Fußzeile",gl:"Kamera-Signalstörung (Glitch)",hb:"Home-Button-Pfad (optional)",snow:"Schneefall im Kopfbereich",tz:"Zeitzone (optional)",title:"Kartentitel",sub:"Untertitel",elf_ent:"Benutzerdefinierte Wichtel-Entität (optional)",tip:"Tipp: Erweiterte Optionen (Kameras, Texte, Extra-Stopps) bleiben in YAML erhalten.",mischief:"Freche Wichtel-Streiche",mtrig:"Streich-Auslöser Entität (optional)",ticker:"Nordpol-Statusticker",atmo:"Wachsende Dezember-Stimmung",eve:"Heiligabend-Checkliste",tel_pos:"Schlitten-Telemetrie Position",cams_pos:"Kamera-Position (Hochformat/kompakt)"},
 es: {view:"Vista de cámaras",lang:"Idioma",tab:"Pestaña inicial",date:"Fecha de celebración (MM-DD)",target:"Objetivo cuenta atrás (MM-DD HH:MM)",until:"Título cuenta atrás",eta:"Llegada del trineo (HH:MM)",store:"Lista de niños buenos (entidad To-do)",sel:"Seleccionar lista",log:"Entidad de registro élfico (opcional)",dstart:"Puntuación inicial por defecto",llines:"Líneas de registro visibles",pin:"PIN de padres (opcional)",lock:"Bloqueo automático del modo padres (seg.)",pct:"Mostrar porcentaje en las barras",lstore:"Lista para cartas a Papá Noel (opcional)",ov:"Superposición de cámara",cctv:"Estilo de filtro CCTV",df:"Formato del reloj de cámara",foot:"Texto de pie de cámara",gl:"Efecto de interferencia en cámara",hb:"Ruta botón Inicio (opcional)",snow:"Nieve cayendo en la cabecera",tz:"Zona horaria (opcional)",title:"Título de la tarjeta",sub:"Subtítulo",elf_ent:"Entidad de elfo personalizada (opcional)",tip:"Consejo: Las opciones avanzadas (cámaras, textos, paradas) se conservan en YAML.",mischief:"Travesuras de elfo",mtrig:"Entidad activadora de broma (opcional)",ticker:"Teletipo del Polo Norte",atmo:"Ambiente navideño progresivo",eve:"Lista de Nochebuena",tel_pos:"Posición de telemetría del trineo",cams_pos:"Posición de cámaras (vertical/compacto)"},
 sv: {view:"Kameravy",lang:"Språk",tab:"Startflik",date:"Festdatum (MM-DD)",target:"Nedräkningsmål (MM-DD TT:MM)",until:"Nedräkningsrubrik",eta:"Slädens ankomst (TT:MM)",store:"Snällista (Local To-do-entitet)",sel:"Välj att göra-lista",log:"Nisselogg-entitet (valfri)",dstart:"Startpoäng som standard",llines:"Synliga loggrader",pin:"Föräldra-PIN (valfri)",lock:"Autolås föräldraläge (sekunder)",pct:"Visa procent på Snällistan",lstore:"Brevlista för postrummet (valfri)",ov:"Kameraöverlägg",cctv:"CCTV-filterstil",df:"Format för kameraklocka",foot:"Kamerans sidfot",gl:"Signalstörningseffekt för kamera",hb:"Sökväg för hemknapp (valfri)",snow:"Snöfall i toppen",tz:"Tidszon (valfri)",title:"Korttitel",sub:"Underrubrik",elf_ent:"Egen nisse-entitet (valfri)",tip:"Tips: Avancerade inställningar (kameror, texter, extra stopp) bevaras i YAML.",mischief:"Busiga nisse-hyss",mtrig:"Hyss-utlösare entitet (valfri)",ticker:"Nordpolens statusticker",atmo:"Växande decemberstämning",eve:"Julaftons checklista",tel_pos:"Placering av slädtelemetri",cams_pos:"Kameraplacering (stående/kompakt)"},
 nb: {view:"Kameravisning",lang:"Språk",tab:"Startfane",date:"Festdato (MM-DD)",target:"Nedtellingsmål (MM-DD TT:MM)",until:"Nedtellingsoverskrift",eta:"Sledeankomst (TT:MM)",store:"Snilleliste (Local To-do-entitet)",sel:"Velg gjøremålsliste",log:"Nisselogg-entitet (valgfri)",dstart:"Standard startpoeng",llines:"Synlige logglinjer",pin:"Foreldre-PIN (valgfri)",lock:"Autolås foreldremodus (sekunder)",pct:"Vis prosent på Snillelisten",lstore:"Brevliste for postrommet (valgfri)",ov:"Kameraoverlegg",cctv:"CCTV-filterstil",df:"Format for kameraklokke",foot:"Kameratekst nederst",gl:"Glitch-effekt for kamerasignalet",hb:"Sti for hjem-knapp (valgfri)",snow:"Snøfall i toppen",tz:"Tidssone (valgfri)",title:"Korttittel",sub:"Undertittel",elf_ent:"Egendefinert nisse-entitet (valgfri)",tip:"Tips: Avanserte innstillinger (kameraer, tekster, ekstra stopp) beholdes i YAML.",mischief:"Rampenisse-sprell",mtrig:"Sprell-utløser entitet (valgfri)",ticker:"Nordpolens statusticker",atmo:"Økende desemberstemning",eve:"Julaftens sjekkliste",tel_pos:"Plassering av sledetelemetri",cams_pos:"Kameraplassering (stående/kompakt)"},
 nl: {view:"Camera-indeling",lang:"Taal",tab:"Standaardtabblad",date:"Feestdatum (MM-DD)",target:"Afteldoel (MM-DD UU:MM)",until:"Afteltitel",eta:"Aankomst arrenslee (UU:MM)",store:"Lieve lijst (Local To-do-entiteit)",sel:"Kies takenlijst",log:"Elfenlogboek-entiteit (optioneel)",dstart:"Standaard startscore",llines:"Zichtbare logregels",pin:"Ouder-PIN (optioneel)",lock:"Oudermodus automatisch vergrendelen (sec)",pct:"Toon percentage op Lieve lijst",lstore:"Brievenlijst voor de postkamer (optioneel)",ov:"Camera-overlay",cctv:"CCTV-filterstijl",df:"Formaat cameraklok",foot:"Cameratekst onderaan",gl:"Camerasignaal-glitcheffect",hb:"Pad van de startknop (optioneel)",snow:"Vallende sneeuw bovenaan",tz:"Tijdzone (optioneel)",title:"Kaarttitel",sub:"Ondertitel",elf_ent:"Aangepaste elf-entiteit (optioneel)",tip:"Tip: geavanceerde opties (camera's, teksten, extra stops) blijven bewaard in YAML.",mischief:"Ondeugende elfengrappen",mtrig:"Grap-trigger entiteit (optioneel)",ticker:"Noordpool-statusticker",atmo:"Groeiende decembersfeer",eve:"Kerstavond-checklist",tel_pos:"Positie arrenslee-telemetrie",cams_pos:"Camerapositie (staand/compact)"},
 fi: {view:"Kameranäkymä",lang:"Kieli",tab:"Oletusvälilehti",date:"Juhlapäivä (KK-PP)",target:"Laskurin kohde (KK-PP TT:MM)",until:"Laskurin otsikko",eta:"Reen saapuminen (TT:MM)",store:"Kilttilista (Local To-do -entiteetti)",sel:"Valitse tehtävälista",log:"Tonttuloki-entiteetti (valinnainen)",dstart:"Oletusaloituspisteet",llines:"Näkyvät lokirivit",pin:"Vanhempien PIN (valinnainen)",lock:"Vanhempien tilan automaattinen lukitus (s)",pct:"Näytä prosentit Kilttilistassa",lstore:"Postihuoneen kirjelista (valinnainen)",ov:"Kameran peittokuva",cctv:"CCTV-suodattimen tyyli",df:"Kamerakellon muoto",foot:"Kameran alatunniste",gl:"Kamerasignaalin häiriötehoste",hb:"Koti-painikkeen polku (valinnainen)",snow:"Putoavaa lunta yläosassa",tz:"Aikavyöhyke (valinnainen)",title:"Kortin otsikko",sub:"Alaotsikko",elf_ent:"Oma tonttu-entiteetti (valinnainen)",tip:"Vinkki: lisäasetukset (kamerat, tekstit, lisäpysähdykset) säilyvät YAML:ssä.",mischief:"Tuhmat tonttukepposet",mtrig:"Kepposen laukaisin-entiteetti (valinnainen)",ticker:"Korvatunturin tilanauha",atmo:"Kasvava joulukuun tunnelma",eve:"Jouluaaton muistilista",tel_pos:"Reen telemetrian sijainti",cams_pos:"Kameroiden sijainti (pysty/kompakti)"},
 pl: {view:"Układ kamer",lang:"Język",tab:"Domyślna karta",date:"Data święta (MM-DD)",target:"Cel odliczania (MM-DD GG:MM)",until:"Nagłówek odliczania",eta:"Przyjazd sań (GG:MM)",store:"Lista grzecznych (encja Local To-do)",sel:"Wybierz listę zadań",log:"Encja dziennika elfów (opcjonalnie)",dstart:"Domyślna punktacja początkowa",llines:"Widoczne wiersze dziennika",pin:"PIN rodzica (opcjonalnie)",lock:"Autoblokada trybu rodzica (sek.)",pct:"Pokaż procent na paskach",lstore:"Lista listów do Mikołaja (opcjonalnie)",ov:"Nakładka kamery",cctv:"Styl filtra CCTV",df:"Format zegara kamery",foot:"Stopka kamery",gl:"Efekt zakłócenia sygnału kamery",hb:"Ścieżka przycisku Strona główna (opcjonalnie)",snow:"Padający śnieg u góry",tz:"Strefa czasowa (opcjonalnie)",title:"Tytuł karty",sub:"Podtytuł",elf_ent:"Własna encja elfa (opcjonalnie)",tip:"Wskazówka: opcje zaawansowane (kamery, teksty, dodatkowe przystanki) zostają w YAML.",mischief:"Psoty niesfornego elfa",mtrig:"Encja wyzwalająca psotę (opcjonalnie)",ticker:"Pasek statusu Bieguna Północnego",atmo:"Narastający nastrój grudniowy",eve:"Lista przedwigilijna",tel_pos:"Pozycja telemetrii sań",cams_pos:"Pozycja kamer (pionowo/kompakt)"},
 it: {view:"Layout telecamere",lang:"Lingua",tab:"Scheda predefinita",date:"Data della festa (MM-GG)",target:"Obiettivo conto alla rovescia (MM-GG HH:MM)",until:"Titolo del conto alla rovescia",eta:"Arrivo della slitta (HH:MM)",store:"Lista dei buoni (entità Local To-do)",sel:"Seleziona elenco attività",log:"Entità diario degli elfi (facoltativa)",dstart:"Punteggio iniziale predefinito",llines:"Righe visibili del diario",pin:"PIN genitori (facoltativo)",lock:"Blocco automatico modalità genitori (sec)",pct:"Mostra percentuale sulle barre",lstore:"Elenco lettere a Babbo Natale (facoltativo)",ov:"Sovrapposizione telecamera",cctv:"Stile filtro CCTV",df:"Formato orologio telecamera",foot:"Piè di pagina della telecamera",gl:"Effetto disturbo del segnale",hb:"Percorso del pulsante Home (facoltativo)",snow:"Neve che cade in alto",tz:"Fuso orario (facoltativo)",title:"Titolo della scheda",sub:"Sottotitolo",elf_ent:"Entità elfo personalizzata (facoltativa)",tip:"Suggerimento: le opzioni avanzate (telecamere, testi, tappe extra) restano nel YAML.",mischief:"Scherzi dell’elfo dispettoso",mtrig:"Entità attivazione scherzo (facoltativa)",ticker:"Barra di stato Polo Nord",atmo:"Atmosfera natalizia progressiva",eve:"Lista della Vigilia",tel_pos:"Posizione telemetria slitta",cams_pos:"Posizione telecamere (verticale/compatto)"},
 pt: {view:"Disposição das câmaras",lang:"Idioma",tab:"Separador predefinido",date:"Data da festa (MM-DD)",target:"Alvo da contagem (MM-DD HH:MM)",until:"Título da contagem",eta:"Chegada do trenó (HH:MM)",store:"Lista dos bem-comportados (entidade Local To-do)",sel:"Escolher lista de tarefas",log:"Entidade do diário dos elfos (opcional)",dstart:"Pontuação inicial predefinida",llines:"Linhas visíveis do diário",pin:"PIN dos pais (opcional)",lock:"Bloqueio automático do modo dos pais (s)",pct:"Mostrar percentagem nas barras",lstore:"Lista de cartas ao Pai Natal (opcional)",ov:"Sobreposição da câmara",cctv:"Estilo do filtro CCTV",df:"Formato do relógio da câmara",foot:"Rodapé da câmara",gl:"Efeito de interferência do sinal",hb:"Caminho do botão Início (opcional)",snow:"Neve a cair no topo",tz:"Fuso horário (opcional)",title:"Título do cartão",sub:"Subtítulo",elf_ent:"Entidade de elfo personalizada (opcional)",tip:"Dica: as opções avançadas (câmaras, textos, paragens extra) mantêm-se no YAML.",mischief:"Partidas de elfo",mtrig:"Entidade de disparo de partida (opcional)",ticker:"Faixa de estado do Polo Norte",atmo:"Ambiente progressivo de dezembro",eve:"Lista da Véspera",tel_pos:"Posição da telemetria do trenó",cams_pos:"Posição das câmaras (vertical/compacto)"},
 cs: {view:"Rozvržení kamer",lang:"Jazyk",tab:"Výchozí karta",date:"Datum svátku (MM-DD)",target:"Cíl odpočtu (MM-DD HH:MM)",until:"Nadpis odpočtu",eta:"Příjezd saní (HH:MM)",store:"Seznam hodných (entita Local To-do)",sel:"Vybrat seznam úkolů",log:"Entita elfího deníku (volitelné)",dstart:"Výchozí startovní skóre",llines:"Viditelné řádky deníku",pin:"Rodičovský PIN (volitelné)",lock:"Automatické zamčení režimu rodičů (s)",pct:"Zobrazit procenta na ukazatelích",lstore:"Seznam dopisů Ježíškovi (volitelné)",ov:"Překryv kamery",cctv:"Styl filtru CCTV",df:"Formát hodin kamery",foot:"Zápatí kamery",gl:"Efekt rušení kamerového signálu",hb:"Cesta tlačítka Domů (volitelné)",snow:"Padající sníh nahoře",tz:"Časové pásmo (volitelné)",title:"Název karty",sub:"Podtitul",elf_ent:"Vlastní entita elfa (volitelné)",tip:"Tip: pokročilé volby (kamery, texty, další zastávky) zůstanou v YAML.",mischief:"Čertoviny nezbedného elfa",mtrig:"Entita spouštěče žertu (volitelné)",ticker:"Stavový pruh severního pólu",atmo:"Rostoucí prosincová atmosféra",eve:"Štědrovečerní seznam",tel_pos:"Umístění telemetrie saní",cams_pos:"Umístění kamer (na výšku/kompaktní)"},
 hu: {view:"Kameranézet",lang:"Nyelv",tab:"Kezdő lap",date:"Ünnepnap (HH-NN)",target:"Visszaszámlálás célja (HH-NN ÓÓ:PP)",until:"Visszaszámlálás címe",eta:"Szán érkezése (ÓÓ:PP)",store:"Jók listája (Local To-do entitás)",sel:"Teendőlista kiválasztása",log:"Manónapló entitás (opcionális)",dstart:"Alapértelmezett kezdő pontszám",llines:"Látható naplósorok",pin:"Szülői PIN (opcionális)",lock:"Szülői mód automatikus zárolása (mp)",pct:"Százalék megjelenítése a csíkon",lstore:"Postázó levéllista (opcionális)",ov:"Kamera-átfedés",cctv:"CCTV-szűrő stílusa",df:"Kameraóra formátuma",foot:"Kamera lábléc szövege",gl:"Kamerajel-zavar effekt",hb:"Kezdőlap gomb útvonala (opcionális)",snow:"Hóesés a fejlécben",tz:"Időzóna (opcionális)",title:"Kártya címe",sub:"Alcím",elf_ent:"Saját manó entitás (opcionális)",tip:"Tipp: a haladó beállítások (saját kamerák, szövegek, extra szánmegállók) YAML-ben megmaradnak.",mischief:"Csintalan manócsínyek",mtrig:"Csíny-indító entitás (opcionális)",ticker:"Északi-sarki állapotsáv",atmo:"Fokozódó decemberi hangulat",eve:"Szentesti teendőlista",tel_pos:"Szán telemetria elhelyezése",cams_pos:"Kamerák elhelyezése (álló/kompakt)"}
};
const ED_H = {
 en: {date:"Default 12-24 (or e.g. 12-25, 01-07).",target:"MM-DD HH:MM, HH:MM, or 'eta' to match Sleigh ETA. Default 12-24 18:00 (fr/es/nl/it/pt 12-25 00:00).",eta:"Local 24-hour arrival time (default 23:59).",tz:"IANA zone, e.g. Europe/Copenhagen (defaults to Home Assistant time zone).",df:"Tokens: YYYY, MM, DD, HH, mm, ss.",hb:"Lovelace path, e.g. /lovelace/0 (adds a Home tab button).",store:"Stores children & scores; defaults to todo.nordpol_nice_list if present.",log:"Optional input_text entity; otherwise logs are saved inside the To-do list.",pin:"Require a PIN to unlock Nice list Parent Mode (leave blank for 1-second hold only).",lock:"Seconds of inactivity before Parent Mode locks again (default 120).",lstore:"Optional To-do entity for saving Mailroom letters (use a separate list from the Nice list).",elf_ent:"State formatted as Name|Joke? Answer|Task.",mischief:"Occasional harmless visual pranks by today’s elf (tap to catch!).",mtrig:"Optional input_button or entity whose state change triggers a prank immediately.",eve:"Show a localized Christmas Eve readiness checklist on the sleigh tab."},
 da: {date:"Standard 12-24 (eller f.eks. 12-25, 01-07).",target:"MM-DD TT:MM, TT:MM eller 'eta' for at matche kane-ankomst. Standard 12-24 18:00.",eta:"Lokal ankomsttid i 24-timers format (standard 23:59).",tz:"IANA-tidszone, f.eks. Europe/Copenhagen (bruger ellers HA’s tidszone).",df:"Koder: YYYY, MM, DD, HH, mm, ss.",hb:"Lovelace-sti, f.eks. /lovelace/0 (tilføjer en Hjem-fane).",store:"Gemmer børn og point; bruger todo.nordpol_nice_list hvis den findes.",log:"Valgfri input_text-entitet; ellers gemmes loggen i To-do listen.",pin:"Kræv PIN-kode for at åbne forældre-tilstand på Artig-listen (lad feltet være tomt for kun 1 sek. hold).",lock:"Sekunder uden aktivitet før forældre-tilstand låses igen (standard 120).",lstore:"Valgfri To-do-entitet til at gemme breve fra postrummet (brug en anden liste end Artig-listen).",elf_ent:"Tilstand i formatet Navn|Vittighed? Svar|Opgave.",mischief:"Tilfældige harmløse drillerier fra dagens nisse (tryk for at fange!).",mtrig:"Valgfri input_button eller entitet, der udløser et drillenisse-løjer ved ændring.",eve:"Vis en lokal juleaftens-tjekliste på kane-fanen."},
 fr: {date:"Par défaut 12-24 (ou p. ex. 12-25, 01-07).",target:"MM-JJ HH:MM, HH:MM ou 'eta' pour suivre l’arrivée du traîneau. Par défaut 12-25 00:00.",eta:"Heure locale d’arrivée sur 24 h (par défaut 23:59).",tz:"Fuseau IANA, p. ex. Europe/Paris (sinon celui de Home Assistant).",df:"Jetons : YYYY, MM, DD, HH, mm, ss.",hb:"Chemin Lovelace, p. ex. /lovelace/0 (ajoute un bouton Accueil).",store:"Stocke enfants et scores ; utilise todo.nordpol_nice_list si présente.",log:"Entité input_text optionnelle ; sinon le journal reste dans la liste To-do.",pin:"Exige un code PIN pour ouvrir le mode parents (laisser vide pour le maintien de 1 s uniquement).",lock:"Secondes d’inactivité avant le verrouillage du mode parents (120 par défaut).",lstore:"Entité To-do optionnelle pour enregistrer les lettres (utilisez une autre liste que celle des enfants sages).",elf_ent:"État au format Nom|Blague ? Réponse|Mission.",mischief:"Petites farces visuelles inoffensives du lutin du jour (touchez pour l’attraper !).",mtrig:"Entité ou input_button optionnel déclenchant une farce immédiatement.",eve:"Afficher la liste de préparation du Réveillon sur l’onglet traîneau."},
 de: {date:"Standard 12-24 (oder z. B. 12-25, 01-07).",target:"MM-TT HH:MM, HH:MM oder 'eta' für die Schlitten-Ankunft. Standard 12-24 18:00.",eta:"Lokale Ankunftszeit im 24h-Format (Standard 23:59).",tz:"IANA-Zeitzone, z. B. Europe/Berlin (sonst HA-Zeitzone).",df:"Platzhalter: YYYY, MM, DD, HH, mm, ss.",hb:"Lovelace-Pfad, z. B. /lovelace/0 (fügt einen Home-Button hinzu).",store:"Speichert Kinder & Punkte; nutzt todo.nordpol_nice_list falls vorhanden.",log:"Optionale input_text-Entität; sonst wird das Log in der To-do-Liste gespeichert.",pin:"Verlangt eine PIN für den Elternmodus der Artig-Liste (leer lassen für nur 1 Sek. halten).",lock:"Sekunden ohne Aktivität, bis der Elternmodus wieder schließt (Standard 120).",lstore:"Optionale To-do-Entität zum Speichern der Briefe (eine separate Liste zur Artig-Liste verwenden).",elf_ent:"Zustand im Format Name|Witz? Antwort|Aufgabe.",mischief:"Gelegentliche harmlose Streiche des Tageswichtels (tippen zum Fangen!).",mtrig:"Optionale input_button- oder andere Entität, die bei Änderung einen Streich auslöst.",eve:"Zeigt eine Heiligabend-Checkliste im Schlitten-Tab."},
 es: {date:"Por defecto 12-24 (o p. ej. 12-25, 01-07).",target:"MM-DD HH:MM, HH:MM o 'eta' para seguir la llegada del trineo. Por defecto 12-25 00:00.",eta:"Hora local de llegada en formato 24 h (por defecto 23:59).",tz:"Zona IANA, p. ej. Europe/Madrid (si no, la de Home Assistant).",df:"Códigos: YYYY, MM, DD, HH, mm, ss.",hb:"Ruta de Lovelace, p. ej. /lovelace/0 (añade un botón de Inicio).",store:"Guarda niños y puntos; usa todo.nordpol_nice_list si existe.",log:"Entidad input_text opcional; si no, el registro se guarda en la lista To-do.",pin:"Pide un PIN para abrir el modo padres de la lista (déjalo vacío para solo mantener 1 s).",lock:"Segundos de inactividad antes de cerrar el modo padres (por defecto 120).",lstore:"Entidad To-do opcional para guardar las cartas (usa una lista distinta a la de niños buenos).",elf_ent:"Estado con formato Nombre|Chiste? Respuesta|Misión.",mischief:"Bromas visuales inofensivas ocasionales del elfo del día (¡toca para atraparlo!).",mtrig:"Entidad o input_button opcional cuyo cambio activa una broma al instante.",eve:"Muestra una lista de preparación de Nochebuena en la pestaña del trineo."},
 sv: {date:"Standard 12-24 (eller t.ex. 12-25, 01-07).",target:"MM-DD TT:MM, TT:MM eller 'eta' för att matcha slädens ankomst. Standard 12-24 18:00.",eta:"Lokal ankomsttid i 24-timmarsformat (standard 23:59).",tz:"IANA-tidszon, t.ex. Europe/Stockholm (annars används HA:s tidszon).",df:"Koder: YYYY, MM, DD, HH, mm, ss.",hb:"Lovelace-sökväg, t.ex. /lovelace/0 (lägger till en Hem-flik).",store:"Sparar barn och poäng; använder todo.nordpol_nice_list om den finns.",log:"Valfri input_text-entitet; annars sparas loggen i att göra-listan.",pin:"Kräv PIN-kod för att låsa upp föräldraläget i Snällistan (lämna tomt för bara 1 sek håll).",lock:"Sekunder av inaktivitet innan föräldraläget låses igen (standard 120).",lstore:"Valfri att göra-entitet för att spara brev från postrummet (använd en annan lista än Snällistan).",elf_ent:"Tillstånd i formatet Namn|Vits? Svar|Uppdrag.",mischief:"Tillfälliga harmlösa hyss av dagens nisse (tryck för att fånga!).",mtrig:"Valfri input_button eller entitet som utlöser ett hyss direkt vid ändring.",eve:"Visar en lokal julaftonschecklista på slädfliken."},
 nb: {date:"Standard 12-24 (eller f.eks. 12-25, 01-07).",target:"MM-DD TT:MM, TT:MM eller 'eta' for å matche sledeankomst. Standard 12-24 18:00.",eta:"Lokal ankomsttid i 24-timersformat (standard 23:59).",tz:"IANA-tidssone, f.eks. Europe/Oslo (ellers brukes HA-tidssonen).",df:"Koder: YYYY, MM, DD, HH, mm, ss.",hb:"Lovelace-sti, f.eks. /lovelace/0 (legger til en Hjem-fane).",store:"Lagrer barn og poeng; bruker todo.nordpol_nice_list hvis den finnes.",log:"Valgfri input_text-entitet; ellers lagres loggen i gjøremålslisten.",pin:"Krev PIN-kode for å låse opp foreldremodus på Snillelisten (la stå tomt for bare 1 sek hold).",lock:"Sekunder uten aktivitet før foreldremodus låses igjen (standard 120).",lstore:"Valgfri gjøremålsentitet for å lagre brev fra postrommet (bruk en annen liste enn Snillelisten).",elf_ent:"Tilstand i formatet Navn|Vits? Svar|Oppdrag.",mischief:"Tilfeldige ufarlige sprell fra dagens nisse (trykk for å fange!).",mtrig:"Valgfri input_button eller entitet som utløser et sprell umiddelbart.",eve:"Viser en lokal julaftensjekkliste på sledefanen."},
 nl: {date:"Standaard 12-24 (of bijv. 12-25, 01-07).",target:"MM-DD UU:MM, UU:MM of 'eta' om de aankomst van de slee te volgen. Standaard 12-25 00:00.",eta:"Lokale aankomsttijd in 24-uursnotatie (standaard 23:59).",tz:"IANA-tijdzone, bijv. Europe/Amsterdam (anders de tijdzone van HA).",df:"Codes: YYYY, MM, DD, HH, mm, ss.",hb:"Lovelace-pad, bijv. /lovelace/0 (voegt een Start-tabblad toe).",store:"Slaat kinderen en scores op; gebruikt todo.nordpol_nice_list als die er is.",log:"Optionele input_text-entiteit; anders wordt het logboek in de takenlijst bewaard.",pin:"Vraag een PIN-code voor de oudermodus van de Lieve lijst (leeg laten voor alleen 1 sec vasthouden).",lock:"Seconden zonder activiteit voordat de oudermodus weer sluit (standaard 120).",lstore:"Optionele To-do-entiteit voor brieven uit de postkamer (gebruik een andere lijst dan de Lieve lijst).",elf_ent:"Status in het formaat Naam|Grap? Antwoord|Opdracht.",mischief:"Af en toe onschuldige visuele grapjes van de elf van vandaag (tik om te vangen!).",mtrig:"Optionele input_button of entiteit die direct een grap start bij wijziging.",eve:"Toont een gelokaliseerde Kerstavond-checklist op het arrenslee-tabblad."},
 fi: {date:"Oletus 12-24 (tai esim. 12-25, 01-07).",target:"KK-PP TT:MM, TT:MM tai 'eta' reen saapumisajan mukaan. Oletus 12-24 18:00.",eta:"Paikallinen saapumisaika 24 tunnin muodossa (oletus 23:59).",tz:"IANA-aikavyöhyke, esim. Europe/Helsinki (muuten käytetään HA:n aikavyöhykettä).",df:"Koodit: YYYY, MM, DD, HH, mm, ss.",hb:"Lovelace-polku, esim. /lovelace/0 (lisää Koti-välilehden).",store:"Tallentaa lapset ja pisteet; käyttää todo.nordpol_nice_list-listaa, jos se on olemassa.",log:"Valinnainen input_text-entiteetti; muuten loki tallennetaan tehtävälistaan.",pin:"Vaadi PIN-koodi Kilttilistan vanhempien tilaan (jätä tyhjäksi pelkkää 1 s painallusta varten).",lock:"Toimettomuusaika sekunteina ennen vanhempien tilan sulkeutumista (oletus 120).",lstore:"Valinnainen To-do-entiteetti kirjeiden tallennukseen (käytä eri listaa kuin Kilttilistassa).",elf_ent:"Tila muodossa Nimi|Vitsi? Vastaus|Tehtävä.",mischief:"Päivän tontun harmittomat visuaaliset kepposet (napauta ja nappaa!).",mtrig:"Valinnainen input_button tai entiteetti, jonka muutos laukaisee kepposen heti.",eve:"Näyttää jouluaaton muistilistan rekivälilehdellä."},
 pl: {date:"Domyślnie 12-24 (lub np. 12-25, 01-07).",target:"MM-DD GG:MM, GG:MM lub 'eta' dla zgodności z przylotem sań. Domyślnie 12-24 18:00.",eta:"Lokalna godzina przylotu w formacie 24-godzinnym (domyślnie 23:59).",tz:"Strefa IANA, np. Europe/Warsaw (w przeciwnym razie strefa HA).",df:"Kody: YYYY, MM, DD, HH, mm, ss.",hb:"Ścieżka Lovelace, np. /lovelace/0 (dodaje kartę Strona główna).",store:"Przechowuje dzieci i punkty; używa todo.nordpol_nice_list, jeśli istnieje.",log:"Opcjonalna encja input_text; w przeciwnym razie dziennik jest w liście zadań.",pin:"Wymagaj kodu PIN do trybu rodzica na Liście grzecznych (zostaw puste dla samego przytrzymania 1 s).",lock:"Sekundy bezczynności przed zamknięciem trybu rodzica (domyślnie 120).",lstore:"Opcjonalna encja To-do do zapisywania listów (użyj innej listy niż Lista grzecznych).",elf_ent:"Stan w formacie Imię|Żart? Odpowiedź|Zadanie.",mischief:"Okazjonalne nieszkodliwe psoty dzisiejszego elfa (stuknij, by złapać!).",mtrig:"Opcjonalna encja lub input_button wyzwalający psotę po zmianie stanu.",eve:"Pokazuje lokalną listę przedwigilijną na karcie sań."},
 it: {date:"Predefinito 12-24 (o ad es. 12-25, 01-07).",target:"MM-GG HH:MM, HH:MM o 'eta' per seguire l’arrivo della slitta. Predefinito 12-25 00:00.",eta:"Orario locale di arrivo in formato 24 ore (predefinito 23:59).",tz:"Fuso IANA, ad es. Europe/Rome (altrimenti quello di Home Assistant).",df:"Codici: YYYY, MM, DD, HH, mm, ss.",hb:"Percorso Lovelace, ad es. /lovelace/0 (aggiunge una scheda Home).",store:"Salva bambini e punteggi; usa todo.nordpol_nice_list se presente.",log:"Entità input_text facoltativa; altrimenti il diario resta nell'elenco attività.",pin:"Richiedi un PIN per sbloccare la modalità genitori (lascia vuoto per tenere premuto 1 sec).",lock:"Secondi di inattività prima che la modalità genitori si chiuda (predefinito 120).",lstore:"Entità To-do facoltativa per salvare le lettere (usa un elenco diverso dalla Lista dei buoni).",elf_ent:"Stato nel formato Nome|Barzelletta? Risposta|Compito.",mischief:"Piccoli scherzi visivi innocui dell’elfo del giorno (tocca per prenderlo!).",mtrig:"Entità o input_button facoltativo che attiva subito uno scherzo al cambio di stato.",eve:"Mostra una lista della Vigilia nella scheda della slitta."},
 pt: {date:"Predefinido 12-24 (ou p. ex. 12-25, 01-07).",target:"MM-DD HH:MM, HH:MM ou 'eta' para seguir a chegada do trenó. Predefinido 12-25 00:00.",eta:"Hora local de chegada no formato de 24 horas (predefinido 23:59).",tz:"Fuso IANA, p. ex. Europe/Lisbon (caso contrário, o do Home Assistant).",df:"Códigos: YYYY, MM, DD, HH, mm, ss.",hb:"Caminho Lovelace, p. ex. /lovelace/0 (adiciona um separador Início).",store:"Guarda crianças e pontuações; usa todo.nordpol_nice_list se existir.",log:"Entidade input_text opcional; caso contrário, o diário fica na lista de tarefas.",pin:"Pede um PIN para desbloquear o modo dos pais (deixe vazio para apenas premir 1 s).",lock:"Segundos de inatividade até o modo dos pais voltar a fechar (predefinido 120).",lstore:"Entidade To-do opcional para guardar cartas (use uma lista diferente da Lista dos bem-comportados).",elf_ent:"Estado no formato Nome|Piada? Resposta|Tarefa.",mischief:"Partidas visuais inofensivas ocasionais do elfo do dia (toca para apanhar!).",mtrig:"Entidade ou input_button opcional que dispara uma partida ao mudar de estado.",eve:"Mostra uma lista da Véspera no separador do trenó."},
 cs: {date:"Výchozí 12-24 (nebo např. 12-25, 01-07).",target:"MM-DD HH:MM, HH:MM nebo 'eta' pro shodu s příjezdem saní. Výchozí 12-24 18:00.",eta:"Místní čas příletu ve 24hodinovém formátu (výchozí 23:59).",tz:"IANA pásmo, např. Europe/Prague (jinak se použije pásmo HA).",df:"Kódy: YYYY, MM, DD, HH, mm, ss.",hb:"Cesta Lovelace, např. /lovelace/0 (přidá kartu Domů).",store:"Ukládá děti a body; použije todo.nordpol_nice_list, pokud existuje.",log:"Volitelná entita input_text; jinak se deník ukládá do seznamu úkolů.",pin:"Vyžadovat PIN pro režim rodičů v Seznamu hodných (nechte prázdné pro podržení 1 s).",lock:"Sekundy nečinnosti před opětovným uzamčením režimu rodičů (výchozí 120).",lstore:"Volitelná entita To-do pro ukládání dopisů (použijte jiný seznam než pro Seznam hodných).",elf_ent:"Stav ve formátu Jméno|Vtip? Odpověď|Úkol.",mischief:"Občasné neškodné vtípky dnešního elfa (klepni a chyť ho!).",mtrig:"Volitelná entita nebo input_button, jehož změna okamžitě spustí žert.",eve:"Zobrazí štědrovečerní seznam na kartě saní."},
 hu: {date:"Alapértelmezés: 12-24 (vagy pl. 12-25, 01-07).",target:"HH-NN ÓÓ:PP, ÓÓ:PP vagy 'eta' a szán érkezéséhez. Alapértelmezés: 12-24 18:00.",eta:"Helyi érkezési idő 24 órás formátumban (alapértelmezés: 23:59).",tz:"IANA-zóna, pl. Europe/Budapest (egyébként a Home Assistant időzónája).",df:"Kódok: YYYY, MM, DD, HH, mm, ss.",hb:"Lovelace-útvonal, pl. /lovelace/0 (Kezdőlap gombot ad hozzá).",store:"A gyerekeket és a pontokat tárolja; ha létezik, a todo.nordpol_nice_list az alapértelmezett.",log:"Opcionális input_text entitás; egyébként a napló a teendőlistában marad.",pin:"PIN-kód kérése a Jók listája szülői módjához (hagyd üresen, ha elég az 1 mp-es nyomva tartás).",lock:"Ennyi tétlen másodperc után zárul vissza a szülői mód (alapértelmezés: 120).",lstore:"Opcionális To-do entitás a levelek mentéséhez (a Jók listájától külön listát használj).",elf_ent:"Állapot formátuma: Név|Vicc? Válasz|Feladat.",mischief:"A napi manó ártalmatlan vizuális csínyei (koppints, hogy elkapd!).",mtrig:"Opcionális input_button vagy entitás, amelynek változása azonnal csínyt indít.",eve:"Szentesti teendőlista megjelenítése a szán fülön."}
};
const ED_KEY = {
  language:"lang", default_tab:"tab", date:"date", target:"target", until:"until", eta:"eta",
  store:"store", log_entity:"log", default_start:"dstart", log_lines:"llines", pin:"pin", lock_after:"lock", show_percent:"pct",
  view:"view", letter_store:"lstore", overlay:"ov", cctv_style:"cctv", date_format:"df", footer:"foot", glitch:"gl",
  home_button_path:"hb", snow:"snow", time_zone:"tz", title:"title", subtitle:"sub", entity:"elf_ent",
  mischief:"mischief", mischief_trigger:"mtrig", show_ticker:"ticker", atmosphere:"atmo", eve_checklist:"eve",
  telemetry_position:"tel_pos", cams_position:"cams_pos"
};
const ED_HKEY = {
  date:"date", target:"target", eta:"eta", time_zone:"tz", date_format:"df",
  home_button_path:"hb", store:"store", log_entity:"log", pin:"pin", lock_after:"lock", letter_store:"lstore", entity:"elf_ent",
  mischief:"mischief", mischief_trigger:"mtrig", eve_checklist:"eve"
};
const edOf = c => ED_T[langOf(c && typeof c==="object" ? c : null)] || ED_T.en;
const edHOf = c => ED_H[langOf(c && typeof c==="object" ? c : null)] || ED_H.en;
const mkLabel = cfg => (s, d) => { const k=ED_KEY[s&&s.name]; return (k && edOf(d && typeof d==="object" ? d : cfg)[k]) || (s&&s.name) || ""; };
const mkHelper = cfg => (s, d) => { const k=ED_HKEY[s&&s.name]; return (k && edHOf(d && typeof d==="object" ? d : cfg)[k]) || ""; };
function F(s,o){ return String(s).replace(/\{(\w+)\}/g,(_,k)=>o&&o[k]!=null?o[k]:""); }
const esc = s => String(s==null?"":s).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));

const tzFmts = new Map();
function tzParts(tz, d){
  let f=tzFmts.get(tz);
  if(!f){ f=new Intl.DateTimeFormat("en-US",{timeZone:tz,hourCycle:"h23",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit"}); tzFmts.set(tz,f); }
  return f.formatToParts(d).reduce((a,x)=>(a[x.type]=x.value,a),{});
}
/* wall-clock time in `tz` as a browser-local Date (for showing dates/clocks only – never subtract two of these) */
function nowInTz(tz, d = new Date()){
  if(!tz) return d;
  try{ const p=tzParts(tz,d); return new Date(+p.year,+p.month-1,+p.day,+p.hour,+p.minute,+p.second,d.getMilliseconds()); }
  catch(e){ return d; }
}
/* absolute instant (ms) of a wall-clock time in `tz` (browser local time when tz is empty/invalid) – DST-safe */
function zonedMs(tz, y, mo, d, h=0, mi=0){
  const local=()=>new Date(y,mo,d,h,mi).getTime();
  if(!tz) return local();
  try{ const want=Date.UTC(y,mo,d,h,mi); let g=want;
    for(let i=0;i<3;i++){ const t=Math.floor(g/1000)*1000, p=tzParts(tz,new Date(t)); g=want-(Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute,+p.second)-t); }
    return g; }catch(e){ return local(); }
}
function defaultTarget(c){
  const d=c&&c.date;
  if(d&&d!=="12-24") return d+" 00:00";
  return ["fr","es","nl","it","pt"].includes(langOf(c))?"12-25 00:00":"12-24 18:00";
}
/* `date: "MM-DD"` (default 12-24) moves the whole card to another celebration day, e.g. "12-25" or "01-07".
   Countdown target: config `target: "MM-DD HH:MM"` or `"HH:MM"` in HA/configured time zone (default 12-24 18:00 for da/en/de/sv/nb/fi/pl/cs/hu, 12-25 00:00 for fr/es/nl/it/pt). */
/* returns {ms: absolute instant, wall: target as wall-clock Date} for wall-clock `now` in zone `tz` */
function xmasTarget(now = new Date(), c, tz) {
  let raw=c&&c.target?String(c.target).trim():"";
  if(raw.toLowerCase()==="eta") raw=((c&&c.date)||"12-24")+" "+(((c&&c._sleigh_cfg&&c._sleigh_cfg.eta)||(c&&c.eta)||"23:59").trim());
  if(/^\d{1,2}:\d{2}$/.test(raw)) raw=((c&&c.date)||"12-24")+" "+raw;
  if(!raw) raw=defaultTarget(c);
  const m=raw.match(/(\d+)-(\d+)\s+(\d+):(\d+)/)||[0,12,24,18,0];
  const mk=y=>new Date(y,+m[1]-1,+m[2],+m[3],+m[4]); let y=now.getFullYear(), t=mk(y);
  /* after the target the party lasts until the season ends (celebration date + 7 days, same as sleigh/elf), at least 2 days */
  const [cmo,cd]=dateMD(c); let seasonEnd=new Date(t.getFullYear()-1,cmo,cd+7);
  while(seasonEnd < t) seasonEnd=new Date(seasonEnd.getFullYear()+1,cmo,cd+7);
  const win = seasonEnd - t <= 31*86400000 ? Math.max(2*86400000, seasonEnd - t) : 2*86400000;
  if (now - t > win) t = mk(++y);
  return {ms:zonedMs(tz,y,+m[1]-1,+m[2],+m[3],+m[4]), wall:t};
}
/* [month0, day] from config `date: "MM-DD"` */
function dateMD(c){ const m=String((c&&c.date)||"12-24").match(/(\d+)-(\d+)/)||[0,12,24]; return [+m[1]-1,+m[2]]; }
/* year of the celebration day this moment belongs to (stays on the current one for 7 days afterwards) */
/* `now` is a wall-clock Date in the card's zone (nowInTz); the season rolls over at 00:00 on celebration date + 7 days */
function eventYear(now,c){ const [mo,d]=dateMD(c); let y=now.getFullYear(); if(now>=new Date(y,mo,d+7)) y++; return y; }
function css(el, s){ const st=document.createElement("style"); st.textContent=s; el.appendChild(st); }
/* true inside Home Assistant's card picker (its previews sit in an inert container in <hui-card-picker>) */
function inPicker(el){ let n=el; while(n){ if(n.nodeType===1 && (n.localName==="hui-card-picker" || n.hasAttribute("inert"))) return true; n=n.parentNode||n.host||null; } return false; }
const reducedMotion=()=>!!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
/* keyboard + screen-reader access for click / long-press targets */
function keyAct(el, label, fn, role){
  if(!el) return; el.tabIndex=0; el.setAttribute("role",role||"button"); if(label) el.setAttribute("aria-label",label);
  el.addEventListener("keydown",e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); fn(e); } });
}
function trapTab(e, box){
  if(e.key!=="Tab" || !box) return;
  const els=[...box.querySelectorAll('button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(x=>x.offsetParent!==null||x.getClientRects().length>0);
  if(!els.length){ e.preventDefault(); return; }
  const root=box.getRootNode&&box.getRootNode();
  const ae=(root&&root.activeElement)||document.activeElement;
  const cur=(e.target && e.target!==box && els.includes(e.target))?e.target:ae;
  const i=els.indexOf(cur);
  if(e.shiftKey){ if(i<=0){ e.preventDefault(); els[els.length-1].focus(); } }
  else { if(i<0 || i===els.length-1){ e.preventDefault(); els[0].focus(); } }
}
function longPress(el, ms, fn){
  let t=null;
  const stop=()=>{if(t){clearTimeout(t);t=null} el.classList.remove("holding");};
  const start=e=>{if(e.button&&e.button!==0)return; stop(); el.classList.add("holding"); t=setTimeout(()=>{t=null;el.classList.remove("holding");fn(e);},ms);};
  el.addEventListener("pointerdown",start); ["pointerup","pointerleave","pointercancel"].forEach(ev=>el.addEventListener(ev,stop));
  el.addEventListener("dragstart",e=>e.preventDefault());
  el.addEventListener("contextmenu",e=>e.preventDefault());
}
const blobCache = {};
function dataToBlobUrl(uri){
  if(!uri || !uri.startsWith("data:")) return uri;
  const key = uri.length + ":" + uri.slice(-64);
  if (blobCache[key]) return blobCache[key];
  const i = uri.indexOf(","); const mime = (uri.slice(5,i).split(";")[0])||"video/mp4";
  const bin = atob(uri.slice(i+1)); const arr = new Uint8Array(bin.length);
  for (let k=0;k<bin.length;k++) arr[k]=bin.charCodeAt(k);
  return blobCache[key] = URL.createObjectURL(new Blob([arr],{type:mime}));
}

/* ---------- global snow layer (shared, ref-counted) ---------- */
const Snow = { n:0, cv:null, raf:null, flakes:[], burstFlakes:[], intensity:1, burstUntil:0, tempBurst:false,
  _mkFlake(w,h,burst){ return {x:Math.random()*w,y:burst?-Math.random()*h*0.35:Math.random()*h,r:Math.random()*(burst?3.2:2.6)+(burst?1.1:0.8),s:Math.random()*(burst?2.4:0.7)+(burst?1.4:0.3),w:Math.random()*6.28,vx:burst?(Math.random()-0.5)*1.4:0}; },
  _baseCount(){ return Math.min(150, Math.round((innerWidth*innerHeight/14000)*this.intensity)); },
  _ensureCanvas(){
    if(this.cv) return;
    const cv=this.cv=document.createElement("canvas");
    Object.assign(cv.style,{position:"fixed",inset:"0",width:"100vw",height:"100vh",pointerEvents:"none",zIndex:"5",opacity:".85"}); cv.setAttribute("aria-hidden","true");
    document.body.appendChild(cv); const ctx=cv.getContext("2d");
    const resize=()=>{cv.width=innerWidth;cv.height=innerHeight}; resize(); this._r=resize; addEventListener("resize",resize);
    this.flakes=this.n>0?Array.from({length:this._baseCount()},()=>this._mkFlake(cv.width,cv.height,false)):[];
    const tick=()=>{
      const now=Date.now();
      if(this.tempBurst && now>this.burstUntil && this.n===0){
        this.tempBurst=false; this.burstFlakes=[];
        cancelAnimationFrame(this.raf); this.raf=null; removeEventListener("resize",this._r); this.cv&&this.cv.remove(); this.cv=null; return;
      }
      ctx.clearRect(0,0,cv.width,cv.height); ctx.fillStyle="rgba(255,255,255,.9)";
      if(this.n>0){
        for(const f of this.flakes){ f.y+=f.s*1.2; f.w+=0.01; f.x+=Math.sin(f.w)*0.4;
          if(f.y>cv.height+5){f.y=-5;f.x=Math.random()*cv.width}
          ctx.beginPath(); ctx.arc(f.x,f.y,f.r,0,6.283); ctx.fill(); }
      }
      if(this.burstFlakes.length){
        const active=now<=this.burstUntil;
        for(let i=this.burstFlakes.length-1;i>=0;i--){
          const f=this.burstFlakes[i]; f.y+=f.s*1.35; f.w+=0.03; f.x+=Math.sin(f.w)*0.9+f.vx;
          if(f.y>cv.height+6){ if(active){ f.y=-5; f.x=Math.random()*cv.width; } else { this.burstFlakes.splice(i,1); continue; } }
          ctx.beginPath(); ctx.arc(f.x,f.y,f.r,0,6.283); ctx.fill();
        }
      }
      this.raf=requestAnimationFrame(tick);
    }; tick();
  },
  setIntensity(mult){
    const m=Math.max(0.8,Math.min(1.8,Number(mult)||1));
    if(Math.abs(m-this.intensity)<0.05) return;
    this.intensity=m;
    if(!this.cv || this.n<=0) return;
    const want=this._baseCount();
    while(this.flakes.length<want) this.flakes.push(this._mkFlake(this.cv.width,this.cv.height,false));
    if(this.flakes.length>want) this.flakes.length=want;
  },
  flurry(ms=3500){
    if(reducedMotion()) return;
    this.burstUntil=Date.now()+Math.max(400,ms);
    if(!this.cv){ this.tempBurst=true; this._ensureCanvas(); }
    const w=this.cv?this.cv.width:innerWidth, h=this.cv?this.cv.height:innerHeight;
    this.burstFlakes=Array.from({length:75},()=>this._mkFlake(w,h,true));
  },
  start(){ if(this.n++>0) return; this.tempBurst=false; this._ensureCanvas();
    if(this.cv && !this.flakes.length){ this.flakes=Array.from({length:this._baseCount()},()=>this._mkFlake(this.cv.width,this.cv.height,false)); } },
  stop(){ if(this.n<=0) return; if(--this.n>0) return; this.n=0; if(this.burstFlakes.length && Date.now()<=this.burstUntil){ this.tempBurst=true; return; }
    this.tempBurst=false; cancelAnimationFrame(this.raf); this.raf=null; removeEventListener("resize",this._r); this.cv&&this.cv.remove(); this.cv=null; this.flakes=[]; }
};

/* ---------- HERO / COUNTDOWN ---------- */
class NordpolHero extends HTMLElement {
  static getStubConfig(){ return {snow:true}; }
  static getConfigForm(){
    return {
      schema:[
        {type:"grid", schema:[
          {name:"language", selector:{select:{mode:"dropdown", options:LANG_OPTS}}},
          {name:"date", selector:{text:{}}}
        ]},
        {type:"grid", schema:[
          {name:"title", selector:{text:{}}},
          {name:"subtitle", selector:{text:{}}}
        ]},
        {type:"grid", schema:[
          {name:"target", selector:{text:{}}},
          {name:"until", selector:{text:{}}}
        ]},
        {name:"time_zone", selector:{text:{}}},
        {type:"grid", schema:[
          {name:"snow", default:true, selector:{boolean:{}}},
          {name:"show_ticker", default:true, selector:{boolean:{}}}
        ]},
        {name:"atmosphere", default:true, selector:{boolean:{}}}
      ],
      assertConfig(c){ assertObj(c); },
      computeLabel: mkLabel(),
      computeHelper: mkHelper()
    };
  }
  setConfig(c){ this._t=T(c); const tr=TRaw(c); this._tr=tr; this._c = Object.assign({title:tr.hero_title, subtitle:tr.hero_sub, snow:true, show_ticker:true, atmosphere:true}, c||{}); this._prankCountdown=null; this._sleighCache=null; this._demoPhase=null; this._build(); this._applySnow(); }
  setDemoPhase(phase){ const next=phase||null; if(this._demoPhase===next) return; this._demoPhase=next; this._tick(); }
  /* the page-wide snow layer follows the config live (also when the editor changes it on a mounted card) */
  /* HA sets preview=true in the card editor; the picker is detected from the DOM. Neither starts the page-wide snow. */
  set preview(v){ this._preview=!!v; this._applySnow(); }
  get preview(){ return !!this._preview; }
  _applySnow(){ const want=this.isConnected && !!this._c && this._c.snow!==false && !this._preview && !inPicker(this) && !reducedMotion();
    if(want && !this._snow){ Snow.start(); this._snow=true; } else if(!want && this._snow){ Snow.stop(); this._snow=false; } }
  set hass(h){ const prev=this._hass, pc=prev&&prev.config||{}, hc=h&&h.config||{}; this._hass=h; if(!this._c) return;
    if(!prev || pc.time_zone!==hc.time_zone || pc.location_name!==hc.location_name || pc.latitude!==hc.latitude || pc.longitude!==hc.longitude){ this._sleighCache=null; this._tick(); } }
  _sleighPhase(nowMs){
    if(this._demoPhase) return this._demoPhase;
    const c=this._c; if(!c) return "parked";
    const res=sleighPhase(c._sleigh_cfg || c, this._hass, this._tr, nowMs, this._sleighCache);
    this._sleighCache=res.cache;
    return res.phase;
  }
  getCardSize(){ return 4; }
  getGridOptions(){ return {columns:"full", rows:"auto"}; }
  triggerFlurry(){ Snow.flurry(3500); this.dispatchEvent(new CustomEvent("nordpol-sfx",{detail:{type:"flurry"},bubbles:true,composed:true})); }
  applyCountdownPrank(elfName, onCaught){
    const r=this.shadowRoot; if(!r) return false;
    if(!this._built) this._tick();
    const g=id=>r.getElementById(id);
    if(!this._built || !g("d")) return false;
    this._prankCountdown={elf:elfName, onCaught};
    const cd=r.querySelector(".cd"); if(cd) cd.classList.add("elf-sabotage");
    g("d").textContent="999"; if(g("h")) g("h").textContent="99"; if(g("m")) g("m").textContent="99"; if(g("s")) g("s").textContent="99";
    const sl=g("sl");
    if(sl){ sl.textContent=F(this._tr.prank_countdown,{elf:elfName}); sl.classList.add("elf-prank-sl"); }
    return true;
  }
  clearCountdownPrank(){
    if(!this._prankCountdown) return;
    this._prankCountdown=null;
    const r=this.shadowRoot; if(!r) return;
    const cd=r.querySelector(".cd"); if(cd) cd.classList.remove("elf-sabotage");
    const sl=r.getElementById("sl"); if(sl) sl.classList.remove("elf-prank-sl");
    this._tick();
  }
  _build(){
    const r = this.shadowRoot || this.attachShadow({mode:"open"}); r.innerHTML=""; this._built=false;
    css(r, BASE_CSS + `
    /* sizes follow the card's own width (container query units), not the screen width */
    .np{container-type:inline-size}
    .aurora{display:none;position:absolute;top:7px;left:0;right:0;height:42px;pointer-events:none;opacity:.42;
      background:linear-gradient(120deg,rgba(46,204,113,.22),rgba(74,195,255,.28),rgba(255,216,120,.16),rgba(46,204,113,.22));
      background-size:200% 100%;filter:blur(10px);animation:aur 9s ease-in-out infinite alternate}
    @keyframes aur{from{background-position:0% 50%}to{background-position:100% 50%}}
    .np[data-dec="festive"] .aurora,.np[data-dec="eve"] .aurora{display:block}
    .np[data-dec="warm"] .lights i,.np[data-dec="festive"] .lights i,.np[data-dec="eve"] .lights i{filter:brightness(1.18)}
    .np[data-dec="eve"] .lights i{animation-duration:1.05s}
    .hero{padding:26px 16px 22px;text-align:center}
    .t{font-family:${FONT_X};font-size:clamp(28px,11cqi,64px);font-weight:700;color:#ffd878;line-height:1.05;cursor:pointer;
       text-shadow:0 0 18px rgba(255,205,90,.7),0 3px 0 #8d0f19,0 6px 18px rgba(0,0,0,.6)}
    .st{margin-top:4px;color:#d9f3e3;font-size:clamp(11px,3.6cqi,17px);letter-spacing:clamp(1px,.4cqi,2px);text-transform:uppercase;opacity:.9}
    .tick{margin-top:8px;display:inline-flex;align-items:center;gap:6px;max-width:100%;box-sizing:border-box;padding:4px 10px;border-radius:999px;
       background:rgba(255,255,255,.08);border:1px solid rgba(255,214,120,.28);color:#ffeab8;font-size:clamp(10.5px,1.05vw,13px);font-weight:600;
       overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .tick[hidden]{display:none}
    .lbl{margin:18px 0 8px;font-size:clamp(14px,4.4cqi,20px);color:#fff;font-weight:600}
    .cd{display:flex;justify-content:center;gap:clamp(4px,2cqi,16px);flex-wrap:nowrap}
    .cd.elf-sabotage .u{border-color:#ff5a64;box-shadow:inset 0 -3px 0 #ffd878,0 0 14px rgba(255,90,100,.55);animation:sab .35s ease-in-out infinite alternate}
    @keyframes sab{from{transform:rotate(-2deg)}to{transform:rotate(2deg)}}
    .u{flex:0 1 112px;min-width:0;box-sizing:border-box;padding:10px 4px 8px;border-radius:16px;text-align:center;
       background:linear-gradient(180deg,rgba(255,255,255,.14),rgba(255,255,255,.04));border:1px solid rgba(255,214,120,.45);
       box-shadow:inset 0 -3px 0 rgba(214,32,47,.7),0 6px 16px rgba(0,0,0,.35)}
    .v{font-size:clamp(22px,9cqi,64px);font-weight:800;font-variant-numeric:tabular-nums;color:#fff;text-shadow:0 0 14px rgba(255,255,255,.45)}
    .k{font-size:clamp(8px,2.6cqi,13px);text-transform:uppercase;letter-spacing:clamp(.3px,.3cqi,1.5px);color:#ffd878;overflow-wrap:anywhere;line-height:1.2}
    .sl{margin-top:16px;display:inline-flex;align-items:center;gap:10px;padding:8px clamp(10px,3cqi,18px);border-radius:999px;max-width:100%;box-sizing:border-box;cursor:pointer;
       background:rgba(14,110,58,.55);border:1px solid rgba(126,240,168,.55);font-size:clamp(13px,4.2cqi,22px);font-weight:700}
    .sl.elf-prank-sl{background:rgba(179,18,31,.82);border-color:#ffd878;color:#fff8e7}
    .moons{letter-spacing:2px}
    .tree{position:absolute;bottom:-6px;font-size:clamp(40px,9cqi,76px);opacity:.9;filter:drop-shadow(0 0 10px rgba(255,220,120,.5))}
    @container (max-width: 560px){.tree{display:none}}
    .tl{left:6px}.tr{right:6px}
    .lights{position:absolute;top:7px;left:0;right:0;display:flex;justify-content:space-around;pointer-events:none}
    .lights i{width:10px;height:14px;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;margin-top:6px;animation:tw 1.6s infinite alternate}
    .lights i:nth-child(4n+1){background:#ff3b4a;box-shadow:0 0 10px #ff3b4a}
    .lights i:nth-child(4n+2){background:#ffd84a;box-shadow:0 0 10px #ffd84a;animation-delay:.4s}
    .lights i:nth-child(4n+3){background:#3bff8a;box-shadow:0 0 10px #3bff8a;animation-delay:.8s}
    .lights i:nth-child(4n){background:#4ac3ff;box-shadow:0 0 10px #4ac3ff;animation-delay:1.2s}
    @keyframes tw{from{opacity:.35;transform:scale(.85)}to{opacity:1;transform:scale(1.05)}}
    :host(.compact) .hero{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:18px 20px 14px;text-align:left}
    :host(.compact) .hero>div:first-child{min-width:0;flex:1 1 auto}
    :host(.compact) .t{font-size:clamp(26px,3vw,50px)}
    :host(.compact) .st{font-size:clamp(11px,1.15vw,15.5px);letter-spacing:1.1px;line-height:1.25}
    :host(.compact) .tick{margin-top:6px;font-size:clamp(10.5px,1vw,12.5px)}
    :host(.compact) #body{display:flex;flex-direction:column;align-items:center;flex:0 1 auto;min-width:0;text-align:center}
    :host(.compact) .lbl{margin:0 0 6px;font-size:clamp(14px,1.55vw,20px)}
    :host(.compact) .cd{gap:clamp(6px,1vw,14px)}
    :host(.compact) .u{min-width:clamp(60px,6.4vw,98px);padding:8px 5px 6px}
    :host(.compact) .v{font-size:clamp(28px,3.6vw,52px)}
    :host(.compact) .k{font-size:clamp(9px,1.05vw,14px);letter-spacing:1px}
    :host(.compact) .sl{margin-top:8px;padding:6px 14px;font-size:clamp(13px,1.4vw,18.5px);line-height:1.2;text-align:center;max-width:100%;box-sizing:border-box}
    :host(.compact) .tree{display:none}
    @container (max-width: 600px){:host(.compact) .hero{flex-direction:column;text-align:center;gap:10px;padding:18px 14px 14px}
      :host(.compact) .tick{white-space:normal;text-align:center}
      :host(.compact) #body{align-self:stretch} :host(.compact) .u{min-width:0;flex:0 1 98px} :host(.compact) .v{font-size:clamp(22px,9cqi,52px)} :host(.compact) .k{font-size:clamp(8px,2.6cqi,12px)}}
    .party{font-size:clamp(28px,6vw,52px);font-family:${FONT_X};color:#ffd878;margin-top:14px}
    `);
    const lights = Array.from({length:18},()=>"<i></i>").join("");
    r.innerHTML += `<ha-card class="np"><div class="aurora" aria-hidden="true"></div><div class="lights" aria-hidden="true">${lights}</div>
      <div class="hero"><div><div class="t" id="htitle" title="${esc(this._tr.flurry_tip)}">${esc(this._c.title)}</div><div class="st">${esc(this._c.subtitle)}</div><div class="tick" id="tick" hidden></div></div>
      <div id="body"></div></div><div class="tree tl" aria-hidden="true">🎄</div><div class="tree tr" aria-hidden="true">🎁</div></ha-card>`;
    this._body = r.getElementById("body");
    const htitle=r.getElementById("htitle");
    htitle.addEventListener("click",()=>this.triggerFlurry());
    keyAct(htitle, null, ()=>this.triggerFlurry());
    this._activateSl=()=>{
      if(this._prankCountdown){ const fn=this._prankCountdown.onCaught; this.clearCountdownPrank(); fn&&fn(); return; }
      this.triggerFlurry();
    };
    r.getElementById("body").addEventListener("click",e=>{
      const sl=e.target.closest("#sl"); if(!sl) return;
      this._activateSl();
    });
    this._tick();
  }
  _tick(){
    if(!this._c || this._prankCountdown) return;
    const tz=this._c.time_zone||(this._hass&&this._hass.config&&this._hass.config.time_zone), nowMs=Date.now(), now=nowInTz(tz,new Date(nowMs));
    const T=xmasTarget(now,this._c,tz), t=T.wall, L=this._t, TR=this._tr; let ms = T.ms - nowMs;
    const today = new Date(now.getFullYear(),now.getMonth(),now.getDate());
    const xd = new Date(t.getFullYear(),t.getMonth(),t.getDate());
    const nights = Math.round((xd - today)/86400000);   /* nights until the target date (0 on the day) */
    const card=this.shadowRoot && this.shadowRoot.querySelector("ha-card");
    if(card){
      if(this._c.atmosphere!==false){
        const dec = nights<=0 ? "eve" : nights<=7 ? "festive" : nights<=14 ? "warm" : "";
        if(dec) card.setAttribute("data-dec", dec); else card.removeAttribute("data-dec");
      } else card.removeAttribute("data-dec");
    }
    if(this._snow) Snow.setIntensity(nights<=3 ? 1.65 : nights<=10 ? 1.3 : 1.0);
    const tickEl=this.shadowRoot && this.shadowRoot.getElementById("tick");
    if(tickEl){
      if(this._c.show_ticker===false){ tickEl.hidden=true; }
      else {
        const phase = this._sleighPhase(nowMs);
        const arr = phase==="fly" ? TR.ticker_fly
          : phase==="pre" ? TR.ticker_eve
          : (phase==="done" || phase==="after") ? TR.ticker_off
          : nights===0 ? TR.ticker_eve
          : (nights>=1 && nights<=3) ? TR.ticker_final
          : (nights>=4 && nights<=8) ? TR.ticker_late
          : (nights>=9 && nights<=14) ? TR.ticker_mid
          : (nights>=15 && nights<=24) ? TR.ticker_early
          : TR.ticker_off;
        const idx = (Array.isArray(arr) && arr.length) ? (reducedMotion() ? 0 : Math.floor(nowMs/12000)%arr.length) : 0;
        const rawHome = (typeof this._c.home==="string" ? this._c.home : (this._c.home && this._c.home.name)) || (this._hass && this._hass.config && this._hass.config.location_name) || TR.sl_home;
        const txt = (Array.isArray(arr) && arr[idx]) ? F(arr[idx], { home: rawHome }) : "";
        tickEl.textContent = txt;
        tickEl.hidden = !txt;
      }
    }
    if (ms <= 0) {
      this._body.innerHTML = `<div class="party">${L.party}</div><div class="lbl">${L.party_sub}</div>`; this._built=false;
      return;
    }
    const d=Math.floor(ms/86400000), h=Math.floor(ms/3600000)%24, m=Math.floor(ms/60000)%60, s=Math.floor(ms/1000)%60;
    const nightTxt = nights<=0 ? L.n_zero : nights===1 ? L.n_one : F(L.n_many,{n:nights});
    const moons = nights>0 && nights<=10 ? `<span class="moons" title="${F(L.n_title,{n:nights})}">${"🌙".repeat(nights)}</span>` : nights<=0 ? "" : "🌙";
    if(!this._built){
      this._body.innerHTML = `<div class="lbl">${this._c.until?esc(this._c.until):L.until}</div><div class="cd" role="timer" aria-live="off">
        <div class="u"><div class="v" id="d"></div><div class="k">${L.u_d}</div></div>
        <div class="u"><div class="v" id="h"></div><div class="k">${L.u_h}</div></div>
        <div class="u"><div class="v" id="m"></div><div class="k">${L.u_m}</div></div>
        <div class="u"><div class="v" id="s"></div><div class="k">${L.u_s}</div></div></div>
        <div class="sl" id="sl" title="${esc(TR.flurry_tip)}"></div>`; keyAct(this.shadowRoot.getElementById("sl"), null, ()=>this._activateSl&&this._activateSl()); this._built=true; }
    const g=id=>this.shadowRoot.getElementById(id);
    g("d").textContent=d; g("h").textContent=pad(h); g("m").textContent=pad(m); g("s").textContent=pad(s);
    const al=`${d} ${L.u_d}, ${h} ${L.u_h}, ${m} ${L.u_m}`; const cdEl=this.shadowRoot.querySelector(".cd"); if(cdEl && cdEl.getAttribute("aria-label")!==al) cdEl.setAttribute("aria-label",al);
    g("sl").innerHTML = `${moons} <span>${nightTxt}</span>`;
  }
  connectedCallback(){ clearInterval(this._iv); this._iv=setInterval(()=>this._tick(),1000); this._applySnow(); }
  disconnectedCallback(){ clearInterval(this._iv); this._applySnow(); }
}

/* ---------- SURVEILLANCE CAM WALL ---------- */
const DEFAULT_CAMS = [{label:"CAM 01 – REINDEER PADDOCK"},{label:"CAM 02 – TOY WORKSHOP"},{label:"CAM 03 – MAILROOM"},{label:"CAM 04 – BAKERY"}];
class NordpolCams extends HTMLElement {
  static getStubConfig(){ return {cams:DEFAULT_CAMS.map(x=>Object.assign({},x))}; }
  static getConfigForm(){
    return {
      schema:[
        {type:"grid", schema:[
          {name:"language", selector:{select:{mode:"dropdown", options:LANG_OPTS}}},
          {name:"title", selector:{text:{}}}
        ]},
        {name:"view", default:"grid", selector:{select:{mode:"dropdown", options:VIEW_OPTS}}},
        {name:"letter_store", selector:{entity:{filter:{domain:"todo"}}}},
        {type:"grid", schema:[
          {name:"overlay", default:"minimal", selector:{select:{mode:"dropdown", options:OV_OPTS}}},
          {name:"cctv_style", default:"color", selector:{select:{mode:"dropdown", options:CCTV_OPTS}}}
        ]},
        {type:"grid", schema:[
          {name:"date_format", selector:{text:{}}},
          {name:"time_zone", selector:{text:{}}}
        ]},
        {name:"footer", selector:{text:{}}},
        {name:"glitch", default:true, selector:{boolean:{}}}
      ],
      assertConfig(c){ assertObj(c); if(c.cams!==undefined && !Array.isArray(c.cams)) throw new Error("cams must be a list"); },
      computeLabel: mkLabel(),
      computeHelper: mkHelper()
    };
  }
  _savedView(){ try{ const v=localStorage.getItem("nordpol-cam-view"); return (v==="cycle"||v==="grid")?v:null; }catch(e){ return null; } }
  _isCycle(){ return this._mode==="cycle" && (this._c?.cams?.length||0) > 1; }
  _mailroomIdx(){
    const cams=this._c?.cams||[]; if(!cams.length) return 0;
    const mi=Number(this._c.mailroom_index);
    if(Number.isInteger(mi) && mi>=0 && mi<cams.length) return mi;
    const found=cams.findIndex(c=>c && /mail|post|brev|brief|correo|posti|poczt|posta|dopis|levél/i.test(String(c.label||"")));
    return found>=0 ? found : (cams.length>=3 ? 2 : 0);
  }
  setConfig(c){
    this._t=T(c); this._tr=TRaw(c);
    this._c = Object.assign({title:this._tr.cam_title, cams:DEFAULT_CAMS, lost_label:this._tr.cam_lost_label, glitch:true, letter_store:null, flight_cams:true}, c||{});
    this._blob={};
    this._mode = (c && (c.view==="cycle" || c.view==="grid")) ? c.view : (this._savedView() || "grid");
    this._cycIdx=0; this._cycSlot=0; this._cycPreloaded=-1;
    this._sleighCache=null; this._demoPhase=null; this._sleighOpen=false; this._cycWasFlight=false;
    this._closeSleighCam(true);
    this._clearLetter(true);
    clearTimeout(this._blipT); this._blipT=null;
    this._build();
  }
  setDemoPhase(phase){ const next=phase||null; if(this._demoPhase===next) return; this._demoPhase=next; this._update(true); }
  _sleighPhase(nowMs=Date.now()){
    const sc=(this._c&&this._c._sleigh_cfg)||this._c||{};
    const res=sleighPhase(sc, this._hass, this._tr, nowMs, this._sleighCache);
    this._sleighCache=res.cache;
    return res.phase;
  }
  _isFlight(nowMs=Date.now()){
    if(!this._c || this._c.flight_cams===false) return false;
    if(this._demoPhase) return this._demoPhase==="fly";
    return this._sleighPhase(nowMs)==="fly";
  }
  _cycleItems(){
    const cams=this._c?.cams||[];
    return this._isFlight() ? [{label:this._tr.cam_sleigh_label,_sleigh:true},...cams] : cams;
  }
  set hass(h){ const prev=this._hass, pc=prev&&prev.config||{}, hc=h&&h.config||{}; this._hass=h; if(!this._c) return;
    if(!prev || pc.time_zone!==hc.time_zone || pc.location_name!==hc.location_name || pc.latitude!==hc.latitude || pc.longitude!==hc.longitude){ this._sleighCache=null; this._clock(); this._update(true); } }
  getCardSize(){ return 6; }
  getGridOptions(){ return {columns:"full", rows:"auto"}; }
  _build(){
    this.clearCamPrank();
    this._closeSleighCam(true);
    this._clearLetter(true);
    this._closeFull(false);
    this._closeLetterModal(false);
    this._pauseVideos();
    clearTimeout(this._blipT); this._blipT=null;
    if(this._glitchTs){ this._glitchTs.forEach(id=>clearTimeout(id)); this._glitchTs.clear(); }
    const r = this.shadowRoot || this.attachShadow({mode:"open"}); r.innerHTML="";
    css(r, BASE_CSS + `
    .np{container-type:inline-size}
    .hd{flex-wrap:wrap;gap:6px 8px}
    .hdt{min-width:0;overflow-wrap:anywhere}
    .hdctl{display:inline-flex;align-items:center;gap:5px;flex-shrink:0}
    .hdb{appearance:none;font:700 12px/1 system-ui,sans-serif;color:#fff8e7;background:rgba(255,255,255,.1);
       border:1px solid rgba(255,214,120,.45);border-radius:999px;padding:5px 9px;min-height:32px;min-width:32px;cursor:pointer;
       display:inline-flex;align-items:center;justify-content:center;gap:4px;white-space:nowrap;transition:background .15s,border-color .15s}
    .hdb:hover{background:rgba(255,255,255,.18);border-color:#ffd878}
    .hdb[hidden]{display:none}
    .hdb.on{background:rgba(214,32,47,.48);border-color:#ffd878}
    .hdb.sleigh-btn{background:linear-gradient(180deg,rgba(214,32,47,.62),rgba(141,15,25,.72));border-color:rgba(255,216,120,.78)}
    .hdb.sleigh-btn.on{background:linear-gradient(180deg,#d6202f,#8d0f19);border-color:#ffd878;box-shadow:0 0 12px rgba(255,216,120,.45)}
    @container (max-width: 480px){.hd{font-size:clamp(18px,6.2cqi,24px);padding:14px 12px 6px}.hd small{margin-left:0;flex-basis:100%;white-space:normal}}
    .grid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}
    .grid.one{grid-template-columns:1fr}
    .grid.cycwrap{position:relative;container-type:inline-size}
    .grid.ltr-hidden{display:none}
    .ltr-wrap,.sleigh-wrap{width:100%}
    .tile{position:relative;aspect-ratio:16/9;container-type:inline-size;border-radius:10px;overflow:hidden;background:#000;cursor:pointer;
       border:2px solid #1d2a1d;box-shadow:inset 0 0 0 1px rgba(255,255,255,.08),0 4px 14px rgba(0,0,0,.6)}
    .tile video,.tile canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:grayscale(1) contrast(1.15) brightness(.95)}
    .tile canvas{image-rendering:pixelated}
    .cycstage video{opacity:0;z-index:0;pointer-events:none;transition:opacity .2s ease}
    .cycstage video.active{opacity:1;z-index:1;pointer-events:auto}
    .scan{position:absolute;inset:0;z-index:2;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.28) 0 1px,transparent 1px 3px);
       box-shadow:inset 0 0 40px rgba(0,0,0,.85);mix-blend-mode:multiply}
    .ov{position:absolute;inset:0;z-index:3;pointer-events:none;font-family:"Courier New",ui-monospace,monospace;color:#f2f2f2;
       text-shadow:0 0 3px #000,0 0 6px #000;font-size:clamp(8.5px,3.9cqi,15.5px);font-weight:700}
    .rec{position:absolute;top:6px;left:8px;display:flex;align-items:center;gap:5px}
    .dot{width:.72em;height:.72em;border-radius:50%;background:#ff2230;box-shadow:0 0 8px #ff2230;animation:bl 1s steps(1) infinite}
    @keyframes bl{50%{opacity:0}}
    .clk{position:absolute;top:6px;right:8px}
    .lab{position:absolute;bottom:6px;left:8px;right:26px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .cycstage .lab{right:180px}
    .exp{position:absolute;bottom:6px;right:8px;opacity:0;transition:opacity .18s ease;font-size:1.05em;line-height:1}
    @container (max-width: 220px){.exp{display:none}.lab{right:8px}}
    @media (hover: hover){.tile[data-i]:hover{border-color:#ffd878;box-shadow:0 0 0 1px rgba(255,216,120,.5),0 6px 18px rgba(0,0,0,.7)}.tile[data-i]:hover .exp{opacity:.9}}
    .cycdots{position:absolute;bottom:4px;right:28px;z-index:4;display:flex;align-items:center;gap:4px;padding:2px 4px;border-radius:999px;
       background:rgba(5,11,31,.62);border:1px solid rgba(255,214,120,.36)}
    .cdot{appearance:none;width:32px;height:32px;padding:0;border-radius:50%;border:1px solid rgba(255,248,231,.55);background:rgba(255,255,255,.16);
       color:#fff8e7;font:700 11px/1 system-ui,sans-serif;cursor:pointer;display:grid;place-items:center;transition:transform .15s,background .15s,border-color .15s}
    .cdot.on{background:#ffd878;color:#081026;border-color:#fff8e7;transform:scale(1.06)}
    @container (max-width: 420px){.cycstage .lab{right:26px}.cycdots{bottom:26px;right:8px}}
    .buf{display:none;position:absolute;inset:0;z-index:2;align-items:center;justify-content:center;pointer-events:none;font-size:clamp(11px,3.2cqi,14px);font-weight:700;color:#cfe8d8;
       background:radial-gradient(circle at 50% 50%,rgba(20,38,78,.72),rgba(5,11,31,.88))}
    .buf span{padding:4px 10px;border-radius:999px;background:rgba(0,0,0,.45);border:1px solid rgba(255,214,120,.3)}
    .tile[data-kind=file]:not(.ready) .buf{display:flex}
    .lost{position:absolute;inset:0;z-index:2;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:4px;
       font-family:"Courier New",monospace;font-weight:700;color:#fff;text-shadow:0 0 6px #000;font-size:clamp(9px,8cqi,18px);letter-spacing:clamp(.5px,.6cqi,2px)}
    .lost span{background:rgba(0,0,0,.6);padding:3px 8px;border-radius:4px}
    .gl{display:none}.tile.glitch .gl{display:flex}.tile.glitch video{filter:grayscale(1) blur(2px) contrast(2)}
    .tile[data-kind=none] .gl{display:flex}.tile[data-kind=none] video{display:none}
    .tile[data-kind=preview] canvas.gl{display:block;opacity:.3}.tile[data-kind=preview] video{display:none}
    .lost .rs{display:none;font-size:.7em}.tile[data-kind=none] .lost .rs,.lostT .lost .rs{display:inline}
    .tile.blip canvas.gl{display:block;z-index:2;opacity:.22;mix-blend-mode:screen}
    .tile.blip video{filter:contrast(1.15) brightness(1.08)}
    .tile.mail-hi{border-color:#ffd878;box-shadow:0 0 0 2px #ffd878,0 0 22px rgba(255,216,120,.8);animation:mhi .45s ease-in-out infinite alternate}
    .tile.mail-hi::after{content:attr(data-ping);position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);z-index:5;padding:5px 10px;border-radius:999px;
       background:rgba(179,18,31,.92);border:1.5px solid #ffd878;color:#fff8e7;font:800 clamp(9.5px,3cqi,13.5px) system-ui,sans-serif;max-width:90%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;box-shadow:0 4px 16px rgba(0,0,0,.7);pointer-events:none}
    @keyframes mhi{from{box-shadow:0 0 0 2px #ffd878,0 0 12px rgba(255,216,120,.5)}to{box-shadow:0 0 0 3px #ff5a64,0 0 28px rgba(255,216,120,.95)}}
    .letter-stage{border-color:#ffd878;box-shadow:0 0 0 1px rgba(255,216,120,.65),0 8px 26px rgba(0,0,0,.75);cursor:default}
    .sleigh-stage{border-color:#ffd878;box-shadow:0 0 0 1px rgba(255,216,120,.65),0 8px 26px rgba(0,0,0,.75);cursor:pointer}
    .ltr-banner{position:absolute;top:24px;left:8px;z-index:4;padding:4px 10px;border-radius:999px;background:rgba(179,18,31,.88);border:1px solid rgba(255,216,120,.7);
       color:#fff8e7;font:800 clamp(9px,2.4cqi,12.5px) system-ui,sans-serif;letter-spacing:.3px;box-shadow:0 2px 10px rgba(0,0,0,.6);max-width:65%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none}
    .np:not(.cctv) .ltr-banner{top:8px}
    .ltr-back{position:absolute;top:24px;right:8px;z-index:6;appearance:none;border:1px solid rgba(255,216,120,.65);border-radius:999px;padding:4px 9px;
       background:rgba(8,16,38,.82);color:#fff8e7;font:700 clamp(10px,2.2cqi,12px) system-ui,sans-serif;cursor:pointer}
    .np:not(.cctv) .ltr-back{top:8px}
    .ltr-back:hover{background:#8d0f19;border-color:#ffd878}
    .ltr-status{position:absolute;bottom:24px;left:50%;transform:translateX(-50%);z-index:4;padding:4px 12px;border-radius:999px;background:rgba(8,16,38,.78);
       border:1px solid rgba(255,216,120,.4);color:#ffd878;font:700 clamp(10px,2.5cqi,13px) system-ui,sans-serif;white-space:nowrap;max-width:90%;overflow:hidden;text-overflow:ellipsis;pointer-events:none;transition:opacity .35s ease}
    .ltr-status.hide{opacity:0}
    .ltr-paper{position:absolute;left:var(--lx,52%);top:var(--ly,83%);width:var(--lw,36%);max-width:90%;z-index:5;padding:clamp(6px,1.8cqi,12px) clamp(8px,2.2cqi,16px);
       box-sizing:border-box;border-radius:6px;background:linear-gradient(155deg,rgba(255,247,226,.95),rgba(242,224,185,.93));color:#3a210f;
       border:1px solid rgba(139,94,43,.45);box-shadow:0 12px 32px rgba(0,0,0,.62),0 0 22px rgba(255,222,150,.35),inset 0 0 18px rgba(186,141,78,.22);
       transform:translate(-50%,-50%) perspective(700px) rotateX(var(--ltilt,19deg)) rotate(var(--lrot,-0.4deg)) scale(.84);
       opacity:0;pointer-events:none;transition:opacity .55s ease,transform .55s cubic-bezier(.2,.8,.2,1);font-family:${FONT_X};text-align:left}
    .ltr-paper.show{opacity:1;transform:translate(-50%,-50%) perspective(700px) rotateX(var(--ltilt,19deg)) rotate(var(--lrot,-0.4deg)) scale(1)}
    .ltr-dear{font-size:clamp(10px,2.3cqi,15px);font-weight:700;color:#7a1010;margin-bottom:2px}
    .ltr-body{font-weight:700;line-height:1.25;overflow-wrap:anywhere;white-space:pre-wrap;max-height:24cqh;overflow:hidden}
    .ltr-from{margin-top:4px;text-align:right;font-size:clamp(10px,2.2cqi,14px);font-weight:700;color:#5a3316}
    .ltr-stamp{position:absolute;right:10px;bottom:8px;padding:2px 7px;border:1.5px solid #b3121f;border-radius:4px;color:#b3121f;
       font:800 clamp(7.5px,1.7cqi,10.5px) "Courier New",monospace;letter-spacing:.5px;transform:rotate(-8deg) scale(1.3);opacity:0;
       transition:opacity .25s ease,transform .25s cubic-bezier(.2,1.4,.4,1);background:rgba(255,247,226,.85)}
    .ltr-stamp.show{opacity:.92;transform:rotate(-8deg) scale(1)}
    :host(.fill){height:100%}
    :host(.fill) ha-card{height:100%;display:flex;flex-direction:column;box-sizing:border-box}
    :host(.fill) .bd{flex:1;min-height:0;display:flex;flex-direction:column;padding:4px 14px 10px}
    :host(.fill) .wrap{flex:1;min-height:0;container-type:size;display:flex;align-items:center;justify-content:center}
    :host(.fill) .grid{--tw:min(calc((100cqw - 10px)/2),calc((100cqh - 10px)/2*16/9));grid-template-columns:repeat(2,var(--tw));gap:10px}
    :host(.fill) .grid.one{--tw:min(100cqw,calc(100cqh*16/9));grid-template-columns:var(--tw)}
    :host(.fill) .tile{aspect-ratio:16/9;width:var(--tw)}
    :host(.fill) .hd{font-size:clamp(18px,2.2vw,28px);padding:14px 16px 6px;gap:8px;flex-wrap:nowrap;white-space:nowrap}
    :host(.fill) .hdt{overflow:hidden;text-overflow:ellipsis;flex-shrink:1}
    :host(.fill) .hd small{font-size:clamp(11px,1.05vw,14.5px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;flex-shrink:1}
    @media (max-width: 560px){:host(.fill) .hd{white-space:normal;flex-wrap:wrap}:host(.fill) .hdt{overflow:visible}:host(.fill) .hd small{white-space:normal;flex-basis:100%;margin-left:0}}
    .mini{display:none;position:absolute;bottom:7px;right:9px;z-index:3;width:6px;height:6px;border-radius:50%;background:#ff2230;opacity:.7;box-shadow:0 0 4px #ff2230;animation:bl 1.4s steps(1) infinite;pointer-events:none}
    .tile[data-kind=file] video{filter:none;object-fit:contain}
    .np:not(.cctv) .tile[data-kind=file] .scan,.np:not(.cctv) .tile[data-kind=file] .ov{display:none}
    .np:not(.cctv) .tile[data-kind=file] .mini{display:block}
    /* live CCTV look on top of real clips (overlay:true, the default). cctv_style: color | mono */
    .np.cctv .tile[data-kind=file] video{object-fit:cover;filter:saturate(.6) contrast(1.08) brightness(.96)}
    .np.cctv.st-mono .tile[data-kind=file] video{filter:grayscale(1) contrast(1.15) brightness(.95)}
    .np.cctv .tile[data-kind=file] .scan{opacity:.7}
    .np.min .tile[data-kind=file] video{object-fit:cover;filter:none}
    .np.min .tile[data-kind=file] .scan{display:none}
    .tile[data-kind=file]{border-color:#2a3550}
    .tile.elf-flipped video{transform:rotate(180deg);transition:transform .4s ease}
    .elf-splat{position:absolute;inset:0;z-index:6;appearance:none;border:0;background:radial-gradient(circle at 50% 48%,rgba(255,255,255,.94) 0 30%,rgba(235,246,255,.86) 32% 48%,rgba(210,235,255,.45) 52% 66%,transparent 72%);
      cursor:pointer;padding:0;display:grid;place-items:center;transition:opacity .2s ease,transform .2s ease}
    .elf-splat svg{width:76%;height:76%;filter:drop-shadow(0 4px 12px rgba(0,0,0,.45))}
    .elf-tape{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-5deg);z-index:6;appearance:none;border:2px solid #ffd878;border-radius:10px;
      padding:6px 12px;background:repeating-linear-gradient(135deg,#d6202f 0 10px,#a50e1c 10px 20px);color:#fff8e7;font:800 clamp(10px,2.8cqi,13px) system-ui,sans-serif;
      box-shadow:0 6px 18px rgba(0,0,0,.75);cursor:pointer;max-width:88%;text-align:center}
    .elf-peek-wrap{position:absolute;inset:0;z-index:6;appearance:none;border:0;background:transparent;padding:0;cursor:pointer;overflow:hidden}
    .elf-peek-wrap video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:none}
    .elf-fog{position:absolute;inset:0;background:radial-gradient(ellipse 68% 58% at 50% 56%,rgba(232,244,255,.68),rgba(200,224,248,.22) 56%,transparent 78%);backdrop-filter:blur(2px);pointer-events:none}
    .elf-peek-svg{position:absolute;left:50%;bottom:-6%;width:48%;max-width:190px;transform:translateX(-50%);animation:peekup .55s cubic-bezier(.2,1.2,.4,1) both;pointer-events:none;filter:drop-shadow(0 6px 14px rgba(0,0,0,.7))}
    @keyframes peekup{from{transform:translate(-50%,85%)}to{transform:translate(-50%,0)}}
    .foot{margin-top:6px;font-size:clamp(11.5px,1vw,14px);color:#cfe8d8;opacity:.88;text-align:center}
    `);
    const cams = this._c.cams || []; const L=this._t; const isCyc=this._isCycle();
    if(this._cycIdx >= cams.length) this._cycIdx=0;
    const ctrls = `<span class="hdctl">${
      !isCyc ? `<button type="button" class="hdb sleigh-btn" id="sleighbtn" hidden aria-pressed="false" title="${esc(this._tr.cam_sleigh_btn)}" aria-label="${esc(this._tr.cam_sleigh_btn)}">🛷 ${esc(this._tr.cam_sleigh_btn)}</button>` : ""
    }${
      this._c.letter!==false ? `<button type="button" class="hdb" id="ltrbtn" title="${esc(this._tr.cam_letter_btn)}" aria-label="${esc(this._tr.cam_letter_btn)}">📮</button>` : ""
    }${
      cams.length>1 ? `<button type="button" class="hdb${isCyc?" on":""}" id="viewbtn" aria-pressed="${isCyc?"true":"false"}" title="${esc(isCyc?this._tr.cam_view_grid:this._tr.cam_view_cycle)}" aria-label="${esc(isCyc?this._tr.cam_view_grid:this._tr.cam_view_cycle)}">${isCyc?"⊞ 4":"▢ 1"}</button>` : ""
    }</span>`;
    let bodyHtml="";
    if(isCyc){
      this._cycWasFlight=this._isFlight();
      const items=this._cycleItems();
      if(this._cycIdx>=items.length) this._cycIdx=0;
      const idx=this._cycIdx; const cur=items[idx]||{};
      const dotLbl=(it,i)=>it&&it._sleigh?"🛷":String(this._cycWasFlight?i:i+1);
      const dots=items.map((c,i)=>`<button type="button" class="cdot${i===idx?" on":""}" data-ci="${i}" aria-label="${esc(c.label||("CAM "+(i+1)))}" aria-current="${i===idx?"true":"false"}">${dotLbl(c,i)}</button>`).join("");
      bodyHtml=`<div class="grid one cycwrap"><div class="tile cycstage" data-i="${idx}">
        <video class="va active" muted playsinline autoplay preload="auto"></video>
        <video class="vb" muted playsinline preload="auto"></video>
        <div class="buf"><span>📡 ${L.cam_conn}</span></div>
        <canvas class="gl" width="96" height="72"></canvas><div class="lost gl"><span>${L.cam_lost}</span><span class="rs">${L.cam_restore}</span></div>
        <div class="scan"></div><div class="ov"><div class="rec"><i class="dot"></i>REC</div><div class="clk"></div><div class="lab">${esc(cur.label||("CAM "+(idx+1)))}</div><span class="exp" aria-hidden="true">⛶</span></div><i class="mini"></i>
        </div><div class="cycdots" role="group" aria-label="${esc(this._tr.cam_view_cycle)}">${dots}</div></div>`;
    } else {
      const tiles = cams.map((c,i)=>`<div class="tile" data-i="${i}"><video muted playsinline loop autoplay preload="auto"></video>
        <div class="buf"><span>📡 ${L.cam_conn}</span></div>
        <canvas class="gl" width="96" height="72"></canvas><div class="lost gl"><span>${L.cam_lost}</span><span class="rs">${L.cam_restore}</span></div>
        <div class="scan"></div><div class="ov"><div class="rec"><i class="dot"></i>REC</div><div class="clk"></div><div class="lab">${esc(c.label||("CAM "+(i+1)))}</div><span class="exp" aria-hidden="true">⛶</span></div><i class="mini"></i></div>`).join("");
      const lost = `<div class="tile lostT"><canvas width="96" height="72" style="display:block"></canvas><div class="lost"><span>${L.cam_lost}</span><span class="rs">${L.cam_restore}</span></div>
        <div class="scan"></div><div class="ov"><div class="rec"><i class="dot"></i>REC</div><div class="clk"></div><div class="lab">${esc(this._c.lost_label)}</div></div></div>`;
      const showLost = cams.length > 1 && cams.length % 2 === 1 && this._c.fill_lost !== false;
      bodyHtml=`<div class="grid${cams.length===1?" one":""}">${tiles}${showLost?lost:""}</div>`;
    }
    const ov=this._ov(); r.innerHTML += `<ha-card class="np ${ov!==false?"cctv":""} ${ov==="minimal"?"min":"st-"+esc(this._c.cctv_style||"color")}"><div class="hd"><span class="hdt">${esc(this._c.title)}</span>${ctrls}<small>${L.cam_live} · <span class="per"></span> · ${L.cam_tap}</small></div>
      <div class="bd"><div class="wrap">${bodyHtml}</div>
      <div class="foot">${this._c.footer!=null?esc(this._c.footer):L.cam_foot}</div></div></ha-card>`;
    const vb=r.getElementById("viewbtn");
    if(vb) vb.addEventListener("click",()=>{
      const refoc=this.shadowRoot && this.shadowRoot.activeElement && this.shadowRoot.activeElement.id==="viewbtn";
      this._mode = this._isCycle() ? "grid" : "cycle";
      try{ localStorage.setItem("nordpol-cam-view", this._mode); }catch(e){}
      this.dispatchEvent(new CustomEvent("nordpol-cam-view",{detail:{view:this._mode},bubbles:true,composed:true}));
      this.dispatchEvent(new CustomEvent("nordpol-sfx",{detail:{type:"toggle"},bubbles:true,composed:true}));
      this._cycIdx=0; this._cycSlot=0; this._cycPreloaded=-1;
      this._build(); this._clock();
      if(refoc){ const nb=this.shadowRoot&&this.shadowRoot.getElementById("viewbtn"); nb&&nb.focus(); }
    });
    const sb=r.getElementById("sleighbtn");
    if(sb) sb.addEventListener("click",()=>{
      if(this._sleighOpen) this._closeSleighCam(); else this._openSleighCam();
      this.dispatchEvent(new CustomEvent("nordpol-sfx",{detail:{type:"toggle"},bubbles:true,composed:true}));
    });
    const lb=r.getElementById("ltrbtn");
    if(lb) lb.addEventListener("click",()=>{
      const ev=new CustomEvent("nordpol-letter-open",{bubbles:true,composed:true,cancelable:true});
      this.dispatchEvent(ev);
      if(!ev.defaultPrevented) this._openLetterModal();
    });
    if(isCyc){
      this._cycSlot=0; this._cycPreloaded=-1;
      const stage=r.querySelector(".cycstage");
      this._cycVids=[stage.querySelector("video.va"), stage.querySelector("video.vb")];
      this._vids=[this._cycVids[0]];
      this._cycVids.forEach((v,slot)=>{ v.muted=true; v.defaultMuted=true;
        const onReady=()=>{ if(slot===this._cycSlot){ stage.classList.add("ready"); if(v.duration>0 && v.duration<=12) this._preloadCycle((this._cycIdx+1)%this._cycleItems().length); } };
        v.addEventListener("loadeddata",onReady);
        v.addEventListener("playing",onReady);
        v.addEventListener("timeupdate",()=>{ if(slot===this._cycSlot && !this._ltr && v.duration>4 && v.currentTime>=v.duration-Math.min(6,Math.max(3,v.duration*0.35))) this._preloadCycle((this._cycIdx+1)%this._cycleItems().length); });
        v.addEventListener("ended",()=>{ if(slot===this._cycSlot && !this._ltr) this._advanceCycle(); });
        v.addEventListener("error",()=>{ if(v.dataset.kind==="file" && v.dataset.url){ this._exists[v.dataset.url]={ok:false,t:Date.now()};
          if(slot===this._cycSlot) this._loadCycleSlot(slot, this._cycIdx, this._period(), true);
          else if(this._cycPreloaded>=0) this._loadCycleSlot(slot, this._cycPreloaded, this._period(), false); } });
      });
      r.querySelectorAll(".cdot").forEach(btn=>btn.addEventListener("click",e=>{ e.stopPropagation(); this._jumpCycle(+btn.dataset.ci); }));
      const cycLbl=()=>{ const it=this._cycleItems()[this._cycIdx]; return (it&&it.label)||`Cam ${this._cycIdx+1}`; };
      stage.addEventListener("click",()=>this._full(this._cycIdx));
      keyAct(stage, cycLbl(), ()=>this._full(this._cycIdx));
    } else {
      this._cycVids=null;
      this._vids=[...r.querySelectorAll("video")];
      this._vids.forEach((v,i)=>{ v.muted=true; v.defaultMuted=true;
        const markReady=()=>{ const tl=v.closest(".tile"); tl&&tl.classList.add("ready"); };
        v.addEventListener("loadeddata",markReady);
        v.addEventListener("playing",markReady);
        v.addEventListener("error",()=>{ if(v.dataset.kind==="file"){ this._exists[v.dataset.url]={ok:false,t:Date.now()}; this._update(true); } }); });
      r.querySelectorAll(".tile[data-i]").forEach(t=>{ t.addEventListener("click",()=>this._full(+t.dataset.i));
        const cc=(this._c.cams||[])[+t.dataset.i]||{}; keyAct(t, cc.label||`Cam ${+t.dataset.i+1}`, ()=>this._full(+t.dataset.i)); });
    }
    this._exists = this._exists || {};
    this._update(true);
    this._canv=[...r.querySelectorAll("canvas")];
  }
  /* overlay: "minimal" (default: REC, clock, label only) | true/"cctv" (+ scanlines, vignette, muted colours) | false/"off" */
  _ov(){ const o=this._c.overlay; if(o===false||o==="false"||o==="off") return false; if(o===true||o==="true"||o==="cctv") return true; return "minimal"; }
  _now(){ if(!this._c) return new Date(); return nowInTz(this._c.time_zone||(this._hass&&this._hass.config&&this._hass.config.time_zone)); }
  _periods(){ const raw=(Array.isArray(this._c&&this._c.periods)&&this._c.periods.length)?this._c.periods:CAM_PERIODS;
    return raw.map(p=>{const [h,m]=String(p.from).split(":").map(Number); return {name:p.name,min:(Number.isFinite(h)?h:0)*60+(Number.isFinite(m)?m:0)};}).sort((a,b)=>a.min-b.min); }
  _timePeriod(now=this._now()){ const P=this._periods(); const m=now.getHours()*60+now.getMinutes(); let cur=P[P.length-1];
    for(const p of P) if(m>=p.min) cur=p; return cur.name; }
  _period(now=this._now()){ return this._isFlight()?"flight":this._timePeriod(now); }
  _fallback(i){ const c=this._c.cams[i]; if(!c||!c.src) return ""; if(!this._blob) this._blob={}; if(this._blob[i]) return this._blob[i];
    if(!c.src.startsWith("data:")) return c.src; try{ return (this._blob[i]=dataToBlobUrl(c.src)); }catch(e){ return ""; } }
  _setVidNone(v, tile){ if(!v) return; if(v.dataset.kind!=="none"){ v.removeAttribute("src"); v.dataset.src=""; v.dataset.kind="none"; v.dataset.url=""; v.load&&v.load(); }
    if(tile) tile.dataset.kind="none"; }
  _setNone(i){ const v=this._vids&&this._vids[i]; this._setVidNone(v, v&&v.closest(".tile")); }
  _fileUrl(i,per,pref){ const c=this._c.cams[i]; const dir=(this._c.file_dir||CAM_FILE_DIR).replace(/\/$/,"");
    const base=pref?`${dir}/${pref}${i+1}`:(c.file||`${dir}/cam${i+1}`); return `${base}_${per}.mp4?v=${VER}`; }
  /* Local clips are only looked for when you opt in (prefer_files: true, file_dir, cams[].file or remote: false), so the
     default hosted-clip setup makes no /local requests and no 404s in the console. */
  _localOn(){ const c=this._c; if(c.prefer_files===false) return false;
    return c.prefer_files===true || !!c.file_dir || c.remote===false || (c.cams||[]).some(x=>x&&x.file); }
  _abortProbes(){ if(this._probeCtrs){ for(const ac of this._probeCtrs){ try{ ac.abort(); }catch(e){} } this._probeCtrs.clear(); } this._inflight={}; }
  async _probe(url){ const e=this._exists[url]; if(e && Date.now()-e.t < CAM_RECHECK_MIN*60000) return e.ok;
    const fl=this._inflight=this._inflight||{}; if(fl[url]) return fl[url];      /* never probe the same URL twice at once */
    const ac=typeof AbortController==="function"?new AbortController():null;
    if(ac){ this._probeCtrs=this._probeCtrs||new Set(); this._probeCtrs.add(ac); }
    const p=(async()=>{ let ok=false, aborted=false;
      try{ const r=await fetch(url, ac?{method:"HEAD",cache:"no-store",signal:ac.signal}:{method:"HEAD",cache:"no-store"});
        ok=r.ok && /^video\//i.test(r.headers.get("content-type")||""); }
      catch(err){ if(ac && ac.signal.aborted) aborted=true; ok=false; }
      finally{ if(ac && this._probeCtrs) this._probeCtrs.delete(ac); if(this._inflight && this._inflight[url]===p) delete this._inflight[url]; }
      if(!aborted) this._exists[url]={ok,t:Date.now()};
      return ok; })();
    return fl[url]=p; }
  _setVidSrc(v,src,kind,url,play,tile){ if(!v||!src) return;
    if(v.dataset.src!==src){ v.dataset.src=src; v.dataset.kind=kind; v.dataset.url=url||""; v.src=src; }
    if(play){ const p=v.play&&v.play(); p&&p.catch&&p.catch(()=>{}); }
    if(tile){ tile.dataset.kind=kind; if(kind==="file"&&v.readyState<2) tile.classList.remove("ready"); else tile.classList.add("ready"); } }
  _setSrc(i,src,kind,url){ const v=this._vids&&this._vids[i]; if(!v) return; this._setVidSrc(v,src,kind,url,true,v.closest(".tile")); }
  async _resolveSleighSrc(){
    if(this._c && this._c.sleigh_clip) return {src:this._c.sleigh_clip,kind:"file",url:this._c.sleigh_clip};
    if(this._localOn()){
      const dir=(this._c.file_dir||CAM_FILE_DIR).replace(/\/$/,"");
      const lurl=`${dir}/cam_sleigh_flight.mp4?v=${VER}`;
      if(await this._probe(lurl)) return {src:lurl,kind:"file",url:lurl};
    }
    if(this._c.remote!==false){
      const rdir=(this._c.remote_dir||CAM_REMOTE_DIR).replace(/\/$/,"");
      const rurl=`${rdir}/cam_sleigh_flight.mp4?v=${VER}`;
      const rc=this._exists[rurl];
      if(!rc || rc.ok || Date.now()-rc.t >= CAM_RECHECK_MIN*60000) return {src:rurl,kind:"file",url:rurl};
    }
    return {src:"",kind:"none",url:""};
  }
  async _resolveCamSrc(i,per,preferCycle){
    const tod=this._timePeriod();
    const allTod=this._periods().map(p=>p.name);
    const order=per==="flight"?["flight",tod,...allTod.filter(n=>n!==tod)]:[per,...allTod.filter(n=>n!==per)];
    const pref=this._c.cycle_prefix||"cycle";
    if(this._localOn()){
      if(preferCycle && !this._c.cams[i]?.file){
        for(const n of order){ if(n==="flight") continue; const u=this._fileUrl(i,n,pref); if(await this._probe(u)) return {src:u,kind:"file",url:u}; }
      }
      for(const n of order){ const u=this._fileUrl(i,n); if(await this._probe(u)) return {src:u,kind:"file",url:u}; }
    }
    const fb=this._fallback(i); if(fb) return {src:fb,kind:"embed",url:""};
    if(this._c.remote!==false && !this._c.cams[i]?.file){
      const rdir=(this._c.remote_dir||CAM_REMOTE_DIR).replace(/\/$/,"");
      const notFailed=u=>{ const c=this._exists[u]; return !c || c.ok || Date.now()-c.t >= CAM_RECHECK_MIN*60000; };
      if(per==="flight"){
        const furl=`${rdir}/cam${i+1}_flight.mp4?v=${VER}`;
        if(notFailed(furl)) return {src:furl,kind:"file",url:furl};
      }
      const pUse=per==="flight"?tod:per;
      if(preferCycle){
        const curl=`${rdir}/${pref}${i+1}_${pUse}.mp4?v=${VER}`;
        if(notFailed(curl)) return {src:curl,kind:"file",url:curl};
      }
      const rurl=`${rdir}/cam${i+1}_${pUse}.mp4?v=${VER}`;
      if(notFailed(rurl)) return {src:rurl,kind:"file",url:rurl};
    }
    return {src:"",kind:"none",url:""};
  }
  _renderCycleDots(){
    const box=this.shadowRoot&&this.shadowRoot.querySelector(".cycdots"); if(!box) return;
    const isFly=this._isFlight(), items=this._cycleItems();
    const dotLbl=(it,i)=>it&&it._sleigh?"🛷":String(isFly?i:i+1);
    box.innerHTML=items.map((c,i)=>`<button type="button" class="cdot${i===this._cycIdx?" on":""}" data-ci="${i}" aria-label="${esc(c.label||("CAM "+(i+1)))}" aria-current="${i===this._cycIdx?"true":"false"}">${dotLbl(c,i)}</button>`).join("");
    box.querySelectorAll(".cdot").forEach(btn=>btn.addEventListener("click",e=>{ e.stopPropagation(); this._jumpCycle(+btn.dataset.ci); }));
  }
  async _loadCycleSlot(slot,i,per,play){
    if(!this._cycVids || !this.isConnected || inPicker(this)) return;
    const v=this._cycVids[slot]; if(!v) return;
    const items=this._cycleItems(); const item=items[i]; if(!item) return;
    const isFly=this._isFlight();
    const res=item._sleigh ? await this._resolveSleighSrc() : await this._resolveCamSrc(isFly?i-1:i,per,true);
    if(!this._cycVids || !this.isConnected) return;
    const stage=slot===this._cycSlot ? this.shadowRoot.querySelector(".cycstage") : null;
    if(res.kind==="none"){ this._setVidNone(v,stage); return; }
    this._setVidSrc(v,res.src,res.kind,res.url,play,stage);
  }
  _preloadCycle(nextIdx){
    if(!this._isCycle() || !this._cycVids || this._cycPreloaded===nextIdx || inPicker(this)) return;
    this._cycPreloaded=nextIdx;
    this._loadCycleSlot(1-this._cycSlot, nextIdx, this._per||this._period(), false);
  }
  _jumpCycle(nextIdx){
    if(!this._isCycle() || !this._cycVids || !this.isConnected) return;
    const items=this._cycleItems(); nextIdx=((nextIdx%items.length)+items.length)%items.length;
    const prevVid=this._cycVids[this._cycSlot];
    const nextSlot=1-this._cycSlot; const nextVid=this._cycVids[nextSlot];
    const stage=this.shadowRoot.querySelector(".cycstage"); if(!stage||!nextVid) return;
    const needLoad = this._cycPreloaded!==nextIdx || !nextVid.dataset.src;
    this._cycSlot=nextSlot; this._cycIdx=nextIdx; this._cycPreloaded=-1; this._vids=[nextVid];
    this._cycVids.forEach((v,s)=>v.classList.toggle("active",s===nextSlot));
    if(prevVid){ try{ prevVid.pause(); prevVid.currentTime=0; }catch(e){} }
    stage.dataset.i=String(nextIdx);
    const lbl=(items[nextIdx]&&items[nextIdx].label)||("CAM "+(nextIdx+1));
    stage.setAttribute("aria-label",lbl);
    const lab=stage.querySelector(".lab"); if(lab) lab.textContent=lbl;
    this.shadowRoot.querySelectorAll(".cdot").forEach((b,bi)=>{ const on=bi===nextIdx; b.classList.toggle("on",on); b.setAttribute("aria-current",on?"true":"false"); });
    if(this._c.glitch && !reducedMotion()){ clearTimeout(this._blipT); stage.classList.add("blip"); this._blipT=setTimeout(()=>stage.classList.remove("blip"),180); }
    if(needLoad){
      this._loadCycleSlot(nextSlot, nextIdx, this._per||this._period(), true);
    } else {
      try{ nextVid.currentTime=0; }catch(e){}
      stage.dataset.kind=nextVid.dataset.kind||"none";
      if(nextVid.dataset.kind==="file"&&nextVid.readyState<2) stage.classList.remove("ready"); else stage.classList.add("ready");
      const p=nextVid.play&&nextVid.play(); p&&p.catch&&p.catch(()=>{});
      if(nextVid.readyState>=1 && nextVid.duration>0 && nextVid.duration<=12) this._preloadCycle((nextIdx+1)%items.length);
    }
  }
  _advanceCycle(){ if(this._isCycle()) this._jumpCycle(this._cycIdx+1); }
  _closeSleighCam(skipResume){
    const sr=this.shadowRoot;
    this._sleighOpen=false;
    if(sr){
      sr.querySelectorAll(".sleigh-wrap").forEach(w=>{
        const v=w.querySelector("video"); try{ v&&v.pause&&v.pause(); }catch(e){}
        w.remove();
      });
      const sb=sr.getElementById("sleighbtn");
      if(sb){ sb.classList.remove("on"); sb.setAttribute("aria-pressed","false"); }
      if(!this._ltr){ const grid=sr.querySelector(".grid:not(.ltr-wrap):not(.sleigh-wrap)"); if(grid) grid.classList.remove("ltr-hidden"); }
    }
    if(skipResume || !this.isConnected || this._ltr) return;
    this._resumeVideos();
    this._clock();
  }
  async _openSleighCam(){
    if(this._isCycle() || inPicker(this) || !this.shadowRoot) return;
    this._clearLetter(true);
    this._closeSleighCam(true);
    const sr=this.shadowRoot, wrap=sr.querySelector(".wrap"), grid=sr.querySelector(".grid:not(.ltr-wrap):not(.sleigh-wrap)");
    if(!wrap || !grid) return;
    grid.classList.add("ltr-hidden");
    this._pauseVideos();
    this._sleighOpen=true;
    const sb=sr.getElementById("sleighbtn");
    if(sb){ sb.classList.add("on"); sb.setAttribute("aria-pressed","true"); }
    const L=this._t, TR=this._tr;
    const sw=document.createElement("div"); sw.className="grid one sleigh-wrap";
    sw.innerHTML=`<div class="tile sleigh-stage" data-kind="file">
      <video class="sleigh-vid" muted playsinline loop autoplay preload="auto"></video>
      <div class="buf"><span>📡 ${L.cam_conn}</span></div>
      <div class="scan"></div><div class="ov"><div class="rec"><i class="dot"></i>REC</div><div class="clk"></div><div class="lab">${esc(TR.cam_sleigh_label)}</div><span class="exp" aria-hidden="true">⛶</span></div><i class="mini"></i>
      <button type="button" class="ltr-back" id="slback" aria-label="${esc(TR.cam_sleigh_back)}">✕ ${esc(TR.cam_sleigh_back)}</button></div>`;
    wrap.appendChild(sw);
    this._clock();
    const stage=sw.querySelector(".sleigh-stage"), vid=sw.querySelector(".sleigh-vid");
    vid.muted=true; vid.defaultMuted=true;
    const markReady=()=>stage.classList.add("ready");
    vid.addEventListener("loadeddata",markReady);
    vid.addEventListener("playing",markReady);
    vid.addEventListener("error",()=>{
      if(vid.dataset.kind==="file" && vid.dataset.url) this._exists[vid.dataset.url]={ok:false,t:Date.now()};
      this._closeSleighCam();
      const sbtn=this.shadowRoot&&this.shadowRoot.getElementById("sleighbtn");
      if(sbtn) sbtn.hidden=true;
    });
    sw.querySelector("#slback").addEventListener("click",e=>{ e.stopPropagation(); this._closeSleighCam(); });
    stage.addEventListener("click",()=>this._full("sleigh"));
    keyAct(stage, TR.cam_sleigh_label, ()=>this._full("sleigh"));
    const res=await this._resolveSleighSrc();
    if(!this._sleighOpen || !this.isConnected || !sw.isConnected) return;
    if(res.kind==="none"){ this._closeSleighCam(); if(sb) sb.hidden=true; return; }
    this._setVidSrc(vid,res.src,res.kind,res.url,true,stage);
  }
  /* one update at a time: calls that arrive meanwhile are merged into a single follow-up run */
  _update(force){ if(!this._vids) return Promise.resolve();
    if(this._busy){ this._again = this._again===true || force===true ? true : "soft"; return this._busy; }
    return this._busy=this._doUpdate(force).finally(()=>{ this._busy=null; const a=this._again; this._again=false; if(a) this._update(a===true); }); }
  async _doUpdate(force){ if(!this._vids || !this.isConnected) return; const per=this._period(), isFly=per==="flight";
    if(inPicker(this)){ this._showPreview(); return; }
    if(!force && per===this._per && Date.now()-(this._lastProbe||0) < CAM_RECHECK_MIN*60000) return;
    const perChanged=this._per!==per; this._per=per; this._lastProbe=Date.now();
    if(perChanged) this._cycPreloaded=-1;
    if(this._isCycle()){
      if(isFly!==this._cycWasFlight){
        this._cycWasFlight=isFly;
        this._cycIdx=0;
        this._cycPreloaded=-1;
        this._renderCycleDots();
        const items=this._cycleItems(), cur=items[0]||{}, stage=this.shadowRoot.querySelector(".cycstage");
        if(stage){
          stage.dataset.i="0";
          const lbl=cur.label||"CAM 1";
          stage.setAttribute("aria-label",lbl);
          const lab=stage.querySelector(".lab"); if(lab) lab.textContent=lbl;
        }
      }
      await this._loadCycleSlot(this._cycSlot, this._cycIdx, per, !this._ltr);
    } else {
      const sb=this.shadowRoot&&this.shadowRoot.getElementById("sleighbtn");
      if(sb){
        if(!isFly){ sb.hidden=true; if(this._sleighOpen) this._closeSleighCam(true); }
        else if(this._c.remote===false && this._localOn()){
          const sres=await this._resolveSleighSrc();
          if(!this.isConnected) return;
          sb.hidden=(sres.kind==="none");
          if(sb.hidden && this._sleighOpen) this._closeSleighCam(true);
        } else {
          const rdir=(this._c.remote_dir||CAM_REMOTE_DIR).replace(/\/$/,"");
          const rurl=`${rdir}/cam_sleigh_flight.mp4?v=${VER}`;
          const rc=!this._c.sleigh_clip ? this._exists[rurl] : null;
          sb.hidden=!!(rc && !rc.ok && Date.now()-rc.t < CAM_RECHECK_MIN*60000 && !this._localOn());
          if(sb.hidden && this._sleighOpen) this._closeSleighCam(true);
        }
      }
      /* order: local file for the period → same cam's other periods → explicit src → hosted release clip (remote!==false) → "signal lost" */
      const vids=this._vids;
      await Promise.all(vids.map(async (v,i)=>{
        const res=await this._resolveCamSrc(i,per,false);
        if(!this.isConnected || this._vids!==vids) return;
        if(res.kind==="none") this._setNone(i); else this._setSrc(i,res.src,res.kind,res.url);
      }));
    }
    if(!this.isConnected || !this.shadowRoot) return;
    const pl=this.shadowRoot.querySelector(".per"); if(pl) pl.textContent=(this._c.period_labels||this._tr.periods)[per]||per; }
  _closeLetterModal(restore){ if(this._closeLtr) this._closeLtr(!!restore); else if(this._ltrModal){ this._ltrModal.remove(); this._ltrModal=null; } }
  _openLetterModal(){
    this._closeLetterModal(false);
    const L=this._t, TR=this._tr;
    const m=document.createElement("div"); this._ltrModal=m;
    m.innerHTML=`<div style="width:min(92vw,420px);border-radius:18px;background:linear-gradient(160deg,#0d1836,#081026);border:1.5px solid rgba(255,214,120,.65);
      box-shadow:0 16px 48px rgba(0,0,0,.85);color:#fff8e7;font-family:system-ui,sans-serif;overflow:hidden">
      <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-bottom:1px solid rgba(255,214,120,.25)">
        <strong style="font-size:16px;color:#ffd878">${esc(TR.cam_letter_title)}</strong>
        <button type="button" id="npl-x" aria-label="${esc(TR.cam_letter_back)}" style="appearance:none;width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,214,120,.4);background:rgba(255,255,255,.08);color:#fff8e7;cursor:pointer;font-weight:700">✕</button>
      </div>
      <div style="padding:14px 16px;display:grid;gap:10px">
        <label style="display:grid;gap:4px;font-size:13px;font-weight:600">${esc(TR.cam_letter_name)}
          <input id="npl-name" type="text" maxlength="40" placeholder="${esc(TR.cam_letter_name_ph)}" style="box-sizing:border-box;width:100%;padding:8px 10px;border-radius:10px;border:1px solid rgba(255,214,120,.35);background:rgba(255,255,255,.08);color:#fff8e7;font-size:14px">
        </label>
        <label style="display:grid;gap:4px;font-size:13px;font-weight:600">${esc(TR.cam_letter_msg)}
          <textarea id="npl-msg" rows="4" maxlength="280" placeholder="${esc(TR.cam_letter_msg_ph)}" style="box-sizing:border-box;width:100%;padding:8px 10px;border-radius:10px;border:1px solid rgba(255,214,120,.35);background:rgba(255,255,255,.08);color:#fff8e7;font-size:14px;resize:vertical;font-family:inherit"></textarea>
        </label>
        <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:2px">
          <button type="button" id="npl-cancel" style="appearance:none;padding:8px 14px;border-radius:10px;border:1px solid rgba(255,214,120,.35);background:rgba(255,255,255,.08);color:#fff8e7;font-weight:700;cursor:pointer">${L.cancel}</button>
          <button type="button" id="npl-send" style="appearance:none;padding:8px 16px;border-radius:10px;border:1px solid rgba(255,214,120,.7);background:linear-gradient(180deg,#d6202f,#94111c);color:#fff8e7;font-weight:700;cursor:pointer">📮 ${esc(TR.cam_letter_send)}</button>
        </div>
      </div>
    </div>`;
    Object.assign(m.style,{position:"fixed",inset:"0",zIndex:"10000",background:"rgba(0,0,0,.78)",display:"flex",alignItems:"center",justifyContent:"center"});
    m.setAttribute("role","dialog"); m.setAttribute("aria-modal","true"); m.setAttribute("aria-label",TR.cam_letter_title);
    document.body.appendChild(m);
    const backBtn=this.shadowRoot.getElementById("ltrbtn");
    const nameIn=m.querySelector("#npl-name"), msgIn=m.querySelector("#npl-msg");
    const close=(restore)=>{ document.removeEventListener("keydown",onKey,true); m.remove(); if(this._ltrModal===m){ this._ltrModal=null; this._closeLtr=null; } if(restore && backBtn && backBtn.isConnected && backBtn.focus) backBtn.focus(); };
    this._closeLtr=close;
    const onKey=e=>{ if(e.key==="Escape"){ e.preventDefault(); e.stopPropagation(); close(true); } else if(e.key==="Tab"){ trapTab(e, m); } };
    m.addEventListener("click",e=>{ if(e.target===m) close(true); });
    m.querySelector("#npl-x").addEventListener("click",()=>close(true));
    m.querySelector("#npl-cancel").addEventListener("click",()=>close(true));
    m.querySelector("#npl-send").addEventListener("click",()=>{
      const text=msgIn.value.trim().slice(0,280); if(!text){ msgIn.focus(); return; }
      const child=nameIn.value.trim().slice(0,40);
      close(false);
      this._saveLetter({child,text});
      this.dispatchEvent(new CustomEvent("nordpol-letter-sent",{detail:{child,text},bubbles:true,composed:true}));
      this.dispatchEvent(new CustomEvent("nordpol-sfx",{detail:{type:"stamp"},bubbles:true,composed:true}));
      this.triggerLetter({child,text});
    });
    document.addEventListener("keydown",onKey,true);
    msgIn.focus();
  }
  _saveLetter({child, text}){
    const st=String((this._c&&this._c.letter_store)||"").trim();
    if(!st || !this._hass || typeof this._hass.callService!=="function") return Promise.resolve(false);
    const n=this._now();
    const stamp=`${n.getFullYear()}-${pad(n.getMonth()+1)}-${pad(n.getDate())} ${pad(n.getHours())}:${pad(n.getMinutes())}`;
    const who=String(child||"").trim();
    const item=who
      ? F(this._tr.cam_letter_item, {name:who, time:stamp})
      : F(this._tr.cam_letter_item_anon, {time:stamp});
    return Promise.resolve(this._hass.callService("todo","add_item",{item, description:text},{entity_id:st}))
      .then(()=>true)
      .catch(err=>{ console.warn("nordpol-card: failed to save letter to", st, err); return false; });
  }
  isLetterActive(){ return Boolean(this._ltr); }
  clearCamPrank(){
    const sr=this.shadowRoot; if(!sr) return;
    this._camPrank=null;
    sr.querySelectorAll(".tile.elf-flipped").forEach(t=>t.classList.remove("elf-flipped"));
    sr.querySelectorAll(".elf-splat,.elf-tape,.elf-peek-wrap").forEach(n=>n.remove());
  }
  applyCamPrank(kind, elfName, onCaught){
    this.clearCamPrank();
    const sr=this.shadowRoot; if(!sr) return null;
    const tile=this._isCycle()?sr.querySelector(".cycstage"):(()=>{ const ts=[...sr.querySelectorAll(".tile[data-i]")]; return ts.length?ts[Math.random()*ts.length|0]:null; })();
    if(!tile) return null;
    const labEl=tile.querySelector(".lab");
    const camLabel=(labEl && labEl.textContent.trim()) || "CAM";
    this._camPrank={kind, elf:elfName, tile, onCaught};
    const finish=()=>{ this.clearCamPrank(); onCaught&&onCaught(); };
    if(kind==="snowball"){
      const b=document.createElement("button"); b.type="button"; b.className="elf-splat"; b.dataset.wipes="3";
      b.setAttribute("aria-label", F(this._tr.prank_snowball,{elf:elfName,cam:camLabel}));
      b.innerHTML=`<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M60 12c14 0 26 9 32 20 10 4 17 14 16 25 4 11-1 24-11 31-5 12-18 19-31 17-12 5-27 1-35-9-11-5-17-17-15-29-5-11 0-25 11-31 5-13 18-24 33-24z" fill="#f5fbff" stroke="#cfe8ff" stroke-width="3"/><circle cx="38" cy="42" r="6" fill="#d9ecff"/><circle cx="82" cy="70" r="7" fill="#d9ecff"/><circle cx="64" cy="28" r="4" fill="#d9ecff"/></svg>`;
      b.addEventListener("click",e=>{
        e.stopPropagation();
        let w=Math.max(0,(+b.dataset.wipes||1)-1); b.dataset.wipes=String(w);
        this.dispatchEvent(new CustomEvent("nordpol-sfx",{detail:{type:"tap"},bubbles:true,composed:true}));
        if(w<=0){ finish(); return; }
        b.style.opacity=String(0.32*w); b.style.transform=`scale(${0.7+0.1*w})`;
      });
      tile.appendChild(b);
    } else if(kind==="flip_cam"){
      tile.classList.add("elf-flipped");
      const b=document.createElement("button"); b.type="button"; b.className="elf-tape";
      b.textContent=F(this._tr.prank_flip,{elf:elfName,cam:camLabel});
      b.addEventListener("click",e=>{ e.stopPropagation(); finish(); });
      tile.appendChild(b);
    } else if(kind==="cam_peek"){
      const b=document.createElement("button"); b.type="button"; b.className="elf-peek-wrap";
      b.setAttribute("aria-label", F(this._tr.prank_peek,{elf:elfName,cam:camLabel}));
      const showSvg=()=>{
        if(!b.isConnected || this._camPrank?.tile!==tile) return;
        b.innerHTML=`<div class="elf-fog"></div><svg class="elf-peek-svg" viewBox="0 0 140 120" aria-hidden="true">
          <path d="M35 120c2-24 16-38 35-38s33 14 35 38z" fill="#1c7a45"/>
          <circle cx="70" cy="64" r="24" fill="#ffd9b3"/>
          <path d="M44 52c4-24 20-44 26-44s22 20 26 44z" fill="#d6202f"/>
          <circle cx="70" cy="10" r="7" fill="#fff8e7"/>
          <ellipse cx="70" cy="52" rx="28" ry="6" fill="#fff8e7"/>
          <circle cx="62" cy="64" r="3" fill="#222"/><circle cx="78" cy="64" r="3" fill="#222"/>
          <path d="M62 74q8 7 16 0" fill="none" stroke="#9c1020" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="52" cy="70" r="4" fill="#ff9aa2" opacity=".6"/><circle cx="88" cy="70" r="4" fill="#ff9aa2" opacity=".6"/>
        </svg>`;
      };
      b.addEventListener("click",e=>{ e.stopPropagation(); finish(); });
      tile.appendChild(b);
      if(reducedMotion()){ showSvg(); }
      else {
        const playPeek=(url,cacheMiss)=>{
          if(!b.isConnected || this._camPrank?.tile!==tile) return;
          const v=document.createElement("video"); v.muted=true; v.defaultMuted=true; v.playsInline=true; v.loop=true; v.autoplay=true;
          v.dataset.kind="file"; v.dataset.url=url;
          v.addEventListener("error",()=>{ if(cacheMiss) this._exists[url]={ok:false,t:Date.now()}; showSvg(); },{once:true});
          v.src=url;
          b.appendChild(v);
          const p=v.play&&v.play(); p&&p.catch&&p.catch(showSvg);
        };
        const explicit=this._c.elf_peek_clip || "";
        if(explicit){
          playPeek(explicit, false);
        } else {
          (async()=>{
            let chosen="", cacheMiss=false;
            if(this._localOn()){
              const dir=(this._c.file_dir||CAM_FILE_DIR).replace(/\/$/,"");
              const lurl=`${dir}/cam_elf_peek.mp4?v=${VER}`;
              if(await this._probe(lurl)){ chosen=lurl; cacheMiss=true; }
            }
            if(!chosen && this._c.remote!==false){
              const rdir=(this._c.remote_dir||CAM_REMOTE_DIR).replace(/\/$/,"");
              const rurl=`${rdir}/cam_elf_peek.mp4?v=${VER}`;
              const rc=this._exists[rurl];
              if(!rc || rc.ok || Date.now()-rc.t >= CAM_RECHECK_MIN*60000){ chosen=rurl; cacheMiss=true; }
            }
            if(!b.isConnected || this._camPrank?.tile!==tile) return;
            if(chosen) playPeek(chosen, cacheMiss);
            else showSvg();
          })();
        }
      }
    }
    return { camLabel };
  }
  _clearLetter(skipResume){
    this.clearCamPrank();
    if(this._ltr){ this._ltr.timers.forEach(id=>clearTimeout(id)); this._ltr=null; }
    const sr=this.shadowRoot; if(!sr) return;
    sr.querySelectorAll(".tile.mail-hi").forEach(t=>t.classList.remove("mail-hi"));
    sr.querySelectorAll(".ltr-wrap").forEach(w=>w.remove());
    const grid=sr.querySelector(".grid:not(.ltr-wrap):not(.sleigh-wrap)"); if(grid && !this._sleighOpen) grid.classList.remove("ltr-hidden");
    this._canv=[...sr.querySelectorAll("canvas")];
    if(skipResume || !this.isConnected) return;
    if(this._isCycle()){
      const items=this._cycleItems();
      this._jumpCycle((this._mailroomIdx()+1+(this._isFlight()?1:0))%items.length);
    } else {
      (this._vids||[]).forEach(v=>{ if(v.dataset.kind&&v.dataset.kind!=="none"){ const p=v.play&&v.play(); p&&p.catch&&p.catch(()=>{}); } });
    }
    this._clock();
  }
  triggerLetter(opts){
    const text=String((opts&&opts.text)||"").trim().slice(0,280);
    if(!text || inPicker(this) || !this.shadowRoot) return;
    const child=String((opts&&opts.child)||"").trim().slice(0,40);
    this._closeSleighCam(true);
    this._clearLetter(true);
    const ltr=this._ltr={child,text,timers:[],stamped:false,dedicated:false};
    const addT=(fn,ms)=>{ const id=setTimeout(()=>{ if(this._ltr===ltr) fn(); },ms); ltr.timers.push(id); return id; };
    const mi=this._mailroomIdx();
    if(!this._isCycle()){
      const tile=this.shadowRoot.querySelector(`.tile[data-i="${mi}"]`);
      if(tile){
        tile.dataset.ping=this._tr.cam_letter_incoming;
        tile.classList.add("mail-hi");
        addT(()=>this._startLetterStage(mi,ltr), reducedMotion()?80:750);
        return;
      }
    }
    this._startLetterStage(mi,ltr);
  }
  async _startLetterStage(mi,ltr){
    if(this._ltr!==ltr || !this.isConnected) return;
    const sr=this.shadowRoot, wrap=sr.querySelector(".wrap"), grid=sr.querySelector(".grid");
    if(!wrap || !grid) return;
    sr.querySelectorAll(".tile.mail-hi").forEach(t=>t.classList.remove("mail-hi"));
    sr.querySelectorAll(".grid video").forEach(v=>{ try{ v.pause(); }catch(e){} });
    grid.classList.add("ltr-hidden");
    const cams=this._c.cams||[], L=this._t, TR=this._tr;
    const mailLabel=(cams[mi]&&cams[mi].label)||("CAM "+(mi+1));
    const cue=Object.assign({start:9.0,end:17.0,stampAt:14.8,x:52,y:83,w:36,rot:-0.4,tilt:19,fallback_ms:12000},(this._c&&this._c.letter_cue)||{});
    const n=(v,d)=>v!=null && Number.isFinite(Number(v))?Number(v):d;
    const bodySz=ltr.text.length<=55?"clamp(13px,3.6cqi,22px)":ltr.text.length<=130?"clamp(11.5px,2.9cqi,18px)":"clamp(10px,2.4cqi,15px)";
    const lw=document.createElement("div"); lw.className="grid one ltr-wrap";
    lw.innerHTML=`<div class="tile letter-stage ready" data-active="true" data-kind="file"
        style="--lx:${n(cue.x,52)}%;--ly:${n(cue.y,83)}%;--lw:${n(cue.w,36)}%;--lrot:${n(cue.rot,-0.4)}deg;--ltilt:${n(cue.tilt,19)}deg">
      <video class="ltr-vid" muted playsinline autoplay preload="auto"></video>
      <canvas class="gl" width="96" height="72"></canvas><div class="lost gl"><span>${L.cam_lost}</span><span class="rs">${L.cam_restore}</span></div>
      <div class="scan"></div><div class="ov"><div class="rec"><i class="dot"></i>REC</div><div class="clk"></div><div class="lab">${esc(mailLabel)}</div></div><i class="mini"></i>
      <div class="ltr-banner">${esc(TR.cam_letter_incoming)}</div>
      <button type="button" class="ltr-back" id="ltrback" aria-label="${esc(TR.cam_letter_back)}">✕ ${esc(TR.cam_letter_back)}</button>
      <div class="ltr-paper" aria-live="polite">
        <div class="ltr-dear">${esc(TR.cam_letter_dear)}</div>
        <div class="ltr-body" style="font-size:${bodySz}">${esc(ltr.text)}</div>
        ${ltr.child?`<div class="ltr-from">${F(L.cam_letter_from,{name:esc(ltr.child)})}</div>`:""}
        <div class="ltr-stamp">${esc(TR.cam_letter_approved)}</div>
      </div>
      <div class="ltr-status">${esc(TR.cam_letter_reading)}</div></div>`;
    wrap.appendChild(lw);
    this._canv=[...sr.querySelectorAll("canvas")];
    this._clock();
    const stage=lw.querySelector(".letter-stage"), vid=lw.querySelector(".ltr-vid");
    const paper=lw.querySelector(".ltr-paper"), stamp=lw.querySelector(".ltr-stamp"), status=lw.querySelector(".ltr-status");
    vid.muted=true; vid.defaultMuted=true;
    lw.querySelector("#ltrback").addEventListener("click",e=>{ e.stopPropagation(); this._clearLetter(); });

    const cands=[], seen=new Set();
    const push=(url,kind,dedicated)=>{ if(url && !seen.has(url)){ seen.add(url); cands.push({url,kind,dedicated}); } };
    const per=this._per||this._period();
    const pref=this._c.cycle_prefix||"cycle";
    if(this._c.letter_clip) push(this._c.letter_clip,"file",true);
    if(this._localOn()){
      const dir=(this._c.file_dir||CAM_FILE_DIR).replace(/\/$/,"");
      for(const u of [`${dir}/mailroom_letter_${per}.mp4?v=${VER}`, `${dir}/mailroom_letter.mp4?v=${VER}`]){
        if(await this._probe(u)){ push(u,"file",true); break; }
      }
      if(this._ltr!==ltr || !this.isConnected) return;
      const localMail=await this._resolveCamSrc(mi,per,true);
      if(this._ltr!==ltr || !this.isConnected) return;
      if(localMail.src) push(localMail.src,localMail.kind,false);
    }
    const fb=this._fallback(mi); if(fb) push(fb,"embed",false);
    if(this._c.remote!==false && !this._c.cams?.[mi]?.file){
      const rdir=(this._c.remote_dir||CAM_REMOTE_DIR).replace(/\/$/,"");
      const notFailed=u=>{ const c=this._exists[u]; return !c || c.ok || Date.now()-c.t >= CAM_RECHECK_MIN*60000; };
      for(const [u,ded] of [
        [`${rdir}/mailroom_letter_${per}.mp4?v=${VER}`,true],
        [`${rdir}/mailroom_letter.mp4?v=${VER}`,true],
        [`${rdir}/${pref}${mi+1}_${per}.mp4?v=${VER}`,false],
        [`${rdir}/cam${mi+1}_${per}.mp4?v=${VER}`,false]
      ]) if(notFailed(u)) push(u,"file",ded);
    }

    let fbScheduled=false;
    const startFallbackTimers=()=>{
      if(fbScheduled || this._ltr!==ltr) return;
      fbScheduled=true;
      const fbMs=Math.max(200,Number(cue.fallback_ms)||12000);
      const revMs=Math.min(600,Math.round(fbMs*0.08));
      const stpMs=Math.round(fbMs*0.71);
      const hideMs=Math.round(fbMs*0.93);
      ltr.timers.push(setTimeout(()=>{ if(this._ltr===ltr){ paper.classList.add("show"); status.classList.add("hide"); } },revMs));
      ltr.timers.push(setTimeout(()=>{ if(this._ltr===ltr && !ltr.stamped){ ltr.stamped=true; stamp.classList.add("show"); this.dispatchEvent(new CustomEvent("nordpol-sfx",{detail:{type:"stamp"},bubbles:true,composed:true})); } },stpMs));
      ltr.timers.push(setTimeout(()=>{ if(this._ltr===ltr) paper.classList.remove("show"); },hideMs));
      ltr.timers.push(setTimeout(()=>{ if(this._ltr===ltr) this._clearLetter(); },fbMs));
    };

    let ci=0, cur=null;
    const loadNext=()=>{
      if(this._ltr!==ltr || !this.isConnected) return;
      if(ci>=cands.length){ this._setVidNone(vid,stage); startFallbackTimers(); return; }
      cur=cands[ci++];
      stage.dataset.kind=cur.kind;
      vid.dataset.kind=cur.kind; vid.dataset.url=cur.url;
      vid.loop=false; vid.src=cur.url;
      const p=vid.play&&vid.play(); p&&p.catch&&p.catch(()=>{});
    };
    vid.addEventListener("error",()=>{ if(this._ltr!==ltr) return; if(cur && cur.kind==="file") this._exists[cur.url]={ok:false,t:Date.now()}; loadNext(); });
    vid.addEventListener("loadedmetadata",()=>{
      if(this._ltr!==ltr) return;
      const ded=Boolean(cur && cur.dedicated && Number.isFinite(vid.duration) && vid.duration>=16);
      ltr.dedicated=ded;
      if(ded){
        vid.loop=false;
        ltr.timers.push(setTimeout(()=>{ if(this._ltr===ltr) this._clearLetter(); }, Math.max(35000,((vid.duration||30)+3)*1000)));
      } else {
        vid.loop=true;
        startFallbackTimers();
      }
    });
    vid.addEventListener("timeupdate",()=>{
      if(this._ltr!==ltr || !ltr.dedicated) return;
      const t=vid.currentTime;
      const show=t>=cue.start && t<=cue.end;
      paper.classList.toggle("show",show);
      status.classList.toggle("hide",show);
      if(t>=cue.stampAt && !ltr.stamped){ ltr.stamped=true; stamp.classList.add("show"); this.dispatchEvent(new CustomEvent("nordpol-sfx",{detail:{type:"stamp"},bubbles:true,composed:true})); }
    });
    vid.addEventListener("ended",()=>{ if(this._ltr===ltr && ltr.dedicated) this._clearLetter(); });
    loadNext();
  }
  _showPreview(){ for(const t of this.shadowRoot.querySelectorAll(".tile[data-i]")) t.dataset.kind="preview"; this._noise(true); }
  _noise(once){
    if (document.hidden || !this._canv) return;
    if (!once && reducedMotion()){ if(this._noiseDone) return; this._noiseDone=true; }   /* reduced motion: one static frame */
    for (const cv of this._canv){
      if (cv.classList.contains("gl")){ const tl=cv.closest(".tile"); if(!(tl.classList.contains("glitch")||tl.classList.contains("blip")||tl.dataset.kind==="none"||(once&&tl.dataset.kind==="preview"))) continue; }
      const ctx=cv.getContext("2d"); const id=ctx.createImageData(cv.width,cv.height); const d=id.data;
      for(let i=0;i<d.length;i+=4){const v=Math.random()*255|0; d[i]=d[i+1]=d[i+2]=v; d[i+3]=255}
      ctx.putImageData(id,0,0);
      ctx.fillStyle="rgba(0,0,0,.35)"; ctx.fillRect(0,(Date.now()/30)%cv.height,cv.width,6);
    }
  }
  _clock(){
    if(!this._c || !this.shadowRoot) return;
    const n=this._now(); const s=(this._c.date_format||"DD-MM-YYYY HH:mm:ss").replace(/YYYY|MM|DD|HH|mm|ss/g,k=>({YYYY:n.getFullYear(),MM:pad(n.getMonth()+1),DD:pad(n.getDate()),HH:pad(n.getHours()),mm:pad(n.getMinutes()),ss:pad(n.getSeconds())}[k]));
    this.shadowRoot.querySelectorAll(".clk").forEach(e=>e.textContent=s);
    if(this._fsClk) this._fsClk.textContent=s;
  }
  _glitch(){
    if(!this._c || !this.shadowRoot || !this._c.glitch || reducedMotion()) return;
    const ts=this._glitchTs=this._glitchTs||new Set();
    const tiles=[...this.shadowRoot.querySelectorAll(".tile[data-i][data-kind=embed]")];
    if(tiles.length){ const t=tiles[Math.random()*tiles.length|0]; t.classList.add("glitch"); const id=setTimeout(()=>{ ts.delete(id); t.classList.remove("glitch"); }, 900+Math.random()*900); ts.add(id); }
    /* real files: only a short, faint flicker (~every 30–45 s) */
    const real=[...this.shadowRoot.querySelectorAll(".tile[data-i][data-kind=file]")];
    if(real.length && Math.random()<0.25){ const t=real[Math.random()*real.length|0]; t.classList.add("blip"); const id=setTimeout(()=>{ ts.delete(id); t.classList.remove("blip"); }, 250+Math.random()*200); ts.add(id); }
  }
  _closeFull(restore){ if(this._closeFs) this._closeFs(!!restore); }
  _full(i){
    const isSl=i==="sleigh";
    const c=isSl?{label:this._tr.cam_sleigh_label}:(this._isCycle()?this._cycleItems()[i]:this._c.cams[i]);
    const v=isSl?(this.shadowRoot&&this.shadowRoot.querySelector(".sleigh-vid")):(this._isCycle()?(this._cycVids&&this._cycVids[this._cycSlot]):(this._vids&&this._vids[i]));
    if(!c||!v||v.dataset.kind==="none") return;
    this._closeFull(false);
    const m=document.createElement("div"); const real=v.dataset.kind==="file" && this._ov()===false; const minimal=v.dataset.kind==="file" && this._ov()==="minimal";
    const FILT={color:"saturate(.6) contrast(1.08)",mono:"grayscale(1) contrast(1.15)"};
    const fl=v.dataset.kind==="file"?(minimal?"none":(FILT[this._c.cctv_style]||FILT.color)):FILT.mono;
    m.innerHTML=real?`<div style="position:relative;width:min(96vw,calc(90vh*16/9));aspect-ratio:16/9;background:#000;border:2px solid #333;border-radius:10px;overflow:hidden;box-shadow:0 0 60px rgba(0,0,0,.9)">
      <video muted playsinline loop autoplay style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain"></video>
      <span class="npd" style="position:absolute;bottom:12px;right:14px;width:9px;height:9px;border-radius:50%;background:#ff2230;opacity:.75;box-shadow:0 0 6px #ff2230"></span></div>`
    :`<div style="position:relative;width:min(96vw,1100px);aspect-ratio:16/9;max-height:90vh;background:#000;border:2px solid #333;border-radius:10px;overflow:hidden;box-shadow:0 0 60px rgba(0,0,0,.9)">
      <video muted playsinline loop autoplay style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;filter:${fl}"></video>
      <div class="npscan" style="position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.25) 0 1px,transparent 1px 3px);box-shadow:inset 0 0 90px rgba(0,0,0,.9)"></div>
      <div style="position:absolute;top:12px;left:14px;font:700 clamp(14px,2.5vw,24px) 'Courier New',monospace;color:#fff;text-shadow:0 0 4px #000"><span class="npd" style="display:inline-block;width:14px;height:14px;border-radius:50%;background:#ff2230;box-shadow:0 0 10px #ff2230;margin-right:8px"></span>REC</div>
      <div class="npc" style="position:absolute;top:12px;right:14px;font:700 clamp(14px,2.5vw,24px) 'Courier New',monospace;color:#fff;text-shadow:0 0 4px #000"></div>
      <div class="npl" style="position:absolute;bottom:12px;left:14px;font:700 clamp(14px,2.5vw,24px) 'Courier New',monospace;color:#fff;text-shadow:0 0 4px #000">${esc(c.label||"")}</div>
      <div style="position:absolute;bottom:12px;right:14px;font:600 13px system-ui;color:#ddd;opacity:.8">${this._t.cam_close}</div></div>`;
    Object.assign(m.style,{position:"fixed",inset:"0",zIndex:"10000",background:"rgba(0,0,0,.88)",display:"flex",alignItems:"center",justifyContent:"center"});
    if(minimal){ const sc=m.querySelector(".npscan"); if(sc) sc.remove(); }
    document.body.appendChild(m); const fv=m.querySelector("video"); fv.muted=true; fv.src=v.src; fv.play&&fv.play().catch(()=>{});
    this._fsClk=m.querySelector(".npc")||null; const dot=m.querySelector(".npd"); const bl=reducedMotion()?0:setInterval(()=>{dot.style.opacity=dot.style.opacity==="0"?"1":"0"},500);
    m.setAttribute("role","dialog"); m.setAttribute("aria-modal","true"); m.setAttribute("aria-label",c.label||"Cam"); m.tabIndex=-1;
    const back=isSl?this.shadowRoot.getElementById("sleighbtn"):this.shadowRoot.querySelector(`.tile[data-i="${i}"]`);
    const close=(restore=true)=>{ clearInterval(bl); this._fsClk=null; m.remove(); document.removeEventListener("keydown",onKey,true); if(this._fsModal===m){ this._fsModal=null; this._closeFs=null; } if(restore && back && back.isConnected && back.focus) back.focus(); };
    this._fsModal=m; this._closeFs=close;
    const onKey=e=>{ if(e.key==="Escape"||e.key==="Enter"||e.key===" "){ e.preventDefault(); e.stopPropagation(); close(true); } else if(e.key==="Tab"){ e.preventDefault(); m.focus(); } };
    m.addEventListener("click",()=>close(true)); document.addEventListener("keydown",onKey,true); m.focus&&m.focus();
    this._clock();
  }
  _pauseVideos(){
    const sv=this.shadowRoot&&this.shadowRoot.querySelector(".sleigh-vid");
    const all=[...(this._vids||[]), ...(this._cycVids||[]), ...(sv?[sv]:[])];
    all.forEach(v=>{ try{ v&&v.pause&&v.pause(); }catch(e){} });
  }
  _resumeVideos(){
    if(this._sleighOpen){ const sv=this.shadowRoot&&this.shadowRoot.querySelector(".sleigh-vid"); if(sv){ const p=sv.play&&sv.play(); p&&p.catch&&p.catch(()=>{}); } return; }
    const active=this._isCycle() ? (this._cycVids && this._cycVids[this._cycSlot] ? [this._cycVids[this._cycSlot]] : []) : (this._vids||[]);
    active.forEach(v=>{ const p=v&&v.play&&v.play(); p&&p.catch&&p.catch(()=>{}); });
  }
  connectedCallback(){
    clearInterval(this._iv); clearInterval(this._nv); clearInterval(this._gv); clearInterval(this._pv);
    this._iv=setInterval(()=>this._clock(),1000);
    this._update(true);
    if(inPicker(this)) return;          /* card picker preview: static tiles, no clips, no probes, no animation timers */
    this._pv=setInterval(()=>this._update(false),30000);
    this._nv=setInterval(()=>this._noise(),80);
    this._gv=setInterval(()=>this._glitch(), 7000+Math.random()*5000);
    this._resumeVideos();
    if(!this._onVis){
      this._onVis=()=>{ if(!document.hidden && this.isConnected){ this._clock(); this._resumeVideos(); } };
      document.addEventListener("visibilitychange", this._onVis);
    }
  }
  disconnectedCallback(){
    clearInterval(this._iv); clearInterval(this._nv); clearInterval(this._gv); clearInterval(this._pv);
    clearTimeout(this._blipT); this._blipT=null;
    if(this._glitchTs){ this._glitchTs.forEach(id=>clearTimeout(id)); this._glitchTs.clear(); }
    this._abortProbes();
    if(this._onVis){ document.removeEventListener("visibilitychange", this._onVis); this._onVis=null; }
    this._pauseVideos();
    this.clearCamPrank();
    this._closeSleighCam(true);
    this._clearLetter(true);
    this._closeFull(false);
    this._closeLetterModal(false);
  }
}

/* ---------- NAUGHTY / NICE (children + scores stored in a HA to-do list) ----------
   Each child = one open to-do item: summary = name, description = {"emoji":"🧒","score":75,"start":75}.
   The elf log is either an input_text (log_entity) or a completed to-do item called "📜 log" in the same list. */
const LOG_ITEM = "📜 log";
const clamp100 = v => Math.max(0, Math.min(100, Math.round(+v || 0)));
class NordpolNice extends HTMLElement {
  static getStubConfig(hass, entities){ return hasDefaultTodo(hass, entities) ? {store:"todo.nordpol_nice_list"} : {}; }
  static getConfigForm(){
    return {
      schema:[
        {type:"grid", schema:[
          {name:"language", selector:{select:{mode:"dropdown", options:LANG_OPTS}}},
          {name:"title", selector:{text:{}}}
        ]},
        {name:"store", selector:{entity:{filter:{domain:"todo"}}}},
        {name:"log_entity", selector:{entity:{filter:{domain:"input_text"}}}},
        {type:"grid", schema:[
          {name:"default_start", default:75, selector:{number:{min:0, max:100, step:1, mode:"box"}}},
          {name:"log_lines", default:4, selector:{number:{min:0, max:30, step:1, mode:"box"}}}
        ]},
        {type:"grid", schema:[
          {name:"pin", selector:{text:{type:"password"}}},
          {name:"lock_after", default:120, selector:{number:{min:5, max:3600, step:5, mode:"box"}}}
        ]},
        {name:"show_percent", default:false, selector:{boolean:{}}}
      ],
      assertConfig(c){ assertObj(c); },
      computeLabel: mkLabel(),
      computeHelper: mkHelper()
    };
  }
  setConfig(c){ const prev=this._c ? this._store() : undefined, prevLog=this._c ? this._c.log_entity : undefined;
    this._closePin && this._closePin(false);
    this._closeDlg && this._closeDlg(false);
    this._c=Object.assign({store:null, log_entity:null, default_start:75, log_lines:4, pin:null, show_percent:false, lock_after:120}, c||{}); this._t=T(this._c); this._tr=TRaw(this._c);
    this._parent=false; this._built=false; this._edit=false;
    if(prevLog!==undefined && prevLog!==this._c.log_entity) this._logMem=null;
    /* a different to-do list (e.g. picked in the editor) → drop the old subscription and load the new one */
    if(prev!==undefined && prev!==this._store()){ this._pend={}; this._logMem=null; this._logMade=false; this._retry(); return; }
    if(this._hass){ this._render(); this._sub(); } }
  _store(){
    if(!this._c) return null;
    if(this._c.store) return this._c.store;
    return this._hass && this._hass.states && this._hass.states["todo.nordpol_nice_list"] ? "todo.nordpol_nice_list" : null;
  }
  set hass(h){ const old=this._hass; this._hass=h; if(!this._c) return; this._sub();
    const le=this._c.log_entity, ns=h&&h.states&&le?h.states[le]:undefined, os=old&&old.states&&le?old.states[le]:undefined;
    if(this._logMem && le && ns && ns.state===this._logMem.lines.join(" • ")) this._logMem=null;
    if(!old) this._render(); else if(le && os!==ns) this._renderLog(); }
  getCardSize(){ return 5; }
  getGridOptions(){ return {columns:"full", rows:"auto"}; }
  connectedCallback(){ if(this._c) this._sub(); }
  disconnectedCallback(){ this._closeParent(); clearTimeout(this._pt); this._pt=null; clearTimeout(this._lt); this._lt=null; clearTimeout(this._editT); this._editT=null; this._gen=(this._gen||0)+1; this._fbBusy=false; const u=this._unsub; this._unsub=null; this._subbed=false; if(typeof u==="function") try{u()}catch(e){} }
  /* Load order: live subscription (todo/item/subscribe) → one-shot todo/item/list → todo.get_items service.
     None of these need admin. If nothing arrives within 6 s we fall back, and any final failure is shown in the card. */
  async _sub(){
    const st=this._store();
    if(this._subbed || !this._hass || !st || !this.isConnected || Date.now()<(this._nextTry||0)) return;
    if(!this._hass.states || !this._hass.states[st]){ if(!this._err){ this._fail(F(this._tr.load_err,{store:st, err:this._tr.no_entity})); } return; }
    this._subbed=true;
    const gen=this._gen=(this._gen||0)+1; const live=()=>gen===this._gen && this.isConnected;
    clearTimeout(this._lt); this._lt=setTimeout(()=>{ if(live() && !this._items) this._fallback(gen); }, 6000);
    try{
      const u = await this._hass.connection.subscribeMessage(m=>{ if(gen!==this._gen) return; this._gotItems(m&&m.items); },
        {type:"todo/item/subscribe", entity_id:st});
      if(!live()){ try{u()}catch(e){} return; } this._unsub=u;
    }catch(e){ if(live()) this._fallback(gen, e); }
  }
  async _fallback(gen, firstErr){
    if(this._fbBusy || gen!==this._gen || !this.isConnected) return; this._fbBusy=true; let err=firstErr;
    const live=()=>gen===this._gen && this.isConnected;
    const st=this._store(); if(!st || !this._hass){ if(gen===this._gen) this._fbBusy=false; return; }
    try{
      const r=await this._hass.callWS({type:"todo/item/list", entity_id:st});
      if(live()) this._gotItems(r&&r.items);
      if(gen===this._gen) this._fbBusy=false; return;
    }catch(e){ err=e; }
    if(!live()){ if(gen===this._gen) this._fbBusy=false; return; }
    try{
      const r=await this._hass.callService("todo","get_items",{},{entity_id:st},false,true);
      const resp=(r&&r.response)||{}; const it=(resp[st]||{}).items;
      if(Array.isArray(it)){ if(live()) this._gotItems(it); if(gen===this._gen) this._fbBusy=false; return; }
    }catch(e){ err=e; }
    if(gen!==this._gen) return; this._fbBusy=false; if(!this.isConnected) return; this._subbed=false; this._nextTry=Date.now()+30000;
    if(!this._items) this._fail(F(this._tr.load_err,{store:st, err:String((err&&(err.message||err.code))||err||"timeout")}));
  }
  _gotItems(items){ clearTimeout(this._lt); this._nextTry=0; this._items=Array.isArray(items)?items:[]; this._err=null;
    /* drop local (optimistic) values once Home Assistant has caught up with them */
    const P=this._pend||{}; for(const uid of Object.keys(P)){ const it=this._items.find(i=>i.uid===uid); let sc=null; try{ sc=JSON.parse((it&&it.description)||"{}").score; }catch(e){}
      if(!it || sc===P[uid].score) delete P[uid]; }
    const lg=this._items.find(i=>i.summary===LOG_ITEM); if(this._logMem && !this._c.log_entity && lg && lg.description===this._logMem.lines.slice(0,30).join("\n")) this._logMem=null;
    if(lg) this._logMade=false;
    this._render(); }
  _fail(msg){ clearTimeout(this._lt); this._err=msg; this._render(); }
  _retry(){ this._gen=(this._gen||0)+1; const u=this._unsub; this._unsub=null; if(typeof u==="function") try{u()}catch(e){}
    this._subbed=false; this._fbBusy=false; this._nextTry=0; this._items=null; this._err=null; this._render(); this._sub(); }
  _kids(){ return (this._items||[]).filter(i=>i && i.status!=="completed" && i.summary && i.summary!==LOG_ITEM).map(i=>{ let d={}; try{ d=JSON.parse(i.description||"{}")||{}; if(typeof d!=="object") d={}; }catch(e){}
    const start=clamp100(d.start!=null?d.start:this._c.default_start); return {uid:i.uid, name:i.summary, emoji:d.emoji||"🧒", start, score:this._pendScore(i.uid, clamp100(d.score!=null?d.score:start)), d}; }); }
  /* taps are applied locally first, so quick taps never compute from a stale score */
  _pendScore(uid, v){ const p=this._pend&&this._pend[uid]; return p && Date.now()-p.t<10000 ? p.score : v; }
  _setScore(k, score){ const P=this._pend=this._pend||{}; P[k.uid]={score, t:Date.now()}; this._render();
    return this._saveKid(k,{score}).catch(err=>{ if(P[k.uid]&&P[k.uid].score===score) delete P[k.uid]; this._fail(String((err&&err.message)||err)); }); }
  _svc(s,data){ const p=this._hass.callService("todo", s, data, {entity_id:this._store()});
    // Without a live subscription (fallback mode) re-read the list after every change so the card stays current.
    p.then(()=>{ if(!this.isConnected || !this._hass) return; if(!this._unsub){ this._subbed=false; this._nextTry=0; const g=this._gen=(this._gen||0)+1; this._subbed=true; this._fallback(g); } }).catch(()=>{});
    return p; }
  _saveKid(k,patch){ const d=Object.assign({}, k.d, {emoji:k.emoji, score:k.score, start:k.start}, patch||{}); return this._svc("update_item", {item:k.uid, description:JSON.stringify(d)}); }
  _logLines(){
    if(this._logMem && Date.now()-this._logMem.t<10000) return this._logMem.lines.slice();
    if(this._c.log_entity){ const s=this._hass&&this._hass.states&&this._hass.states[this._c.log_entity]; const v=s&&s.state; return v&&!["unknown","unavailable",""].includes(v)?v.split(" • "):[]; }
    const it=(this._items||[]).find(i=>i.summary===LOG_ITEM); return it&&it.description?it.description.split("\n").filter(Boolean):[]; }
  /* Log lines are kept locally and written one at a time (each write sends the newest text), so quick taps never
     overwrite each other and the "📜 log" to-do item is created only once. */
  _log(line, replace){
    const lines = (replace ? [line] : [line, ...this._logLines()]).slice(0,60);
    this._logMem={lines, t:Date.now()}; this._renderLog();
    this._logQ=(this._logQ||Promise.resolve()).then(()=>this._writeLog()).catch(err=>this._fail(String((err&&err.message)||err)));
    return this._logQ; }
  async _writeLog(){
    const lines=(this._logMem&&this._logMem.lines)||this._logLines();
    if(this._c.log_entity){ const s=this._hass&&this._hass.states&&this._hass.states[this._c.log_entity]; const max=(s&&s.attributes&&s.attributes.max)||255;
      const v=Array.from(lines.join(" • ")).slice(0,max).join(""); return this._hass.callService("input_text","set_value",{value:v},{entity_id:this._c.log_entity}); }
    const desc=lines.slice(0,30).join("\n"); const it=(this._items||[]).find(i=>i.summary===LOG_ITEM);
    if(it) return this._svc("update_item",{item:it.uid, description:desc});
    if(this._logMade) return this._svc("update_item",{item:LOG_ITEM, description:desc});
    await this._svc("add_item",{item:LOG_ITEM, description:desc}); this._logMade=true;
    if(!this.isConnected || !this._hass) return;
    return this._svc("update_item",{item:LOG_ITEM, status:"completed"}); }
  _level(v){ const L=this._t.lv; return v>=90?[L[4],"#7ef0a8"]:v>=70?[L[3],"#b6f07e"]:v>=45?[L[2],"#ffd878"]:v>=25?[L[1],"#ffad5a"]:[L[0],"#ff5a64"]; }
  _av(e){ const s=String(e||"").trim(); return /^(?:\/(?!\/)|https?:\/\/)/i.test(s) ? `<img src="${esc(s)}" alt="">` : esc(e); }
  _render(){
    if(!this._hass || !this._c) return; const t=this._t; const r=this.shadowRoot||this.attachShadow({mode:"open"});
    if(!this._built){ r.innerHTML=""; css(r, BASE_CSS+`
      .kid{display:grid;grid-template-columns:52px 1fr;gap:10px;align-items:center;padding:10px 0;border-bottom:1px dashed rgba(255,214,120,.25)}
      .kid.elf-fake{cursor:pointer;padding:10px 8px;margin-bottom:4px;border-radius:12px;background:linear-gradient(135deg,rgba(255,216,120,.2),rgba(214,32,47,.16));border:1.5px dashed #ffd878}
      .kid.elf-fake .elf-tag{display:inline-block;margin-left:6px;padding:1px 7px;border-radius:999px;background:#d6202f;color:#fff8e7;font-size:11px;font-weight:800}
      .kid:last-of-type{border-bottom:none}
      .av{width:52px;height:52px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:30px;overflow:hidden;
          background:radial-gradient(circle at 30% 30%,#ffefc2,#e3a63a);box-shadow:0 0 0 3px #b3121f,0 4px 10px rgba(0,0,0,.4)}
      .av img{width:100%;height:100%;object-fit:cover}
      .nm{display:flex;justify-content:space-between;align-items:baseline;font-weight:700;font-size:17px;gap:8px}
      .nm span{font-size:13px;font-weight:600;text-align:right}
      .bar{position:relative;height:18px;border-radius:999px;margin-top:6px;background:rgba(255,255,255,.12);overflow:hidden;border:1px solid rgba(255,255,255,.2)}
      .fill{position:absolute;inset:0 auto 0 0;border-radius:999px;transition:width .8s cubic-bezier(.2,1.4,.4,1);
          background:linear-gradient(90deg,#d6202f,#ffb347 45%,#ffd878 60%,#2ecc71);background-size:var(--bw) 100%}
      .fill:after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(135deg,rgba(255,255,255,.28) 0 8px,transparent 8px 16px)}
      .star{position:absolute;top:-3px;z-index:1;font-size:18px;transition:left .8s cubic-bezier(.2,1.4,.4,1);transform:translateX(-50%);filter:drop-shadow(0 0 4px #ffd878)}
      .pct{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2;pointer-events:none;
          font-size:11px;font-weight:800;line-height:1;letter-spacing:.2px;color:#fff;font-variant-numeric:tabular-nums;
          padding:2px 6px;border-radius:999px;background:rgba(8,16,38,.58);text-shadow:0 1px 2px rgba(0,0,0,.9)}
      .pb{display:none;gap:6px;margin-top:8px;flex-wrap:wrap}.parent .pb{display:flex}
      button{font:700 14px system-ui;border:none;border-radius:10px;padding:7px 12px;cursor:pointer;color:#fff}
      .plus{background:#1c9c56}.minus{background:#b3121f}
      .log{margin:12px 0 10px;padding:10px 12px;border-radius:12px;background:rgba(255,248,231,.08);border:1px solid rgba(255,214,120,.3);font-size:13px;line-height:1.5}
      .log b{color:#ffd878;font-family:${FONT_X};font-size:18px}
      .why{display:none;margin-top:10px}.parent .why{display:block}
      input{box-sizing:border-box;padding:8px 10px;border-radius:10px;border:1px solid rgba(255,214,120,.5);background:rgba(0,0,0,.35);color:#fff;font-size:14px;min-width:0}
      .why input{width:100%}
      .pm{display:none;font-size:clamp(12px,1.1vw,14.5px);color:#ffd878;margin-top:4px}.parent .pm{display:block}
      .hd[role=button]{cursor:pointer;position:relative}
      .hd[role=button]::after{content:"";position:absolute;left:18px;right:18px;bottom:0;height:2px;border-radius:2px;background:#ffd878;transform:scaleX(0);transform-origin:left;opacity:0}
      .hd[role=button].holding::after{opacity:1;transform:scaleX(1);transition:transform .9s linear}
      .hint{position:relative;overflow:hidden;align-self:flex-start;margin-top:auto;padding:6px 12px;min-height:32px;display:inline-flex;align-items:center;border-radius:999px;font-size:clamp(11.5px,1.05vw,13.5px);opacity:.85;cursor:pointer;
        border:1px solid rgba(255,214,120,.38);background:rgba(255,255,255,.06);max-width:100%;box-sizing:border-box;user-select:none;-webkit-user-select:none}
      .hint:hover{opacity:1;border-color:#ffd878}
      .hint::before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(255,216,120,.35),rgba(214,32,47,.4));transform:scaleX(0);transform-origin:left;pointer-events:none}
      .hint.holding::before{transform:scaleX(1);transition:transform .9s linear}
      .empty{padding:14px 4px;opacity:.8}
      .addk{display:none;margin:4px 0 6px;width:100%;background:#1c9c56;border:1.5px solid rgba(255,214,120,.6);font-size:16px;padding:10px}.showadd .addk{display:block}
      .parent.editing .addk{display:none}
      .err{display:none;font-size:12px;color:#ffb3b8;margin:6px 0;line-height:1.4}.err.on{display:block} .err button{margin-left:8px;background:#38446e;font-size:12px;padding:4px 10px;min-height:0}
      .tools{display:none;gap:8px;margin-top:12px}.parent .tools{display:grid;grid-template-columns:1fr 1fr}
      .tools button{background:#5a2a86;border:1px solid rgba(255,214,120,.5)} .tools .ed{background:#1f5e8c}
      .edit{display:none;margin-top:10px;padding:10px;border-radius:14px;background:rgba(0,0,0,.25);border:1px dashed rgba(255,214,120,.45)}
      .parent .edit.on{display:block} .parent.editing #kids,.parent.editing .why{display:none}
      .er{display:grid;grid-template-columns:62px 1fr 64px auto auto;gap:6px;align-items:center;margin:6px 0}
      .er.new{grid-template-columns:62px 1fr 64px auto;margin-top:12px;padding-top:10px;border-top:1px dashed rgba(255,214,120,.3)}
      .er .em{text-align:center;font-size:20px} .eh{display:grid;grid-template-columns:62px 1fr 64px 96px;gap:6px;font-size:11px;opacity:.7}
      .sv{background:#1c9c56}.dl{background:#b3121f}.ad{background:#1c9c56}
      .dlg{position:fixed;inset:0;z-index:20;display:none;align-items:center;justify-content:center;background:rgba(5,11,31,.82)}
      .dlg.on{display:flex}
      .dlg>div{max-width:min(86vw,520px);padding:18px;border-radius:16px;background:#1a2550;border:2px solid #ffd878;text-align:center;font-size:16px;line-height:1.45;box-shadow:0 10px 30px rgba(0,0,0,.6)}
      .dlg p{margin:0 0 14px} .dlg button{margin:4px}.dlg .yes{background:#b3121f}.dlg .no{background:#38446e}
      .np.pin-open{min-height:400px}
      .pindlg{position:absolute;inset:0;border-radius:inherit;padding:12px;box-sizing:border-box;overflow:auto}
      .pindlg>div{width:min(100%,300px);max-width:100%;padding:16px 14px;box-sizing:border-box;margin:auto}
      .pint{font-family:${FONT_X};font-size:22px;font-weight:700;color:#ffd878;margin-bottom:10px}
      .pindots{display:flex;justify-content:center;gap:10px;min-height:18px;margin:4px 0 6px;flex-wrap:wrap}
      .pindots span{width:13px;height:13px;border-radius:50%;border:2px solid rgba(255,214,120,.65);background:transparent;transition:background .15s,transform .15s}
      .pindots span.on{background:#ffd878;transform:scale(1.1)}
      .pindots.bad span{border-color:#ff5a64;background:#ff5a64}
      @keyframes pinshake{0%,100%{transform:translateX(0)}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
      .pindots.bad{animation:pinshake .28s ease-in-out}
      .pinerr{min-height:18px;font-size:13px;color:#ffb3b8;margin-bottom:8px}
      .pinpad{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
      .pinpad button{background:rgba(255,255,255,.11);border:1px solid rgba(255,214,120,.38);border-radius:12px;font-size:20px;font-weight:700;padding:12px 6px;min-height:48px;min-width:0;color:#fff8e7;margin:0}
      .pinpad button:active{background:rgba(255,214,120,.28)}
      .pinpad .pinc{font-size:13px;background:#38446e;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .pinpad .pinb{font-size:18px;background:#38446e}
      .pintxt{display:none;gap:10px;flex-direction:column}.pintxt input{width:100%;text-align:center}.pinact{display:flex;justify-content:center;gap:8px}
      .pindlg.alpha .pindots,.pindlg.alpha .pinpad{display:none}.pindlg.alpha .pintxt{display:flex}
      :host(.tab) .hd{font-size:clamp(19px,2vw,26px);padding:14px 16px 4px;gap:8px} :host(.tab) .hd small{font-size:clamp(11px,1.05vw,14px);text-align:right;line-height:1.2}
      :host(.tab) .nm{font-size:clamp(17px,1.8vw,21px)} :host(.tab) .nm span{font-size:clamp(13px,1.35vw,16px)}
      :host(.tab) .av{width:56px;height:56px;font-size:32px} :host(.tab) .kid{grid-template-columns:56px 1fr;gap:12px;padding:11px 0}
      :host(.tab) .bar{height:22px} :host(.tab) .star{font-size:21px;top:-2px} :host(.tab) .pct{font-size:12.5px;padding:2px 7px}
      :host(.tab) button{font-size:18px;min-height:52px;min-width:56px;padding:10px 14px;border-radius:14px}
      :host(.tab) .pinpad button{min-width:0;font-size:20px;padding:10px 4px} :host(.tab) .pinpad .pinc{font-size:13px}
      :host(.tab) input{font-size:18px;padding:12px;min-height:52px} :host(.tab) .er .em{font-size:26px}
      :host(.tab) .er{grid-template-columns:70px 1fr 76px auto auto} :host(.tab) .er.new{grid-template-columns:70px 1fr 76px auto} :host(.tab) .eh{grid-template-columns:70px 1fr 76px 118px;font-size:13px}
      :host(.tab) .dlg>div{font-size:20px} :host(.tab) .log{font-size:clamp(13px,1.3vw,15.5px);line-height:1.5} :host(.tab) .log b{font-size:clamp(18px,1.7vw,22px)} :host(.tab) .err{font-size:14px} :host(.tab) .err button{font-size:14px;min-height:0;padding:6px 12px}
      @media (min-width: 861px) and (orientation: landscape){:host(.tab){display:block;height:100%} :host(.tab) .np{min-height:100%;display:flex;flex-direction:column;box-sizing:border-box} :host(.tab) .bd{flex:1;display:flex;flex-direction:column}}
      `);
      r.innerHTML+=`<ha-card class="np"><div class="hd" id="hd">${this._c.title?esc(this._c.title):t.nice_title}<small>${t.nice_sub}</small></div><div class="bd" id="bd">
        <div class="pm">${F(t.parent,{t:this._lockLabel(t)})}</div>
        <div class="why"><input id="why" maxlength="60" placeholder="${t.why}" aria-label="${esc(this._tr.why)}"></div>
        <div class="tools"><button class="ed" id="ed">${t.edit}</button><button id="rst">${t.reset}</button></div>
        <div class="edit" id="edit"></div>
        <div id="kids"></div>
        <div class="err" id="err"></div>
        <button class="addk" id="addk">${t.add_kid}</button>
        <div class="log"><b>${t.log_title}</b><div id="log"></div></div><div class="hint" id="holdpill">${this._pin()?t.hold_pin:t.hold}</div></div>
        <div class="dlg" id="dlg" role="dialog" aria-modal="true" aria-labelledby="dq" tabindex="-1"><div><p id="dq"></p><button class="yes" id="yes"></button><button class="no" id="no">${t.cancel}</button></div></div>
        <div class="dlg pindlg" id="pindlg" role="dialog" aria-modal="true" aria-labelledby="pint" tabindex="-1"><div>
          <div class="pint" id="pint">${t.pin_title}</div>
          <div class="pindots" id="pindots" aria-hidden="true"></div>
          <div class="pinerr" id="pinerr" role="alert"></div>
          <div class="pinpad" id="pinpad">
            <button type="button" data-k="1">1</button><button type="button" data-k="2">2</button><button type="button" data-k="3">3</button>
            <button type="button" data-k="4">4</button><button type="button" data-k="5">5</button><button type="button" data-k="6">6</button>
            <button type="button" data-k="7">7</button><button type="button" data-k="8">8</button><button type="button" data-k="9">9</button>
            <button type="button" class="pinc" data-k="c">${t.cancel}</button><button type="button" data-k="0">0</button><button type="button" class="pinb" data-k="b" aria-label="${esc(this._tr.pin_back)}">⌫</button>
          </div>
          <div class="pintxt" id="pintxt">
            <input id="pinI" type="password" autocomplete="off" placeholder="${t.pin_ph}" aria-label="${esc(this._tr.pin_ph)}">
            <div class="pinact"><button type="button" class="sv" id="pinok">${t.pin_unlock}</button><button type="button" class="no" id="pinx">${t.cancel}</button></div>
          </div>
        </div></div></ha-card>`;
      const $=id=>r.getElementById(id);
      const pLbl=String(F(this._tr.parent,{t:this._lockLabel(this._tr)})||"").replace(/<[^>]*>/g,"");
      longPress($("hd"), 900, ()=>this._toggleParent()); keyAct($("hd"), pLbl, ()=>this._toggleParent());
      longPress($("holdpill"), 900, ()=>this._toggleParent()); keyAct($("holdpill"), pLbl, ()=>this._toggleParent());
      $("kids").addEventListener("click",e=>{ const b=e.target.closest("button[data-d]"); if(!b) return; const row=b.closest(".kid");
        const k=this._kids().find(x=>x.uid===row.dataset.uid); if(!k) return; const why=$("why"); const d=+b.dataset.d; const w=(why.value||"").trim();
        const ns=clamp100(k.score+d); this._setScore(k,ns); this._log(`${k.name} ${d>0?"+":""}${d}${w?": "+w:""}`); why.value=""; this._armTimer();
        this.dispatchEvent(new CustomEvent("nordpol-sfx",{detail:{type:d>0?"star":"tap"},bubbles:true,composed:true})); });
      $("ed").addEventListener("click",()=>{ this._edit=!this._edit; $("edit").classList.toggle("on",this._edit); $("bd").classList.toggle("editing",this._edit); $("ed").textContent=this._edit?this._tr.edit_done:this._tr.edit; this._renderEdit(true); this._armTimer(); });
      $("rst").addEventListener("click",()=>{ this._confirm(`<b>${t.reset_q}</b><br>${t.reset_txt}`, this._tr.yes_reset, async ()=>{
        for(const k of this._kids()) await this._setScore(k,k.start); this._log(this._tr.new_start, true); }); });
      $("dlg").addEventListener("click",e=>{ if(e.target===$("dlg")) this._closeDlg(true); });
      $("no").addEventListener("click",()=>this._closeDlg(true));
      $("yes").addEventListener("click",()=>{ const f=this._onYes; this._closeDlg(false); f&&f(); this._armTimer(); });
      $("pindlg").addEventListener("click",e=>{ if(e.target===$("pindlg")) this._closePin(true); });
      $("pinpad").addEventListener("click",e=>{ const b=e.target.closest("button[data-k]"); if(!b) return; const k=b.dataset.k;
        if(k==="c") this._closePin(true); else if(k==="b") this._pinBack(); else this._pinPush(k); });
      $("pinok").addEventListener("click",()=>this._pinCheck($("pinI").value));
      $("pinx").addEventListener("click",()=>this._closePin(true));
      $("pinI").addEventListener("keydown",e=>{ if(e.key==="Enter"){ e.preventDefault(); this._pinCheck($("pinI").value); } });
      $("edit").addEventListener("click",e=>this._editClick(e));
      $("addk").addEventListener("click",()=>this._openEdit());
      $("err").addEventListener("click",e=>{ if(e.target.closest("button")) this._retry(); });
      this._built=true;
    }
    const kidsEl=r.getElementById("kids"), bd=r.getElementById("bd"), errEl=r.getElementById("err");
    if(!this._store()){ kidsEl.innerHTML=`<div class="empty">${t.no_store}</div>`; bd.classList.remove("showadd"); errEl.classList.remove("on"); this._renderLog(); return; }
    errEl.classList.toggle("on", !!this._err); errEl.innerHTML = this._err ? `⚠ ${esc(this._err)}<button>${t.retry}</button>` : "";
    const kids=this._kids();
    // The add button is always reachable when there is nothing to show (empty list, still loading too long, or an error).
    bd.classList.toggle("showadd", !kids.length && (!!this._items || !!this._err));
    kidsEl.innerHTML = !this._items ? (this._err ? "" : `<div class="empty">${t.loading}</div>`) : !kids.length ? `<div class="empty">${t.no_kids}</div>` : kids.map(k=>{ const [txt,col]=this._level(k.score);
      return `<div class="kid" data-uid="${esc(k.uid)}"><div class="av">${this._av(k.emoji)}</div><div>
        <div class="nm">${esc(k.name)}<span style="color:${col}">${txt}</span></div>
        <div class="bar"><div class="fill" style="width:${k.score}%;--bw:${k.score>0?10000/k.score:100}%"></div><div class="star" style="left:${Math.max(4,Math.min(96,k.score))}%">⭐</div>${this._c.show_percent?`<div class="pct">${k.score}%</div>`:""}</div>
        <div class="pb"><button class="plus" data-d="5">+5 ⭐</button><button class="plus" data-d="1">+1</button><button class="minus" data-d="-1">−1</button><button class="minus" data-d="-5">−5 🪨</button></div>
      </div></div>`; }).join("");
    this._renderEdit(!!this._pendingEdit); this._pendingEdit=false; this._renderLog(); this._renderFakeNice();
  }
  hasStore(){ return Boolean(this._store()); }
  isBusy(){ const d=this.shadowRoot&&this.shadowRoot.getElementById("pindlg"); return Boolean(this._parent||this._edit||(d&&d.classList.contains("on"))); }
  applyFakeNice(elfName, onCaught){
    this._fakeNice={elf:elfName, onCaught};
    this._renderFakeNice();
  }
  clearFakeNice(){
    if(!this._fakeNice) return;
    this._fakeNice=null;
    const kidsEl=this.shadowRoot&&this.shadowRoot.getElementById("kids");
    if(kidsEl) kidsEl.querySelectorAll(".elf-fake").forEach(n=>n.remove());
  }
  _renderFakeNice(){
    const kidsEl=this.shadowRoot&&this.shadowRoot.getElementById("kids"); if(!kidsEl) return;
    kidsEl.querySelectorAll(".elf-fake").forEach(n=>n.remove());
    if(!this._fakeNice) return;
    const {elf, onCaught}=this._fakeNice, t=this._t;
    const row=document.createElement("div"); row.className="kid elf-fake"; row.setAttribute("role","button"); row.tabIndex=0;
    row.innerHTML=`<div class="av">🧝</div><div><div class="nm">${esc(elf)}<span style="color:#ffd878">${t.prank_nice_lvl}<span class="elf-tag">${t.prank_nice_tap}</span></span></div>
      <div class="bar"><div class="fill" style="width:100%;--bw:100%"></div><div class="star" style="left:96%">⭐</div>${this._c.show_percent?`<div class="pct">100%</div>`:""}</div></div>`;
    const catchIt=()=>{ if(!this._fakeNice) return; const fn=onCaught; this.clearFakeNice(); fn&&fn(); };
    row.addEventListener("click",catchIt);
    keyAct(row, this._tr.prank_nice_tap, catchIt);
    kidsEl.prepend(row);
  }
  _lockAfter(){ const n=Number(this._c&&this._c.lock_after); return Number.isFinite(n)&&n>0?Math.max(1,Math.min(3600,Math.round(n))):120; }
  _lockLabel(L){ const s=this._lockAfter(); return s%60===0?`${s/60} ${L.u_m}`:`${s} ${L.u_s}`; }
  _pin(){ const v=this._c&&this._c.pin; return v==null||v===false?"":String(v).trim(); }
  _pinDots(){ const d=this.shadowRoot&&this.shadowRoot.getElementById("pindots"); if(!d) return;
    [...d.children].forEach((el,i)=>el.classList.toggle("on", i<(this._pinBuf||"").length)); }
  _pinPush(k){ const p=this._pin(); if(this._pinBusy || !p || (this._pinBuf||"").length>=p.length) return;
    this._pinBuf=(this._pinBuf||"")+k; const er=this.shadowRoot&&this.shadowRoot.getElementById("pinerr"); if(er) er.textContent="";
    this._pinDots(); if(this._pinBuf.length===p.length) this._pinCheck(this._pinBuf); }
  _pinBack(){ if(this._pinBusy || !(this._pinBuf&&this._pinBuf.length)) return;
    this._pinBuf=this._pinBuf.slice(0,-1); const er=this.shadowRoot&&this.shadowRoot.getElementById("pinerr"); if(er) er.textContent="";
    this._pinDots(); }
  _pinCheck(val){ const r=this.shadowRoot; if(String(val)===this._pin()){ const fn=this._afterPin;
      this._closePin(false); this._unlockParent(); fn&&fn();
      this.dispatchEvent(new CustomEvent("nordpol-sfx",{detail:{type:"toggle"},bubbles:true,composed:true})); return; }
    const er=r&&r.getElementById("pinerr"); if(er) er.textContent=this._tr.pin_wrong;
    if(navigator.vibrate) navigator.vibrate([30,40,30]);
    const dlg=r&&r.getElementById("pindlg"); if(dlg && !dlg.classList.contains("alpha")){
      const dots=r.getElementById("pindots"); dots&&dots.classList.add("bad"); this._pinBusy=true;
      clearTimeout(this._pinErrT); this._pinErrT=setTimeout(()=>{ this._pinBuf=""; this._pinBusy=false; dots&&dots.classList.remove("bad"); this._pinDots(); },550);
    }else{ const inp=r&&r.getElementById("pinI"); if(inp) try{ inp.focus(); inp.select(); }catch(e){} } }
  _askPin(afterUnlock){ this._closePin(false); const r=this.shadowRoot, p=this._pin();
    const dlg=r&&r.getElementById("pindlg"); if(!p || !dlg){ this._unlockParent(); afterUnlock&&afterUnlock(); return; }
    this._pinOpener=(r&&r.activeElement)||document.activeElement;
    const card=r.querySelector("ha-card"); card&&card.classList.add("pin-open");
    this._afterPin=afterUnlock||null; const dots=r.getElementById("pindots"), er=r.getElementById("pinerr"), inp=r.getElementById("pinI");
    const isNum=/^\d+$/.test(p); dlg.classList.toggle("alpha", !isNum); if(er) er.textContent="";
    if(isNum){ dots.innerHTML=Array.from({length:p.length},()=>"<span></span>").join(""); }
    else{ dots.innerHTML=""; inp.value=""; }
    this._pinKey=e=>{ if(e.ctrlKey||e.metaKey||e.altKey) return;
      if(e.key==="Escape"){ e.preventDefault(); this._closePin(true); return; }
      if(e.key==="Tab"){ trapTab(e, dlg); return; }
      if(isNum){ if(/^\d$/.test(e.key)){ e.preventDefault(); this._pinPush(e.key); }
        else if(e.key==="Backspace"){ e.preventDefault(); this._pinBack(); } } };
    window.addEventListener("keydown", this._pinKey);
    dlg.classList.add("on");
    try{ if(isNum) dlg.focus(); else inp.focus(); const box=dlg.firstElementChild; box&&box.scrollIntoView&&box.scrollIntoView({block:"nearest",inline:"nearest"}); }catch(e){} }
  _closePin(restore){ clearTimeout(this._pinErrT); this._pinErrT=null; this._pinBusy=false; this._pinBuf=""; this._afterPin=null;
    const op=this._pinOpener; this._pinOpener=null;
    if(this._pinKey){ window.removeEventListener("keydown", this._pinKey); this._pinKey=null; }
    const r=this.shadowRoot; if(!r) return;
    const card=r.querySelector("ha-card"); card&&card.classList.remove("pin-open");
    const dlg=r.getElementById("pindlg"), dots=r.getElementById("pindots");
    dlg&&dlg.classList.remove("on"); dots&&dots.classList.remove("bad");
    if(restore && op && op.isConnected && op.focus) try{ op.focus(); }catch(e){} }
  _enterEdit(){ const r=this.shadowRoot; this._edit=true;
    r.getElementById("edit").classList.add("on"); r.getElementById("bd").classList.add("editing"); r.getElementById("ed").textContent=this._tr.edit_done; this._renderEdit(true); this._armTimer();
    const n=r.querySelector(".er.new .nmI"); if(n) try{ n.focus(); }catch(e){} }
  _openEdit(){ if(!this._parent){ if(this._pin()){ this._askPin(()=>this._enterEdit()); return; } this._unlockParent(); } this._enterEdit(); }
  _renderLog(){ const el=this.shadowRoot&&this.shadowRoot.getElementById("log"); if(!el) return; const L=this._logLines().slice(0,this._c.log_lines);
    el.innerHTML=(L.length?L:[this._tr.no_log]).map(l=>`✏️ ${esc(l)}`).join("<br>"); }
  _renderEdit(force){ const el=this.shadowRoot.getElementById("edit"); if(!el||!this._edit) return;
    if(!force && el.contains(this.shadowRoot.activeElement)) return; const t=this._t, tr=this._tr;
    el.innerHTML=`<div class="eh"><span>${t.e_emoji}</span><span>${t.e_name}</span><span>${t.e_start}</span><span></span></div>`+
      this._kids().map(k=>`<div class="er" data-uid="${esc(k.uid)}"><input class="em" maxlength="120" value="${esc(k.emoji)}" aria-label="${esc(tr.e_emoji)}"><input class="nmI" maxlength="30" value="${esc(k.name)}" aria-label="${esc(tr.e_name)}">
        <input class="stI" type="number" min="0" max="100" step="5" value="${k.start}" aria-label="${esc(tr.e_start)}"><button class="sv">${t.save}</button><button class="dl">${t.del}</button></div>`).join("")+
      `<div class="er new"><input class="em" maxlength="120" value="🧒" aria-label="${esc(tr.e_emoji)}"><input class="nmI" maxlength="30" placeholder="${t.new_name}" aria-label="${esc(tr.e_name)}">
        <input class="stI" type="number" min="0" max="100" step="5" value="${clamp100(this._c.default_start)}" aria-label="${esc(tr.e_start)}"><button class="ad">${t.add}</button></div>`; }
  _editClick(e){ const b=e.target.closest("button"); if(!b) return; const row=b.closest(".er"); const t=this._t; this._armTimer();
    const em=row.querySelector(".em").value.trim()||"🧒", nm=row.querySelector(".nmI").value.trim(), st=clamp100(row.querySelector(".stI").value);
    if(b.classList.contains("ad")){ if(!nm){ const n=row.querySelector(".nmI"); n&&n.focus(); return; } this._pendingEdit=true;
      this._svc("add_item",{item:nm, description:JSON.stringify({emoji:em, score:st, start:st})})
        .catch(err=>this._fail(String((err&&err.message)||err))); return; }
    const k=this._kids().find(x=>x.uid===row.dataset.uid); if(!k) return;
    if(b.classList.contains("sv")){ const d=Object.assign({},k.d,{emoji:em, start:st, score:k.score}); const data={item:k.uid, description:JSON.stringify(d)}; if(nm && nm!==k.name) data.rename=nm;
      this._svc("update_item",data).catch(err=>this._fail(String((err&&err.message)||err))); b.textContent="✔"; clearTimeout(this._editT); this._editT=setTimeout(()=>{ this._editT=null; if(this.isConnected) this._renderEdit(true); },600); }
    if(b.classList.contains("dl")) this._confirm(`<b>${F(t.del_q,{name:esc(k.name)})}</b><br>${F(t.del_txt,{name:esc(k.name)})}`, this._tr.yes_del, ()=>this._svc("remove_item",{item:[k.uid]}).then(()=>{ clearTimeout(this._editT); this._editT=setTimeout(()=>{ this._editT=null; if(this.isConnected) this._renderEdit(true); },300); }));
  }
  _closeDlg(restore){ const op=this._dlgOpener; this._dlgOpener=null; this._onYes=null;
    if(this._dlgKey){ window.removeEventListener("keydown", this._dlgKey); this._dlgKey=null; }
    const dlg=this.shadowRoot&&this.shadowRoot.getElementById("dlg"); if(dlg) dlg.classList.remove("on");
    if(restore && op && op.isConnected && op.focus) try{ op.focus(); }catch(e){} }
  _confirm(html, yes, fn){ this._closeDlg(false); const r=this.shadowRoot, dlg=r&&r.getElementById("dlg"); if(!dlg) return;
    this._dlgOpener=r.activeElement||document.activeElement;
    r.getElementById("dq").innerHTML=html; r.getElementById("yes").textContent=yes; this._onYes=fn;
    this._dlgKey=e=>{ if(e.ctrlKey||e.metaKey||e.altKey) return;
      if(e.key==="Escape"){ e.preventDefault(); this._closeDlg(true); return; }
      if(e.key==="Tab"){ trapTab(e, dlg); } };
    window.addEventListener("keydown", this._dlgKey);
    dlg.classList.add("on"); this._armTimer();
    const no=r.getElementById("no"); try{ (no||dlg).focus(); }catch(e){} }
  _closeParent(){ this._closePin(false); this._closeDlg(false); this._parent=false; this._edit=false;
    const r=this.shadowRoot; if(!r) return;
    const bd=r.getElementById("bd"), ed=r.getElementById("edit"), edb=r.getElementById("ed");
    if(bd){ bd.classList.remove("parent"); bd.classList.remove("editing"); }
    if(ed) ed.classList.remove("on");
    if(edb && this._tr) edb.textContent=this._tr.edit; }
  _armTimer(){ clearTimeout(this._pt); this._pt=setTimeout(()=>this._closeParent(), this._lockAfter()*1000); }
  _unlockParent(){ this._parent=true; this.shadowRoot.getElementById("bd").classList.add("parent"); this._armTimer(); if(navigator.vibrate) navigator.vibrate(40); }
  _toggleParent(){ if(this._parent){ this._closeParent(); return; } if(this._pin()){ this._askPin(); return; } this._unlockParent(); }
}

/* ---------- ELF OF THE DAY ---------- */
class NordpolElf extends HTMLElement {
  static getStubConfig(){ return {}; }
  static getConfigForm(){
    return {
      schema:[
        {type:"grid", schema:[
          {name:"language", selector:{select:{mode:"dropdown", options:LANG_OPTS}}},
          {name:"title", selector:{text:{}}}
        ]},
        {type:"grid", schema:[
          {name:"date", selector:{text:{}}},
          {name:"time_zone", selector:{text:{}}}
        ]},
        {name:"entity", selector:{entity:{}}}
      ],
      assertConfig(c){ assertObj(c); },
      computeLabel: mkLabel(),
      computeHelper: mkHelper()
    };
  }
  setConfig(c){ this._t=T(c); this._tr=TRaw(c); this._c=Object.assign({title:this._tr.elf_title, entity:null},c||{}); this._last=null; this._selAdv=null; if(this._hass) this.hass=this._hass; else if(!this._c.entity) this._render(this._builtin()); }
  _entityState(h=this._hass){
    const st=this._c&&this._c.entity&&h&&h.states&&h.states[this._c.entity];
    const v=st&&st.state!=null?String(st.state).trim():"";
    return v&&!["unknown","unavailable"].includes(v.toLowerCase())?st.state:null;
  }
  _now(){ if(!this._c) return new Date(); return nowInTz(this._c.time_zone||(this._hass&&this._hass.config&&this._hass.config.time_zone)); }
  _getTask(k){ try{ return localStorage.getItem(k)==="1"; }catch(e){ return false; } }
  _setTask(k,v){ try{ localStorage.setItem(k,v?"1":"0"); }catch(e){} }
  _list(){ const u=this._c&&this._c.elves; return (u&&u.length)?u.map(e=>Array.isArray(e)?e:[e.name,e.joke,e.task]):this._tr.elves; }
  /* advent day = days until the celebration date counted back from 24 (24 on the day itself, so Dec 1 = 1 with the default date) */
  _adv(n){ const [mo,d]=dateMD(this._c); const t=new Date(eventYear(n,this._c),mo,d); const today=new Date(n.getFullYear(),n.getMonth(),n.getDate());
    return 24-Math.round((t-today)/86400000); }
  _builtin(){ const E=this._list(), n=this._now(), a=this._adv(n);
    const d=(!this._entityState() && a>=1 && a<=30 && this._selAdv!=null)?Math.max(1,Math.min(a,this._selAdv)):a;
    const i=(d>=1&&d<=30)?(d-1)%E.length:(n.getFullYear()*372+n.getMonth()*31+n.getDate())%E.length; return E[i].join("|"); }
  set hass(h){
    const first=!this._hass; this._hass=h; if(!this._c) return;
    const ent=this._entityState(h);
    const n=this._now();
    const srcKey=ent?"E:"+ent:`B:${n.getFullYear()}-${n.getMonth()}-${n.getDate()}`;
    if(first||srcKey!==this._last){
      if(srcKey!==this._last) this._selAdv=null;
      this._last=srcKey;
      this._render(ent||this._builtin());
    }
  }
  getCardSize(){ return 4; }
  getGridOptions(){ return {columns:"full", rows:"auto"}; }
  _render(s){
    const r=this.shadowRoot||this.attachShadow({mode:"open"});
    const fid=r.activeElement&&r.activeElement.id;
    r.innerHTML="";
    css(r, BASE_CSS+`
      .scroll{position:relative;margin-top:4px;padding:16px 16px 14px;border-radius:14px;color:#3b2207;
        background:linear-gradient(180deg,#fff3d1,#f3dba4);box-shadow:inset 0 0 22px rgba(140,90,20,.35),0 6px 16px rgba(0,0,0,.4)}
      .who{display:flex;align-items:center;gap:12px}
      .elf{font-size:46px;filter:drop-shadow(0 3px 3px rgba(0,0,0,.3));animation:wb 2.4s ease-in-out infinite}
      @keyframes wb{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}
      .n{font-family:${FONT_X};font-size:28px;font-weight:700;color:#9c1020}
      .dt{font-size:clamp(12px,1.15vw,14px);opacity:.82}
      .j{margin-top:12px;font-size:15px;line-height:1.45}
      .j b{color:#9c1020}
      .ans{position:relative;display:inline-block;margin-top:6px;padding:6px 12px;border-radius:8px;cursor:pointer;transition:all .25s;max-width:100%;box-sizing:border-box;font-weight:700}
      .ans:not(.show){color:transparent;background:linear-gradient(180deg,#9c1020,#680914);border:1.5px dashed #ffd878;min-width:min(210px,100%);min-height:32px}
      .ans:not(.show):hover{background:linear-gradient(180deg,#b81628,#7e0c1a);border-color:#fff}
      .ans:not(.show)::after{content:attr(data-tap);position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#ffd878;font-size:13px;font-weight:700;padding:0 10px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .ans.show{background:rgba(29,107,60,.12);border:1px solid rgba(29,107,60,.3);color:#1d6b3c}
      .task{margin-top:14px;padding:10px 12px;border-radius:10px;background:#1c7a45;color:#fff;font-weight:700;display:flex;gap:8px;align-items:center;cursor:pointer}
      .task.done{background:#b8860b}
      .advbar{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:8px;max-width:100%}
      .advb,.advt{appearance:none;border:1px solid rgba(255,214,120,.45);background:rgba(255,255,255,.1);color:#fff8e7;border-radius:9px;min-height:32px;min-width:32px;padding:4px 9px;font:700 13px system-ui,sans-serif;cursor:pointer;box-sizing:border-box;max-width:100%;display:inline-flex;align-items:center;justify-content:center}
      .advb:hover:not(:disabled),.advt:hover{border-color:#ffd878;background:rgba(255,255,255,.18)}
      .advb:disabled{opacity:.35;cursor:default}
      .advlbl{font-size:clamp(12px,1.15vw,14px);font-weight:700;color:#ffd878}
      .advp{margin-left:auto;font-size:clamp(12px,1.1vw,14px);font-weight:700;padding:3px 9px;border-radius:999px;background:rgba(14,110,58,.55);border:1px solid rgba(126,240,168,.5);color:#fff8e7;white-space:nowrap}
      :host(.tab) .hd{display:flex;font-size:clamp(19px,2vw,26px);padding:14px 16px 6px;gap:8px}
      :host(.tab) .hd small{font-size:clamp(11px,1.05vw,14px);text-align:right;line-height:1.2}
      :host(.tab) .n{font-size:clamp(22px,2.3vw,32px);line-height:1.1;overflow-wrap:break-word} :host(.tab) .elf{font-size:clamp(44px,4.5vw,58px)} :host(.tab) .j{font-size:clamp(15px,1.55vw,19px);line-height:1.45}
      :host(.tab) .task{font-size:clamp(14px,1.45vw,18px);padding:12px 14px;min-height:48px;line-height:1.35}
      @media (min-width: 861px) and (orientation: landscape){:host(.tab){display:block;height:100%} :host(.tab) .np{min-height:100%;display:flex;flex-direction:column;box-sizing:border-box} :host(.tab) .bd{flex:1;display:flex;flex-direction:column}}
    `);
    const L=this._t, TR=this._tr; const [name,joke,task]=(s||this._builtin()).split("|");
    let q=joke||"", a=""; const k=q.indexOf("?"); if(k>0){a=q.slice(k+1).trim(); q=q.slice(0,k+1);}
    const n=this._now(); const adv=this._adv(n); const entVal=this._entityState(); const hasAdv=!entVal && adv>=1 && adv<=30;
    const vd=hasAdv && this._selAdv!=null ? Math.max(1,Math.min(adv,this._selAdv)) : adv;
    const vn=hasAdv ? new Date(n.getFullYear(),n.getMonth(),n.getDate()-(adv-vd)) : n;
    /* one label format for every December day (elf_date), the locale's own format for other months (e.g. date: 01-07) */
    const dd=(vd>=1&&vd<=30)?(vn.getMonth()===11?F(L.elf_date,{d:vn.getDate()}):vn.toLocaleDateString(TR.locale,{day:"numeric",month:"long"})):L.elf_trial;
    const key="nordpol-task-"+vn.toDateString();
    const done=this._getTask(key);
    let advHtml="";
    if(hasAdv){
      let doneCount=0; const cap=Math.min(24,adv);
      for(let i=1;i<=cap;i++){ const d0=new Date(n.getFullYear(),n.getMonth(),n.getDate()-(adv-i)); if(this._getTask("nordpol-task-"+d0.toDateString())) doneCount++; }
      advHtml=`<div class="advbar"><button type="button" class="advb" id="advPrev" ${vd<=1?"disabled":""} aria-label="${esc(TR.elf_prev)}">◀</button><span class="advlbl">${dd}</span><button type="button" class="advb" id="advNext" ${vd>=adv?"disabled":""} aria-label="${esc(TR.elf_next)}">▶</button>${vd<adv?`<button type="button" class="advt" id="advToday">${L.elf_today}</button>`:""}<span class="advp">${F(L.elf_prog,{done:doneCount})}</span></div>`;
    }
    r.innerHTML+=`<ha-card class="np"><div class="hd">${esc(this._c.title)}<small>${dd}</small></div><div class="bd">${advHtml}<div class="scroll">
      <div class="who"><div class="elf">🧝</div><div><div class="n">${esc(name)}</div><div class="dt">${L.elf_duty}</div></div></div>
      ${q?`<div class="j"><b>${L.elf_joke}</b><br>${esc(q)}<br><span class="ans" id="ans" data-tap="🎁 ${esc(TR.elf_tap)}">${esc(a||"…")}</span></div>`:""}
      ${task?`<div class="task ${done?"done":""}" id="task">${done?"✅":"🎯"} <span>${L.elf_task} ${esc(task)}</span></div>`:""}
    </div></div></ha-card>`;
    const an=r.getElementById("ans");
    const rev=()=>{ if(!an||an.classList.contains("show")) return; an.classList.add("show"); this.dispatchEvent(new CustomEvent("nordpol-sfx",{detail:{type:"reveal"},bubbles:true,composed:true})); };
    an&&an.addEventListener("click",rev); keyAct(an, TR.elf_tap, rev);
    const t=r.getElementById("task"); const tog=()=>{ const d=this._getTask(key); this._setTask(key,!d); if(!d) this.dispatchEvent(new CustomEvent("nordpol-sfx",{detail:{type:"star"},bubbles:true,composed:true})); this._render(this._entityState()||this._builtin()); const nt=r.getElementById("task"); nt&&nt.focus(); };
    t&&t.addEventListener("click",tog); if(t){ keyAct(t, null, tog); t.setAttribute("aria-pressed", done?"true":"false"); }
    if(hasAdv){
      const ap=r.getElementById("advPrev"), ax=r.getElementById("advNext"), at=r.getElementById("advToday");
      ap&&ap.addEventListener("click",()=>{ this._selAdv=Math.max(1,vd-1); this._render(this._builtin()); });
      ax&&ax.addEventListener("click",()=>{ this._selAdv=Math.min(adv,vd+1); this._render(this._builtin()); });
      at&&at.addEventListener("click",()=>{ this._selAdv=null; this._render(this._builtin()); });
    }
    if(fid){
      let nf=r.getElementById(fid);
      if(!nf || nf.disabled){
        const alt=fid==="advPrev"?"advNext":(fid==="advNext"||fid==="advToday")?"advPrev":null;
        nf=alt?r.getElementById(alt):null;
        if(nf && nf.disabled) nf=null;
      }
      if(nf && nf.focus) nf.focus();
    }
  }
}

/* ---------- SLEIGH TRACKER ----------
   Santa flies WEST along local midnight. Each stop: [da, en, lat, lon, UTC offset in December, local arrival ("+" = next day)].
   The home city (config `home`) is inserted at its local `eta` (default 23:59) and the route is sorted by UTC time. */
/* Simplified world land outline (Natural Earth 110m, public domain), equirectangular: x = lon+180, y = 90-lat. */
const LAND = "M120.4,170L119.8,171L114.3,170.5L120.4,170ZM134.8,168L136.7,170L129.5,171L126,170.2L131.3,168L134.8,168ZM81,161.9L83.8,162.5L79.2,162.5L77.7,161.9L81,161.9ZM111.5,161L111.2,162.2L108.9,162.5L105,162.1L106.1,161.3L107.9,161.2L108.3,159.5L109.7,158.9L111.5,161ZM121.4,154.2L118,154.8L117.9,156.2L114.3,158L118.2,160.7L119.2,163.7L109.4,166.6L102.8,166.7L106.3,167.9L102.1,168.4L102,169.2L121.8,173.2L151.5,170.3L150.3,169.3L144.4,169.5L144.7,168.1L162.5,165.1L164.3,164.5L163.5,163.9L164.6,163.1L173.1,160.9L179.8,161.6L187.7,159.9L190.8,160.8L193.4,160L207.1,160.5L213.9,158.5L218.6,159.8L234.5,155.8L241.4,158L248.9,157.9L249.7,159.2L247.8,160.3L249.1,160.7L247.9,161.9L249.9,162.3L253.9,159.9L268,156.2L269.7,157.2L279.7,157.2L282.8,155.6L286.2,156.9L293.6,155.9L297.4,156.9L312.9,156.4L315.1,155.3L317.5,157L325.5,156.9L328.8,158.4L350.5,161.4L351.1,162.1L349.3,163.7L343.6,166.2L344.7,168.2L347,168.8L341.8,169.2L339.8,170.9L349.4,173.8L360,174.7L360,180L0,180L0,174.7L0.9,174.1L10,173.9L21.9,175.4L36.9,175L26.4,173.7L27.1,172L23.2,171.1L33.6,170.3L24.7,169.1L21.9,168L21.6,166.9L28.7,167.4L33.9,166.5L33.8,165.4L35.1,165.2L66.1,163.7L67.7,164.7L79.4,165.3L76.3,162.6L105.1,163.9L112.6,162.5L111.5,159.7L112.3,157.3L117,154.6L122.2,153.3L121.4,154.2ZM112.2,143.8L115,144.7L111.9,145.6L106.7,144L105.3,142.8L108.9,144.1L110.7,142.5L112.2,143.8ZM121.5,141.1L122,141.9L119.3,142.3L121.5,141.1ZM325.4,130.8L328.3,130.9L327.6,132.9L326,133.5L324.7,131.2L325.4,130.8ZM353,130.9L354.2,131.3L353.1,133.9L348.4,136.6L346.7,136.2L347,135.1L353,130.9ZM354.6,126.2L356.8,127.9L358.5,127.7L355.1,131.4L353.8,129.5L354.7,127.4L352.6,124.5L354.6,126.2ZM230.1,103.6L230.4,105.7L227.1,114.9L224,115L223.4,111.3L224.4,106.2L227.7,104.6L229.2,102L230.1,103.6ZM323.6,103.8L325.4,105L326.4,109L328.8,110.4L333.1,116.1L332.9,121.6L329.4,127.8L326.3,129L325,127.9L323.6,128.8L320.6,128L318.1,125.6L318.2,124.4L316.8,125.3L317.8,122.9L316,124.9L314.3,122.6L311.3,121.5L296.6,125L295,124.2L295.8,122.2L294.6,118.5L293.3,116.1L294.2,116.3L293.4,114.4L294.1,111.8L294.2,112.5L300.9,109.7L305.7,104.2L309.6,105L310.6,102.5L312.6,102.1L312.4,101.1L316.5,101.9L315.5,105L320.2,107.7L322.1,101L323.6,103.8ZM304.4,100.1L303.5,100.2L304,99.3L305.9,98.4L307.3,98.4L304.4,100.1ZM288.6,96.8L290.8,96.5L295.7,98.4L290.6,98.1L285.4,96.9L286.1,95.9L288.6,96.8ZM332,95.5L329.7,96.3L328.3,95.7L330,95L330.8,95.5L332.1,94.1L332,95.5ZM314.1,91.2L315.5,93.4L318.3,91.7L324.6,93.9L330.8,100.3L327.9,100.1L324.7,97.6L322.6,99.3L317.6,98.4L318.7,97.3L317.9,95.4L313.7,93.5L313,94.1L312,92.8L313.7,92.2L310.5,90.9L314.1,91.2ZM305.2,88.6L303.7,89.8L300.2,89.8L300.9,91.4L303.3,90.6L301.5,91.9L303.2,95.3L301.5,94.6L301,92.6L300.4,95.5L299.4,95.4L298.8,92.8L300,89.4L305.2,88.6ZM308.7,88.9L308.4,90.8L307.7,90.3L307.6,88.2L308.7,88.9ZM285.8,95.9L282.6,94.2L275.4,85L277.5,84.8L283.8,89.9L283.4,90.7L286.1,93.1L285.8,95.9ZM297.9,88.2L299,89.1L297.8,89.2L296.1,94L294.9,94.1L290.2,92.9L289,89.6L289.7,88L290.4,88.3L296.7,83.1L299.2,84.6L297.3,86.8L297.9,88.2ZM306.4,81.6L305.4,84.4L303.6,82.2L302.8,82.5L302.1,83.1L302.3,82L305.5,81L305.4,80.2L306.4,81.6ZM261.2,83.8L259.9,83.2L260.1,80.2L260.8,80.7L261.8,82.5L261.2,83.8ZM301.3,71.5L302.5,72.9L301.7,75.7L304,76.2L304.1,77.5L303.3,77L300.1,75L301.3,71.5ZM107.4,70.1L111.7,71.4L109,71.7L105.5,71.7L107.7,71.3L106.6,70.4L107.4,70.1ZM290.3,71.3L288.7,71.5L290.2,69.9L291,70.3L290.3,71.3ZM100.3,67.2L105.8,69.7L102.2,70.1L102.9,69.6L100.7,68.4L98.2,67.4L95,68.1L97.7,66.8L100.3,67.2ZM301.2,67.2L300.7,68L300.2,67.2L300.7,65.5L302,65L301.2,67.2ZM195.5,51.8L195.1,53.4L193.8,52.9L192.6,51.9L195.5,51.8ZM189.2,48.8L189.7,50.8L188.4,50.8L188.2,49L189.2,48.8ZM321,52.9L320.3,54.9L315.8,56.5L315.1,55.4L311,56.1L312,56.9L310.7,59L309.4,56.7L312.6,54.6L315.7,54.5L316.7,52.7L319.4,51.8L320.3,48.8L321.4,48.6L321.9,50L321,52.9ZM323.9,45.8L325.3,45.6L325.5,46.7L320,48.4L322,44.4L323.9,45.8ZM123.9,39.3L123.2,40.2L126.9,41.3L126.9,43.3L125.8,42.2L124.6,43.1L120.7,42.4L122.6,39.3L124.1,38.4L123.9,39.3ZM323.6,39.3L324.7,41L323.2,40.7L322.6,42.1L323.5,43.9L322.1,44L322.1,40.4L322.2,35.8L323.6,39.3ZM173.2,37.7L170,38.2L170.3,36.1L172.4,34.9L174.3,35.4L173.2,37.7ZM177,31.4L175.9,32.4L178,32.3L176.9,34L181.7,37.3L181.4,38.7L174.2,39.8L176.6,38.6L174.7,38L177.1,36L174.4,34.7L173.9,33.2L175,31.4L177,31.4ZM94.8,24.3L99.9,26.3L97.5,26.3L92.8,26.5L94.8,24.3ZM165.5,23.5L166.4,24.9L161.3,26.5L157.2,26L158.2,25.6L156,25.1L157.8,24.9L155.7,24.4L156.3,23.7L165.5,23.5ZM5,23.4L10.1,24L7.5,24.6L7,25.7L3.8,24.6L1.3,23.9L0,25L0,21L5,23.4ZM89.5,20.5L89.4,21.5L90.8,20.7L92.6,22.8L94.5,20.1L97.4,20.3L98.7,20.8L98.7,22.4L94.2,23.4L92.7,25.2L86.8,28L85.3,31.1L86.8,31.2L87.7,32.9L97.7,34.9L97.9,36.7L100.1,38.8L101.4,37.4L100.2,35.3L103.5,33.5L101.5,31.2L102.7,30.1L101.9,27.7L106.2,27.6L110.4,28.9L110.7,31L112.4,31.8L115.4,29.7L118.2,33.7L122.7,35.4L124.3,37.9L120,39.8L113.6,39.8L108.9,43.2L114.9,40.8L115.8,41.3L114.9,41.9L115.5,43.8L118.5,44.1L119.5,43L120.2,44.1L114.6,46.5L113.8,45.5L115.6,44.7L112.9,44.9L109.3,47L110,48.4L106.3,49.1L108.1,49.1L106,49.2L105.1,51.1L104.5,50.5L104.1,52.8L103.7,50.8L103,51.8L104.3,54.4L98.7,58.6L99.6,64.8L95.9,59.9L90.8,59.7L89.8,60.9L86.2,60.3L83.4,61.7L82.1,67.6L83.7,70.7L85.6,71.9L88,71.3L89.7,69L92.9,68.5L91.1,74.1L96.6,74.7L96.2,78.9L98.6,81.2L100.4,80.4L103.2,81.4L105.1,78.9L108.2,77.6L108.3,80.9L110.1,77.8L111.8,79.4L118.1,79.3L117.6,80.1L122.9,84L126,84.2L128.7,85.8L130,88.3L129.6,90.1L135.1,91.6L135.4,92.7L140,92.9L144.4,95.1L145.3,97.3L141.3,103.1L139.1,111.9L132.4,114.9L131.1,118.7L126.2,124.4L123.8,124.9L121.6,123.9L123.2,126.9L120.8,128.7L117.7,128.8L117.3,131L114.9,131.1L116.5,132.6L112.7,135.6L112.4,136.3L114.4,137.2L110.9,140.7L111.8,142.3L108.6,143.9L104.7,141.6L104.4,138.7L105.9,136.9L104.4,136.6L105.6,134.1L106.8,134.5L107.3,132.4L105.7,133.2L106.4,127.2L108.6,122.4L109.8,109.8L108.5,107.4L104,104.6L100.2,97.2L98.8,96.1L100.2,92.7L99,92.2L99.1,91.1L102.9,86.2L101.8,81.7L100.4,81.1L99.1,82.8L94.3,80.1L92.5,76.7L76.5,71.7L74.5,70.1L74,67.2L66.1,58.4L65.2,58.2L65.3,59.8L70.6,66.6L70,67.2L67.8,65.3L67.7,64L64.9,62.3L65.8,61.4L62.7,57L59.4,55.4L55.6,49.7L55.3,41.8L57.4,42.9L57.2,41L52.6,39.2L52.1,37.7L45.9,31.9L32.9,29.1L28.3,30.8L29.4,28.7L21.6,34L15.2,35.6L22.3,32.4L23,31.1L18,31.3L18.1,30.4L13.9,28.5L15.4,26.9L19.2,26.2L18.5,25.6L19.2,25.2L15,25.6L11.9,24.3L18.3,23.9L13.2,21.6L23.4,18.6L43.5,21.1L51.9,19.5L71.1,22.6L72.2,22.1L71.2,21.7L71.8,21.3L73.8,21.2L78.5,22.4L82.3,21.4L83.9,21.8L83.9,22.7L85.8,20.9L83.5,19.9L84.8,18.1L89.5,20.5ZM65.8,16.9L70.1,17L71.8,18.3L71.6,16.9L74.6,17.3L75.5,19L78.9,20.4L77.3,20.5L77.6,21.2L72.9,20.9L63.9,20.8L62.7,20L67.6,19.6L62.1,19.5L63.9,18.7L60.6,18.4L65.8,16.9ZM103.7,16.9L100.2,17.2L99.6,16.2L103.7,16.9ZM93.4,16.8L94.2,17.5L97.7,16.2L99.3,17.9L102.2,17.3L107.8,18.4L112.1,19.9L113,20.8L111.2,21.3L118.1,23.1L116.1,25L112,23.7L115.3,26.6L115,27.3L111.2,26.3L113.8,28.1L105.2,25.3L101.4,25.4L106,24.5L107.1,22.3L101,19.8L91.3,19.6L89.8,17.8L91.6,16.5L94.2,16.2L93.4,16.8ZM79.6,16.2L82.9,16.5L81.9,17L83.5,17.4L83.3,18.3L81.6,18.7L77.5,17.5L79.6,17.3L78.5,16.6L79.6,16.2ZM86.8,17.2L84.6,17.9L84.5,16.1L89.5,16.1L86.8,17.2ZM59.5,18.6L56.9,19.1L54.1,18.1L56.1,16.3L55.1,15.7L58.5,15.6L64.5,16.5L59.5,18.6ZM325.1,14.4L319,15.4L317,14.7L318.8,13.9L325.1,14.4ZM81.5,13.3L81.8,15L79.1,14.4L77.4,13.7L81.5,13.3ZM71.8,13.8L74.1,14L73.7,15L63.7,15L62.3,14.8L64.6,13.5L70.9,14.5L69.5,13.6L71.8,13.8ZM237.5,19.3L233.7,19.2L231.5,18L235.6,14.9L241.2,13.7L248.9,13.5L238.5,15.7L235.4,17.6L237.5,19.3ZM85.3,12.9L90.8,14.4L98.9,14.3L99.9,14.7L99.5,15.3L87.6,15.2L86.1,13.7L82.9,13.2L85.3,12.9ZM63.8,12.4L62.9,13.5L57.1,13.9L63.8,12.4ZM287,13L294.1,14.2L289.4,15.8L303.2,17L303.3,16.3L307,16.4L311.3,19.2L312.3,18.2L319.9,18.5L319.1,17.6L320.5,17.2L339,19.1L340.9,20.6L347.8,20.4L349.6,21.3L350.8,21L350.5,19.9L358.6,20.6L360,21L360,25L357.4,25.4L359.5,27.4L353.7,28.3L350.3,30.1L343.5,30.1L342,31.8L343.2,32.4L342.1,35.1L336.8,39L335.9,33.2L343.7,28.9L344.5,27.4L340.1,29.5L339.3,28.2L336.7,28.6L334.2,30.2L335,30.9L322.2,31L315.1,35.3L319.9,35.8L321.4,37.8L318.2,43.7L314.9,46.6L312.3,46.7L307.5,50.2L309.5,53.2L309.1,54.9L306.5,55.6L306.1,53.3L306.9,53.1L304.7,51.9L305.3,50.4L301.1,51.1L301.6,49.1L298,50.8L298.9,52.6L302.4,52.5L299.2,55.1L301.9,58.3L301.7,61.8L295.9,67.2L290.8,68.6L290.4,69.7L288.5,68.3L285.9,70.2L289.3,76.6L289.2,78.3L285.2,81.4L285.1,80.1L280.1,76.6L279.2,80.8L283,84.5L284.2,88.7L281.4,87.2L280.1,83.5L278.3,82.2L278.8,78.6L277.2,73.1L274.2,74L274.3,71.8L271.4,67.2L267,68.5L266.5,69.8L260.3,74.1L259.9,79.6L257.5,82L253.5,74L252.6,68.6L250.5,69.1L246.4,64.6L237.4,64.3L236.5,62.9L234.7,63.5L231.5,62.1L230.1,59.9L228,60L230.8,65.2L231.6,64.2L231.8,66L234,65.9L236.4,63.6L236.8,65.8L239.8,67.7L235.3,72.8L223.5,77.4L222.6,73.2L214.6,61.9L214.9,60.5L213.9,62.4L212.4,60.1L216.9,68L217.5,71.4L223.3,77.6L222.7,78.3L224.6,79.6L231.1,78L230.6,80.8L226.6,87.1L220.3,92.6L218.7,95.9L220.8,104.7L214.8,109.8L215.5,114.1L212.6,115.7L212.2,118.8L208.2,122.8L200.1,124.8L198.4,124.1L193.9,111.7L191.6,106.7L193.7,100.7L191.9,95L188.8,91.1L189.4,86.3L188.5,85.2L185.9,85.7L184.3,83.7L178,85.3L171,85.2L163.4,77.8L162.4,75.3L163.9,71.9L163,68.1L165.6,63.7L170.4,60.1L170.7,57.4L174.1,54.2L177.8,54.8L181.5,53.4L189.5,52.6L191.1,53.1L190.3,56.2L199.1,59.7L201.5,57.2L208.9,59.1L213.8,59L216.2,53.3L207.6,53.3L206.2,50.5L213.5,48L218.3,49.1L221.7,48L216.7,44.8L219.1,42.7L215,43.7L216.3,44.9L213.9,45.6L212.5,44.7L213.3,43.9L210.7,43.4L207.7,47.4L208.8,48.9L202.6,49.7L204,52.3L203.1,52.1L202.5,53.6L199.4,49.7L199.5,48.3L193.1,44.3L192.6,45.9L198.5,49.8L196.9,49.6L196.1,52L195.4,50L188.9,45.6L183.1,46.9L183,48.1L180.8,49L180.1,51.3L177.9,53.3L174.6,54.1L171.1,53.1L170.6,47L178.6,46L178.8,44L175.4,41.3L178.4,41.4L178.1,40.2L181.3,39.9L184.7,36.9L188.1,36.5L188.5,32.9L190.6,32.3L190.9,33.5L189.7,34.5L190.9,36L199.7,35.6L201.3,34.8L201.6,32.6L204.1,33L204.4,31.6L203.3,30.8L209.1,30L202.9,30.2L201.3,29.3L201.5,26.8L205.4,24.9L202.2,24.3L197.8,27.3L197.1,28.7L198.8,29.9L196.8,31.3L195.9,33.9L192.9,34.6L190.4,30.5L188.4,31.7L185.7,31.4L185,28L194.8,22.2L204.5,19L208.2,18.8L211.3,19.5L210,19.8L211.1,20.4L220.3,22.1L221.1,23.2L220,23.7L213.2,23.4L214.8,24.1L214.9,25.6L217,26.2L217.2,24.9L219.6,25.5L222.1,23.5L223.9,23.9L224.5,23.2L223.5,21.4L226.3,21.7L226.8,22.3L225.6,23L226.3,23.3L233.7,21.1L239.9,21.7L241.1,21.1L240.6,20.1L248.5,21.9L249.2,21.4L246.9,20.5L246.7,19L249.2,17.2L252.6,17.2L251.8,18.6L253.7,21.6L251.3,23.7L252.4,23.8L255.1,22.2L253.6,20.4L254.4,19.4L253.1,18.6L254.7,17.2L256.4,18.8L255.9,18.1L257.6,17.7L261.5,18.2L260.5,16.4L266.8,16.1L266,15.5L267.2,14.9L280.8,13.6L284.4,12.3L287,13ZM285.1,11.7L279.4,12.1L282.1,10.7L285.1,11.7ZM198.3,10.3L201.5,11L199,11.4L197.1,13.2L193.2,12L190.4,10.3L198.3,10.3ZM205.4,9.6L207.4,9.9L205.9,10.5L198.5,10.1L205.4,9.6ZM279.9,11.1L271.2,9.7L275.9,8.7L280.2,10.2L279.9,11.1ZM93,10.3L94.2,10.7L89.2,11.8L83.9,10.3L83.3,9.8L85.3,8.8L87.6,8.7L93,10.3ZM111.5,6.9L118.1,7.6L103.1,10.7L104.6,11.5L100.2,12.8L102.1,13.2L90.5,13.5L92.2,12.8L91.7,12.1L95,12.5L92,11.6L94.9,10.7L93.1,9.7L98.2,9.5L92.4,9.5L88.4,8.1L111.5,6.9ZM152.9,6.5L159.2,7.3L148.6,8L167.8,8.7L160,9.8L162.3,9.9L160.3,11.2L161.5,13L158.3,13.4L160.2,13.9L160.4,14.8L159.3,14.8L160.6,15.7L156.4,16.7L157.7,17.8L155.2,17.7L158.2,19.3L154.5,18.6L153.6,19.8L157.7,19.9L140.2,24.5L137.2,27.3L136.6,29.9L133.7,29.1L130.8,28.6L126.3,23.9L126,22.8L129.1,20.1L125.3,20.4L125.6,19.2L128.6,19.4L124.2,18.3L125.3,17.4L122.7,15.3L118.7,13.9L111.5,13.9L108.6,13L113.2,12.6L106.8,11.6L114.3,10.6L112,9.9L119.7,8L135.5,8.3L133.2,7.4L136.6,6.8L152.9,6.5Z";
const STOPS = [
 ["Fiji","Fiji",-18.1,178.4,12,"23:00"], ["New Zealand","New Zealand",-41.3,174.8,13,"00:30+"], ["Australien","Australia",-33.9,151.2,11,"23:30"],
 ["Japan","Japan",35.7,139.7,9,"23:30"], ["Kina","China",39.9,116.4,8,"23:30"], ["Indien","India",28.6,77.2,5.5,"23:30"],
 ["Dubai","Dubai",25.2,55.3,4,"23:30"], ["Kenya","Kenya",-1.3,36.8,3,"23:30"], ["Grækenland","Greece",38,23.7,2,"23:30"],
 ["Italien","Italy",41.9,12.5,1,"23:15"], ["Tyskland","Germany",52.5,13.4,1,"23:35"], ["England","England",51.5,-0.1,0,"23:50"],
 ["Island","Iceland",64.1,-21.9,0,"00:30+"], ["Brasilien","Brazil",-15.8,-47.9,-3,"23:50"], ["New York","New York",40.7,-74,-5,"23:50"],
 ["Mexico","Mexico",19.4,-99.1,-6,"23:50"], ["Hawaii","Hawaii",21.3,-157.8,-10,"23:50"]
];
const STOP_NAMES = {
 fr: {"New Zealand":"Nouvelle-Zélande","Australia":"Australie","Japan":"Japon","China":"Chine","India":"Inde","Dubai":"Dubaï","Greece":"Grèce","Italy":"Italie","Germany":"Allemagne","England":"Angleterre","Iceland":"Islande","Brazil":"Brésil","Mexico":"Mexique","Hawaii":"Hawaï","Fiji":"Fidji"},
 de: {"New Zealand":"Neuseeland","Australia":"Australien","Japan":"Japan","China":"China","India":"Indien","Dubai":"Dubai","Kenya":"Kenia","Greece":"Griechenland","Italy":"Italien","Germany":"Deutschland","England":"England","Iceland":"Island","Brazil":"Brasilien","Mexico":"Mexiko","Hawaii":"Hawaii","Fiji":"Fidschi"},
 es: {"New Zealand":"Nueva Zelanda","Australia":"Australia","Japan":"Japón","China":"China","India":"India","Dubai":"Dubái","Kenya":"Kenia","Greece":"Grecia","Italy":"Italia","Germany":"Alemania","England":"Inglaterra","Iceland":"Islandia","Brazil":"Brasil","Mexico":"México","Hawaii":"Hawái","Fiji":"Fiyi"},
 sv: {"New Zealand":"Nya Zeeland","Australia":"Australien","Japan":"Japan","China":"Kina","India":"Indien","Dubai":"Dubai","Kenya":"Kenya","Greece":"Grekland","Italy":"Italien","Germany":"Tyskland","England":"England","Iceland":"Island","Brazil":"Brasilien","Mexico":"Mexiko","Hawaii":"Hawaii","Fiji":"Fiji"},
 nb: {"New Zealand":"New Zealand","Australia":"Australia","Japan":"Japan","China":"Kina","India":"India","Dubai":"Dubai","Kenya":"Kenya","Greece":"Hellas","Italy":"Italia","Germany":"Tyskland","England":"England","Iceland":"Island","Brazil":"Brasil","Mexico":"Mexico","Hawaii":"Hawaii","Fiji":"Fiji"},
 nl: {"New Zealand":"Nieuw-Zeeland","Australia":"Australië","Japan":"Japan","China":"China","India":"India","Dubai":"Dubai","Kenya":"Kenia","Greece":"Griekenland","Italy":"Italië","Germany":"Duitsland","England":"Engeland","Iceland":"IJsland","Brazil":"Brazilië","Mexico":"Mexico","Hawaii":"Hawaï","Fiji":"Fiji"},
 fi: {"New Zealand":"Uusi-Seelanti","Australia":"Australia","Japan":"Japani","China":"Kiina","India":"Intia","Dubai":"Dubai","Kenya":"Kenia","Greece":"Kreikka","Italy":"Italia","Germany":"Saksa","England":"Englanti","Iceland":"Islanti","Brazil":"Brasilia","Mexico":"Meksiko","Hawaii":"Havaiji","Fiji":"Fidži"},
 pl: {"New Zealand":"Nowa Zelandia","Australia":"Australia","Japan":"Japonia","China":"Chiny","India":"Indie","Dubai":"Dubaj","Kenya":"Kenia","Greece":"Grecja","Italy":"Włochy","Germany":"Niemcy","England":"Anglia","Iceland":"Islandia","Brazil":"Brazylia","Mexico":"Meksyk","Hawaii":"Hawaje","Fiji":"Fidżi"},
 it: {"New Zealand":"Nuova Zelanda","Australia":"Australia","Japan":"Giappone","China":"Cina","India":"India","Dubai":"Dubai","Kenya":"Kenya","Greece":"Grecia","Italy":"Italia","Germany":"Germania","England":"Inghilterra","Iceland":"Islanda","Brazil":"Brasile","Mexico":"Messico","Hawaii":"Hawaii","Fiji":"Figi"},
 pt: {"New Zealand":"Nova Zelândia","Australia":"Austrália","Japan":"Japão","China":"China","India":"Índia","Dubai":"Dubai","Kenya":"Quénia","Greece":"Grécia","Italy":"Itália","Germany":"Alemanha","England":"Inglaterra","Iceland":"Islândia","Brazil":"Brasil","Mexico":"México","Hawaii":"Havai","Fiji":"Fiji"},
 cs: {"New Zealand":"Nový Zéland","Australia":"Austrálie","Japan":"Japonsko","China":"Čína","India":"Indie","Dubai":"Dubaj","Kenya":"Keňa","Greece":"Řecko","Italy":"Itálie","Germany":"Německo","England":"Anglie","Iceland":"Island","Brazil":"Brazílie","Mexico":"Mexiko","Hawaii":"Havaj","Fiji":"Fidži"},
 hu: {"New Zealand":"Új-Zéland","Australia":"Ausztrália","Japan":"Japán","China":"Kína","India":"India","Dubai":"Dubaj","Kenya":"Kenya","Greece":"Görögország","Italy":"Olaszország","Germany":"Németország","England":"Anglia","Iceland":"Izland","Brazil":"Brazília","Mexico":"Mexikó","Hawaii":"Hawaii","Fiji":"Fidzsi-szigetek"}
};
const hm = s => { const plus=/\+$/.test(s); const [h,m]=String(s||"0:0").replace("+","").split(":").map(Number); if(!Number.isFinite(h)) return 0; return h*60+(Number.isFinite(m)?m:0)+(plus?1440:0); };
function tzOffsetH(tz, y, mo=11, dd=24){ if(!tz) return null; try{ const d=new Date(Date.UTC(y,mo,dd,12));
  const p=new Intl.DateTimeFormat("en-US",{timeZone:tz,hourCycle:"h23",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"}).formatToParts(d).reduce((a,x)=>(a[x.type]=x.value,a),{});
  return Math.round((Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute)-d)/900000)/4; }catch(e){ return null; } }
function sleighHome(c, hass, tr, now){
  const cfg=c||{}, hc=(hass&&hass.config)||{};
  const h=typeof cfg.home==="object"&&cfg.home?cfg.home:{name:cfg.home};
  const tz=cfg.time_zone||hc.time_zone;
  const y=eventYear(nowInTz(tz, now), cfg), [dmo,dday]=dateMD(cfg);
  const lat=+(h.lat??h.latitude??cfg.latitude??hc.latitude??51.5), lon=+(h.lon??h.longitude??cfg.longitude??hc.longitude??0);
  let off=h.utc_offset??cfg.utc_offset;
  if(off==null) off=tzOffsetH(h.tz||h.time_zone||cfg.time_zone||hc.time_zone, y, dmo, dday);
  if(off==null) off=-new Date(Date.UTC(y,dmo,dday)).getTimezoneOffset()/60;
  return {name:h.name||hc.location_name||tr.sl_home, lat, lon, off:+off};
}
function sleighRoute(c, hass, tr, now){
  const cfg=c||{}, H=sleighHome(cfg, hass, tr, now), lg=langOf(cfg), t0=hm(cfg.eta||"23:59")-H.off*60;
  const extra=(cfg.extra_stops||[]).map(s=>[s.name,s.name,+s.lat,+s.lon,+s.utc_offset,s.local||"23:30"]);
  /* All stops are shifted by the same amount as your ETA (default 23:59), so Santa reaches every place at the same local clock time
     and the route stays east→west no matter what ETA/location is configured. */
  const sh=hm(cfg.eta||"23:59")-1439;
  let R=[...STOPS,...extra].map(s=>({name:lg==="da"?s[0]:((STOP_NAMES[lg]&&STOP_NAMES[lg][s[1]])||s[1]), lat:s[2], lon:s[3], t:hm(s[5])+sh-s[4]*60}))
    .filter(s=>Math.abs(s.t-t0)>=8 && Math.hypot(s.lat-H.lat,s.lon-H.lon)>=4 && s.name.toLowerCase()!==String(H.name).toLowerCase() && !(cfg.skip_stops||[]).includes(s.name));
  R.push({name:H.name+" 🏠", lat:H.lat, lon:H.lon, t:t0, home:true}); R.sort((a,b)=>a.t-b.t);
  /* drop stops that would force an implausible hop (e.g. a home in southern Africa squeezed between two distant stops) */
  const gcd=(a,b)=>{ const r=Math.PI/180, co=Math.sin(a.lat*r)*Math.sin(b.lat*r)+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.cos((a.lon-b.lon)*r); return Math.acos(Math.max(-1,Math.min(1,co)))*6371; };
  for(let g=0; g<40; g++){ let rm=-1; for(let i=0;i<R.length-1;i++){ const a=R[i], b=R[i+1];
      if(gcd(a,b)/Math.max(b.t-a.t,1) > 6500/60){ rm = b.home ? i : (a.home ? i+1 : i); break; } }
    if(rm<0) break; R.splice(rm,1); }
  const np=tr.sl_np; R.unshift({name:np, lat:84, lon:179.5, t:R[0].t-45}); R.push({name:np, lat:84, lon:-170, t:R[R.length-1].t+90});
  return { H, t0, R };
}
function sleighPhase(sc, hass, tr, nowMs, cache){
  const cfg=sc||{};
  const now=new Date(nowMs);
  const tz=cfg.time_zone||(hass&&hass.config&&hass.config.time_zone);
  const y=eventYear(nowInTz(tz, now), cfg);
  let cObj=cache;
  if(!cObj || cObj.y!==y){
    const {H, R}=sleighRoute(cfg, hass, tr, now);
    cObj={y, H, R};
  }
  const {H, R}=cObj;
  const [mo, d]=dateMD(cfg);
  const base=Date.UTC(y, mo, d);
  const real=(nowMs - base)/60000;
  let phase="done";
  if(real > R[R.length-1].t + 30) phase="after";
  else if(real < Math.min(-H.off*60, R[0].t - 120)) phase="parked";
  else if(real <= R[0].t) phase="pre";
  else if(real <= R[R.length-1].t) phase="fly";
  return { phase, cache: cObj };
}
class NordpolSleigh extends HTMLElement {
  static getStubConfig(){ return {eta:"23:59"}; }
  static getConfigForm(){
    return {
      schema:[
        {type:"grid", schema:[
          {name:"language", selector:{select:{mode:"dropdown", options:LANG_OPTS}}},
          {name:"title", selector:{text:{}}}
        ]},
        {type:"grid", schema:[
          {name:"eta", default:"23:59", selector:{text:{}}},
          {name:"date", selector:{text:{}}}
        ]},
        {type:"grid", schema:[
          {name:"time_zone", selector:{text:{}}},
          {name:"eve_checklist", default:"auto", selector:{select:{mode:"dropdown", options:EVE_OPTS}}}
        ]},
        {name:"telemetry_position", default:"bottom", selector:{select:{mode:"dropdown", options:TEL_POS_OPTS}}}
      ],
      assertConfig(c){ assertObj(c); },
      computeLabel: mkLabel(),
      computeHelper: mkHelper()
    };
  }
  _telPos(){ return String((this._c&&this._c.telemetry_position)||"").toLowerCase()==="top"?"top":"bottom"; }
  setConfig(c){ this._c=Object.assign({eta:"23:59"}, c||{}); this._t=T(this._c); this._tr=TRaw(this._c); this._demo=false; this._eveForce=false; this._rooftopAlerted=false; this._route=null; this._eveKey=null; this._lastDemoPhase=null; this._build(); }
  set hass(h){ const prev=this._hass, pc=prev&&prev.config||{}, hc=h&&h.config||{}; this._hass=h; if(!this._c) return;
    if(!prev || pc.time_zone!==hc.time_zone || pc.location_name!==hc.location_name || pc.latitude!==hc.latitude || pc.longitude!==hc.longitude){ this._makeRoute(); this._drawBase(); this._tick(); } }
  getCardSize(){ return 6; }
  getGridOptions(){ return {columns:"full", rows:"auto"}; }
  _distKm(lat1,lon1,lat2,lon2){
    const R=6371, r=Math.PI/180, dLat=(lat2-lat1)*r, dLon=(lon2-lon1)*r;
    const a=Math.sin(dLat/2)**2 + Math.cos(lat1*r)*Math.cos(lat2*r)*Math.sin(dLon/2)**2;
    return 2*R*Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0,1-a)));
  }
  _home(){ return sleighHome(this._c, this._hass, this._tr, new Date()); }
  _makeRoute(){ if(!this._c) return; const {H, t0, R}=sleighRoute(this._c, this._hass, this._tr, new Date()); this._homeName=H.name; this._homeLat=H.lat; this._homeLon=H.lon; this._homeT=t0; this._homeOff=H.off; this._route=R; }
  _build(){
    const r=this.shadowRoot||this.attachShadow({mode:"open"}); r.innerHTML=""; const t=this._t;
    css(r, BASE_CSS+`
      .map{position:relative;width:100%;aspect-ratio:2/1;border-radius:14px;overflow:hidden;
        background:radial-gradient(ellipse at 50% 120%,#173a6a 0%,#0a1630 60%,#050b1c 100%);border:1px solid rgba(255,214,120,.35)}
      svg{position:absolute;inset:0;width:100%;height:100%}
      .st{display:grid;gap:8px;margin-top:12px}
      .row{display:grid;grid-template-columns:1.4fr 2fr auto;gap:10px;align-items:center;font-size:14px}
      .pb{height:10px;border-radius:999px;background:rgba(255,255,255,.12);overflow:hidden}
      .pb i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#d6202f,#ffd878,#2ecc71)}
      .big{margin-top:12px;padding:12px 14px;border-radius:14px;background:rgba(14,110,58,.45);border:1px solid rgba(126,240,168,.5);font-size:16px;font-weight:700;line-height:1.4}
      .eta{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:10px;padding:10px 14px;border-radius:14px;
        background:rgba(214,32,47,.35);border:1px solid rgba(255,120,120,.5);font-weight:800;font-size:18px}
      .eta span:last-child{font-variant-numeric:tabular-nums;color:#ffd878;text-align:right}
      .rooftop-alert{margin-top:10px;padding:10px 12px;border-radius:14px;font:800 clamp(12.5px,1.25vw,15px)/1.35 system-ui,sans-serif;text-align:center;
        color:#231302;background:linear-gradient(110deg,#ffe07d,#fff3c4,#ffd054,#ffe07d);background-size:240% 100%;
        border:1.5px solid #fff6cf;box-shadow:0 0 18px rgba(255,216,120,.55),0 6px 16px rgba(0,0,0,.45);animation:rooftop-glow 3.2s linear infinite}
      @keyframes rooftop-glow{0%{background-position:0% 50%}100%{background-position:240% 50%}}
      .tel-strip{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:10px}
      .tel-cell{min-width:0;padding:7px 6px;border-radius:11px;text-align:center;background:rgba(255,255,255,.07);border:1px solid rgba(255,214,120,.28);box-sizing:border-box}
      .tel-k{font-size:clamp(9.5px,2.5cqi,11px);color:#cfe8d8;text-transform:uppercase;letter-spacing:.35px;overflow-wrap:anywhere;line-height:1.15}
      .tel-v{margin-top:2px;font-size:clamp(11.5px,3.1cqi,14.5px);font-weight:800;font-variant-numeric:tabular-nums;color:#ffd878;overflow-wrap:anywhere}
      .recent-del{margin-top:8px;padding:6px 10px;border-radius:10px;background:rgba(0,0,0,.24);border:1px solid rgba(126,240,168,.28);
        font:600 clamp(11px,1.05vw,13px)/1.35 system-ui,sans-serif;color:#d9f3e3;overflow-wrap:anywhere}
      .news{margin-top:10px;font-size:14px;opacity:.92;line-height:1.45}
      .demobar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:auto;padding-top:8px}
      .demobtn{appearance:none;font:700 clamp(12.5px,1.1vw,14px) system-ui,sans-serif;padding:7px 13px;border-radius:999px;cursor:pointer;color:#fff8e7;
        background:rgba(255,255,255,.1);border:1px solid rgba(255,214,120,.45);max-width:100%;box-sizing:border-box;transition:background .15s,border-color .15s}
      .demobtn:hover{background:rgba(255,255,255,.18);border-color:#ffd878}
      .demobtn.on{background:linear-gradient(180deg,#d6202f,#8d0f19);border-color:#ffd878}
      .evechk{margin-top:10px;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.07);border:1px solid rgba(255,214,120,.38);box-sizing:border-box;max-width:100%;transition:border-color .25s,box-shadow .25s}
      .evechk.all-done{border-color:#ffd878;box-shadow:0 0 18px rgba(255,216,120,.38)}
      .evechk[hidden]{display:none}
      .eve-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;font:700 clamp(12px,1.2vw,14.5px) system-ui,sans-serif;color:#ffd878;margin-bottom:6px;flex-wrap:wrap}
      .eve-meta{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap}
      .eve-count{font-size:11px;font-variant-numeric:tabular-nums;padding:2px 7px;border-radius:999px;background:rgba(255,214,120,.16);border:1px solid rgba(255,214,120,.45);color:#ffeab8}
      .eve-done{font-size:11.5px;padding:2px 8px;border-radius:999px;background:rgba(14,110,58,.72);border:1px solid rgba(255,216,120,.75);color:#fff8e7;animation:eve-sparkle 1.4s ease-in-out infinite alternate}
      @keyframes eve-sparkle{from{box-shadow:0 0 4px rgba(255,216,120,.35)}to{box-shadow:0 0 14px rgba(255,216,120,.9)}}
      .eve-prog{height:6px;border-radius:999px;background:rgba(255,255,255,.12);overflow:hidden;margin-bottom:8px}
      .eve-prog i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#f59e0b,#ffd878,#fff3c4);transition:width .25s ease}
      .eve-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
      @media (max-width: 480px){.eve-list{grid-template-columns:minmax(0,1fr)}}
      .eve-item{appearance:none;display:flex;align-items:center;gap:6px;width:100%;min-height:32px;box-sizing:border-box;padding:6px 8px;border-radius:10px;border:1px solid rgba(255,214,120,.3);
        background:rgba(0,0,0,.22);color:#fff8e7;font:600 clamp(11px,1.05vw,13px)/1.25 system-ui,sans-serif;text-align:left;cursor:pointer;overflow-wrap:anywhere}
      .eve-item:hover{border-color:#ffd878;background:rgba(255,255,255,.1)}
      .eve-item.done{background:rgba(14,110,58,.48);border-color:rgba(126,240,168,.55);color:#cfe8d8;text-decoration:line-through}
      #info{display:flex;flex-direction:column;flex:1}
      .bd.tel-top #info{flex:0 0 auto;margin-bottom:10px}
      .bd.tel-top .rooftop-alert{margin-top:2px}
      .bd.tel-top #rooftop-slot:empty + #info-body > :first-child{margin-top:2px}
      :host(.tab){display:block;height:100%}
      :host(.tab) .np{height:100%;display:flex;flex-direction:column;box-sizing:border-box}
      :host(.tab) .hd{padding:12px 16px 6px;font-size:clamp(19px,2vw,26px);gap:6px;cursor:pointer}
      :host(.tab) .hd small{font-size:clamp(11px,1.05vw,14px);text-align:right;white-space:nowrap}
      :host(.tab) .bd{flex:1;min-height:0;display:flex;flex-direction:column;padding:4px 14px 12px}
      :host(.tab) .map{flex:0 1 auto;width:100%;aspect-ratio:2.3/1;min-height:110px}
      :host(.tab) .st{gap:6px;margin-top:10px}
      :host(.tab) .row{grid-template-columns:minmax(0,max-content) minmax(56px,1fr) auto;gap:8px;font-size:clamp(12px,1.25vw,15.5px)}
      :host(.tab) .row > span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
      :host(.tab) .pb{height:12px}
      :host(.tab) .big{font-size:clamp(13.5px,1.4vw,16.5px);margin-top:10px;padding:10px 13px;line-height:1.4}
      :host(.tab) .eta{font-size:clamp(14px,1.5vw,18.5px);padding:9px 13px;margin-top:10px}
      :host(.tab) .news{font-size:clamp(12.5px,1.15vw,15px);margin-top:8px;line-height:1.45}
    `);
    this._lastInfoHtml=null; this._lastRooftopHtml=null;
    const telTop=this._telPos()==="top";
    const mapHtml=`<div class="map"><svg id="svg" viewBox="-10 -10 380 200" preserveAspectRatio="none"></svg></div>`;
    const infoHtml=`<div id="info"><div id="rooftop-slot"></div><div id="info-body"></div></div>`;
    r.innerHTML+=`<ha-card class="np"><div class="hd" id="hd">${this._c.title?esc(this._c.title):t.sl_title}<small id="mode">${t.sl_radar}</small></div><div class="bd${telTop?" tel-top":""}" data-telemetry-position="${telTop?"top":"bottom"}">
      ${telTop?infoHtml+mapHtml:mapHtml+infoHtml}
      <div class="evechk" id="evechk" hidden></div>
      <div class="demobar"><button type="button" class="demobtn" id="demobtn">${t.sl_btn_demo}</button></div></div></ha-card>`;
    const demo=()=>{ this._demo=!this._demo; this._eveForce=false; this._rooftopAlerted=false; this._demoStart=Date.now(); this._tick(); };
    longPress(r.getElementById("hd"),900,demo); keyAct(r.getElementById("hd"), null, demo);
    r.getElementById("demobtn").addEventListener("click",()=>{ demo(); this.dispatchEvent(new CustomEvent("nordpol-sfx",{detail:{type:this._demo?"sleigh":"tap"},bubbles:true,composed:true})); });
    if(this._hass||this._c.home&&typeof this._c.home==="object"){ this._makeRoute(); this._drawBase(); this._tick(); }
  }
  startEvePreview(){
    if(!this._route) this._makeRoute();
    if(!this.shadowRoot.querySelector("#svg line")) this._drawBase();
    this._demo=true; this._eveForce=true; this._rooftopAlerted=false; this._eveKey=null;
    this._demoStart=Date.now()-27000;
    this._tick();
  }
  _xy(lat,lon){ return [lon+180, 90-lat]; }
  _path(pts){ let d=""; for(let i=0;i<pts.length;i++){ const [la,lo]=pts[i];
      if(i===0){ const [x,y]=this._xy(la,lo); d+=`M${x},${y}`; continue; }
      const [pla,plo]=pts[i-1]; const dl=lo-plo;
      if(Math.abs(dl)>180){ const w=dl>0?-1:1; const edge=w<0?-180:180; const span=w<0?(plo+180)+(180-lo):(180-plo)+(lo+180);
        const f=Math.abs(edge-plo)/span; const lat=pla+(la-pla)*f; const [x1,y1]=this._xy(lat,edge); const [x2,y2]=this._xy(lat,-edge); d+=`L${x1},${y1}M${x2},${y2}`; }
      const [x,y]=this._xy(la,lo); d+=`L${x},${y}`; } return d; }
  _drawBase(){
    const svg=this.shadowRoot.getElementById("svg"); if(!svg||!this._route) return; let s="";
    for(let x=0;x<=360;x+=30) s+=`<line x1="${x}" y1="0" x2="${x}" y2="180" stroke="rgba(120,170,255,.12)" stroke-width=".4"/>`;
    for(let y=0;y<=180;y+=30) s+=`<line x1="0" y1="${y}" x2="360" y2="${y}" stroke="rgba(120,170,255,.12)" stroke-width=".4"/>`;
    for(let i=0;i<70;i++){ const x=(i*97)%360, y=(i*53)%180; s+=`<circle cx="${x}" cy="${y}" r="${(i%3)*0.25+0.25}" fill="rgba(255,255,255,${0.2+(i%5)/10})"/>`; }
    s+=`<path d="${LAND}" fill="rgba(46,204,113,.16)" stroke="rgba(126,240,168,.4)" stroke-width=".35" stroke-linejoin="round"/>`;
    s+=`<path d="${this._path(this._route.map(p=>[p.lat,p.lon]))}" fill="none" stroke="rgba(255,214,120,.35)" stroke-width=".7" stroke-dasharray="2 2"/>`;
    s+=`<path id="done" d="" fill="none" stroke="#ffd878" stroke-width="1.2"/>`;
    this._route.forEach((p,i)=>{ const [x,y]=this._xy(p.lat,p.lon); const home=!!p.home;
      s+=`<circle cx="${x}" cy="${y}" r="${home?2.6:1.4}" fill="${home?"#ff3b4a":"#fff"}" ${home?'stroke="#ffd878" stroke-width=".8"':''}/>`;
      if(home) s+=`<text x="${x+3}" y="${y-3}" font-size="9" fill="#ffd878" font-weight="700" paint-order="stroke" stroke="#061024" stroke-width="2" stroke-linejoin="round">${esc(this._homeName)}</text>`; });
    s+=`<g id="sl"><circle r="6" fill="rgba(255,60,74,.35)">${reducedMotion()?"":`<animate attributeName="r" values="3;8;3" dur="1.6s" repeatCount="indefinite"/>`}</circle><text font-size="12" text-anchor="middle" dy="4">🛷</text></g>`;
    svg.innerHTML=s;
  }
  _dlabel(){ const [mo,d]=dateMD(this._c); return new Date(2000,mo,d).toLocaleDateString(this._tr.locale,{day:"numeric",month:"long"}); }
  _wall(now){ return nowInTz(this._c.time_zone||(this._hass&&this._hass.config&&this._hass.config.time_zone), now); }
  _base(now){ const [mo,d]=dateMD(this._c); return Date.UTC(eventYear(this._wall(now),this._c),mo,d); }   // celebration day 00:00 UTC (default 24/12)
  _pos(min){
    const R=this._route; if(min<=R[0].t) return {i:0,f:0,lat:R[0].lat,lon:R[0].lon,state:"pre"};
    for(let i=0;i<R.length-1;i++){ const a=R[i],b=R[i+1]; if(min<=b.t){ const f=(min-a.t)/(b.t-a.t);
      let dl=b.lon-a.lon; if(dl>180) dl-=360; if(dl<-180) dl+=360; let lon=a.lon+dl*f; if(lon>180) lon-=360; if(lon<-180) lon+=360;
      return {i,f,lat:a.lat+(b.lat-a.lat)*f,lon,state:"fly"}; } }
    const L=R[R.length-1]; return {i:R.length-1,f:1,lat:L.lat,lon:L.lon,state:"done"};
  }
  _demoMin(el){ const R=this._route, a=R[0].t-15, b=this._homeT-30, c=this._homeT+20, d=R[R.length-1].t+10;
    if(el<30) return a+(b-a)*el/30; if(el<45) return b+(c-b)*(el-30)/15; return c+(d-c)*(el-45)/15; }
  _eveStorageKey(now){ return "nordpol-eve-chk-"+eventYear(this._wall(now),this._c); }
  _readEveState(key){ try{ const arr=JSON.parse(localStorage.getItem(key)||"[]"); return Array.isArray(arr)?arr.map(Boolean):[]; }catch(e){ return []; } }
  _writeEveState(key, arr){ try{ localStorage.setItem(key, JSON.stringify(arr)); }catch(e){} }
  _renderEveChecklist(now, after){
    const box=this.shadowRoot && this.shadowRoot.getElementById("evechk"); if(!box) return;
    const mode=this._c.eve_checklist||"auto";
    const w=this._wall(now), [mo,dd]=dateMD(this._c);
    const today=new Date(w.getFullYear(),w.getMonth(),w.getDate());
    const target=new Date(eventYear(w,this._c),mo,dd);
    const nights=Math.round((target-today)/86400000);
    const show = !!this._eveForce || mode==="on" || (mode==="auto" && !after && (nights<=2 || !!this._demo));
    if(!show){
      if(this._eveKey!=="hidden"){ this._eveKey="hidden"; box.hidden=true; box.classList.remove("all-done"); box.innerHTML=""; }
      return;
    }
    const sk=this._eveStorageKey(now);
    const items=this._t.eve_items||[];
    const state=this._readEveState(sk);
    const key=sk+"|"+items.map((_,i)=>state[i]?1:0).join("");
    if(this._eveKey===key && !box.hidden) return;
    this._eveKey=key;
    const doneCount=items.filter((_,i)=>state[i]).length;
    const totalCount=items.length;
    const pct=totalCount>0?Math.round(doneCount*100/totalCount):0;
    const allDone=totalCount>0 && doneCount===totalCount;
    const ae=this.shadowRoot.activeElement;
    const focusEi=(ae && box.contains(ae))?ae.dataset.ei:null;
    box.hidden=false;
    box.classList.toggle("all-done", allDone);
    box.innerHTML=`<div class="eve-hd"><span>${this._t.eve_title}</span><span class="eve-meta"><span class="eve-count">${F(this._t.eve_prog,{done:doneCount,total:totalCount})}</span>${allDone?`<span class="eve-done">${this._t.eve_ready}</span>`:""}</span></div>
      <div class="eve-prog" aria-hidden="true"><i style="width:${pct}%"></i></div>
      <div class="eve-list">${items.map((lbl,i)=>`<button type="button" class="eve-item${state[i]?" done":""}" data-ei="${i}" aria-pressed="${state[i]?"true":"false"}"><span>${state[i]?"✅":"⬜"}</span><span>${lbl}</span></button>`).join("")}</div>`;
    box.querySelectorAll(".eve-item").forEach(btn=>btn.addEventListener("click",()=>{
      const idx=+btn.dataset.ei; const cur=this._readEveState(sk);
      const prevAll=items.length>0 && items.every((_,i)=>cur[i]);
      cur[idx]=!cur[idx];
      const nextAll=items.length>0 && items.every((_,i)=>cur[i]);
      this._writeEveState(sk,cur); this._eveKey=null;
      if(cur[idx]){
        if(!prevAll && nextAll){
          Snow.flurry(3500);
          this.dispatchEvent(new CustomEvent("nordpol-sfx",{detail:{type:"sleighbell"},bubbles:true,composed:true}));
        } else {
          this.dispatchEvent(new CustomEvent("nordpol-sfx",{detail:{type:"star"},bubbles:true,composed:true}));
        }
      }
      this._renderEveChecklist(new Date(), false);
    }));
    if(focusEi!=null){ const nb=box.querySelector(`.eve-item[data-ei="${focusEi}"]`); nb&&nb.focus(); }
  }
  _tick(){
    if(!this._c || !this._route) return; const t=this._t, R=this._route; const now=new Date(); let min;
    const real=(now-this._base(now))/60000;
    if(this._demo){ const el=(Date.now()-this._demoStart)/1000; min=this._demoMin(el); if(min>R[R.length-1].t+10){this._demo=false; this._eveForce=false; this._rooftopAlerted=false; min=undefined;} }
    else if(real>=Math.min(-this._homeOff*60,R[0].t-120) && real<=R[R.length-1].t+30) min=real;
    const sr=this.shadowRoot, info=sr.getElementById("info"), slot=sr.getElementById("rooftop-slot"), body=sr.getElementById("info-body"), mode=sr.getElementById("mode"), sl=sr.getElementById("sl"); if(!sl||!info||!slot||!body) return;
    const db=sr.getElementById("demobtn"); if(db){ db.textContent=this._demo?this._tr.sl_btn_stop:this._tr.sl_btn_demo; db.classList.toggle("on",!!this._demo); db.setAttribute("aria-pressed",this._demo?"true":"false"); }
    const afterAll = min===undefined && real>R[R.length-1].t+30;
    this._renderEveChecklist(now, afterAll);
    if(min===undefined){
      if(this._lastDemoPhase!==null){ this._lastDemoPhase=null; this.dispatchEvent(new CustomEvent("nordpol-sleigh-phase",{detail:{demo:false,phase:null},bubbles:true,composed:true})); }
      mode.textContent=this._tr.sl_status;
      const tz=this._c.time_zone||(this._hass&&this._hass.config&&this._hass.config.time_zone);
      const end=new Date(xmasTarget(nowInTz(tz,now),this._c,tz).ms), start=new Date(end.getTime()-53*86400000); let q=(now-start)/(end-start); q=Math.max(0.03,Math.min(0.995,q));
      const after = real>R[R.length-1].t+30;   /* until the season rolls over (eventYear) */
      const V=[Math.round(20+79*q),Math.round(35+64*Math.min(1,q*1.2)),Math.round(50+49*q),Math.round(10+88*q*q),Math.round(5+94*q)];
      const rows=after?t.sl_after_rows.map(k=>[k,100]):t.sl_rows.map((k,i)=>[k,V[i]]);
      const news=t.sl_news[(now.getDate()*24+now.getHours())%t.sl_news.length];
      const [x,y]=this._xy(R[0].lat,R[0].lon); sl.setAttribute("transform",`translate(${x},${y})`); sr.getElementById("done").setAttribute("d","");
      if(slot.firstChild){ slot.innerHTML=""; this._lastRooftopHtml=null; }
      const parkedHtml=`<div class="st">${rows.map(([k,v])=>`<div class="row"><span>${k}</span><div class="pb"><i style="width:${v}%"></i></div><b>${v}%</b></div>`).join("")}</div>
        <div class="big">${after?t.sl_after:`🛠️ ${news}`}</div>${after?"":`<div class="news">${F(t.sl_parked,{home:esc(this._homeName),eta:esc(this._c.eta),date:esc(this._dlabel())})}</div>`}`;
      if(parkedHtml!==this._lastInfoHtml){ this._lastInfoHtml=parkedHtml; body.innerHTML=parkedHtml; }
      return;
    }
    const p=this._pos(min); const demoPhase=this._demo?p.state:null;
    if(this._lastDemoPhase!==demoPhase){ this._lastDemoPhase=demoPhase; this.dispatchEvent(new CustomEvent("nordpol-sleigh-phase",{detail:{demo:!!this._demo,phase:demoPhase},bubbles:true,composed:true})); }
    mode.textContent=this._demo?this._tr.sl_demo_mode:F(this._tr.sl_live,{date:this._dlabel()});
    const [x,y]=this._xy(p.lat,p.lon); sl.setAttribute("transform",`translate(${x},${y})`);
    const done=R.slice(0,p.i+1).map(s=>[s.lat,s.lon]); if(p.state==="fly") done.push([p.lat,p.lon]);
    sr.getElementById("done").setAttribute("d", p.state==="pre"?"":this._path(done));
    const gifts = p.state==="pre"?0: Math.min(2400, Math.round(2400*Math.max(0,(min-R[1].t))/(R[R.length-2].t-R[1].t)));
    const dep=new Date(this._base(now)+R[0].t*60000).toLocaleTimeString(this._tr.locale,{hour:"2-digit",minute:"2-digit"});
    const toHome=this._homeT-min; let where;
    if(p.state==="pre") where=F(t.sl_pre,{t:dep});
    else if(p.state==="done") where=t.sl_done;
    else if(toHome<=1 && toHome>-20) where=F(t.sl_here,{home:esc(this._homeName)});
    else where = p.f<0.15 ? F(t.sl_land,{a:esc(R[p.i].name)}) : F(t.sl_fly,{a:esc(R[p.i].name),b:esc(R[p.i+1].name)});
    let eta; if(toHome>60) eta=F(t.sl_in_h,{h:Math.floor(toHome/60),m:Math.floor(toHome%60)}); else if(toHome>5) eta=F(t.sl_in_m,{m:Math.ceil(toHome)});
    else if(toHome>-20) eta=t.sl_now; else eta=t.sl_been;
    const speed = p.state==="fly" ? (8000+Math.round(Math.abs(Math.sin(min))*4000)).toLocaleString(this._tr.locale) : "0";
    const distKm = this._distKm(p.lat, p.lon, this._homeLat, this._homeLon);
    const distStr = Math.round(distKm).toLocaleString(this._tr.locale);
    const nearRooftop = toHome<=30 && toHome>-15 && p.state!=="pre" && p.state!=="done";
    if(nearRooftop){
      if(!this._rooftopAlerted && this.isConnected && !inPicker(this)){
        this._rooftopAlerted=true;
        Snow.flurry(3500);
        this.dispatchEvent(new CustomEvent("nordpol-sfx",{detail:{type:"sleighbell"},bubbles:true,composed:true}));
      }
    } else if(toHome>35 || toHome<=-15){
      this._rooftopAlerted=false;
    }
    let altM = 0;
    if(p.state==="fly"){
      if(nearRooftop){
        const frac=Math.min(1, Math.max(0, Math.abs(toHome)/30));
        altM=Math.round(120 + frac*380);
      } else {
        altM=Math.round(9500 + 2200*Math.sin(min*0.45) + 400*Math.cos(min*1.1));
      }
    }
    const altStr = altM.toLocaleString(this._tr.locale);
    if(nearRooftop){
      const rHtml=toHome<=3 ? F(t.sl_rooftop_over,{home:esc(this._homeName)}) : F(t.sl_rooftop_near,{home:esc(this._homeName),m:Math.ceil(toHome)});
      let rEl=slot.firstElementChild;
      if(!rEl){ rEl=document.createElement("div"); rEl.className="rooftop-alert"; rEl.setAttribute("role","status"); slot.appendChild(rEl); }
      if(rHtml!==this._lastRooftopHtml){ this._lastRooftopHtml=rHtml; rEl.innerHTML=rHtml; }
    } else if(slot.firstChild){ slot.innerHTML=""; this._lastRooftopHtml=null; }
    const recentStops = p.state==="pre" ? [] : (p.state==="done" ? R.slice(Math.max(1,R.length-4), R.length-1) : R.slice(Math.max(1,p.i-2), p.i+1)).reverse();
    const recentHtml = recentStops.length
      ? `<div class="recent-del">📦 ${F(t.sl_recent,{stops:recentStops.map(s=>esc(s.name)).join(" · ")})}</div>`
      : "";
    const bodyHtml=`<div class="big">${where}<br><span style="font-weight:500;font-size:.9em">${F(t.sl_gifts,{n:gifts.toLocaleString(this._tr.locale)})} · ${F(t.sl_speed,{s:speed})} · ${t.sl_rudolf}</span></div>
      <div class="tel-strip">
        <div class="tel-cell"><div class="tel-k">${t.sl_tel_dist}</div><div class="tel-v">${distStr} km</div></div>
        <div class="tel-cell"><div class="tel-k">${t.sl_tel_alt}</div><div class="tel-v">${altStr} m</div></div>
        <div class="tel-cell"><div class="tel-k">${t.sl_tel_lead}</div><div class="tel-v">${t.sl_tel_nose}</div></div>
      </div>
      ${recentHtml}
      <div class="eta"><span>${F(t.sl_eta,{home:esc(this._homeName)})}</span><span>${eta}</span></div>`;
    if(bodyHtml!==this._lastInfoHtml){ this._lastInfoHtml=bodyHtml; body.innerHTML=bodyHtml; }
  }
  connectedCallback(){ clearInterval(this._iv); clearInterval(this._fast); this._iv=setInterval(()=>this._tick(),1000); this._fast=setInterval(()=>{ if(this._demo) this._tick(); },200); this._tick(); }
  disconnectedCallback(){ clearInterval(this._iv); clearInterval(this._fast); }
}


/* ---------- TABLET BOARD (panel view) ---------- */
class NordpolBoard extends HTMLElement {
  static getConfigElement(){ return document.createElement("nordpol-board-card-editor"); }
  static getStubConfig(hass, entities){ return {default_tab:"sleigh",cams:{cams:[{label:"CAM 01 – REINDEER PADDOCK"},{label:"CAM 02 – TOY WORKSHOP"},{label:"CAM 03 – MAILROOM"},{label:"CAM 04 – BAKERY"}]},sleigh:{eta:"23:59"},nice:hasDefaultTodo(hass,entities)?{store:"todo.nordpol_nice_list"}:{},elf:{}}; }
  setConfig(c){
    const prevT=this._c&&this._c.mischief_trigger;
    this._c=c||{};
    if(prevT!==this._c.mischief_trigger){ this._trigSeen=false; this._lastTrig=null; }
    this._build(); this._checkVersion(); this._scheduleMischief();
  }
  set hass(h){
    this._hass=h; (this._kids||[]).forEach(k=>k.hass=h);
    const trig=this._c&&this._c.mischief_trigger;
    if(trig && h && h.states){
      const st=h.states[trig]?String(h.states[trig].state||"").trim():"";
      if(!this._trigSeen){ this._trigSeen=true; this._lastTrig=st; }
      else if(st && !["unknown","unavailable"].includes(st.toLowerCase()) && st!==this._lastTrig){
        this._lastTrig=st;
        if(!this._preview && !inPicker(this)) this.triggerPrank();
      }
    }
  }
  /* If the dashboard config asks for a newer card (min_version) than the JS this browser has loaded, reload once so a
     long-running tablet picks up the new resource instead of running old code against new config. */
  _checkVersion(){ const need=this._c&&this._c.min_version; if(!need) return; const cmp=(a,b)=>{ const x=String(a).split(".").map(Number), y=String(b).split(".").map(Number);
      for(let i=0;i<3;i++){ const d=(x[i]||0)-(y[i]||0); if(d) return d; } return 0; };
    if(cmp(VER,need)>=0) return; const key="nordpol-reload-"+need; let n=0; try{ n=+sessionStorage.getItem(key)||0; }catch(e){}
    const r=this.shadowRoot; const bn=document.createElement("div"); bn.textContent=TRaw(this._c).stale+` (v${VER} → v${need})`;
    bn.style.cssText="position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:50;background:#b3121f;color:#fff;font:700 16px system-ui;padding:10px 18px;border-radius:12px;border:2px solid #ffd878;cursor:pointer";
    bn.addEventListener("click",()=>location.reload()); r.appendChild(bn);
    if(n<2){ try{ sessionStorage.setItem(key,String(n+1)); }catch(e){} clearTimeout(this._reloadT); this._reloadT=setTimeout(()=>{ this._reloadT=null; if(this.isConnected) location.reload(); },4000); } }
  set preview(v){ this._preview=!!v; (this._kids||[]).forEach(k=>{ k.preview=this._preview; }); this._scheduleMischief(); }
  get preview(){ return !!this._preview; }
  getCardSize(){ return 12; }
  getGridOptions(){ return {columns:"full", rows:"auto"}; }
  _camsPos(){ const c=this._c||{}; const raw=c.cams_position!==undefined?c.cams_position:(c.board&&c.board.cams_position); return String(raw||"").toLowerCase()==="bottom"?"bottom":"top"; }
  triggerFlurry(){ this._heroEl && this._heroEl.triggerFlurry(); }
  _mk(tag,cfg,cls){ const e=document.createElement(tag); const base={}; for(const k of ["language","strings","date","target","time_zone"]) if(this._c[k]) base[k]=this._c[k];
    if(tag==="nordpol-hero-card" || tag==="nordpol-cam-card"){
      base._sleigh_cfg=Object.assign({}, base, this._c.sleigh||{});
      if(tag==="nordpol-hero-card" && !(cfg&&cfg.home) && this._c.sleigh && this._c.sleigh.home){
        const sh=this._c.sleigh.home; base.home=typeof sh==="string"?sh:(sh.name||"");
      }
    }
    e.setConfig(Object.assign(base,cfg||{})); if(cls) cls.split(" ").forEach(x=>e.classList.add(x)); if(this._hass) e.hass=this._hass; if(this._preview) e.preview=true; this._kids.push(e); return e; }
  _build(){
    this.clearPrank(false);
    clearTimeout(this._back); this._back=null;
    clearTimeout(this._reloadT); this._reloadT=null;
    clearTimeout(this._mischiefT); this._mischiefT=null;
    clearTimeout(this._toastT); this._toastT=null;
    const r=this.shadowRoot||this.attachShadow({mode:"open"}); r.innerHTML=""; this._kids=[];
    css(r, `
    :host{display:block;container-type:inline-size}
    .board{position:relative;overflow-x:hidden;box-sizing:border-box;padding:12px;display:grid;gap:12px;
      grid-template-columns:minmax(0,1.6fr) minmax(min(330px,100%),1fr);grid-template-rows:auto minmax(0,1fr);
      grid-template-areas:"hero side" "cams side";
      height:calc(100dvh - var(--header-height,56px) - env(safe-area-inset-top,0px));min-height:560px}
    .hero{grid-area:hero;min-width:0}.cams{grid-area:cams;min-height:0;min-width:0;transition:transform .4s ease}
    .cams.elf-tilted{transform:rotate(-1.5deg)}
    .side{grid-area:side;min-height:0;min-width:0;display:flex;flex-direction:column;gap:8px}
    .tabs-bar{display:flex;gap:6px;align-items:stretch}
    .tabs{flex:1;min-width:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
    .tabs button,.home-btn{font:800 clamp(12px,1.35vw,17px) system-ui,sans-serif;min-height:50px;border-radius:14px;cursor:pointer;color:#fff8e7;
      border:1.5px solid rgba(255,214,120,.5);background:#0d1836 linear-gradient(180deg,#1a2b52,#0d1836);
      box-shadow:0 4px 12px rgba(0,0,0,.35);-webkit-tap-highlight-color:transparent;padding:4px 4px 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .home-btn{flex:0 1 auto;min-width:60px;max-width:30%;padding:4px 10px 6px}
    .tabs button.on{background:linear-gradient(180deg,#d6202f,#8d0f19);border-color:#ffd878;box-shadow:0 0 16px rgba(214,32,47,.6)}
    .tabs button span,.home-btn span{display:block;font-size:clamp(17px,1.9vw,22px);line-height:1}
    .pane{flex:1;min-height:0;overflow:auto;border-radius:22px;-webkit-overflow-scrolling:touch;scrollbar-width:none}
    .pane::-webkit-scrollbar{display:none}
    .pane > *{display:none}.pane > .show{display:block;height:100%}
    .elf-layer{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:30}
    .elf-peeker{position:absolute;left:14px;bottom:14px;display:flex;align-items:flex-end;gap:8px;max-width:min(420px,calc(100% - 28px));pointer-events:auto;animation:elfin .4s cubic-bezier(.2,1.25,.4,1) both}
    @keyframes elfin{from{transform:translateY(32px);opacity:0}to{transform:translateY(0);opacity:1}}
    .elf-avatar{appearance:none;border:0;background:transparent;padding:0;cursor:pointer;width:62px;height:62px;flex-shrink:0;filter:drop-shadow(0 6px 12px rgba(0,0,0,.65))}
    .elf-bubble{background:linear-gradient(180deg,#fff7e2,#f3dfb2);color:#3b2207;border:2px solid #d6202f;border-radius:16px;padding:9px 12px;
      box-shadow:0 10px 26px rgba(0,0,0,.6);font:700 13px/1.35 system-ui,sans-serif;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
    .elf-shoo{appearance:none;border:0;border-radius:999px;padding:4px 10px;background:#b3121f;color:#fff8e7;font:800 12px system-ui,sans-serif;cursor:pointer;white-space:nowrap}
    .elf-shoo:hover{background:#d6202f}
    .elf-stk{position:absolute;pointer-events:auto;appearance:none;border:2px solid #ffd878;border-radius:999px;padding:6px 12px;max-width:46%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
      background:linear-gradient(135deg,#d6202f,#8d0f19);color:#fff8e7;font:800 13px system-ui,sans-serif;cursor:pointer;
      box-shadow:0 6px 16px rgba(0,0,0,.65);transition:transform .15s ease}
    .elf-stk:hover{transform:scale(1.1)}
    .elf-toast{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);z-index:35;padding:8px 14px;border-radius:999px;
      background:rgba(14,110,58,.94);border:1.5px solid #ffd878;color:#fff8e7;font:800 13.5px system-ui,sans-serif;box-shadow:0 8px 22px rgba(0,0,0,.6);pointer-events:none}
    @container (max-width: 860px){
      .board{grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto auto;grid-template-areas:"hero" "cams" "side";height:auto;min-height:0}
      .board.cams-bottom{grid-template-areas:"hero" "side" "cams"}
      .cams{height:min(calc(56cqi + 110px),720px)}
      .pane{overflow:visible}
    }
    @media (orientation: portrait), (max-width: 860px){
      .board{grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto auto;grid-template-areas:"hero" "cams" "side";height:auto;min-height:0}
      .board.cams-bottom{grid-template-areas:"hero" "side" "cams"}
      .cams{height:min(calc(56vw + 110px),720px)}
      .pane{overflow:visible}
      .elf-peeker{position:fixed;left:12px;bottom:12px;z-index:40;max-width:calc(100vw - 116px)}
      .elf-toast{position:fixed;bottom:18px;z-index:45;max-width:calc(100vw - 24px)}
    }`);
    const camsBottom=this._camsPos()==="bottom";
    const b=document.createElement("div"); b.className=camsBottom?"board cams-bottom":"board"; b.dataset.camsPosition=camsBottom?"bottom":"top"; r.appendChild(b); this._boardEl=b;
    const hero=document.createElement("div"); hero.className="hero"; const cams=document.createElement("div"); cams.className="cams";
    const side=document.createElement("div"); side.className="side"; if(camsBottom) b.append(hero,side,cams); else b.append(hero,cams,side); this._camsWrap=cams;
    this._heroEl=this._mk("nordpol-hero-card",this._c.hero,"compact"); hero.appendChild(this._heroEl);
    this._camsEl=this._mk("nordpol-cam-card",this._c.cams,"fill"); cams.appendChild(this._camsEl);
    const L=T(this._c); const tabs=[["sleigh","🛷",L.tab_sleigh,"nordpol-sleigh-card"],["nice","⭐",L.tab_nice,"nordpol-nice-card"],["elf","🧝",L.tab_elf,"nordpol-elf-card"]];
    const tabsBar=document.createElement("div"); tabsBar.className="tabs-bar";
    const bar=document.createElement("div"); bar.className="tabs"; bar.setAttribute("role","tablist"); const pane=document.createElement("div"); pane.className="pane";
    tabsBar.appendChild(bar); side.append(tabsBar,pane);
    this._tabEls={}; this._btns={};
    for(const [k,ic,lbl,tag] of tabs){ const btn=document.createElement("button"); btn.type="button"; btn.id=`np-tab-${k}`; btn.innerHTML=`<span aria-hidden="true">${ic}</span>${lbl}`; btn.setAttribute("role","tab"); btn.setAttribute("aria-controls",`np-panel-${k}`);
      btn.addEventListener("click",()=>{ if(k==="elf" && Date.now()-(this._elfHeld||0)<600) return; this._show(k,true); }); bar.appendChild(btn); this._btns[k]=btn;
      const el=this._mk(tag,this._c[k],"tab"); el.id=`np-panel-${k}`; el.setAttribute("role","tabpanel"); el.setAttribute("aria-labelledby",`np-tab-${k}`); if(k==="sleigh") el.addEventListener("nordpol-sleigh-phase",e=>{ const ph=(e&&e.detail&&e.detail.phase)||null; this._heroEl&&this._heroEl.setDemoPhase&&this._heroEl.setDemoPhase(ph); this._camsEl&&this._camsEl.setDemoPhase&&this._camsEl.setDemoPhase(ph); }); pane.appendChild(el); this._tabEls[k]=el; }
    longPress(this._btns.elf, 900, ()=>{ this._elfHeld=Date.now(); this.triggerPrank(); });
    /* Optional extra button, e.g. home_button: {label: "Home", icon: "🏠", path: "/lovelace/0"} */
    const hb=this._c.home_button;
    const safeHomePath=(hb && typeof hb.path==="string")?(()=>{ const p=hb.path.trim(); if(!/^\/(?!\/)/.test(p)) return null; try{ const u=new URL(p,location.origin); return u.origin===location.origin?(u.pathname+u.search+u.hash):null; }catch(e){ return null; } })():null;
    if(safeHomePath){ const homeBtn=document.createElement("button"); homeBtn.type="button"; homeBtn.className="home-btn"; homeBtn.innerHTML=`<span aria-hidden="true">${esc(hb.icon||"🏠")}</span>${esc(hb.label||"Home")}`;
      homeBtn.addEventListener("click",()=>{ history.pushState(null,"",safeHomePath); window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:false}})); });
      tabsBar.appendChild(homeBtn); }
    const elfLayer=document.createElement("div"); elfLayer.className="elf-layer"; elfLayer.id="elf-layer"; b.appendChild(elfLayer);
    this._show(this._c.default_tab||"sleigh");
  }
  _mischiefMode(){ const m=String((this._c&&this._c.mischief)||"normal").toLowerCase(); return ["off","rare","normal","cheeky"].includes(m)?m:"normal"; }
  _scheduleMischief(initial){
    clearTimeout(this._mischiefT); this._mischiefT=null;
    const mode=this._mischiefMode();
    if(!this._c || !this.isConnected || mode==="off" || this._preview || inPicker(this) || reducedMotion()) return;
    const ranges={rare:[18*60000,30*60000,6*60000,12*60000], normal:[7*60000,14*60000,3*60000,6*60000], cheeky:[2.5*60000,5*60000,60000,120000]};
    const [lo,hi,ilo,ihi]=ranges[mode];
    const now=nowInTz(this._c.time_zone||(this._hass&&this._hass.config&&this._hass.config.time_zone));
    const mult=(now.getMonth()===11 && now.getDate()<=9)?1.25:1;
    const base=initial?(ilo+Math.random()*(ihi-ilo)):(lo+Math.random()*(hi-lo));
    this._mischiefT=setTimeout(()=>{
      const n2=nowInTz(this._c.time_zone||(this._hass&&this._hass.config&&this._hass.config.time_zone));
      const evePause=n2.getMonth()===11 && n2.getDate()===24 && n2.getHours()>=17;
      const busy=document.hidden || evePause || this._prank || (this._camsEl&&this._camsEl.isLetterActive&&this._camsEl.isLetterActive()) || (this._tabEls&&this._tabEls.nice&&this._tabEls.nice.isBusy&&this._tabEls.nice.isBusy());
      if(!busy) this.triggerPrank();
      this._scheduleMischief(false);
    }, Math.round(base*mult));
  }
  _todayElf(){
    const tr=TRaw(this._c);
    try{ if(this._tabEls&&this._tabEls.elf&&this._tabEls.elf._builtin) return this._tabEls.elf._builtin().split("|")[0]; }catch(e){}
    return (tr.elves&&tr.elves[0]&&tr.elves[0][0])||"Elf";
  }
  triggerPrank(kind){
    if(inPicker(this) || !this.shadowRoot) return null;
    this.clearPrank(false);
    const tr=TRaw(this._c), elf=this._todayElf();
    const niceEl=this._tabEls&&this._tabEls.nice;
    const niceBlocked=!niceEl || !niceEl.hasStore || !niceEl.hasStore() || (niceEl.isBusy && niceEl.isBusy());
    const pool=["snowball","flip_cam","countdown","fake_nice","stickers","cam_peek"].filter(k=>k!==this._lastPrank && (!niceBlocked || k!=="fake_nice"));
    let chosen=kind;
    if(!chosen) chosen=pool[Math.random()*pool.length|0]||"stickers";
    if(chosen==="fake_nice" && niceBlocked) chosen="stickers";
    const layer=this.shadowRoot.getElementById("elf-layer"); if(!layer) return null;
    let bubbleTxt="";
    if(chosen==="countdown"){
      const ok=this._heroEl&&this._heroEl.applyCountdownPrank(elf, ()=>this.clearPrank(true));
      if(!ok){ chosen="stickers"; }
      else {
        bubbleTxt=F(tr.prank_countdown,{elf});
        this._prankAutoT=setTimeout(()=>this.clearPrank(false), 10000);
      }
    }
    this._lastPrank=chosen;
    if(chosen==="snowball" || chosen==="flip_cam" || chosen==="cam_peek"){
      const res=this._camsEl&&this._camsEl.applyCamPrank(chosen, elf, ()=>this.clearPrank(true));
      const cam=(res&&res.camLabel)||"CAM";
      bubbleTxt=F(chosen==="snowball"?tr.prank_snowball:chosen==="flip_cam"?tr.prank_flip:tr.prank_peek,{elf,cam});
      this._prankAutoT=setTimeout(()=>this.clearPrank(false), 26000);
    } else if(chosen==="fake_nice"){
      this._prevTab=(this._activeTab && this._activeTab!=="nice")?this._activeTab:null;
      this._show("nice", false);
      niceEl.applyFakeNice(elf, ()=>this.clearPrank(true));
      bubbleTxt=F(tr.prank_nice,{elf});
      this._prankAutoT=setTimeout(()=>this.clearPrank(false), 22000);
    } else if(chosen==="stickers"){
      this._camsWrap&&this._camsWrap.classList.add("elf-tilted");
      bubbleTxt=F(tr.prank_stickers,{elf});
      const spots=[
        {l:"10%",t:"22%",r:"-8deg",txt:"🍬"},
        {l:"62%",t:"18%",r:"7deg",txt:"👣"},
        {l:"14%",t:"66%",r:"5deg",txt:"🎄"},
        {l:"46%",t:"62%",r:"-6deg",txt:"🧝 "+tr.prank_tag}
      ];
      let left=spots.length;
      spots.forEach(sp=>{
        const b=document.createElement("button"); b.type="button"; b.className="elf-stk";
        b.textContent=sp.txt; b.style.left=sp.l; b.style.top=sp.t; b.style.transform=`rotate(${sp.r})`;
        b.addEventListener("click",()=>{
          this.dispatchEvent(new CustomEvent("nordpol-sfx",{detail:{type:"tap"},bubbles:true,composed:true}));
          b.remove();
          if(--left<=0) this.clearPrank(true);
        });
        layer.appendChild(b);
      });
      this._prankAutoT=setTimeout(()=>this.clearPrank(false), 25000);
    }
    this._prank={kind:chosen, elf};
    const pk=document.createElement("div"); pk.className="elf-peeker";
    const av=document.createElement("button"); av.type="button"; av.className="elf-avatar"; av.setAttribute("aria-label", tr.prank_shoo);
    av.innerHTML=`<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="48" r="22" fill="#ffd9b3"/><path d="M18 40c4-22 18-36 22-36s18 14 22 36z" fill="#d6202f"/><circle cx="40" cy="6" r="5" fill="#fff8e7"/><ellipse cx="40" cy="40" rx="24" ry="5" fill="#fff8e7"/><circle cx="33" cy="49" r="2.6" fill="#222"/><circle cx="47" cy="49" r="2.6" fill="#222"/><path d="M33 57q7 6 14 0" fill="none" stroke="#9c1020" stroke-width="2.4" stroke-linecap="round"/></svg>`;
    const bub=document.createElement("div"); bub.className="elf-bubble";
    const msg=document.createElement("span"); msg.textContent=bubbleTxt;
    const shoo=document.createElement("button"); shoo.type="button"; shoo.className="elf-shoo"; shoo.textContent=tr.prank_shoo;
    av.addEventListener("click",()=>this.clearPrank(true));
    shoo.addEventListener("click",()=>this.clearPrank(true));
    bub.append(msg, shoo); pk.append(av, bub); layer.appendChild(pk);
    this.dispatchEvent(new CustomEvent("nordpol-sfx",{detail:{type:"prank"},bubbles:true,composed:true}));
    return chosen;
  }
  clearPrank(caught){
    clearTimeout(this._prankAutoT); this._prankAutoT=null;
    const prev=this._prank; this._prank=null;
    this._camsEl&&this._camsEl.clearCamPrank&&this._camsEl.clearCamPrank();
    this._heroEl&&this._heroEl.clearCountdownPrank&&this._heroEl.clearCountdownPrank();
    this._tabEls&&this._tabEls.nice&&this._tabEls.nice.clearFakeNice&&this._tabEls.nice.clearFakeNice();
    this._camsWrap&&this._camsWrap.classList.remove("elf-tilted");
    const layer=this.shadowRoot&&this.shadowRoot.getElementById("elf-layer");
    if(layer) layer.innerHTML="";
    if(prev && prev.kind==="fake_nice" && this._prevTab){
      const back=this._prevTab; this._prevTab=null; this._show(back, false);
    }
    if(caught && prev){
      const d=new Date(); const k=`nordpol-caught-${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
      let n=0; try{ n=(+localStorage.getItem(k)||0)+1; localStorage.setItem(k,String(n)); }catch(e){ n=1; }
      this.dispatchEvent(new CustomEvent("nordpol-sfx",{detail:{type:"poof"},bubbles:true,composed:true}));
      if(this._boardEl){
        this._boardEl.querySelectorAll(".elf-toast").forEach(x=>x.remove());
        const tr=TRaw(this._c);
        const toast=document.createElement("div"); toast.className="elf-toast";
        toast.textContent=F(tr.prank_caught,{elf:prev.elf,n});
        this._boardEl.appendChild(toast);
        clearTimeout(this._toastT);
        this._toastT=setTimeout(()=>toast.remove(), 2400);
      }
    }
  }
  connectedCallback(){ if(this._c) this._scheduleMischief(true); }
  _show(k,user){ this._activeTab=k; if(user) this._prevTab=null;
    for(const t in this._tabEls){ this._tabEls[t].classList.toggle("show",t===k); this._btns[t].classList.toggle("on",t===k); this._btns[t].setAttribute("aria-selected",t===k?"true":"false"); }
    clearTimeout(this._back); if(user && k!==(this._c.default_tab||"sleigh")) this._back=setTimeout(()=>this._show(this._c.default_tab||"sleigh"),(this._c.return_after_min||3)*60000); }
  disconnectedCallback(){ clearTimeout(this._back); this._back=null; clearTimeout(this._reloadT); this._reloadT=null; clearTimeout(this._mischiefT); this._mischiefT=null; clearTimeout(this._prankAutoT); this._prankAutoT=null; clearTimeout(this._toastT); this._toastT=null; if(this._boardEl) this._boardEl.querySelectorAll(".elf-toast").forEach(x=>x.remove()); this.clearPrank(false); }
}

/* ---------- VISUAL CONFIG EDITOR (nordpol-board-card) ---------- */
class NordpolBoardEditor extends HTMLElement {
  connectedCallback(){
    if(!customElements.get("ha-form")){
      try{ window.loadCardHelpers && Promise.resolve(window.loadCardHelpers()).catch(()=>{}); }catch(e){}
      if(!this._waitHa){ this._waitHa=true; customElements.whenDefined("ha-form").then(()=>{ if(this.isConnected) this._render(); }); }
    }else if(this._c && !this._form){ this._render(); }
  }
  setConfig(c){ this._c=Object.assign({},c||{}); this._render(); }
  set hass(h){ const first=!this._hass; this._hass=h; if(this._form) this._form.hass=h; else if(first) this._render(); }
  _emit(next){ this._c=next; this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:next},bubbles:true,composed:true})); }
  _toForm(c){
    c=c||{};
    const camOv=c.cams&&c.cams.overlay;
    const ov=(camOv===false||camOv==="false"||camOv==="off")?"off":(camOv===true||camOv==="true"||camOv==="cctv")?"cctv":"minimal";
    const la=Number(c.nice&&c.nice.lock_after);
    return {
      language: c.language||"",
      default_tab: c.default_tab||"sleigh",
      date: c.date||"",
      target: (c.hero&&c.hero.target)||c.target||"",
      eta: (c.sleigh&&c.sleigh.eta)||"",
      store: (c.nice&&c.nice.store)||"",
      pin: (c.nice&&c.nice.pin!=null&&c.nice.pin!==false)?String(c.nice.pin):"",
      lock_after: (Number.isFinite(la)&&la>0)?Math.round(la):120,
      letter_store: (c.cams&&c.cams.letter_store)||"",
      view: (c.cams&&c.cams.view==="cycle")?"cycle":"grid",
      overlay: ov,
      cctv_style: (c.cams&&c.cams.cctv_style)||"color",
      home_button_path: (c.home_button&&c.home_button.path)||"",
      time_zone: c.time_zone||"",
      snow: !c.hero||c.hero.snow!==false,
      show_percent: !!(c.nice&&c.nice.show_percent),
      mischief: c.mischief||"normal",
      mischief_trigger: c.mischief_trigger||"",
      eve_checklist: (c.sleigh&&c.sleigh.eve_checklist)||"auto",
      telemetry_position: (c.sleigh&&String(c.sleigh.telemetry_position||"").toLowerCase()==="top")?"top":"bottom",
      cams_position: (String(c.cams_position!==undefined?c.cams_position:((c.board&&c.board.cams_position)||"")).toLowerCase()==="bottom")?"bottom":"top",
      show_ticker: !c.hero||c.hero.show_ticker!==false,
      atmosphere: !c.hero||c.hero.atmosphere!==false
    };
  }
  _fromForm(v){
    const n=JSON.parse(JSON.stringify(this._c||{}));
    const s=k=>v[k]!=null?String(v[k]).trim():"";
    const lg=s("language"); if(lg) n.language=lg; else delete n.language;
    n.default_tab=v.default_tab||"sleigh";
    const dt=s("date"); if(dt&&dt!=="12-24") n.date=dt; else delete n.date;
    const tgt=s("target"); if(tgt) n.hero=Object.assign({},n.hero,{target:tgt}); else { if(n.hero) delete n.hero.target; delete n.target; }
    const eta=s("eta"); if(eta) n.sleigh=Object.assign({},n.sleigh,{eta}); else if(n.sleigh) delete n.sleigh.eta;
    const st=s("store"); if(st) n.nice=Object.assign({},n.nice,{store:st}); else if(n.nice) delete n.nice.store;
    const pn=s("pin"); if(pn) n.nice=Object.assign({},n.nice,{pin:pn}); else if(n.nice) delete n.nice.pin;
    const la=Number(v.lock_after); if(Number.isFinite(la)&&la>0&&Math.round(la)!==120) n.nice=Object.assign({},n.nice,{lock_after:Math.round(la)}); else if(n.nice) delete n.nice.lock_after;
    if(v.show_percent) n.nice=Object.assign({},n.nice,{show_percent:true}); else if(n.nice) delete n.nice.show_percent;
    const ls=s("letter_store"); if(ls) n.cams=Object.assign({},n.cams,{letter_store:ls}); else if(n.cams) delete n.cams.letter_store;
    const vw=v.view; if(vw==="cycle") n.cams=Object.assign({},n.cams,{view:"cycle"}); else if(n.cams) delete n.cams.view;
    const ov=v.overlay; n.cams=Object.assign({},n.cams,{overlay:ov==="off"||ov===false?false:ov==="cctv"||ov===true?true:"minimal"});
    const cs=v.cctv_style; if(cs&&cs!=="color") n.cams=Object.assign({},n.cams,{cctv_style:cs}); else if(n.cams) delete n.cams.cctv_style;
    const hb=s("home_button_path"); if(hb) n.home_button=Object.assign({label:"Home",icon:"🏠"},n.home_button,{path:hb}); else delete n.home_button;
    const tz=s("time_zone"); if(tz) n.time_zone=tz; else delete n.time_zone;
    n.hero=Object.assign({},n.hero,{snow:v.snow!==false});
    if(v.show_ticker===false) n.hero.show_ticker=false; else delete n.hero.show_ticker;
    if(v.atmosphere===false) n.hero.atmosphere=false; else delete n.hero.atmosphere;
    const ms=v.mischief; if(ms&&ms!=="normal") n.mischief=ms; else delete n.mischief;
    const mt=s("mischief_trigger"); if(mt) n.mischief_trigger=mt; else delete n.mischief_trigger;
    const ec=v.eve_checklist; if(ec&&ec!=="auto") n.sleigh=Object.assign({},n.sleigh,{eve_checklist:ec}); else if(n.sleigh) delete n.sleigh.eve_checklist;
    const tp=v.telemetry_position; if(tp==="top") n.sleigh=Object.assign({},n.sleigh,{telemetry_position:"top"}); else if(n.sleigh) delete n.sleigh.telemetry_position;
    const cp=v.cams_position; if(cp==="bottom"){ n.cams_position="bottom"; if(n.board&&typeof n.board==="object"&&"cams_position" in n.board) n.board.cams_position="bottom"; } else { delete n.cams_position; if(n.board&&typeof n.board==="object"){ delete n.board.cams_position; if(!Object.keys(n.board).length) delete n.board; } }
    return n;
  }
  _render(){
    const r=this.shadowRoot||this.attachShadow({mode:"open"}); const c=this._c||{};
    const lg=langOf(c), ed=edOf(c), TR=TRaw(c);
    if(customElements.get("ha-form")){
      const sk=lg+"|"+JSON.stringify(c.strings||"");
      if(!this._schema || this._schemaKey!==sk){
        const tabs=[{value:"sleigh",label:"🛷 "+TR.tab_sleigh},{value:"nice",label:"⭐ "+TR.tab_nice},{value:"elf",label:"🧝 "+TR.tab_elf}];
        this._schemaKey=sk;
        this._schema=[
          {type:"grid", schema:[
            {name:"language", selector:{select:{mode:"dropdown", options:LANG_OPTS}}},
            {name:"default_tab", default:"sleigh", selector:{select:{mode:"dropdown", options:tabs}}}
          ]},
          {type:"grid", schema:[
            {name:"date", selector:{text:{}}},
            {name:"target", selector:{text:{}}}
          ]},
          {type:"grid", schema:[
            {name:"eta", default:"23:59", selector:{text:{}}},
            {name:"store", selector:{entity:{filter:{domain:"todo"}}}}
          ]},
          {type:"grid", schema:[
            {name:"pin", selector:{text:{type:"password"}}},
            {name:"lock_after", default:120, selector:{number:{min:5, max:3600, step:5, mode:"box"}}}
          ]},
          {type:"grid", schema:[
            {name:"letter_store", selector:{entity:{filter:{domain:"todo"}}}},
            {name:"view", default:"grid", selector:{select:{mode:"dropdown", options:viewOpts(c)}}}
          ]},
          {type:"grid", schema:[
            {name:"overlay", default:"minimal", selector:{select:{mode:"dropdown", options:ovOpts(c)}}},
            {name:"cctv_style", default:"color", selector:{select:{mode:"dropdown", options:cctvOpts(c)}}}
          ]},
          {type:"grid", schema:[
            {name:"home_button_path", selector:{text:{}}},
            {name:"time_zone", selector:{text:{}}}
          ]},
          {type:"grid", schema:[
            {name:"snow", default:true, selector:{boolean:{}}},
            {name:"show_percent", default:false, selector:{boolean:{}}}
          ]},
          {type:"grid", schema:[
            {name:"mischief", default:"normal", selector:{select:{mode:"dropdown", options:mischiefOpts(c)}}},
            {name:"mischief_trigger", selector:{entity:{}}}
          ]},
          {type:"grid", schema:[
            {name:"eve_checklist", default:"auto", selector:{select:{mode:"dropdown", options:eveOpts(c)}}},
            {name:"show_ticker", default:true, selector:{boolean:{}}}
          ]},
          {type:"grid", schema:[
            {name:"telemetry_position", default:"bottom", selector:{select:{mode:"dropdown", options:telPosOpts(c)}}},
            {name:"cams_position", default:"top", selector:{select:{mode:"dropdown", options:camsPosOpts(c)}}}
          ]},
          {name:"atmosphere", default:true, selector:{boolean:{}}}
        ];
      }
      if(!this._form){
        r.innerHTML=`<style>.note{margin-top:10px;font-size:12px;color:var(--secondary-text-color,#666)}</style><div class="note" id="tip"></div>`;
        const f=this._form=document.createElement("ha-form");
        f.computeLabel=(s,d)=>mkLabel(this._c)(s,d);
        f.computeHelper=(s,d)=>mkHelper(this._c)(s,d);
        f.addEventListener("value-changed",e=>{ const v=e.detail&&e.detail.value; if(v) this._emit(this._fromForm(v)); });
        r.insertBefore(f, r.getElementById("tip"));
      }
      const f=this._form;
      if(f.schema!==this._schema) f.schema=this._schema;
      f.data=this._toForm(c);
      if(this._hass) f.hass=this._hass;
      r.getElementById("tip").textContent=ed.tip;
      return;
    }
    const ae=r.activeElement, fid=ae&&ae.id, selStart=(ae&&typeof ae.selectionStart==="number")?ae.selectionStart:null, selEnd=(ae&&typeof ae.selectionEnd==="number")?ae.selectionEnd:null;
    this._form=null; this._schema=null; this._schemaKey=null;
    const todos=(this._hass&&this._hass.states)?Object.keys(this._hass.states).filter(k=>k.startsWith("todo.")).sort():[];
    const niceStore=(c.nice&&c.nice.store)||""; const nicePin=(c.nice&&c.nice.pin!=null&&c.nice.pin!==false)?String(c.nice.pin):""; const camOv=(c.cams&&c.cams.overlay);
    const lockRaw=Number(c.nice&&c.nice.lock_after); const lockVal=Number.isFinite(lockRaw)&&lockRaw>0?String(Math.round(lockRaw)):"";
    const pctOn=!!(c.nice&&c.nice.show_percent); const letterStore=(c.cams&&c.cams.letter_store)||"";
    const viewVal=(c.cams&&c.cams.view==="cycle")?"cycle":"grid";
    const ovVal=(camOv===false||camOv==="false"||camOv==="off")?"off":(camOv===true||camOv==="true"||camOv==="cctv")?"cctv":"minimal";
    const cctvVal=(c.cams&&c.cams.cctv_style)||"color";
    const snowOn=!c.hero||c.hero.snow!==false; const hb=(c.home_button&&c.home_button.path)||"";
    const tickerOn=!c.hero||c.hero.show_ticker!==false; const atmoOn=!c.hero||c.hero.atmosphere!==false;
    const misVal=c.mischief||"normal"; const mtrigVal=c.mischief_trigger||""; const eveVal=(c.sleigh&&c.sleigh.eve_checklist)||"auto";
    const telPosVal=(c.sleigh&&String(c.sleigh.telemetry_position||"").toLowerCase()==="top")?"top":"bottom";
    const camsPosVal=(String(c.cams_position!==undefined?c.cams_position:((c.board&&c.board.cams_position)||"")).toLowerCase()==="bottom")?"bottom":"top";
    const tgt=(c.hero&&c.hero.target)||c.target||"";
    const tgtPh=defaultTarget(c);   /* same default as the card: 12-25 00:00 for fr/es/nl/it/pt, custom date → 00:00 */
    r.innerHTML=`<style>
      .ed{display:grid;gap:12px;color-scheme:light dark;font-family:var(--paper-font-body1_-_font-family,system-ui,sans-serif);color:var(--primary-text-color,CanvasText)}
      .row{display:grid;grid-template-columns:1fr 1fr;gap:10px}
      label{display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:600}
      input,select{box-sizing:border-box;width:100%;padding:8px 10px;border-radius:8px;border:1px solid var(--divider-color,color-mix(in srgb,currentColor 25%,transparent));
        background:var(--card-background-color,Canvas);color:var(--primary-text-color,CanvasText);font-size:14px}
      .chk{flex-direction:row;align-items:center;gap:8px;font-weight:600;cursor:pointer}
      .chk input{width:auto}
      .note{font-size:12px;opacity:.7;margin-top:-4px}
    </style><div class="ed">
      <div class="row">
        <label>${esc(ed.lang)}
          <select id="lang">${LANG_OPTS.map(o=>`<option value="${esc(o.value)}" ${(c.language||"")===o.value?"selected":""}>${esc(o.label)}</option>`).join("")}</select>
        </label>
        <label>${esc(ed.tab)}
          <select id="tab"><option value="sleigh" ${(c.default_tab||"sleigh")==="sleigh"?"selected":""}>🛷 ${esc(TR.tab_sleigh)}</option><option value="nice" ${c.default_tab==="nice"?"selected":""}>⭐ ${esc(TR.tab_nice)}</option><option value="elf" ${c.default_tab==="elf"?"selected":""}>🧝 ${esc(TR.tab_elf)}</option></select>
        </label>
      </div>
      <div class="row">
        <label>${esc(ed.date)}
          <input id="date" placeholder="12-24" value="${esc(c.date||"")}">
        </label>
        <label>${esc(ed.target)}
          <input id="target" placeholder="${tgtPh}" value="${esc(tgt)}">
        </label>
      </div>
      <div class="row">
        <label>${esc(ed.eta)}
          <input id="eta" placeholder="23:59" value="${esc((c.sleigh&&c.sleigh.eta)||"")}">
        </label>
        <label>${esc(ed.store)}
          ${todos.length?`<select id="store"><option value="">— ${esc(ed.sel)} —</option>${todos.map(id=>`<option value="${esc(id)}" ${niceStore===id?"selected":""}>${esc(id)}</option>`).join("")}</select>`:
          `<input id="store" placeholder="todo.nordpol_nice_list" value="${esc(niceStore)}">`}
        </label>
      </div>
      <div class="row">
        <label>${esc(ed.pin)}
          <input id="pin" type="password" inputmode="numeric" autocomplete="off" placeholder="1234" value="${esc(nicePin)}">
        </label>
        <label>${esc(ed.lock)}
          <input id="lock_after" type="number" min="5" max="3600" step="5" placeholder="120" value="${esc(lockVal)}">
        </label>
      </div>
      <div class="row">
        <label>${esc(ed.lstore)}
          ${todos.length?`<select id="letter_store"><option value="">— ${esc(ed.sel)} —</option>${todos.map(id=>`<option value="${esc(id)}" ${letterStore===id?"selected":""}>${esc(id)}</option>`).join("")}</select>`:
          `<input id="letter_store" placeholder="todo.santa_letters" value="${esc(letterStore)}">`}
        </label>
        <label>${esc(ed.view)}
          <select id="view">${viewOpts(c).map(o=>`<option value="${esc(o.value)}" ${viewVal===o.value?"selected":""}>${esc(o.label)}</option>`).join("")}</select>
        </label>
      </div>
      <div class="row">
        <label>${esc(ed.ov)}
          <select id="ov">${ovOpts(c).map(o=>`<option value="${esc(o.value)}" ${ovVal===o.value?"selected":""}>${esc(o.label)}</option>`).join("")}</select>
        </label>
        <label>${esc(ed.cctv)}
          <select id="cctv">${cctvOpts(c).map(o=>`<option value="${esc(o.value)}" ${cctvVal===o.value?"selected":""}>${esc(o.label)}</option>`).join("")}</select>
        </label>
      </div>
      <div class="row">
        <label>${esc(ed.hb)}
          <input id="hb" placeholder="/lovelace/0" value="${esc(hb)}">
        </label>
        <label>${esc(ed.tz)}
          <input id="tz" placeholder="Europe/Copenhagen" value="${esc(c.time_zone||"")}">
        </label>
      </div>
      <div class="row">
        <label class="chk"><input type="checkbox" id="snow" ${snowOn?"checked":""}> ${esc(ed.snow)}</label>
        <label class="chk"><input type="checkbox" id="show_percent" ${pctOn?"checked":""}> ${esc(ed.pct)}</label>
      </div>
      <div class="row">
        <label>${esc(ed.mischief)}
          <select id="mischief">${mischiefOpts(c).map(o=>`<option value="${esc(o.value)}" ${misVal===o.value?"selected":""}>${esc(o.label)}</option>`).join("")}</select>
        </label>
        <label>${esc(ed.mtrig)}
          <input id="mischief_trigger" placeholder="input_button.nordpol_elf_prank" value="${esc(mtrigVal)}">
        </label>
      </div>
      <div class="row">
        <label>${esc(ed.eve)}
          <select id="eve_checklist">${eveOpts(c).map(o=>`<option value="${esc(o.value)}" ${eveVal===o.value?"selected":""}>${esc(o.label)}</option>`).join("")}</select>
        </label>
        <label class="chk"><input type="checkbox" id="show_ticker" ${tickerOn?"checked":""}> ${esc(ed.ticker)}</label>
      </div>
      <div class="row">
        <label>${esc(ed.tel_pos)}
          <select id="telemetry_position">${telPosOpts(c).map(o=>`<option value="${esc(o.value)}" ${telPosVal===o.value?"selected":""}>${esc(o.label)}</option>`).join("")}</select>
        </label>
        <label>${esc(ed.cams_pos)}
          <select id="cams_position">${camsPosOpts(c).map(o=>`<option value="${esc(o.value)}" ${camsPosVal===o.value?"selected":""}>${esc(o.label)}</option>`).join("")}</select>
        </label>
      </div>
      <div class="row">
        <label class="chk"><input type="checkbox" id="atmosphere" ${atmoOn?"checked":""}> ${esc(ed.atmo)}</label>
      </div>
      <div class="note">${esc(ed.tip)}</div>
    </div>`;
    const $=id=>r.getElementById(id);
    const upd=fn=>{ const n=JSON.parse(JSON.stringify(this._c||{})); fn(n); this._emit(n); };
    $("lang").addEventListener("change",e=>upd(n=>{ if(e.target.value) n.language=e.target.value; else delete n.language; }));
    $("tab").addEventListener("change",e=>upd(n=>{ n.default_tab=e.target.value; }));
    $("date").addEventListener("change",e=>upd(n=>{ const v=e.target.value.trim(); if(v&&v!=="12-24") n.date=v; else delete n.date; }));
    $("target").addEventListener("change",e=>upd(n=>{ const v=e.target.value.trim(); if(v) n.hero=Object.assign({},n.hero,{target:v}); else { if(n.hero) delete n.hero.target; delete n.target; } }));
    $("eta").addEventListener("change",e=>upd(n=>{ const v=e.target.value.trim(); if(v) n.sleigh=Object.assign({},n.sleigh,{eta:v}); else if(n.sleigh) delete n.sleigh.eta; }));
    $("store").addEventListener("change",e=>upd(n=>{ const v=e.target.value.trim(); if(v) n.nice=Object.assign({},n.nice,{store:v}); else if(n.nice) delete n.nice.store; }));
    $("pin").addEventListener("change",e=>upd(n=>{ const v=e.target.value.trim(); if(v) n.nice=Object.assign({},n.nice,{pin:v}); else if(n.nice) delete n.nice.pin; }));
    $("lock_after").addEventListener("change",e=>{ const raw=e.target.value.trim(); const v=Number(raw); upd(n=>{ if(raw&&Number.isFinite(v)&&v>0&&Math.round(v)!==120) n.nice=Object.assign({},n.nice,{lock_after:Math.round(v)}); else if(n.nice) delete n.nice.lock_after; }); });
    $("letter_store").addEventListener("change",e=>upd(n=>{ const v=e.target.value.trim(); if(v) n.cams=Object.assign({},n.cams,{letter_store:v}); else if(n.cams) delete n.cams.letter_store; }));
    $("view").addEventListener("change",e=>upd(n=>{ const v=e.target.value; if(v==="cycle") n.cams=Object.assign({},n.cams,{view:"cycle"}); else if(n.cams) delete n.cams.view; }));
    $("ov").addEventListener("change",e=>upd(n=>{ const v=e.target.value; n.cams=Object.assign({},n.cams,{overlay:v==="off"?false:v==="cctv"?true:"minimal"}); }));
    $("cctv").addEventListener("change",e=>upd(n=>{ const v=e.target.value; if(v&&v!=="color") n.cams=Object.assign({},n.cams,{cctv_style:v}); else if(n.cams) delete n.cams.cctv_style; }));
    $("hb").addEventListener("change",e=>upd(n=>{ const v=e.target.value.trim(); if(v) n.home_button=Object.assign({label:"Home",icon:"🏠"},n.home_button,{path:v}); else delete n.home_button; }));
    $("tz").addEventListener("change",e=>upd(n=>{ const v=e.target.value.trim(); if(v) n.time_zone=v; else delete n.time_zone; }));
    $("snow").addEventListener("change",e=>upd(n=>{ n.hero=Object.assign({},n.hero,{snow:e.target.checked}); }));
    $("show_percent").addEventListener("change",e=>upd(n=>{ if(e.target.checked) n.nice=Object.assign({},n.nice,{show_percent:true}); else if(n.nice) delete n.nice.show_percent; }));
    $("mischief").addEventListener("change",e=>upd(n=>{ const v=e.target.value; if(v&&v!=="normal") n.mischief=v; else delete n.mischief; }));
    $("mischief_trigger").addEventListener("change",e=>upd(n=>{ const v=e.target.value.trim(); if(v) n.mischief_trigger=v; else delete n.mischief_trigger; }));
    $("eve_checklist").addEventListener("change",e=>upd(n=>{ const v=e.target.value; if(v&&v!=="auto") n.sleigh=Object.assign({},n.sleigh,{eve_checklist:v}); else if(n.sleigh) delete n.sleigh.eve_checklist; }));
    $("telemetry_position").addEventListener("change",e=>upd(n=>{ const v=e.target.value; if(v==="top") n.sleigh=Object.assign({},n.sleigh,{telemetry_position:"top"}); else if(n.sleigh) delete n.sleigh.telemetry_position; }));
    $("cams_position").addEventListener("change",e=>upd(n=>{ const v=e.target.value; if(v==="bottom"){ n.cams_position="bottom"; if(n.board&&typeof n.board==="object"&&"cams_position" in n.board) n.board.cams_position="bottom"; } else { delete n.cams_position; if(n.board&&typeof n.board==="object"){ delete n.board.cams_position; if(!Object.keys(n.board).length) delete n.board; } } }));
    $("show_ticker").addEventListener("change",e=>upd(n=>{ n.hero=Object.assign({},n.hero); if(e.target.checked) delete n.hero.show_ticker; else n.hero.show_ticker=false; }));
    $("atmosphere").addEventListener("change",e=>upd(n=>{ n.hero=Object.assign({},n.hero); if(e.target.checked) delete n.hero.atmosphere; else n.hero.atmosphere=false; }));
    if(fid){ const nf=$(fid); if(nf && nf.focus){ nf.focus(); if(selStart!=null && typeof nf.setSelectionRange==="function") try{ nf.setSelectionRange(selStart,selEnd); }catch(e){} } }
  }
}
if(!customElements.get("nordpol-board-card-editor")) customElements.define("nordpol-board-card-editor", NordpolBoardEditor);

const defs=[["nordpol-board-card",NordpolBoard,"Nordpol: tablet board"],["nordpol-hero-card",NordpolHero,"Nordpol: countdown"],["nordpol-cam-card",NordpolCams,"Nordpol: elf cams"],
 ["nordpol-nice-card",NordpolNice,"Nordpol: nice list"],["nordpol-elf-card",NordpolElf,"Nordpol: elf of the day"],["nordpol-sleigh-card",NordpolSleigh,"Nordpol: sleigh tracker"]];
window.customCards=window.customCards||[];
for(const [n,c,t] of defs){ if(!customElements.get(n)){ customElements.define(n,c); window.customCards.push({type:n,name:t,description:"Nordpol Christmas card",preview:true,documentationURL:REPO_URL}); } }
console.info(`%c NORDPOL-CARD %c v${VER} `,"background:#b3121f;color:#fff;font-weight:700","background:#0e6e3a;color:#fff");
})();
