// What two residents said to each other when they met on the street (live page; atlas.mjs shows the last talk as a chat on the resident card).
//   gespraech('tubetal', a, b, start)  ->  [{ von: 'a' | 'b', text }]; the same meeting always gives the same chat
// One chat per line: 'a: …|b: …'. {a} and {b} are names only: no he/she, nobody's pronouns are known.
import { GESPRAECHE as TUBETAL } from './texte-tubetal.mjs';
import { GESPRAECHE as INSTAD } from './texte-instad.mjs';
export const GESPRAECHE = {
  tubetal: [
    'a: Der Bürgermeister hat heute geflüstert!|b: Der? Geflüstert?|a: Ich schwöre!|b: Glaub ich dir kein Wort.',
    'a: Hast du den Bürgermeister schon mal leise erlebt?|b: Noch nie. Du?|a: Auch nicht.|b: Gut, dann ist ja alles gesagt.',
    'a: Manni sucht schon wieder seinen Hammer.|b: Den hält er doch in der Hand.|a: Sag ihm das mal.',
    'b: Wer hupt hier eigentlich jede Nacht?|a: …|b: Warum guckst du auf deine Schuhe?|a: Schöne Schuhe, oder?',
    'a: Ich hab ein Formular bekommen. Für die Formulare.|b: Nur eins? Ich hab es dreifach.',
    'a: Das ist MEIN Parkplatz!|b: Nein, meiner!|a: Moment. Wo ist denn dein Auto?|b: Ich bin zu Fuß da.|a: Ich auch.',
    'b: Hier, mein geheimes Kuchenrezept.|a: Danke! Da fehlt aber eine Zutat.|b: Ja. Die wichtigste.|a: Absicht?|b: Absicht.',
    'a: Da ist eine Taube, die geht immer zuerst über den Zebrastreifen.|b: Ach, die. Die kenne ich persönlich.',
    'a: Hallo! Lange nicht gesehen!|b: Hallo! Äh, kennen wir uns?|a: Nein. Ich dachte, du kennst mich.|b: Jetzt schon.',
    'a: Ich plane ein Straßenfest!|b: Super, ich bringe Nudelsalat mit.|a: Das haben schon sechs andere gesagt.|b: Dann werden es eben sieben.',
    'b: Die Stadtkasse klappert nachts. Ganz von allein.|a: Ich geh heute früher ins Bett.',
    'a: Da oben, eine Schäfchenwolke! Und da, eine Federwolke!|b: Du redest seit einer halben Stunde vom Wetter.|a: Und da, noch eine!',
    'a: Hallo!|b: Hallo! Also, mein Toaster ist kaputt. Das kam so …|a: Ich wollte nur kurz Hallo sagen.|b: Es begann im Jahr 2019.',
    'b: Wurde der Rasen heute schon gemäht?|a: Wer will das wissen?|b: Der Rasen.',
    'a: Morgen machen wir Sport!|b: Morgen. Ganz sicher.|a: Das haben wir gestern auch gesagt.|b: Und morgen sagen wir es wieder.',
    'a: Der Gartenzwerg steht jeden Tag woanders. Ich war es nicht.|b: Ich auch nicht!|a: Das kam aber schnell.',
    'a: Dieser Lärm gestern Abend! Furchtbar!|b: Das war ich. Ich habe gesungen.|a: Oh. Schönes Lied.',
    'b: Ich suche seit Tagen meinen Schlüssel.|a: Diesen hier?|b: Ja! Wo war der?|a: Egal. Hast du auch eine Tür dazu?',
    'a: Das Ortsschild hängt schief.|b: Nein, das Schild ist gerade. Die Stadt steht schief.',
    'b: Schere, Stein, Papier um das letzte Brötchen?|a: Schere!|b: Stein! Meins!|a: Ich verlange eine Abstimmung.',
  ],
  instad: [
    'a: Der Jarl hat gelächelt!|b: Hast du Zeugen?|a: Einen Raben.|b: Der zählt nicht.',
    'b: Warum brüllt der Jarl denn so?|a: Der brüllt nicht. Das ist seine leise Stimme.',
    'a: Olaf ist beim Rudern eingeschlafen.|b: Echt? Das Boot war doch schneller als sonst.|a: Eben.',
    'a: Reden wir über Met?|b: Über guten Met?|a: Über viel Met.|b: Wir waren uns selten so einig.',
    'b: Ich habe Schafe gezählt und bin eingeschlafen.|a: Wie viele waren es?|b: Eins.|a: Komisch. Ich habe seit heute zwei.',
    'a: Ich habe einen Raben nach dem Weg gefragt.|b: Einen schwarzen?|a: Ja!|b: Den habe ich auch gefragt. Jetzt stehen wir beide hier.',
    'b: Da draußen ist ein Seeungeheuer!|a: Ich habe nachgesehen. Es war Treibholz.|b: Mit Augen?|a: Mit Augen.',
    'a: Ich habe Runen in einen Stein geritzt. Lies mal!|b: „Milch, Brot, Fisch“.|a: Mächtige Worte.',
    'a: Mein Bart ist länger!|b: Nein, meiner!|a: Wir haben gemessen.|b: Und wer hat gewonnen?|a: Die Ziege.',
    'b: Ich werde Skalde! Hör dir mein erstes Lied an!|a: Hast du mal über Fischfang nachgedacht?',
    'a: Es hat gedonnert! Heil dir, Thor!|b: Das war der Magen vom Jarl.',
    'b: Ich habe meine Axt verliehen und einen Löffel zurückbekommen.|a: Mmh. Gute Suppe.|b: Womit isst du da?|a: Mit deiner Axt.',
    'a: Ich segle nach Westen!|b: Wo ist denn Westen?|a: …|b: Schönes Meer.|a: Sehr schönes Meer.',
    'a: Milder Winter dieses Jahr!|b: Mmmpf.|a: Wie bitte?|b: Mmmpf mmpf.|a: Ach so, Lippen eingefroren.',
    'a: Wie findest du meinen Hörnerhelm?|b: Der sitzt verkehrt herum.|a: Oh.|b: Nein, lass! Das trägt man jetzt so.',
    'b: Der Stockfisch hat mir zugezwinkert.|a: Unsinn!|b: Schau hin.|a: Ich esse heute lieber Brot.',
    'a: Ich fordere dich zum Duell!|b: Angenommen! Hier und jetzt!|a: Riechst du das auch?|b: Essen ist fertig. Duell morgen?|a: Morgen.',
    'b: Schau, mein Langschiff! Aus Holzresten!|a: Schön. Ich passe mit einem Fuß hinein.|b: Dann rudere eben mit dem anderen.',
    'a: Wer bewacht eigentlich das Feuer?|b: Na, du!|a: Ich dachte, du!|b: LAUF!',
    'a: Das Schaf lässt uns nicht durch.|b: Hast du verhandelt?|a: Es bleibt hart.|b: Gut, ich zahle den Zoll.',
  ],
  tokmond: [
    'a: Kometzki schläft im Raumhelm.|b: Ich weiß. Ich habe es schnarchen gehört.|a: Durch den Helm?|b: Durch die Wand.',
    'b: Ich habe Bolzen um Rat gefragt.|a: Und?|b: „BIEP“.|a: Das würde ich genau so machen.',
    'a: Ich bin zu hoch gehüpft. Bin ich zu spät zum Mittagessen?|b: Es ist Abend.|a: Und mein Nachtisch?|b: War lecker.',
    'a: Ich habe Mondstaub im Schuh.|b: Ich habe ihn im Kuchen.|a: Tauschen wir?|b: Zu spät.',
    'b: Hast du meine Socke gesehen?|a: Ja. Sie ist gerade am Fenster vorbeigeschwebt.',
    'a: Ist der Mond nun aus Käse oder nicht?|b: Ich habe probiert.|a: Und?|b: Ich möchte nicht darüber reden.',
    'b: Ich habe der Erde gewunken!|a: Schau, da winkt jemand zurück!|b: Das ist eine Wolke.|a: Eine nette Wolke.',
    'a: Ich habe einen neuen Krater entdeckt!|b: Das ist mein Wohnzimmer.|a: Oh.|b: Nächstes Mal bitte anklopfen.',
    'a: Hier spricht Kuppel eins. Over.|b: Hä?|a: Du musst „Over“ sagen. Over.|b: Ich stehe direkt vor dir.',
    'b: Ich habe ein Alien gesehen! Hier, das Foto!|a: Das ist ein Spiegel.|b: Es sah gut aus.',
    'a: Ich habe den Müll rausgebracht.|b: Ich weiß. Er kommt alle 90 Minuten an meinem Fenster vorbei.',
    'b: Drei Sternschnuppen heute!|a: Das war Bolzen beim Schweißen.|b: Ich habe mir trotzdem was gewünscht.',
    'a: Kennst du den mit dem Vakuum?|b: …|a: Und dann sagt der Astronaut: …|b: Ha ha. Ich höre kein Wort.',
    'a: Wer springt weiter?|b: Los! Eins, zwei, drei!|a: Gewonnen!|b: Sehr weit. Wo geht es hier zurück?',
    'b: Meine Tomaten wachsen!|a: Nach oben?|b: Nach oben, nach unten und zu dir rüber.|a: Ach, die sind von dir.',
    'a: Ich habe den roten Knopf gedrückt.|b: Ich auch.|a: Psst.|b: Psst.',
    'b: Der Montag dauert auf dem Mond länger.|a: Ich habe nachgemessen.|b: Und?|a: Stimmt.',
    'a: Beim Zähneputzen bin ich geschwebt.|b: Deshalb klebt die Zahnpasta an der Decke!|a: Minze. Gegen Mundgeruch im Weltall.',
    'a: Kometzki hat „Party“ gesagt!|b: Er hat „Putzdienst“ gesagt.|a: Das erklärt den Besen.',
    'b: Endlich fertig! Alle Sterne sortiert!|a: Ha … ha … HATSCHI!|b: …|a: Entschuldigung.|b: Dann eben noch mal von vorn.',
  ],
};
GESPRAECHE.tubetal.push(...TUBETAL); GESPRAECHE.instad.push(...INSTAD);
export function gespraech(town, a, b, start) {
  const liste = GESPRAECHE[town]; if (!liste) return [];
  let h = Math.round(start * 5);
  for (const z of a + '|' + b) h = Math.imul(h, 31) + z.charCodeAt(0) | 0;
  return liste[(h >>> 0) % liste.length].split('|').map(z => ({ von: z[0], text: z.slice(3).replace(/\{([ab])\}/g, (_, k) => k === 'a' ? a : b) }));
}
