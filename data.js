/* Alle Inhalte hier ändern. Werte mit "Platzhalter" vor dem Livegang ersetzen! */
window.DATA = {
  /* Offizielle REST-API: https://vaktija.eu/developers (JSON, nur GET).
     Alle Zeiten-Endpunkte verlangen den Header "api-key"; nur GET /locations ist offen.
     Den Schlüssel NIE in diese Datei oder anderes Frontend-JS schreiben: jeder Besucher könnte ihn lesen,
     und laut Doku sind Browser-Aufrufe fremder Websites nicht möglich (CORS).
     Zum Aktivieren: kleiner Proxy, der den Header serverseitig ergänzt. Dessen Adresse in proxyUrl,
     die Orts-ID aus GET /locations in locationId, dann enabled: true.
     Der Proxy reicht GET {baseUrl}/locations/{locationId} unverändert unter {proxyUrl}/locations/{locationId} durch. */
  vaktijaApi: { baseUrl: "https://api.vaktija.eu/v4", docsUrl: "https://vaktija.eu/developers", method: "GET", locationId: null, proxyUrl: "", enabled: false },
  /* Lokaler Datensatz Amstetten, Stand 23.12.2026, Quelle: https://vaktija.eu/en/amstetten
     Monat -> Tag -> "Sabah Izlazak Podne Ikindija Akšam Jacija". Der Vaktija-Kalender ist nach Tag und Monat
     geordnet. Weitere Monate (z. B. "1") hier im selben Format ergänzen. */
  vaktijaLocal: {
    location: "Amstetten",
    months: {
      "12": {
        "1": "05:37 07:23 11:54 13:55 16:16 17:49",
        "2": "05:39 07:24 11:55 13:54 16:16 17:49",
        "3": "05:40 07:25 11:55 13:54 16:16 17:49",
        "4": "05:41 07:26 11:56 13:54 16:15 17:48",
        "5": "05:42 07:27 11:56 13:54 16:15 17:48",
        "6": "05:42 07:28 11:56 13:54 16:15 17:48",
        "7": "05:43 07:30 11:57 13:53 16:14 17:48",
        "8": "05:44 07:31 11:57 13:53 16:14 17:48",
        "9": "05:45 07:32 11:58 13:53 16:14 17:48",
        "10": "05:46 07:33 11:58 13:53 16:14 17:48",
        "11": "05:47 07:34 11:59 13:53 16:14 17:48",
        "12": "05:48 07:35 11:59 13:53 16:14 17:48",
        "13": "05:49 07:35 12:00 13:54 16:14 17:48",
        "14": "05:49 07:36 12:00 13:54 16:14 17:48",
        "15": "05:50 07:37 12:01 13:54 16:14 17:49",
        "16": "05:51 07:38 12:01 13:54 16:14 17:49",
        "17": "05:51 07:39 12:02 13:55 16:15 17:49",
        "18": "05:52 07:39 12:02 13:55 16:15 17:50",
        "19": "05:53 07:40 12:03 13:55 16:15 17:50",
        "20": "05:53 07:40 12:03 13:56 16:16 17:50",
        "21": "05:54 07:41 12:04 13:56 16:16 17:51",
        "22": "05:54 07:42 12:04 13:57 16:17 17:51",
        "23": "05:55 07:42 12:05 13:57 16:17 17:52",
        "24": "05:55 07:42 12:05 13:58 16:18 17:52",
        "25": "05:55 07:43 12:05 13:58 16:18 17:53",
        "26": "05:56 07:43 12:06 13:59 16:19 17:54",
        "27": "05:56 07:43 12:06 14:00 16:20 17:54",
        "28": "05:56 07:44 12:07 14:00 16:20 17:55",
        "29": "05:57 07:44 12:07 14:01 16:21 17:56",
        "30": "05:57 07:44 12:08 14:02 16:22 17:57",
        "31": "05:57 07:44 12:08 14:03 16:23 17:57",
      }
    }
  },
  // Berechneter Browser-Fallback (AlAdhan)
  api: {
    latitude: 48.1219, longitude: 14.8721, timezone: "Europe/Vienna",
    method: 3,   // 3 = Muslim World League, 13 = Diyanet
    school: 0,   // Asr: 0 = Standard, 1 = Hanafi
    // Minuten-Korrekturen
    tune: { Imsak:0, Fajr:0, Sunrise:0, Dhuhr:0, Asr:0, Maghrib:0, Sunset:0, Isha:0, Midnight:0 }
  },
  // Notfall-Zeiten (Platzhalter, ungefähr Ende Dezember)
  fallback: { Fajr:"05:55", Sunrise:"07:42", Dhuhr:"12:05", Asr:"13:57", Maghrib:"16:17", Isha:"17:52" },
  local: { jumuah: "12:30 (Platzhalter)", note: ["Iqama-Zeiten laut Aushang im Džemat (Platzhalter)","Vremena ikameta na oglasnoj ploči džemata (Platzhalter)","Iqama times as posted at the mosque (placeholder)"] },
  // Spendenstand kommt direkt aus dem GoFundMe-Widget
  donation: { widget: "https://www.gofundme.com/f/unterstutze-die-zweite-phase-des-bauprojektes/widget/large?attribution_id=sl%3A695a76c7-c8f3-44dd-a3bd-f49dd21740fe" },
  /* Konten: QR-Bild neben die HTML-Dateien legen */
  accounts: {
    project: { title:"accProject", name:"Bosniakischer Kulturverein Amstetten", iban:"AT59 3202 5000 0103 0782", purpose:"purposeProject", qr:"qr-code-projekt.png" },
    fee: { title:"accFee", name:"Bosniakischer Kulturverein Amstetten", iban:"AT66 3202 5000 0100 2138", purpose:"purposeFee", qr:"qr-code-clanarina.png" }
  },
  facebook: "https://www.facebook.com/p/Bosniakischer-Kulturverein-Amstetten-100015793096504/?locale=de_DE",
  instagram: "https://www.instagram.com/dzemat_amstetten/?hl=de",
  instagramOmladina: "https://www.instagram.com/omladina_amstetten/",
  email: "bosn.kulturvereinamstetten@gmail.com",
  address: "Schloß Hubertus 1, 3300 Haag Dorf",
  milestones: [
    { title: ["Grundstück und Planung","Zemljište i planiranje","Land and planning"], status: ["Abgeschlossen","Završeno","Completed"] },
    { title: ["Rohbau und Fundament","Temelj i grubi radovi","Foundation and shell"], status: ["Aktiv","U toku","In progress"] },
    { title: ["Innenausbau und Gebetsraum","Unutrašnji radovi i mesdžid","Interior and prayer room"], status: ["Geplant","Planirano","Planned"] },
    { title: ["Eröffnung","Otvorenje","Opening"], status: ["Ausstehend","Predstoji","Pending"] }
  ],
  board: [
    { role: "Obmann", name: "Vorname Nachname" },
    { role: "Imam", name: "Vorname Nachname" },
    { role: "Kassier", name: "Vorname Nachname" }
  ],
  activities: [
    { de:["Freitagsgebet","Die Džuma findet regelmäßig in unseren Vereinsräumen statt."], bs:["Džuma-namaz","Džuma se redovno klanja u prostorijama udruženja."], en:["Friday prayer","Friday prayers are held regularly on our premises."] },
    { de:["Mekteb","Unterricht für Kinder: Glaube, Werte und Sprache."], bs:["Mekteb","Pouka za djecu: vjera, vrijednosti i jezik."], en:["Mekteb", "Classes for children: faith, values and language."] },
    { de:["Omladina","Treffen, Sport und Projekte für junge Menschen."], bs:["Omladina","Druženja, sport i projekti za mlade."], en:["Youth", "Meetups, sport and projects for young people."] },
    { de:["Frauengruppe","Austausch, Bildung und gemeinsame Initiativen."], bs:["Sekcija žena","Razgovor, edukacija i zajedničke inicijative."], en:["Women’s group", "Exchange, learning and shared initiatives."] },
    { de:["Kultur und Folklore","Bosnische Lieder, Tänze und Traditionen."], bs:["Kultura i folklor","Bosanske pjesme, igre i tradicija."], en:["Culture and folklore", "Bosnian songs, dances and traditions."] }
  ],
  // [Deutsch, Bosanski]
  i18n: {
    home:["Start","Početna"], times:["Gebetszeiten","Namaska vremena"], build:["Moschee-Bau","Izgradnja džamije"],
    about:["Über uns","O nama"], act:["Aktivitäten","Aktivnosti"], member:["Mitgliedschaft","Članstvo"], contact:["Kontakt","Kontakt"],
    legal:["Impressum und Datenschutz","Impresum i zaštita podataka"], menu:["Menü","Meni"],
    Fajr:["Fadjr","Sabah"], Sunrise:["Sonnenaufgang","Izlazak sunca"], Dhuhr:["Duhr","Podne"], Asr:["Assr","Ikindija"], Maghrib:["Maghrib","Akšam"], Isha:["Ishaa","Jacija"],
    next:["Nächstes Gebet","Sljedeći namaz"], badge:["Als Nächstes","Sljedeće"],
    heroTitle:["Ein Zuhause für Glauben, Kultur und Gemeinschaft","Dom za vjeru, kulturu i zajedništvo"],
    heroText:["Der Bosniakische Kulturverein, Džemat Amstetten, verbindet Generationen und lädt Nachbarinnen und Nachbarn ein.","Bošnjačko kulturno udruženje, Džemat Amstetten, povezuje generacije i poziva komšije."],
    allTimes:["Alle Gebetszeiten","Sva namaska vremena"],
    buildTitle:["Gemeinsam für unser neues Zentrum","Zajedno za naš novi centar"],
    buildText:["Jeder Beitrag bringt unsere Moschee in Amstetten ein Stück näher.","Svaki prilog nas približava našoj džamiji u Amstettenu."],
    donate:["Auf GoFundMe spenden","Doniraj na GoFundMe"], more:["Zum Bauprojekt","O projektu"],
    raisedOf:["gesammelt von","prikupljeno od"],
    actTitle:["Unsere Bereiche","Naše aktivnosti"],
    joinTitle:["Werde Teil des Džemats","Postani član džemata"],
    joinText:["Mit deiner Mitgliedschaft trägst du den Alltag der Gemeinschaft mit.","Svojim članstvom podržavaš svakodnevni rad zajednice."],
    join:["Mitglied werden","Učlani se"],
    fallback:["Online-Zeiten nicht erreichbar. Angezeigt werden Ersatzwerte, die für heute abweichen können.","Online vremena nisu dostupna. Prikazane su rezervne vrijednosti koje mogu odstupati."],
    calc:["Berechnete Zeiten. Für Iqama und Džuma gelten die Angaben im Gebetsraum.","Izračunata vremena. Za ikamet i džumu važe vremena u džematu."],
    copy:["Kopieren","Kopiraj"], copied:["Kopiert ✓","Kopirano ✓"],
    invalid:["Bitte fülle die markierten Felder korrekt aus.","Molimo ispravno popunite označena polja."],
    mailHint:["Dein E-Mail-Programm wird geöffnet. Bitte sende die Nachricht dort ab.","Otvara se vaš e-mail program. Pošaljite poruku tamo."],
    loadWidget:["GoFundMe laden (Daten gehen an GoFundMe)","Učitaj GoFundMe (podaci idu GoFundMe-u)"],
    asOf:["Stand","Stanje"],
    loadMap:["Karte laden (Daten gehen an Google)","Učitaj kartu (podaci idu Googleu)"]
  }
};
 
/* Englisch */
const EN = {"home": "Home", "times": "Prayer times", "build": "Mosque project", "about": "About us", "act": "Activities", "member": "Membership", "contact": "Contact", "legal": "Legal notice and privacy", "menu": "Menu", "Fajr": "Fajr", "Sunrise": "Sunrise", "Dhuhr": "Dhuhr", "Asr": "Asr", "Maghrib": "Maghrib", "Isha": "Isha", "next": "Next prayer", "badge": "Next", "heroTitle": "A home for faith, culture and community", "heroText": "The Bosniak cultural association, Džemat Amstetten, connects generations and welcomes its neighbours.", "allTimes": "All prayer times", "buildTitle": "Together for our new centre", "buildText": "Every contribution brings our mosque in Amstetten a step closer.", "donate": "Donate on GoFundMe", "more": "About the project", "actTitle": "What we do", "joinTitle": "Become part of the Džemat", "joinText": "Your membership supports the everyday life of our community.", "join": "Become a member", "fallback": "Online times unavailable. Backup values are shown and may differ today.", "calc": "Calculated times. For iqama and Friday prayer, the times at the mosque apply.", "copy": "Copy", "copied": "Copied ✓", "invalid": "Please fill in the marked fields correctly.", "mailHint": "Your email app will open. Please send the message there.", "loadMap": "Load map (data goes to Google)", "loadWidget": "Load GoFundMe (data goes to GoFundMe)"};
for (const k in EN) window.DATA.i18n[k].push(EN[k]);
Object.assign(window.DATA.i18n, {"bankLink": ["Bankdaten", "Bankovni podaci", "Bank details"], "moreInfo": ["Nähere Infos", "Više informacija", "More info"], "aboutMore": ["Unsere Geschichte", "Naša historija", "Our history"], "status": ["Stand des Baus", "Stanje radova", "Building progress"], "use": ["Wofür die Spenden verwendet werden", "Za šta se koriste donacije", "How donations are used"], "tech": ["Haustechnik und Planung", "Instalacije i planiranje", "Utilities and planning"], "buildStatusSummary": ["Grundstück und Planung sind abgeschlossen — aktuell laufen Rohbau und Fundament.", "Zemljište i planiranje su završeni — trenutno su u toku temelj i grubi radovi.", "Land and planning are completed — foundation and shell construction are currently underway."], "buildUseSummary": ["Rohbau und Fundament, Innenausbau und Gebetsraum sowie Haustechnik und Planung.", "Temelj i grubi radovi, unutrašnji radovi i mesdžid, te instalacije i planiranje.", "Foundation and shell, interior and prayer room, as well as utilities and planning."], "useNote": ["Platzhalter: Aufteilung und Beträge vom Vorstand ergänzen.", "Privremeno: raspodjelu i iznose dopunjava odbor.", "Placeholder: the board will add the breakdown and amounts."], "transfer": ["Banküberweisung", "Bankovna uplata", "Bank transfer"], "help": ["So kannst du helfen", "Kako možeš pomoći", "How you can help"], "helpText": ["1 m² mitfinanzieren (Betrag folgt), freier Beitrag oder monatliche Förderung per Dauerauftrag.", "Sufinansiraj 1 m² (iznos slijedi), slobodan prilog ili mjesečna podrška trajnim nalogom.", "Co-fund 1 m² (amount to follow), give any amount or support monthly by standing order."], "news": ["Neues von der Baustelle", "Novosti s gradilišta", "News from the site"], "insta": ["Aktuelle Baufortschritte auf Instagram ansehen", "Pogledaj napredak radova na Instagramu", "See the latest progress on Instagram"], "recipient": ["Empfänger", "Primalac", "Recipient"], "purpose": ["Verwendungszweck", "Svrha uplate", "Payment reference"]});
Object.assign(window.DATA.i18n, {"nowLabel": ["Aktuelle Zeit", "Trenutno vrijeme", "Current time"], "since": ["seit", "od", "since"], "nowTag": ["Jetzt", "Sada", "Now"], "testTitle": ["Testbereich", "Testno područje", "Test area"], "testText": ["Zeit anklicken und den Übergang ansehen.", "Klikni vrijeme i pogledaj prijelaz.", "Pick a time to watch the transition."], "testSoon": ["Wechsel in 5 Sekunden", "Promjena za 5 sekundi", "Switch in 5 seconds"], "testDay": ["Ganzen Tag abspielen", "Pusti cijeli dan", "Play the whole day"], "testStop": ["Anhalten", "Zaustavi", "Stop"]});
window.DATA.i18n.srcVaktija = ["Gebetszeiten von Vaktija.eu","Namaska vremena: Vaktija.eu","Prayer times from Vaktija.eu"];
window.DATA.i18n.noVaktija = ["Vaktija.eu nicht erreichbar. Angezeigt werden berechnete Zeiten.","Vaktija.eu nije dostupna. Prikazana su izračunata vremena.","Vaktija.eu unavailable. Calculated times are shown."];
Object.assign(window.DATA.i18n, {
  monthTitle:["Monats-Vaktija","Mjesečna vaktija","Monthly prayer times"], pdfExport:["Als PDF herunterladen","Preuzmi kao PDF","Download as PDF"], today:["Heute","Danas","Today"], day:["Tag","Dan","Day"],
  greg:["Datum","Datum","Date"], hijri:["Hidschri","Hidžretski datum","Hijri"],
  calcMark:["* Berechnete Zeiten (AlAdhan), nicht aus der Vaktija.","* Izračunata vremena (AlAdhan), nisu iz vaktije.","* Calculated times (AlAdhan), not from Vaktija."],
  hijriNote:["Hidschri-Daten nach Umm-al-Qura-Kalender.","Hidžretski datumi po kalendaru Umm al-Qura.","Hijri dates follow the Umm al-Qura calendar."],
  gfmTitle:["Spendenstand","Stanje donacija","Donation progress"],
  loading:["Zeiten werden geladen …","Učitavanje vremena …","Loading times …"]
});
 
Object.assign(window.DATA.i18n, {
 "accProject": [
  "Konto für das Bauprojekt",
  "Konto za uplatu projekta",
  "Project account"
 ],
 "accFee": [
  "Konto für Mitgliedsbeiträge",
  "Konto za plaćanje članarine",
  "Membership fee account"
 ],
 "purposeProject": [
  "Spende Moschee-Bau",
  "Donacija za izgradnju džamije",
  "Donation mosque project"
 ],
 "purposeFee": [
  "Mitgliedsbeitrag / Spende, Vor- und Nachname",
  "Članarina / donacija, ime i prezime",
  "Membership fee / donation, full name"
 ],
 "recipient": [
  "Empfänger",
  "Primalac",
  "Recipient"
 ],
 "copyIban": [
  "IBAN kopieren",
  "Kopiraj IBAN",
  "Copy IBAN"
 ],
 "scan": [
  "Mit der Banking-App scannen",
  "Skeniraj bankovnom aplikacijom",
  "Scan with your banking app"
 ],
 "bankLink": [
  "Zum Projektkonto",
  "Na konto projekta",
  "To the project account"
 ],
 "status": [
  "So wächst unser Zentrum",
  "Ovako raste naš centar",
  "How our centre is growing"
 ],
 "statusHint": [
  "Wähle eine Bauphase und sieh, welcher Teil dazu gehört.",
  "Odaberi fazu i pogledaj na koji se dio odnosi.",
  "Pick a stage to see which part it covers."
 ],
 "use1": [
  "Rohbau und Fundament",
  "Temelj i grubi radovi",
  "Foundation and shell"
 ],
 "use2": [
  "Innenausbau und Gebetsraum",
  "Unutrašnji radovi i mesdžid",
  "Interior and prayer room"
 ],
 "helpText": [
  "Online über GoFundMe, per Überweisung oder monatlich mit einem Dauerauftrag.",
  "Online preko GoFundMe-a, uplatom na račun ili mjesečno trajnim nalogom.",
  "Online via GoFundMe, by bank transfer, or monthly by standing order."
 ],
 "toFee": [
  "Mitgliedsbeitrag einzahlen",
  "Uplati članarinu",
  "Pay membership fee"
 ],
 "insta": [
  "Baufortschritte auf Instagram",
  "Napredak radova na Instagramu",
  "Progress on Instagram"
 ],
 "instaText": [
  "Fotos und Videos von der Baustelle.",
  "Fotografije i video snimci s gradilišta.",
  "Photos and videos from the site."
 ],
 "memTitle": [
  "Trag den Džemat mit",
  "Podrži svoj džemat",
  "Support your Džemat"
 ],
 "memText": [
  "Du kannst direkt für den Džemat spenden. Für eine dauerhafte Mitgliedschaft nimm bitte Kontakt mit uns auf.",
  "Možeš direktno donirati džematu. Za stalno članstvo kontaktiraj nas.",
  "You can donate directly to the Džemat. For ongoing membership, please get in touch."
 ],
 "giveOnce": [
  "Für den Džemat spenden",
  "Doniraj džematu",
  "Donate to the Džemat"
 ],
 "giveOnceText": [
  "Überweise einen freien Betrag, wann immer du möchtest.",
  "Uplati iznos po želji, kad god želiš.",
  "Transfer any amount whenever you like."
 ],
 "permanent": [
  "Dauerhafte Mitgliedschaft",
  "Stalno članstvo",
  "Ongoing membership"
 ],
 "permanentText": [
  "Melde dich bei uns. Wir besprechen Beitrag und Aufnahme persönlich.",
  "Javi nam se. Članarinu i učlanjenje dogovaramo lično.",
  "Contact us and we will arrange the fee and your registration in person."
 ],
 "mail": [
  "E-Mail schreiben",
  "Pošalji e-mail",
  "Send an email"
 ],
 "contactPage": [
  "Zur Kontaktseite",
  "Na stranicu za kontakt",
  "Contact page"
 ],
 "aboutText": [
  "Der Bosniakische Kulturverein Amstetten, auch Džemat Amstetten genannt, wurde am 20. Oktober 2004 erstmals als Verein registriert. Er ist Teil der Bosniakischen Kultusgemeinde Ost West.",
  "Bošnjačko kulturno udruženje Amstetten, poznato i kao Džemat Amstetten, prvi put je registrovano 20. oktobra 2004. Dio je Bošnjačke vjerske zajednice (Kultusgemeinde) Ost West.",
  "The Bosniak Cultural Association Amstetten, also known as Džemat Amstetten, was first registered on 20 October 2004. It is part of the Bosniak religious community (Kultusgemeinde) Ost West."
 ],
 "repTitle": [
  "Vertretung",
  "Zastupanje",
  "Representation"
 ],
 "repText": [
  "Nach außen vertreten der Obmann oder der leitende Imam den Verein.",
  "Udruženje prema vani zastupaju predsjednik ili glavni imam.",
  "The chairperson or the lead imam represents the association."
 ],
 "friday": [
  "In unseren Räumlichkeiten finden regelmäßig Freitagsgebete statt.",
  "U našim prostorijama redovno se klanja džuma.",
  "Friday prayers are held regularly on our premises."
 ],
 "facility": [
  "Moscheeeinrichtung",
  "Džamijska ustanova",
  "Mosque facility"
 ],
 "histTitle": [
  "Woher wir kommen",
  "Odakle dolazimo",
  "Where we come from"
 ],
 "h90": [
  "Anfang der 1990er",
  "Početkom 1990-ih",
  "Early 1990s"
 ],
 "h90t": [
  "Zur Diaspora der Gastarbeiter kamen viele Geflüchtete aus Bosnien und Herzegowina. Neue Vereine mit Gebetsräumen entstanden.",
  "Dijaspori gastarbajtera pridružile su se mnoge izbjeglice iz Bosne i Hercegovine. Nastala su nova udruženja s mesdžidima.",
  "Many refugees from Bosnia and Herzegovina joined the guest-worker diaspora. New associations with prayer rooms emerged."
 ],
 "h95t": [
  "Die bosniakischen Vereine schlossen sich in einem österreichweiten Dachverband zusammen.",
  "Bošnjačka udruženja ujedinila su se u savez na nivou Austrije.",
  "Bosniak associations joined in a nationwide umbrella organisation."
 ],
 "h15t": [
  "Mit dem neuen Islamgesetz entstanden bosniakische Kultusgemeinden in der IGGÖ. Sie tragen das religiöse Leben, die Vereine sorgen für die Räume.",
  "Novim Zakonom o islamu nastale su bošnjačke vjerske zajednice unutar IGGÖ. One nose vjerski život, a udruženja osiguravaju prostorije.",
  "The new Islam Act led to Bosniak religious communities within the IGGÖ. They carry religious life; associations provide the premises."
 ],
 "hToday": [
  "Heute",
  "Danas",
  "Today"
 ],
 "hTodayText": [
  "Bau unserer neuen Moschee und unseres Kulturzentrums in Amstetten — gemeinsam schaffen wir ein dauerhaftes Zuhause für kommende Generationen.",
  "Izgradnja naše nove džamije i kulturnog centra u Amstettenu — zajedno gradimo trajni dom za buduće generacije.",
  "Building our new mosque and cultural centre in Amstetten — together we are creating a lasting home for future generations."
 ],
 "aimTitle": [
  "Was uns wichtig ist",
  "Šta nam je važno",
  "What matters to us"
 ],
 "aim1": [
  "Bosniakisch-islamische Tradition und bosnische Muttersprache pflegen",
  "Njegovati bošnjačku islamsku tradiciju i bosanski jezik",
  "Nurturing Bosniak Islamic tradition and the Bosnian language"
 ],
 "aim2": [
  "Kultur, Sport und gemeinschaftliches Leben",
  "Kultura, sport i zajednički život",
  "Culture, sport and community life"
 ],
 "aim3": [
  "Soziales und humanitäres Engagement",
  "Socijalni i humanitarni rad",
  "Social and humanitarian work"
 ]
});
