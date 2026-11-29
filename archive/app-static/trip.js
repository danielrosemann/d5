// Trip to the Makers: Meta HQ pilgrimage as a native super-app tool.
// Content transcribed from meta-trip/*.md (markdown stays canonical).
// Hub with tabs: days, checklist (localStorage), budget, sights, videos.
window.d5Trip = (function () {
  function el(tag, text, attrs) {
    var e = document.createElement(tag);
    if (text != null) e.textContent = text;
    if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }

  var TRIP = {
    days: [
      { id: 'day0', title: 'Day 0 (Wed) — Anreise + the Makers',
        img: 'trip-assets/like-sign.jpg',
        legs: [
          ['05:30', 'Alarm in Hanau. DB Navigator check: S8/S9 Hanau–Frankfurt corridor clear?'],
          ['06:00', 'Leave home. Bus/tram to Hanau Hbf (~06:12).'],
          ['06:12', 'RMV single Hanau → Frankfurt Flughafen Regionalbahnhof (~€7.80).'],
          ['06:25', 'Board S8/S9 Richtung Wiesbaden. Stay seated past Frankfurt Hbf.'],
          ['07:10', 'Alight Regionalbahnhof (under Terminal 1). Escalators up.'],
          ['07:25', 'Lufthansa T1 halls A/B/C bag drop. LH454, Z gates (e.g. Z66).'],
          ['07:45', 'Security: laptop + liquids out. 9-item recollect count.'],
          ['08:15', 'Passport control → SkyLine to Z pier (~20 min, do not rush).'],
          ['09:30', 'Boarding by groups. Extra US document check normal.'],
          ['10:10', 'LH454 wheels up. Watch to California time (CEST−9).'],
          ['12:41', 'Land SFO International Terminal. Phone on, "landed" home.'],
          ['13:00', 'CBP: ESTA/visitors line. "Tourism, 4 days, Menlo Park."'],
          ['13:20', 'Baggage claim, customs green exit. Landside ~13:30.'],
          ['13:40', 'AirTrain (Red/Blue) → Garage G / BART Station.'],
          ['13:50', 'Clipper ($3) or contactless tap. BART Millbrae-bound, ~10 min.'],
          ['14:05', 'Millbrae → Caltrain southbound to Menlo Park (~$5–7, 25 min).'],
          ['14:35', 'Menlo Park station. Hotel drop if ready.'],
          ['15:00', 'Last mile: rideshare (~$12–15) or M4 Willow Rd shuttle to Bayfront Expy & Willow Rd.'],
          ['15:00', 'THE LIKE SIGN. Front, sides, Sun-logo back. Take time.'],
          ['16:30', 'Bedwell Bayfront Park: trails, sunset, first sit-down.'],
          ['18:30', 'Dinner Santa Cruz Ave. Bed ~21:00 local. Jet lag beaten.']
        ] },
      { id: 'day1', title: 'Day 1 (Thu) — Organized tour day',
        img: 'trip-assets/tour.jpg',
        legs: [
          ['08:00', 'Breakfast, daypack, confirm tour pickup point/time.'],
          ['09:00', 'Pickup. Drive south with Valley-history narration.'],
          ['10:00', 'Meta HQ photo stop with tour narration (Sun→Facebook lore).'],
          ['10:30', 'Googleplex photo stop / Visitor Experience.'],
          ['11:00', 'Computer History Museum window (note skips for tomorrow).'],
          ['13:30', 'Lunch (confirm included vs own beforehand).'],
          ['14:15', 'Stanford walking tour (~2 h: Quad, Church, Hoover).'],
          ['16:15', 'Apple Park Visitor Center: iPad VR + store.'],
          ['18:00', 'Return. Photo backup, charge everything.']
        ] },
      { id: 'day2', title: 'Day 2 (Fri) — Deep geek day',
        img: 'trip-assets/chm.jpg',
        legs: [
          ['09:00', 'Caltrain Menlo Park → Mountain View (~20 min).'],
          ['09:30', 'Computer History Museum: Revolution, 19 galleries, ~1,100 objects. 3 h.'],
          ['12:30', 'Lunch: museum cafe or Castro Street.'],
          ['13:30', 'Google Visitor Experience (public Googleplex corner).'],
          ['14:30', 'Caltrain → Palo Alto.'],
          ['15:00', 'Stanford self-guided loop: Quad, Church, Hoover viewpoint, Rodin garden.'],
          ['18:00', 'Caltrain → Menlo Park. Dinner University Ave.']
        ] },
      { id: 'day3', title: 'Day 3 (Sat) — Apple + departure',
        img: 'trip-assets/apple-park.jpg',
        legs: [
          ['08:30', 'Breakfast, packed, checkout (luggage hold).'],
          ['09:00', 'Rideshare to Apple Park Visitor Center (~30–45 min).'],
          ['09:45', 'Apple Park VC: VR tour, terrace, cafe, exclusives. 2 h.'],
          ['11:45', 'HP garage, 367 Addison Ave (plaque, 10 min) + lunch.'],
          ['12:00', 'Back to hotel, collect luggage. Leave Menlo Park ≤12:00.'],
          ['13:00', 'Caltrain → Millbrae → BART → SFO (reverse of arrival).'],
          ['15:00', 'LH455 wheels up. Land FRA next morning, S8/S9 home ~13:00.']
        ] }
    ],
    checklist: [
      { group: '4+ weeks before', items: ['Biometric passport valid whole trip', 'ESTA at esta.cbp.dhs.gov (~$40.62, ≥72 h ahead)', 'Flights Germany → SFO booked', 'Hotel Menlo Park/Palo Alto booked', 'Day-2 tour booked (confirm 5 stops)', 'US health insurance (non-negotiable)', 'eSIM / US prepaid plan'] },
      { group: 'Week before', items: ['Caltrain + BART apps, offline maps', 'CHM hours re-checked (closed Mon–Tue)', 'Return timing planned', 'Phone storage cleared, power bank packed', 'Bank notified of US travel'] },
      { group: 'Pack', items: ['Fleece + windbreaker', 'Walking shoes', 'Sunglasses + sunscreen', 'Power bank + US adapter (A/B)', 'Snacks, reusable bottle', 'Daypack', 'Pouch on body: passport + ESTA printout, hotel addresses, insurance card', 'Cabin kit: mask, plugs, empty bottle, nuts + bar, pen, lip balm', 'Leave behind: second laptop, tripod, towel, guidebooks, any food/plants for US customs'] },
      { group: 'On site', items: ['Like sign: front, sides, Sun back', 'Bedwell Bayfront sunset', 'CHM Revolution fully walked', 'Hoover Tower viewpoint', 'Apple Park VR + terrace', 'HP garage plaque', 'Receipts kept'] }
    ],
    budget: [
      { item: 'Flight', b: 450, m: 650, c: 900 },
      { item: 'Hotel 3n +tax', b: 300, m: 550, c: 900 },
      { item: 'SFO transfers', b: 22, m: 77, c: 130 },
      { item: 'Local transit', b: 40, m: 60, c: 60 },
      { item: 'Day-2 tour', b: 120, m: 180, c: 1500 },
      { item: 'Museums', b: 25, m: 25, c: 25 },
      { item: 'Food 4d', b: 180, m: 300, c: 480 },
      { item: 'ESTA share', b: 19, m: 19, c: 19 },
      { item: 'Buffer', b: 100, m: 150, c: 250 }
    ],
    sights: [
      { name: 'Meta Like sign', where: 'Bayfront Expy & Willow Rd', note: 'Giant thumbs-up; back shows flipped Sun Microsystems logo. Best light late afternoon. Free.' },
      { name: 'MPK20 (Gehry)', where: 'West campus', note: '430,000 sq ft, one giant room, 9-acre rooftop park. Street views only.' },
      { name: 'Bedwell Bayfront Park', where: 'Adjacent to HQ', note: 'Bay views, trails, sunset picnic. Free. 45-min loop east from the pullout, bay on left, bench at first viewpoint, back same way. No fountains — carry water; sunscreen, no shade.' },
      { name: 'Computer History Museum', where: '1401 N Shoreline Blvd, Mountain View', note: 'Revolution: 19 galleries, ~1,100 artifacts. Closed Mon–Tue. 3+ h.' },
      { name: 'Google Visitor Experience', where: 'Mountain View', note: 'Public Googleplex corner + store.' },
      { name: 'Stanford University', where: 'Palo Alto', note: 'Free 2 h loop: Quad, Church, Hoover Tower, Rodin garden.' },
      { name: 'Apple Park Visitor Center', where: 'Cupertino', note: 'iPad VR spaceship tour, terrace, cafe, exclusives. 2 h.' },
      { name: 'HP garage', where: '367 Addison Ave, Palo Alto', note: '"Birthplace of Silicon Valley" plaque. 10 min.' },
      { name: 'Like sign photo circuit', where: 'Bayfront pullout', note: 'Six keepers: wide front with palms, portrait swap with a fellow pilgrim, right-flank macro, Sun ghost logo on the back, gate from the sidewalk, Bayfront sunset silhouette. Tripod off the walkway, 2 min each when busy.' },
      { name: 'MPK20 rooftop loop (mind walk)', where: 'Above west campus — invite only, imagine otherwise', note: '9 acres, ~400 trees, half-mile loop built for walking meetings; concrete + plywood, unassuming on purpose. Mind version: stairs up, redwoods, strawberry beds, Dumbarton view. Invited: badge, stay on paths, no screen photos.' }
    ],
    videos: [
      { title: 'INSIDE Meta HQ (~6.5 min)', url: 'https://www.youtube.com/watch?v=Sr-De6XBhBw' },
      { title: 'Facebook HQ Tour', url: 'https://www.youtube.com/watch?v=jab3jGF6Npk' },
      { title: 'Pocket-lint: MPK20 opening gallery', url: 'https://www.pocket-lint.com/apps/news/facebook/133408/take-a-peek-inside-facebook-s-new-hq-called-mpk20-and-designed-by-frank-gehry/' },
      { title: 'Richard Hartley: Step into Zuckworld', url: 'http://www.richardhartley.com/2015/04/step-into-zuckworld-rollerblading-and-selfie-stumps-at-the-new-facebook-hq/' },
      { title: 'Facebook Office Vlog: game zones, cafes, open floor', url: 'https://www.youtube.com/watch?v=9YXJD-oqQi0' },
      { title: 'Zuckerberg MPK20 live tour (write-up)', url: 'https://techwormac.pages.dev/posts/video-mark-zuckerberg-takes-you-on-a-live-tour-of-new-facebook-headquarters/' },
      { title: 'Fast Company: first look at the Gehry mothership', url: 'https://www.fastcompany.com/3044389/a-first-look-at-facebooks-new-mothership-designed-by-frank-gehry' },
      { title: 'Mint: Silicon Valley tech-tourism reality check', url: 'https://origin-pre-prod.livemint.com/mint-lounge/business-of-life/apple-park-googleplex-silicon-valley-tech-tourism-nvidia-intel-nasa-11719476993650.html' },
      { title: 'Alamy: Like signs in all weathers (photo shelf)', url: 'https://www.alamy.com/stock-photo/facebook-like.html' },
      { title: 'Getty: Menlo Park campus photos (photo shelf)', url: 'https://www.gettyimages.in/photos/facebook-menlo-park' }
    ]
  };

  var TABS = [
    ['days', 'Days'], ['food', 'Food'], ['checklist', 'Checklist'],
    ['budget', 'Budget'], ['sights', 'Sights'], ['videos', 'Videos'],
    ['extra', 'Extra']
  ];

  var LANG_KEY = 'd5-trip-lang';
  var LANG = 'en';
  try { if (localStorage.getItem(LANG_KEY) === 'de') LANG = 'de'; } catch (e) {}
  var STR = {
    en: { days: 'Days', food: 'Food', checklist: 'Checklist', budget: 'Budget', sights: 'Sights', videos: 'Videos', extra: 'Extra',
      open: 'Open', legs: 'timed legs.', unknown: 'Unknown day: ', caption: 'AI illustration — impression, not a photo.',
      langBtn: 'DE', langNote: 'Auf Deutsch: das komplette System liegt unter meta-trip/de/ im Repo (alle Dateien, 01–40).',
      packed: 'Packed and booked: ', budgetNames: ['Budget', 'Mid', 'Comfort'],
      budgetTotal: 'Total', budgetPer: 'per person (flight + ground).',
      budgetLevers: 'Levers: shoulder season, BART+Caltrain over rideshares, group tour over private, private rooms over hotels. ESTA lasts 2 years.',
      videosNote: 'Watch before booking: the inside is spectacular and closed to you. Calibrate expectations to sign + perimeter.',
      extraNote: 'Full texts: meta-trip/16-contingency.md, 17-extended.md and deep-dives 18–39 in the repo.',
      foodNote: 'Grocery run (Trader Joe’s, ~$20) covers Caltrain snacks + Bayfront picnic. Tap water is safe; one refilled bottle all trip.' },
    de: { days: 'Tage', food: 'Essen', checklist: 'Checkliste', budget: 'Budget', sights: 'Sights', videos: 'Videos', extra: 'Extra',
      open: 'Öffnen', legs: 'Einträge mit Uhrzeit.', unknown: 'Unbekannter Tag: ', caption: 'KI-Illustration — Eindruck, kein Foto.',
      langBtn: 'EN', langNote: 'In English: the full system is under meta-trip/ (files 01–40).',
      packed: 'Gepackt und gebucht: ', budgetNames: ['Sparsam', 'Mittel', 'Komfort'],
      budgetTotal: 'Gesamt', budgetPer: 'pro Person (Flug + vor Ort).',
      budgetLevers: 'Hebel: Nebensaison, BART+Caltrain statt Rideshares, Gruppentour statt privat, Privatzimmer statt Hotels. ESTA gilt 2 Jahre.',
      videosNote: 'Vor dem Buchen ansehen: Drinnen ist spektakulär und geschlossen für dich. Erwartungen kalibrieren: Schild + Umriss.',
      extraNote: 'Volltexte: meta-trip/16-contingency.md, 17-extended.md und Deep-Dives 18–39 im Repo.',
      foodNote: 'Einkauf (Trader Joe’s, ~20 $) deckt Caltrain-Snacks + Bayfront-Picknick. Leitungswasser trinkbar; eine Flasche, ganze Reise.' }
  };
  function T(k) { return STR[LANG][k]; }
  function D() { return LANG === 'de' ? TRIP_DE : TRIP; }
  var LAST = { root: null, arg: null };

  var TRIP_DE = {
    days: [
      { id: 'day0', title: 'Tag 0 (Mi) — Anreise + die Macher', img: 'trip-assets/like-sign.jpg',
        legs: [
          ['05:30', 'Wecker in Hanau. DB Navigator checken: S8/S9 frei?'],
          ['06:00', 'Los. Bus/Tram zum Hanau Hbf (~06:12).'],
          ['06:12', 'RMV einfach Hanau → Flughafen Regionalbahnhof (~7,80 €).'],
          ['06:25', 'S8/S9 Richtung Wiesbaden einsteigen. Nach Frankfurt Hbf sitzen bleiben.'],
          ['07:10', 'Ausstieg Regionalbahnhof (unter T1). Rolltreppen hoch.'],
          ['07:25', 'Lufthansa T1 Hallen A/B/C Gepäckaufgabe. LH454, Z-Gates.'],
          ['07:45', 'Security: Laptop + Flüssigkeiten raus. 9er-Zählung.'],
          ['08:15', 'Passkontrolle → SkyLine zum Z-Pier (20 Min., nicht hetzen).'],
          ['09:30', 'Boarding gruppenweise. Extra US-Dokuprüfung normal.'],
          ['10:10', 'LH454 ab. Uhr auf Kalifornienzeit (MESZ−9).'],
          ['12:41', 'Landung SFO Intl Terminal. Handy an, „gelandet“ senden.'],
          ['13:00', 'CBP: ESTA-Schlange. „Tourism, 4 days, Menlo Park.“'],
          ['13:20', 'Gepäck, Zoll grün. Landside ~13:30.'],
          ['13:40', 'AirTrain (rot/blau) → Garage G / BART Station.'],
          ['13:50', 'Clipper (3 $) oder kontaktlos. BART Richtung Millbrae, ~10 Min.'],
          ['14:05', 'Millbrae → Caltrain südbound nach Menlo Park (~5–7 $, 25 Min.).'],
          ['14:35', 'Bahnhof Menlo Park. Hotel-Drop wenn Zimmer fertig.'],
          ['15:00', 'Letzte Meile: Rideshare (~12–15 $) oder M4-Shuttle nach Bayfront Expy & Willow Rd.'],
          ['15:00', 'DAS LIKE-SCHILD. Vorne, Seiten, Sun-Rückseite. Zeit lassen.'],
          ['16:30', 'Bedwell Bayfront Park: Trails, Sunset, erstes Sitzen.'],
          ['18:30', 'Dinner Santa Cruz Ave. ~21:00 Licht aus. Jetlag besiegt.']
        ] },
      { id: 'day1', title: 'Tag 1 (Do) — Organisierter Tourtag', img: 'trip-assets/tour.jpg',
        legs: [
          ['08:00', 'Frühstück, Tagesrucksack, Abholpunkt bestätigen.'],
          ['09:00', 'Abholung. Anfahrt mit Valley-Erzählung.'],
          ['10:00', 'Meta-HQ-Fotostopp mit Tour-Erzählung.'],
          ['10:30', 'Googleplex-Fotostopp / Visitor Experience.'],
          ['11:00', 'Computer History Museum (Lücken für morgen notieren).'],
          ['13:30', 'Mittag (inklusive vs. selbst — vorher klären).'],
          ['14:15', 'Stanford-Gehtour (~2 Std.: Quad, Kirche, Hoover).'],
          ['16:15', 'Apple Park Visitor Center: iPad-VR + Store.'],
          ['18:00', 'Rückfahrt. Fotos sichern, alles laden.']
        ] },
      { id: 'day2', title: 'Tag 2 (Fr) — Vertiefungstag', img: 'trip-assets/chm.jpg',
        legs: [
          ['09:00', 'Caltrain Menlo Park → Mountain View (~20 Min.).'],
          ['09:30', 'Computer History Museum: Revolution, 3 Std.'],
          ['12:30', 'Mittag: Museumscafé oder Castro Street.'],
          ['13:30', 'Google Visitor Experience.'],
          ['14:30', 'Caltrain → Palo Alto.'],
          ['15:00', 'Stanford-Runde: Quad, Kirche, Hoover-Aussicht, Rodin.'],
          ['18:00', 'Caltrain → Menlo Park. Dinner University Ave.']
        ] },
      { id: 'day3', title: 'Tag 3 (Sa) — Apple + Abreise', img: 'trip-assets/apple-park.jpg',
        legs: [
          ['08:30', 'Frühstück, packen, Checkout (Gepäckaufbewahrung).'],
          ['09:00', 'Rideshare zum Apple Park Visitor Center (~30–45 Min.).'],
          ['09:45', 'Apple Park VC: VR-Tour, Terrasse, Café, Exklusives. 2 Std.'],
          ['11:45', 'HP-Garage, 367 Addison Ave (Plakette, 10 Min.) + Mittag.'],
          ['12:00', 'Gepäck holen. Menlo Park bis 12:00 verlassen.'],
          ['13:00', 'Caltrain → Millbrae → BART → SFO (umgekehrt).'],
          ['15:00', 'LH455 ab. Landung FRA Folgetag, S8/S9 heim ~13:00.']
        ] }
    ],
    checklist: [
      { group: '4+ Wochen vorher', items: ['Biometrischer Reisepass, ganze Reise gültig', 'ESTA auf esta.cbp.dhs.gov (~40,62 $, mind. 72 Std. vorher)', 'Flüge Deutschland → SFO gebucht', 'Hotel Menlo Park/Palo Alto gebucht', 'Tag-2-Tour gebucht (5 Stopps prüfen)', 'US-Krankenversicherung (nicht verhandelbar)', 'eSIM / US-Prepaid-Plan'] },
      { group: 'Woche vorher', items: ['Caltrain- + BART-Apps, Offline-Karten geladen', 'CHM-Zeiten geprüft (Mo–Di zu)', 'Rückreise geplant', 'Speicher frei, Powerbank gepackt', 'Bank über USA-Reise informiert'] },
      { group: 'Packen', items: ['Fleece + Windjacke', 'Bequeme Schuhe', 'Sonnenbrille + Sonnencreme', 'Powerbank + US-Adapter (A/B)', 'Snacks, wiederbefüllbare Flasche', 'Tagesrucksack', 'Beutel am Körper: Pass + ESTA-Ausdruck, Hoteladressen, Versicherungskarte', 'Kabinen-Set: Maske, Stöpsel, leere Flasche, Nüsse + Riegel, Stift, Lippenbalsam', 'Daheim lassen: Zweitlaptop, Stativ, Handtuch, Reiseführer, Essen/Pflanzen für US-Zoll'] },
      { group: 'Vor Ort', items: ['Like-Schild: vorne, Seiten, Sun-Rückseite', 'Bedwell-Bayfront-Sunset', 'CHM Revolution komplett', 'Hoover-Aussicht', 'Apple-Park-VR + Terrasse', 'HP-Plakette', 'Belege aufgehoben'] }
    ],
    budget: [
      { item: 'Flug', b: 450, m: 650, c: 900 },
      { item: 'Hotel 3 N. +Steuer', b: 300, m: 550, c: 900 },
      { item: 'SFO-Transfers', b: 22, m: 77, c: 130 },
      { item: 'Nahverkehr', b: 40, m: 60, c: 60 },
      { item: 'Tag-2-Tour', b: 120, m: 180, c: 1500 },
      { item: 'Museen', b: 25, m: 25, c: 25 },
      { item: 'Essen 4 T.', b: 180, m: 300, c: 480 },
      { item: 'ESTA-Anteil', b: 19, m: 19, c: 19 },
      { item: 'Puffer', b: 100, m: 150, c: 250 }
    ],
    sights: [
      { name: 'Meta-Like-Schild', where: 'Bayfront Expy & Willow Rd', note: 'Riesendaumen, Rückseite zeigt umgedrehtes Sun-Logo. Bestes Licht Spätnachmittag. Gratis.' },
      { name: 'MPK20 (Gehry)', where: 'West-Campus', note: '40.000 m², ein Riesenraum, 9 Hektar Dachpark. Nur Straßenansicht.' },
      { name: 'Bedwell Bayfront Park', where: 'Neben HQ', note: 'Buchtaussicht, Trails, Sunset-Picknick. Gratis. 45-Min.-Runde ostwärts ab Parkplatz, Bucht links, Bank am ersten Aussichtspunkt, gleich zurück. Kein Trinkwasser — Wasser mitnehmen; Sonnencreme, kein Schatten.' },
      { name: 'Computer History Museum', where: '1401 N Shoreline Blvd, Mountain View', note: 'Revolution: 19 Galerien, ~1.100 Artefakte. Mo–Di zu. 3+ Std.' },
      { name: 'Google Visitor Experience', where: 'Mountain View', note: 'Öffentliche Googleplex-Ecke + Store.' },
      { name: 'Stanford University', where: 'Palo Alto', note: 'Gratis-2-Std.-Runde: Quad, Kirche, Hoover-Turm, Rodin.' },
      { name: 'Apple Park Visitor Center', where: 'Cupertino', note: 'iPad-VR Ring-Tour, Terrasse, Café, Exklusives. 2 Std.' },
      { name: 'HP-Garage', where: '367 Addison Ave, Palo Alto', note: '„Geburtsort des Silicon Valley“-Plakette. 10 Min.' },
      { name: 'Like-Schild-Fotorunde', where: 'Bayfront-Parkplatz', note: 'Sechs Pflichtmotive: Totale mit Palmen, Portrait-Tausch mit Mit-Pilgern, Makro rechte Flanke, Sun-Geistlogo auf der Rückseite, Tor vom Gehweg, Bayfront-Silhouette bei Sunset. Stativ vom Weg, bei Andrang 2 Min. pro Spot.' },
      { name: 'MPK20-Dachrunde (Kopf-Version)', where: 'Über West-Campus — nur mit Einladung, sonst vorstellen', note: '9 Hektar, ~400 Bäume, Halbmeilen-Runde für Walking-Meetings; Beton + Sperrholz, absichtlich unscheinbar. Kopf-Version: Treppe hoch, Redwoods, Erdbeerbeete, Dumbarton-Blick. Eingeladen: Badge, nur Wege, keine Screen-Fotos.' }
    ],
    videos: TRIP.videos,
    food: [
      { day: 'Anreise', meals: ['Zuhause: leicht frühstücken (Joghurt, Kaffee)', 'FRA Gate: Sandwiches ~10–15 €', 'LH454: Mittag + Snack + Pre-Landing-Frühstück — alles essen'] },
      { day: 'Tag-0-Abend', meals: ['yeobo, darling, 827 Santa Cruz Ave (~40–60 $)', 'Backup: Camper, 898 Santa Cruz Ave', 'Müde-Option: Tacos/Pizza ~15–20 $. Kein Alkohol Nacht eins.'] },
      { day: 'Tag 1', meals: ['Frühstück: Mademoiselle Colette to-go (~10 $)', 'Mittag: tourabhängig (~15–20 $)', 'Abend: Eylan (Bib Gourmand) oder Bistro Vida (~40–60 $)'] },
      { day: 'Tag 2', meals: ['Frühstück: Cafe Borrone, 1010 El Camino (~12 $)', 'Mittag: CHM-Café oder Castro St (~15–20 $)', 'Abend: University Ave — Local Union 271 (~20–40 $)'] },
      { day: 'Tag 3', meals: ['Frühstück: Hotel + Philz Mint Mojito (~7 $)', 'Mittag: Apple-Park-Café + Palo-Alto-Happen (~15–25 $)', 'SFO Intl G: 1300 on Fillmore / Mustards / Gott’s / Bun Mee (~20–35 $)'] }
    ],
    extra: [
      { day: 'Wenn was schiefgeht (16-contingency)', meals: ['S-Bahn verpasst: nächste nehmen, Gate-Frühstück streichen', 'Flug weg: Star-Alliance-Umbuchung via MUC/ZRH, EU261 bis €600', 'CBP lang: nichts bricht — BART/Caltrain fahren immer', 'Pass weg: Kopie + Polizei + Konsulat SF', 'Regen: CHM ganztägig, Intel Museum, Cantor Arts', 'Falsche BART-Richtung oder falscher Pin: nur Millbrae-bound; Bayfront & Willow sagen, Kreuzung zeigen', 'Regen beim Sunset oder totes Handy: auf Museumsblock tauschen; gleiche Karte für Clipper, Hoteladresse auf Papier'] },
      { day: '7-Tage-Version (17-extended)', meals: ['Tage 0–3 unverändert (Menlo Park)', 'Tag 4: Caltrain nach SF, Ferry Building, Fisherman’s Wharf', 'Tag 5: Cable Car, Lombard St, Golden Gate, Mission-Burrito', 'Tag 6: Golden-Gate-Park-Museum + Haight-Ashbury', 'Aufpreis ~€800–1.000 → gesamt ~€2.600–3.200'] },
      { day: 'Fahrpläne + Puffer (37-transit)', meals: ['Hanau → FRA: S8/S9 Richtung Wiesbaden, ~45 Min., ~7,80 €. Mitte Bahnsteig einsteigen.', 'SFO → Menlo Park: AirTrain → BART bis Millbrae (~10 Min.), Caltrain südwärts (~25 Min., 5–7 $).', 'Letzte Meile: Rideshare (~8–10 Min.) oder M4-Willow-Shuttle (werktags).', 'Pufferregel: Umstieg +10 Min. Ein Patzer pro Tag ok, zwei streichen HP-Garage, dann Google.'] },
      { day: 'Hotels + Restaurants (38/39)', meals: ['Basis: Menlo Park (fußläufig, Schild-Morgen) oder Palo Alto (Food-Szene, 1 Stopp).', 'Menlo Park: yeobo darling (müde-Abend-Wahl), Camper (Backup), Colette to-go + Philz Mint Mojito.', 'Palo Alto: Eylan oder Bistro Vida (Feierabend), Local Union 271 (günstig).', 'Gratis-Storno buchen; Tour-Abholung bestätigen; Hoteladresse für CBP-Antwort screenshotten.'] },
      { day: 'Karten-Pins (33-maps)', meals: ['Pflicht-Pins: Like-Schild (Bayfront & Willow, NICHT 1 Hacker Way), Bahnhof Menlo Park, Hotel + Santa Cruz Ave, Umstieg Millbrae, SFO Garage G BART.', 'Tagesziele: CHM Mountain View, Google Visitor Experience, Stanford Quad/Kirche/Hoover/Rodin/Dish, Apple Park VC + HP-Garage.', 'Hygiene: Schild + Hotel offline; gleiche Karte für Clipper-Tap rein/raus; Live-Standort nur am Anreisetag teilen.'] },
      { day: 'Die letzten 60 Minuten (18-pilgrimage)', meals: ['T+00–T+12: Parkplatz → vorne, Seiten, Sun-Geistlogo, Makro, Videopan, Log am Bordstein.', 'T+14–T+25: Umrundung ostwärts zum Bayfront Park und zurück zum Hacker-Way-Tor — nur Gehweg, winken, nie reingehen.', 'T+33–T+39 falls eingeladen (selten): Badge, Lobby, Dachrunde; falls nicht (normal): das Schild WAR der Schrein.', 'T+40–T+60: Rideshare zurück, Philz Mint Mojito, Fotosicherung im Caltrain-WLAN, eine Zeile Tagebuch, schlafen.'] },
      { day: 'Essen nach der Uhr (22-food)', meals: ['05:30 daheim leicht; 08:40 zweites Frühstück am FRA (~10–15 €); 11:10 Mittagessen an Bord essen; 14:00 Snack mitnehmen; 19:00 Frühstück vor Landung, dann nichts bis Menlo Park.', 'Erst Schildfotos, dann Snack; Trader-Joe-Einkauf (~20 $) deckt Caltrain + Picknick; Leitungswasser trinkbar, eine Flasche.'] },
      { day: 'Koffein + Schlaf (23)', meals: ['Hinweg: letzter Hanau-Kaffee 05:30, kleiner Gate-Kaffee ok; Bordkaffee nur zur Snackrunde, nie spät; Schlafversuch T+255–330 mit Maske + Stöpseln.', 'Tag 0: kein Nickerchen bis 21:00, Wasser zum Dinner kein Alkohol, Licht aus 21:00; 02:00-Wach = Wasserschluck, kein Handy.', 'Tage 1–3: kein Koffein nach 14:00; Morgenspaziergang schlägt Kaffee; genau ein Philz-Erlebnis.'] },
      { day: 'Jeder Meter (19-per-meter)', meals: ['Bahnsteig → Rideshare → Kiesparkplatz: Füße auf Asphalt, erstes volles BLAU.', 'Vorne, Seiten, Sun-Geistlogo, Makro, Videopan; Bank-Log: 300 m von dort, wo ich trainiert wurde.', 'Nur Gehweg: Umrundung, Bayfront-Bank-Coding, Hacker-Way-Winken, Philz-Belohnung.', 'Caltrain-Scout: Mountain-View-Bushaltestelle fotografieren, zurück, Dinner-Scout, Tagebuch, Licht aus 21:00.'] },
      { day: 'Offline hören (32-audio)', meals: ['Vor FRA laden: SFO-WLAN und Caltrain-Lücken killen Streaming.', 'Valley-Geschichte: Sun-Microsystems-Folge (Sun → Facebook → Meta-Bogen, für die Schildrückseite).', 'Logistik: Caltrain/BART-Etikette, Clipper-Tipps, Jetlag-Wissenschaft (passt zum Koffein-Eintrag).', 'Wach-Block: Geschichte + Logistik; Schlaf-Block: leises Ambient, kein True Crime.'] },
      { day: 'Einreise SFO (21)', meals: ['Pass offen auf Fotoseite; Handy mit Rückticket + Hoteladresse bereit.', 'Satz: Tourismus, vier Tage, Menlo Park, Samstag heim. Kurz antworten, ESTA-konform.', 'ESTA-Schlange; Foto + Fingerabdrücke; Gepäck, grüner Ausgang.', 'Falls Secondary: ruhig bleiben, Ticket + Buchung + ESTA-Screenshot zeigen. Keine Witze.'] },
      { day: 'Sunset-Zweitbesuch (29)', meals: ['Rideshare ~10 Min., 30 Min. vor Sunset da; Pin ans Schild, nicht ans Tor.', 'Zwei Phasen: Front glüht, dann schwarzer Daumen auf Orange. Blaue Stunde: Sockellichter, Lichtspuren.', 'Jacke an — Bayfront-Wind geht durch Fleece. Stativ oder Bordstein; keine Bayfront-Trails im Dunkeln.'] }
    ]
  };

  TRIP.extra = [
    { day: 'If things go wrong (16-contingency)', meals: ['Missed S-Bahn: take the next one, skip gate breakfast', 'Flight gone: Star Alliance rebook via MUC/ZRH, EU261 up to €600', 'Long CBP: nothing breaks — BART/Caltrain run all day', 'Lost passport: copy + police report + SF consulate', 'Rain: full CHM day, Intel Museum, Cantor Arts Center', 'Wrong BART or wrong pin: Millbrae-bound only; say Bayfront & Willow and show the intersection', 'Rain on sunset or dead phone: swap to a museum block; same card for Clipper, paper hotel address'] },
    { day: '7-day version (17-extended)', meals: ['Days 0–3 unchanged (Menlo Park base)', 'Day 4: Caltrain to SF, Ferry Building, Fisherman’s Wharf', 'Day 5: cable car, Lombard St, Golden Gate, Mission burrito', 'Day 6: Golden Gate Park museum + Haight-Ashbury', 'Surcharge ~€800–1,000 → total ~€2,600–3,200'] },
    { day: 'Transit timetables (37)', meals: ['Hanau → FRA: S8/S9 toward Wiesbaden, ~45 min, ~€7.80. Board mid-platform.', 'SFO → Menlo Park: AirTrain → BART to Millbrae (~10 min), Caltrain southbound (~25 min, $5–7).', 'Last mile: rideshare (~8–10 min) or M4 Willow shuttle (weekdays).', 'Buffer rule: transfer headway +10 min. One miss per day ok; two drops HP garage first, Google second.'] },
    { day: 'Hotels + restaurants (38/39)', meals: ['Base: Menlo Park (walkable, sign mornings) or Palo Alto (food scene, 1 stop away).', 'Menlo Park: yeobo darling (tired-night pick), Camper (backup), Colette to-go + Philz Mint Mojito.', 'Palo Alto: Eylan or Bistro Vida (celebration), Local Union 271 (cheap night).', 'Book free cancellation; confirm tour pickup; screenshot hotel address for the CBP answer.'] },
    { day: 'Maps pins (33)', meals: ['Must pins: Like sign (Bayfront & Willow, NOT 1 Hacker Way), Menlo Park station, hotel + Santa Cruz Ave, Millbrae transfer, SFO Garage G BART.', 'Day trips: CHM Mountain View, Google Visitor Experience, Stanford Quad/Church/Hoover/Rodin/Dish, Apple Park VC + HP garage.', 'Hygiene: star sign + hotel offline; same card for Clipper tap in/out; share live location on arrival day only.'] },
    { day: 'The final 60 minutes (18-pilgrimage)', meals: ['T+00–T+12: pullout → front, sides, Sun ghost back, macro, video pan, curb log.', 'T+14–T+25: perimeter east to Bayfront Park and back to the Hacker Way gate — sidewalk only, wave, never enter.', 'T+33–T+39 if invited (rare): badge, lobby, roof loop; if not (normal): the sign WAS the shrine.', 'T+40–T+60: rideshare back, Philz Mint Mojito, photo backup on Caltrain Wi-Fi, journal one line, sleep.'] },
    { day: 'Eat by the clock (22-food-hourly)', meals: ['05:30 home light; 08:40 FRA second breakfast (~€10–15); 11:10 eat the lunch aloft; 14:00 take the snack; 19:00 pre-landing breakfast, then nothing till Menlo Park.', 'Sign photos before snacks; Trader Joe run (~$20) covers Caltrain gaps + Bayfront picnic; tap water safe, one bottle all trip.'] },
    { day: 'Caffeine + sleep (23)', meals: ['Outbound: last Hanau coffee 05:30, small gate coffee ok; flight coffee only with the snack round, never late; sleep try T+255–330 with mask + plugs.', 'Day 0: no nap till 21:00, dinner water no alcohol, lights out 21:00 local; 02:00 wake = water sip, no phone.', 'Days 1–3: no caffeine after 14:00 local; morning light walk beats coffee; one Philz experience total.'] },
    { day: 'Every 1 meter (19-per-meter)', meals: ['Station curb → rideshare → pullout gravel: feet on asphalt, first full BLUE.', 'Front, sides, Sun ghost back, macro, video pan; bench log: 300 m from where I was trained.', 'Sidewalk-only perimeter, Bayfront bench coding, Hacker Way wave, Philz reward.', 'Caltrain scout: Mountain View bus-stop photo, northbound back, dinner scout, journal, lights out 21:00.'] },
    { day: 'Listen offline (32-audio)', meals: ['Download before FRA: SFO Wi-Fi and Caltrain gaps kill streaming.', 'Valley history: a Sun Microsystems episode (Sun → Facebook → Meta arc, for the sign back).', 'Logistics: Caltrain/BART etiquette, Clipper tips, jet-lag science (pairs with the caffeine entry).', 'Awake block: history + logistics; sleep block: low ambient, no true crime.'] },
    { day: 'SFO immigration (21)', meals: ['Passport open at photo page; phone with return ticket + hotel address ready.', 'Script: tourism, four days, Menlo Park hotel, home Saturday. Short answers, match ESTA.', 'ESTA/visa-waiver line; photo + fingerprints; bags, green exit.', 'If secondary: stay calm, show ticket + booking + ESTA screenshot. No jokes.'] },
    { day: 'Sunset second visit (29)', meals: ['Rideshare ~10 min, arrive 30 min before sunset; pin the sign pullout, not the gate.', 'Two phases: front glows, then black thumb on orange. Blue hour: base lights, traffic trails.', 'Jacket on — bay wind cuts fleece. Tripod or curb brace; no Bayfront trails in the dark.'] }
  ];

  TRIP.food = [
    { day: 'Outbound', meals: ['Home: light breakfast (yogurt, coffee)', 'FRA T1 gate: sandwiches ~€10–15', 'LH454: lunch + snack + pre-landing breakfast — eat it all'] },
    { day: 'Day 0 dinner', meals: ['yeobo, darling, 827 Santa Cruz Ave (~$40–60)', 'Backup: Camper, 898 Santa Cruz Ave', 'Tired option: tacos/pizza ~$15–20. No alcohol night one.'] },
    { day: 'Day 1', meals: ['Breakfast: Mademoiselle Colette to-go (~$10)', 'Lunch: tour-dependent (~$15–20)', 'Dinner: Eylan (Bib Gourmand) or Bistro Vida (~$40–60)'] },
    { day: 'Day 2', meals: ['Breakfast: Cafe Borrone, 1010 El Camino (~$12)', 'Lunch: CHM cafe or Castro St (~$15–20)', 'Dinner: University Ave — Local Union 271 (~$20–40)'] },
    { day: 'Day 3', meals: ['Breakfast: hotel + Philz Mint Mojito (~$7)', 'Lunch: Apple Park VC cafe + Palo Alto bite (~$15–25)', 'SFO Intl G: 1300 on Fillmore / Mustards / Gott’s / Bun Mee (~$20–35)'] }
  ];

  function tabsBar(root, active) {
    var nav = el('div', null, { 'class': 'trip-tabs' });
    TABS.forEach(function (t) {
      var a = el('a', T(t[0]), { href: '#/tool/trip/' + t[0] });
      if (t[0] === active) a.setAttribute('class', 'on');
      nav.appendChild(a);
    });
    var lang = el('button', T('langBtn'));
    lang.addEventListener('click', function () {
      LANG = LANG === 'de' ? 'en' : 'de';
      try { localStorage.setItem(LANG_KEY, LANG); } catch (e) {}
      if (LAST.root) { LAST.root.innerHTML = ''; viewTrip(LAST.root, LAST.arg); }
    });
    nav.appendChild(lang);
    root.appendChild(nav);
  }

  function viewDays(root, dayId) {
    tabsBar(root, 'days');
    root.appendChild(el('p', T('langNote'), { 'class': 'meta' }));
    if (!dayId) {
      var list = el('div', null, { 'class': 'cards' });
      D().days.forEach(function (d) {
        var c = el('div', null, { 'class': 'card' });
        c.appendChild(el('strong', d.title));
        c.appendChild(el('p', d.legs.length + ' ' + T('legs'), { 'class': 'meta' }));
        c.appendChild(el('a', T('open'), { href: '#/tool/trip/' + d.id }));
        list.appendChild(c);
      });
      root.appendChild(list);
      return;
    }
    var d = null;
    D().days.forEach(function (x) { if (x.id === dayId) d = x; });
    if (!d) { root.appendChild(el('p', T('unknown') + dayId)); return; }
    root.appendChild(el('h3', d.title));
    var img = el('img', null, { src: d.img, alt: d.title, 'class': 'trip-img' });
    img.setAttribute('onerror', "this.style.display='none'");
    root.appendChild(img);
    var cap = el('p', T('caption'), { 'class': 'meta' });
    root.appendChild(cap);
    var ol = el('div', null, { 'class': 'trip-timeline' });
    d.legs.forEach(function (leg) {
      var row = el('div', null, { 'class': 'trip-leg' });
      row.appendChild(el('strong', leg[0]));
      row.appendChild(el('span', leg[1]));
      ol.appendChild(row);
    });
    root.appendChild(ol);
  }

  var CHECK_KEY = 'd5-trip-checklist';
  function loadCheck() {
    try {
      var raw = localStorage.getItem(CHECK_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return {};
  }
  function viewChecklist(root) {
    tabsBar(root, 'checklist');
    var state = loadCheck();
    var total = 0, done = 0;
    D().checklist.forEach(function (g, gi) {
      root.appendChild(el('h3', g.group));
      g.items.forEach(function (item, ii) {
        total++;
        var id = gi + '|' + ii;
        if (state[id]) done++;
        var label = el('label', null, { 'class': 'trip-check' });
        var box = el('input', null, { type: 'checkbox' });
        box.checked = !!state[id];
        box.addEventListener('change', function () {
          state[id] = box.checked;
          try { localStorage.setItem(CHECK_KEY, JSON.stringify(state)); } catch (e) {}
          draw();
        });
        label.appendChild(box);
        label.appendChild(document.createTextNode(' ' + item));
        root.appendChild(label);
      });
    });
    var bar = el('p', '', { 'class': 'meta' });
    root.insertBefore(bar, root.firstChild.nextSibling);
    function draw() {
      var d = 0;
      D().checklist.forEach(function (g, gi) {
        g.items.forEach(function (item, ii) { if (state[gi + '|' + ii]) d++; });
      });
      bar.textContent = T('packed') + d + ' / ' + total;
    }
    draw();
  }

  function viewBudget(root, level) {
    tabsBar(root, 'budget');
    level = level || 'm';
    var order = ['b', 'm', 'c'];
    var names = T('budgetNames');
    var nav = el('div', null, { 'class': 'trip-tabs' });
    order.forEach(function (l, i) {
      var a = el('a', names[i], { href: '#/tool/trip/budget-' + l });
      if (l === level) a.setAttribute('class', 'on');
      nav.appendChild(a);
    });
    root.appendChild(nav);
    var li = order.indexOf(level), sum = 0;
    var rows = D().budget.map(function (r) {
      sum += r[level];
      return r.item + ': ~€' + r[level];
    });
    root.appendChild(el('p', T('budgetTotal') + ' ' + names[li] + ': ~€' + sum + ' ' + T('budgetPer'), { 'class': 'meta' }));
    var pre = el('pre', rows.join('\n') + '\n— — —\n' + T('budgetTotal') + ': €' + sum, { 'class': 'result' });
    root.appendChild(pre);
    root.appendChild(el('p', T('budgetLevers'), { 'class': 'meta' }));
  }

  function viewSights(root) {
    tabsBar(root, 'sights');
    D().sights.forEach(function (s) {
      var c = el('div', null, { 'class': 'card' });
      c.appendChild(el('strong', s.name));
      c.appendChild(el('p', s.where, { 'class': 'meta' }));
      c.appendChild(el('p', s.note));
      root.appendChild(c);
    });
  }

  function viewVideos(root) {
    tabsBar(root, 'videos');
    var list = el('div');
    D().videos.forEach(function (v) {
      var p = el('p');
      p.appendChild(el('a', v.title, { href: v.url, target: '_blank', rel: 'noopener' }));
      list.appendChild(p);
    });
    root.appendChild(list);
    root.appendChild(el('p', T('videosNote'), { 'class': 'meta' }));
  }

  function viewFood(root) {
    tabsBar(root, 'food');
    D().food.forEach(function (f) {
      var c = el('div', null, { 'class': 'card' });
      c.appendChild(el('strong', f.day));
      f.meals.forEach(function (m) { c.appendChild(el('p', m)); });
      root.appendChild(c);
    });
    root.appendChild(el('p', T('foodNote'), { 'class': 'meta' }));
  }

  function viewExtra(root) {
    tabsBar(root, 'extra');
    D().extra.forEach(function (f) {
      var c = el('div', null, { 'class': 'card' });
      c.appendChild(el('strong', f.day));
      f.meals.forEach(function (m) { c.appendChild(el('p', m)); });
      root.appendChild(c);
    });
    root.appendChild(el('p', T('extraNote'), { 'class': 'meta' }));
  }

  function viewTrip(root, arg) {
    arg = arg || 'days';
    LAST.root = root; LAST.arg = arg;
    if (arg === 'days' || arg.indexOf('day') === 0) viewDays(root, arg === 'days' ? null : arg);
    else if (arg === 'food') viewFood(root);
    else if (arg === 'extra') viewExtra(root);
    else if (arg === 'checklist') viewChecklist(root);
    else if (arg === 'budget' || arg.indexOf('budget-') === 0) viewBudget(root, arg.slice(7) || 'm');
    else if (arg === 'sights') viewSights(root);
    else if (arg === 'videos') viewVideos(root);
    else viewDays(root, null);
  }

  return { viewTrip: viewTrip, TRIP: TRIP };
})();
