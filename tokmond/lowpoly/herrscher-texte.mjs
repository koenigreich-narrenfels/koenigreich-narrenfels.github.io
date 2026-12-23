// What the three rulers say about what is really going on in their town (live page, not the films).
// 17 situations x 2 lines x 3 towns = 102 lines. A line is only offered while its situation is true.
//   herrscherSatz('tubetal', lage)  ->  text or null (nothing fits: the caller uses its general lines)
// lage: { tag, n, kasse, laune (0..100), ziel (landmark built), neu [names moved in today], weg (moved out, last 2 days),
//         flaute (days since the last move-in), ohneJob, job { name, beruf } | null, abst (vote runs), ausgez (vote ended, last 2 days), jetzt Date }
const mt = d => (d.getMonth() + 1) * 100 + d.getDate();
export const SITUATIONEN = {
  neu: l => l.neu.length === 1,
  neuViele: l => l.neu.length > 1,
  weg: l => l.weg > 0,
  flaute: l => l.n > 0 && l.flaute >= 2,
  abst: l => l.abst,
  ausgez: l => !l.abst && l.ausgez,
  ohneJob: l => l.ohneJob > 1,
  job: l => !!l.job,
  ziel: l => l.ziel,
  sparen: l => !l.ziel && l.kasse > 0,
  hoch: l => l.n > 0 && l.laune >= 80,
  tief: l => l.n > 0 && l.laune < 33,
  nacht: l => l.jetzt.getHours() >= 22 || l.jetzt.getHours() < 5,
  wochenende: l => [0, 6].includes(l.jetzt.getDay()),
  advent: l => mt(l.jetzt) >= 1201 && mt(l.jetzt) <= 1223,
  fest: l => mt(l.jetzt) >= 1224 && mt(l.jetzt) <= 1226,
  jahr: l => mt(l.jetzt) >= 1230 || mt(l.jetzt) <= 102,
};
const NEUIGKEIT = ['neu', 'neuViele', 'weg', 'flaute', 'abst', 'ausgez'];   // picked twice as often as the rest

export const TEXTE = {
  tubetal: {
    neu: ['{name} ist heute eingezogen! Und ich musste NICHT mal schreien!', 'Heute neu: {name}! Wer zeigt jetzt den Weg zur Steuerkasse?!'],
    neuViele: ['{neu} neue Einwohner an EINEM Tag! Wo ist mein Stempel?!', 'Heute sind {neu} Leute eingezogen! Manni, schneller hämmern!'],
    weg: ['Da ist jemand AUSGEZOGEN! Ohne Abmeldung! Ohne Formular!', 'Ein Haus steht wieder leer! Das nehme ich PERSÖNLICH!'],
    flaute: ['Seit {flaute} Tagen zieht hier niemand ein! Ist das Ortsschild umgefallen?!', '{flaute} Tage ohne neuen Einwohner! Ich zähle mit! JEDEN Tag!'],
    abst: ['Die Abstimmung läuft! Ab in die Kommentare! Das ist eine ANORDNUNG!', 'Ihr dürft gerade abstimmen! Ich durfte das nicht verhindern!'],
    ausgez: ['Ihr habt abgestimmt! Und mich hat wieder KEINER gefragt!', 'Die Stimmen sind gezählt! Zweimal! Ich wollte ein anderes Ergebnis!'],
    ohneJob: ['{ohneJob} Leute ohne Beruf! Schreibt mir einen in die Kommentare!', 'Wer noch keinen Beruf hat: Kommentar! Wer sich drückt: Rasen mähen!'],
    job: ['{name}: {beruf}! Endlich jemand, der hier was TUT!', 'Beruf von {name}: {beruf}. Nehmt euch gefälligst ein Beispiel!'],
    ziel: ['Mein Rathaus steht! Und das Echo da drin brüllt sogar ZURÜCK!', 'Ich habe jetzt ein Rathaus! Und schon zu wenig Schubladen!'],
    sparen: ['{k} von 10.000 Talern! Das Rathaus baut sich nicht von selbst!', 'Erst {k} Taler! Soll ich etwa im Zelt regieren?!'],
    hoch: ['Laune {l} von 100! Wer mir das verdirbt, fegt den Marktplatz!', 'Ich habe heute gelächelt. EINMAL. Laune {l} von 100!'],
    tief: ['Laune {l} von 100! Und die paar Punkte sind Restwärme!', '{l} von 100! Sogar die Tauben machen einen Bogen um mich!'],
    nacht: ['RUHE! Es ist Nacht! Hier brüllt nur EINER!', 'Alle schlafen. Und wer passt auf die Kasse auf?! ICH!'],
    wochenende: ['Wochenende?! Wer hat das genehmigt?!', 'Am Wochenende bleibt das Amt zu! Beschwerden nehme ich trotzdem nicht an!'],
    advent: ['Wer hat das Türchen von MEINEM Adventskalender aufgemacht?!', 'Lichterketten nur mit Antrag! Dreifach! Bis Heiligabend!'],
    fest: ['Frohe Weihnachten, Tubetal! So. Das war das Freundlichste für dieses Jahr!', 'Ich habe Socken bekommen. SOCKEN! Wer war das?!'],
    jahr: ['Guter Vorsatz: weniger brüllen! … HAT NICHT GEKLAPPT!', 'Keine Raketen neben meiner Kasse! KEINE!'],
  },
  instad: {
    neu: ['{name} ist heute an Land gegangen! Gebt ein Horn Met aus!', 'Heute neu in der Sippe: {name}! Wer das Ruder fallen lässt, schwimmt!'],
    neuViele: ['{neu} neue Leute an EINEM Tag! Die Götter schielen auf uns!', 'Heute {neu} Neue! Olaf, mehr Bänke! Und mehr Met!'],
    weg: ['Jemand hat die Sippe verlassen! Bei Nacht und Nebel! FEIGLING!', 'Ein Langhaus steht leer! Wenigstens bleibt mehr Met für mich!'],
    flaute: ['Seit {flaute} Tagen legt hier kein neues Boot an! Bläst denn keiner das Horn?!', '{flaute} Tage kein neues Gesicht! Ich rede schon mit den Schafen!'],
    abst: ['Das Thing tagt! Eure Stimme in die Kommentare, oder ich entscheide mit der Axt!', 'Es wird abgestimmt! Wer schweigt, schrubbt das Langschiff!'],
    ausgez: ['Das Thing hat entschieden! Ich nicke. Aber ich nicke GRIMMIG!', 'Eure Stimmen sind gezählt! Mit Fingern! Und zweimal verzählt!'],
    ohneJob: ['{ohneJob} Leute ohne Handwerk! Schreibt eures in die Kommentare!', 'Ohne Beruf kein Platz am Feuer! Ab in die Kommentare!'],
    job: ['{name}: {beruf}! So klingt ein Name für die Sagas!', 'Handwerk von {name}: {beruf}. Darauf ein Horn Met!'],
    ziel: ['Meine Methalle steht! Der Thron hat Fell! Der Jarl auch!', 'In der Methalle ist Platz für alle! Aber das große Horn ist MEINS!'],
    sparen: ['{k} von 10.000 Silberlingen! Soll ich den Met im Regen trinken?!', 'Erst {k} Silberlinge! Odin lacht schon über unsere Truhe!'],
    hoch: ['Laune {l} von 100! Heute werfe ich nur mit WEICHEN Äxten!', '{l} von 100! Der Skalde soll das aufschreiben, bevor es vorbei ist!'],
    tief: ['Laune {l} von 100! Selbst Thor donnert leiser als ich!', '{l} von 100! Versteckt die Äxte! Nein, GEBT SIE HER!'],
    nacht: ['Nachtwache! Wer schnarcht, rudert morgen allein!', 'Das Feuer brennt noch, und ich bin noch wach! Pech für euch!'],
    wochenende: ['Wochenende? Kennt ein Wikinger nicht! … Obwohl. Met kennt er.', 'Heute wird gefeiert! Morgen auch! Gerudert wird am Montag!'],
    advent: ['Bald ist Julfest! Wer hat schon wieder am Braten genagt?!', 'Vier Kerzen?! Wir zünden hier ein ganzes FEUER an!'],
    fest: ['Frohes Julfest, Instad! Heute brülle ich nur vor Freude!', 'Ich wollte eine Axt zum Fest. Bekommen habe ich MÜTZEN!'],
    jahr: ['Neues Jahr, neue Fahrt! Wer zuletzt an Bord ist, schrubbt!', 'Raketen? Pah! Ich werfe eine brennende Axt! Das knallt auch!'],
  },
  tokmond: {
    neu: ['{name} ist heute gelandet! Fast weich sogar!', 'Heute neu auf dem Mond: {name}! Helm auf! Der ANDERE Weg herum!'],
    neuViele: ['{neu} Landungen an EINEM Tag! Der Mond wird langsam voll!', 'Heute sind {neu} Siedler gelandet! Wer parkt da auf meinem Krater?!'],
    weg: ['Jemand hat den Mond verlassen! Und wer hat die Luke aufgelassen?!', 'Ein Siedler weniger! Der Sauerstoff reicht jetzt länger! Ich weine NICHT!'],
    flaute: ['Seit {flaute} Tagen keine Landung! Blinkt unser Leuchtfeuer überhaupt?!', '{flaute} Tage kein neuer Siedler! Ich funke schon mit mir SELBST!'],
    abst: ['Abstimmung läuft! Funkt eure Stimme in die Kommentare! Over!', 'Ihr entscheidet gerade! Ich halte nur den roten Knopf fest!'],
    ausgez: ['Die Abstimmung ist durch! Bordcomputer sagt ja, ich sage OH NEIN!', 'Stimmen ausgezählt! Schwerelos zählen ist übrigens die HÖLLE!'],
    ohneJob: ['{ohneJob} Siedler ohne Beruf! Die schweben hier nur herum! Kommentar, los!', 'Schreibt euren Beruf in die Kommentare! Sonst putzt ihr Krater!'],
    job: ['{name}: {beruf}! Und das bei einem Sechstel Schwerkraft!', 'Beruf auf dem Mond: {name}, {beruf}. Funkt das nach Narrenfels!'],
    ziel: ['10.000 Sternis geknackt! Das sieht man bis zur ERDE!', 'Die Kasse ist voll! Ich habe sie festgebunden, sonst schwebt sie weg!'],
    sparen: ['{k} von 10.000 Sternis! Damit komme ich nicht mal bis zum nächsten Krater!', 'Erst {k} Sternis! Spart schneller, hier oben gibt es kein Pfandgeld!'],
    hoch: ['Laune {l} von 100! Ich schwebe! Also noch höher als sonst!', '{l} von 100! Helm beschlagen vor lauter Freude!'],
    tief: ['Laune {l} von 100! Kälter als die Rückseite vom Mond!', '{l} von 100! Houston, IHR habt gleich ein Problem!'],
    nacht: ['Nachtschicht! Hier oben ist immer dunkel, also keine Ausreden!', 'Wer schnarcht da über Funk?! KANAL FREIMACHEN!'],
    wochenende: ['Wochenende auf dem Mond! Genau wie Montag, nur mit mehr Staub!', 'Heute frei! Ausflug zum Krater! Zum anderen Krater! Zurück!'],
    advent: ['Wer hat den Adventskranz ins All geworfen?! Der umkreist uns jetzt!', 'Kerzen gehen hier nicht an! Kein Sauerstoff! Schöner Advent!'],
    fest: ['Frohe Weihnachten vom Mond! Der Schlitten hat jetzt Landeerlaubnis!', 'Mein Geschenk ist weggeschwebt! FANGT ES!'],
    jahr: ['Neues Jahr! Von hier oben sieht man JEDE Rakete! Neidisch?!', 'Mein Vorsatz: weniger Luftschleusen anschreien! Ab morgen!'],
  },
};

const sicher = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);   // the bubble is innerHTML
const letzte = [];   // the last lines said, so nothing repeats right away
export function herrscherSatz(stadt, l, rnd = Math.random) {
  const passt = Object.keys(SITUATIONEN).filter(k => SITUATIONEN[k](l)).flatMap(k => NEUIGKEIT.includes(k) ? [k, k] : [k])
    .flatMap(k => TEXTE[stadt][k].map(text => ({ k, text }))).filter(x => !letzte.includes(x.text));
  if (!passt.length) return null;
  const { k, text } = passt[Math.floor(rnd() * passt.length)];
  letzte.push(text); if (letzte.length > 8) letzte.shift();
  const wer = k === 'job' ? l.job : { name: l.neu[0] };
  const werte = { name: wer.name, beruf: wer.beruf, neu: l.neu.length, flaute: l.flaute, ohneJob: l.ohneJob,
    k: Math.floor(l.kasse).toLocaleString('de-DE'), l: Math.round(l.laune) };
  return text.replace(/\{(\w+)\}/g, (_, w) => sicher(werte[w]));
}

// The facts, read from the page's own town object and the last live state (votes; null outside the live page)
export function lageVon(stadt, { ziel, live, jetzt = new Date() }) {
  const tag = d => d.toISOString().slice(0, 10), her = s => Math.round((Date.parse(tag(jetzt)) - Date.parse(s)) / 864e5);
  const da = stadt.citizens, reg = stadt.register, wohnt = new Set(da.map(c => c.name)), anzeige = n => da.find(c => c.name === n)?.alias || n;
  const einzuege = reg.map(r => r.seit).filter(Boolean).sort(), mitJob = da.filter(c => c.beruf);
  const j = mitJob.length ? mitJob[Math.floor(Math.random() * mitJob.length)] : null;
  const a = live?.abstimmung, ende = x => new Date(x?.ende ?? NaN).getTime(), alt = jetzt.getTime() - ende(a?.chronik?.[0]);
  return { tag: stadt.tag, n: da.length, kasse: stadt.kasse, laune: stadt.glueck, ziel: !!ziel, jetzt,
    neu: reg.filter(r => !r.bis && wohnt.has(r.name) && r.seit && her(r.seit) === 0).map(r => anzeige(r.name)),
    weg: reg.filter(r => r.bis && !wohnt.has(r.name) && her(r.bis) <= 1).length,
    flaute: einzuege.length ? her(einzuege.at(-1)) : 0,
    ohneJob: da.length - mitJob.length, job: j && { name: anzeige(j.name), beruf: j.beruf },
    abst: !!a?.aktuell && !(ende(a.aktuell) <= jetzt.getTime()), ausgez: alt >= 0 && alt < 2 * 864e5 };
}
