// Spørgsmål og svar til FAQ under profilen. Hold teksterne korte og i samme tone som appen.
export const FAQ = [
  {
    cat: 'Tilmelding og konto',
    q: 'Hvordan anmelder eller blokerer jeg nogen?',
    a: `<p>Under en besked eller et opslag fra en anden står <b>🚩 Anmeld</b> og <b>🚫 Bloker</b>. Anmelder du, vælger du en grund, og anmeldelsen går til Padelklubben, som kigger på den inden for 24 timer. Personen får ikke at vide, hvem der har anmeldt.</p><p>Blokerer du en person, ser du ikke længere personens beskeder og opslag. Du fjerner blokeringen under <b>Min padel → ⚙️ Indstillinger → 🚫 Blokerede brugere</b>.</p>`,
  },
  {
    cat: 'Tilmelding og konto',
    q: 'Hvor kan jeg læse vilkårene?',
    a: `<p>Vilkårene står på <a href="/vilkaar" target="_blank" rel="noopener">padelklubben.dk/vilkaar</a>. Der er nultolerance over for krænkende, chikanerende eller upassende indhold. Indhold, der bryder vilkårene, bliver fjernet, og den, der har skrevet det, kan blive fjernet fra gruppen.</p>`,
  },
  {
    cat: 'Point og rangliste', group: true,
    q: 'Hvordan ser jeg, hvad en kamp gav i point?',
    a: `<p>Tryk <b>📊 Detaljer</b> på en spillet kamp. Så ser du banen med holdene og resultatet, hvad hver spiller fik eller mistede, og point før → efter kampen. Du kan også se dine kampe på samme bane den dag, runde for runde.</p>`,
  },
  {
    cat: 'Point og rangliste', group: true,
    q: 'Hvad er Streak på ranglisten?',
    a: `<p>Under <b>🔥 Streak</b> kan du vælge <b>Sejre i træk</b> (flest kampe vundet i træk lige nu) eller fx <b>Fredage i træk</b> (flest spilledage i træk, hvor man har været med). Ordet følger gruppens spilledag, så i en lørdagsgruppe hedder det Lørdage i træk. Den længste streak står under navnet.</p>`,
  },
  {
    cat: 'Point og rangliste',
    q: 'Hvordan fungerer point på ranglisten?',
    a: `<p>Alle starter på <b>1000 point</b>. Efter hver godkendt kamp får vinderholdet point, og taberholdet mister lige så mange.</p>
<p>Hvor mange point der er på spil, afhænger af, hvor stærke de to hold er. Holdets styrke er gennemsnittet af de to spilleres point. Appen regner ud, hvor sandsynligt det er, at hvert hold vinder:</p>
<ul><li>Slår I et <b>stærkere</b> hold, får I mange point</li><li>Slår I et <b>svagere</b> hold, får I få point</li><li>Taber I til et stærkere hold, mister I kun lidt</li></ul>
<p>Der kan højst flyttes 32 point i én kamp. Begge spillere på et hold får det samme.</p>`,
  },
  {
    cat: 'Point og rangliste',
    q: 'Hvorfor fik jeg kun få point, selvom vi vandt?',
    a: `<p>Det sker, når I var favoritter på forhånd. Hvis jeres hold samlet havde flere point end modstanderne, forventede systemet allerede, at I ville vinde, og så giver sejren ikke så meget.</p>
<p>I 30‑minutters kampe, ét sæt pr. runde og Americano tæller det også, <b>hvor meget</b> I vandt med. Vinder I kun 8‑7 over et svagere hold, kan I faktisk miste et par point, fordi I klarede jer dårligere end forventet.</p>`,
  },
  {
    cat: 'Point og rangliste',
    q: 'Hvordan tæller resultatet i de forskellige formater?',
    a: `<ul><li><b>Rotation (30 min):</b> andelen af vundne partier tæller. 9‑3 tæller som 75 %, 8‑8 er uafgjort.</li>
<li><b>Ét sæt pr. runde:</b> andelen af partier i sættet tæller. 6‑4 tæller som 60 %, 6‑0 som 100 %.</li>
<li><b>Americano:</b> andelen af point tæller på samme måde, fx 16‑8 = 67 %.</li>
<li><b>Klassisk:</b> kun sejr, uafgjort eller nederlag tæller, ikke hvor mange sæt.</li></ul>`,
  },
  {
    cat: 'Point og rangliste',
    q: 'Er der én rangliste for alle grupper?',
    a: `<p>Ja. Alle har ét pointtal, som gælder i alle grupper, og kampe i alle grupper tæller med.</p>
<p>Gruppens admin vælger under <b>Admin</b>, om gruppens rangliste viser <b>alle spillere</b>, <b>kun gruppens spillere</b> eller <b>ingen rangliste</b>. Med "ingen" er ranglisten skjult i gruppen, men kampene giver stadig point.</p>`,
  },
  {
    cat: 'Point og rangliste',
    q: 'Hvad viser prikkerne ved mit navn på ranglisten?',
    a: `<p>De viser dine seneste 5 kampe. Grøn betyder, at du fik point, rød at du mistede point.</p>`,
  },
  {
    cat: 'Formater',
    q: 'Hvad er en 30‑minutters kamp (rotation)?',
    a: `<p>I spiller i <b>30 minutter</b>, og når tiden er gået, stopper kampen, uanset stillingen. Resultatet kan derfor sagtens blive 9‑3 eller 8‑8.</p>
<p>Efter hver runde får alle en <b>ny makker</b> og nye modstandere. En fredag på 2 timer giver 4 runder.</p>
<p>Appen viser en nedtælling og siger til med lyd og vibration, når tiden er gået. Tæl antal vundne partier (games) og indtast dem.</p>`,
  },
  {
    cat: 'Formater',
    q: 'Hvad er "Ét sæt pr. runde"?',
    a: `<p>I spiller <b>ét sæt</b> (først til 6 partier, 7‑5 eller 7‑6 ved tiebreak), og når sættet er færdigt, skifter alle makker og modstandere. Et hold kan højst få 7. Løber I tør for tid, indtaster I bare stillingen, fx 4‑4 eller 3‑1.</p>
<p>Indtast antal partier hvert hold vandt i sættet, fx 6‑4. Jo større sejren er, jo flere point giver den på ranglisten.</p>
<p>Der er ingen nedtælling, og ingen skal starte runderne. Når jeres sæt er færdigt, trykker I på jeres kamp og taster resultatet. Så går I videre til jeres næste kamp, selv om de andre baner ikke er færdige endnu.</p>`,
  },
  {
    cat: 'Formater',
    q: 'Hvad er Americano?',
    a: `<p>Americano er et socialt format, hvor alle spiller med alle. Hver kamp spilles til et fast antal point i alt, fx <b>24 point</b>.</p>
<ul><li>Hver bold er ét point, uanset hvem der server</li><li>Man server typisk 4 gange i træk og skifter så</li><li>Kampen slutter, når de to hold tilsammen har 24 point, fx 15‑9 eller 12‑12</li><li>Efter hver kamp skifter man makker</li></ul>
<p>Du samler dine egne point hele dagen. Den med flest point til sidst vinder dagen.</p>`,
  },
  {
    cat: 'Formater',
    q: 'Tæller Americano på ranglisten?',
    a: `<p>Ikke automatisk. Americano er ofte mere for sjov, så en admin bestemmer bagefter, om dagen skal med på den officielle rangliste.</p>
<p>Indtil da viser "Dagens stilling" med et ≈, cirka hvor mange point hver spiller ville få. Trykker admin på <b>Tilføj til officiel rangliste</b>, regnes alle kampe om til point. Det kan også fjernes igen.</p>`,
  },
  {
    cat: 'Formater',
    q: 'Hvad er klassisk?',
    a: `<p>Almindelig padel med sæt. Indtast hvor mange <b>sæt</b> hvert hold vandt, fx 2‑1. Der er ingen nedtælling. Hver bane taster selv sit resultat, når kampen er færdig, og går videre til næste kamp.</p>`,
  },
  {
    cat: 'Formater',
    q: 'Hvad betyder åben, mix, herre og dame?',
    a: `<ul><li><b>Åben:</b> alle spiller med alle</li><li><b>Mix:</b> hvert hold er så vidt muligt en mand og en kvinde</li><li><b>Herre / dame:</b> kun mænd eller kun kvinder kan tilmelde sig</li></ul>
<p>Er der ikke lige mange mænd og kvinder til mix, laver appen så mange mixhold som muligt.</p>`,
  },
  {
    cat: 'Hold og runder',
    q: 'Hvordan bliver holdene sat?',
    a: `<p>Appen sætter holdene automatisk og prøver i denne rækkefølge at:</p>
<ol><li>Undgå at du spiller med samme makker igen, både i dag og fra tidligere fredage</li><li>Give dig din favoritside (venstre eller højre)</li><li>Lave mixhold, hvis dagen er mix</li><li>Gøre holdene nogenlunde lige stærke</li><li>Undgå de samme modstandere</li></ol>
<p>Spillere på samme niveau kommer i samme kamp, og <b>de stærkeste spiller på den bedste bane</b> (fx Center Court i Helsinge og Bane 1 i Gilleleje), derefter nedad.</p>
<p>Admin kan altid rette holdene bagefter.</p>`,
  },
  {
    cat: 'Hold og runder',
    q: 'Hvad betyder venstre og højre side?',
    a: `<p>I padel står man fast i enten venstre eller højre side. Vælg din favorit under profilen. Står du "Begge sider", kan du sættes ind hvor som helst. På spilledagen vises hver kamp som en bane set fra oven, og under hvert navn står der <b>Venstre</b> eller <b>Højre</b>.</p>`,
  },
  {
    cat: 'Hold og runder', group: true,
    q: 'Kan vi spille flere sæt end planlagt?',
    a: `<p>Ja. Admin eller en superbruger trykker <b>➕ Ekstra sæt</b> på spilledagen. Så lægges en ny runde til sidst i planen. Appen vælger de mest lige kampe ud fra jeres point, men aldrig den samme kamp eller de samme makkere som i runden lige før, så der stadig bliver roteret. Tryk igen for endnu et sæt.</p>`,
  },
  {
    cat: 'Hold og runder', group: true,
    q: 'Hvor finder jeg koden til døren i centret?',
    a: `<p>Når dagsplanen er lavet, kan den, der har booket banen, eller en admin skrive koden til døren på spilledagen. Den står så under <b>🔑 Kode til døren</b> for alle, der er tilmeldt. Tryk <b>Kopiér</b> for at kopiere den. Kun tilmeldte kan se koden.</p>`,
  },
  {
    cat: 'Hold og runder', group: true,
    q: 'Hvad koster det at spille, og hvem betaler jeg til?',
    a: `<p>Prisen pr. spiller regnes sådan: Banelejen for de baner, I spiller på, deles ligeligt mellem alle, der spiller (rundet op til hele kroner), og så lægges der et beløb oveni til bolde, fx 15 kr.</p>
<p>Når dagsplanen er lavet, står prisen på spilledagen under <b>💰 Bane og bolde</b> og i beskeden, du får, når dagsplanen er klar. Du betaler med MobilePay til den, der har booket banen. Tryk <b>📱 MobilePay</b>. Så kopieres nummeret, og MobilePay åbner, hvor du sætter nummeret ind og sender beløbet. Tryk så <b>Jeg har betalt</b>. Når du har betalt, forsvinder kortet, så det ikke fylder på dagen.</p>
<p>Den, der har booket banen, og admin kan se, hvem der har betalt, og selv hakke folk af.</p>
<p>Admin og superbrugere vælger på spilledagen, hvem der har booket banen. Når dagsplanen er lavet, foldes det sammen til en lille linje (“Booket af … · Skift”). Banepriserne sættes under Admin → Baner, og beløbet til bolde under Gruppens indstillinger.</p>`,
  },
  {
    cat: 'Hold og runder',
    q: 'Hvad er dagsplanen?',
    a: `<p>Når spillerne er tilmeldt, kan admin eller en superbruger trykke <b>Lav dagsplan</b>. Så lægger appen alle dagens runder ud på forhånd med hold, baner, pauser og cirka‑tider.</p>
<p>Alle tilmeldte får en <b>notifikation</b>, når dagsplanen er lavet (og hvis den laves om), fx <i>"Du starter på Bane 2 med Dorthe mod Steen og Thomas. Bane og bolde: 178 kr. MobilePay til Jimmy på 26129208."</i></p>
<p>Et sæt tager ca. 20 minutter, så 2 timer giver 6 runder. En 30‑minutters rotation giver 4. Du kan altså se hele aftenen, inden I går på banen.</p>
<p>Ingen skal starte runderne (undtagen ved Rotation på tid, hvor der er fælles nedtælling). Tryk på jeres kamp og tast resultatet, når I er færdige. Kortet <b>Din næste kamp</b> øverst viser runde, bane, tid og holdene, og du taster eller siger resultatet direkte i kortet. Runderne vælges med knapperne <b>1–6</b>; spillede runder får et ✓, og en prik viser, hvor du selv spiller.</p>
<p>Melder nogen til eller fra, kan dagsplanen laves om, og runder der allerede er påbegyndt, bliver ikke rørt.</p>`,
  },
  {
    cat: 'Hold og runder',
    q: 'Hvorfor holder jeg pause?',
    a: `<p>Er der flere tilmeldte, end der er plads til på banerne, må nogle sidde over. Appen fordeler pauserne, så det går på skift, og den der har holdt flest pauser, spiller først.</p>`,
  },
  {
    cat: 'Resultater',
    q: 'Hvordan indtaster jeg et resultat?',
    a: `<p>Tryk <b>Indtast resultat</b> på kampkortet. Alle fire spillere i kampen kan indtaste, og resultatet tæller med det samme. Skal det rettes bagefter, skal rettelsen godkendes af en fra <b>modstanderholdet</b>.</p>`,
  },
  {
    cat: 'Resultater',
    q: 'Kan jeg sige resultatet i stedet for at skrive det?',
    a: `<p>Ja. Tryk <b>🎤 Sig resultat</b> på kampkortet og sig fx:</p>
<ul><li>"seks to": første tal er <b>dit eget hold</b>, uanset om I står til venstre eller højre på kortet</li><li>"vi vandt seks to" eller "vi tabte to seks" virker også</li><li>"uafgjort fire"</li></ul>
<p>Når du skriver resultatet, står dit eget hold øverst. Tjek tallene, og tryk <b>Gem resultat</b>.</p>
<p>Resultatet bliver udfyldt, og du trykker <b>Gem</b>, når det ser rigtigt ud. Første gang skal du give appen lov til at bruge mikrofonen. Virker knappen ikke på din telefon, kan du bruge mikrofonen på tastaturet.</p>`,
  },
  {
    cat: 'Resultater',
    q: 'Hvad hvis resultatet er forkert?',
    a: `<p>Alle fire spillere i kampen kan trykke <b>Ret</b>. Ændringen skal så godkendes af en fra <b>modstanderholdet</b> (din makker kan ikke). Indtil da tæller kampen ikke, og afviser de ændringen, gælder det gamle resultat igen.</p>
<p>Admin og superbruger kan rette et resultat direkte, og pointene bliver regnet om med det samme.</p>`,
  },
  {
    cat: 'Rangliste og point', group: true,
    q: 'Hvad er Din måned i padel?',
    a: `<p>Under <b>Min padel → 📆 Din måned i padel</b> ser du månedens kampe, sejre, point og spilledage, og dine højdepunkter: største sejr, flest point i én kamp, månedens makker og æg. I den første uge af en måned vises sidste måned. Pilene øverst skifter måned, og <b>Del din måned</b> deler en kort opsummering.</p>`,
  },
  {
    cat: 'Rangliste og point', group: true,
    q: 'Hvad er badges?',
    a: `<p>Under <b>Min padel → 🏅 Badges</b> samler du badges for det, du har opnået i gruppen: første kamp og første sejr, 10, 25, 50 og 100 kampe, 3 og 5 sejre i træk, æg-giver, 10 spilledage, 10 forskellige makkere, 20 forskellige modstandere, 1100 og 1200 point og nr. 1 på ranglisten. Låste badges er grå med en lås og viser, hvor langt du mangler.</p>`,
  },
  {
    cat: 'Resultater', group: true,
    q: 'Hvordan regnes vinderchancen ud?',
    a: `<p>Før en kamp er spillet, står der en vinderchance i procent. Den regnes ud fra gennemsnittet af de to spilleres point på hvert hold, på samme måde som ranglisten regner forventet resultat. Er holdene lige gode, er chancen 50% til hver. Jo flere point et hold har mere end det andet, jo større chance. Slår man et hold med højere vinderchance, giver det også flere point.</p>`,
  },
  {
    cat: 'Roller og adgang', group: true,
    q: 'Kan jeg oprette flere spilledage på én gang?',
    a: `<p>Ja. Tryk <b>Opret spilledag</b>, vælg den første dag og tid, og vælg under <b>Gentag</b>, hvor mange uger i træk. Spiller I på flere forskellige dage, steder eller med forskellige spiltyper, så tryk <b>＋ En dag mere</b>. Så lægges dagen ned som et lille kort, og du kan lave den næste med sine egne indstillinger. Kortene kan rettes eller fjernes, og knappen viser, hvor mange spilledage der bliver oprettet i alt.</p>`,
  },
  {
    cat: 'Tilmelding og konto', group: true,
    q: 'Hvad sker der, når en spilledag bliver aflyst?',
    a: `<p>Admin eller en superbruger kan trykke <b>🚫 Aflys dagen</b>, så længe dagen ikke er gået i gang, og skrive en årsag. Alle tilmeldte får besked på telefonen og på mail. Dagen bliver stående som <b>Aflyst</b> (og senere under Tidligere), så man kan se den bagefter. Man kan ikke tilmelde sig en aflyst dag, der kommer ingen bøde for at melde fra efter aflysningen (bøder til dem, der meldte fra inden, bliver stående), og den tæller ikke som en dag, du har misset i "fredage i træk" eller "uger i træk". Aflysningen kan fortrydes, og så får de tilmeldte besked igen.</p>`,
  },
  {
    cat: 'Tilmelding og konto', group: true,
    q: 'Hvordan tilmelder jeg mig en fredag?',
    a: `<p>Alle fredage er åbne for tilmelding. Gå til <b>Fredage</b>, åbn dagen og tryk <b>Tilmeld mig</b>. Du kan afmelde dig igen, indtil dagen er gået i gang. Derefter skal en admin gøre det.</p>`,
  },
  {
    cat: 'Tilmelding og konto', group: true,
    q: 'Hvorfor spørger appen, om jeg vil være med?',
    a: `<p>Er der ledige pladser på en spilledag inden for de næste 3 dage, og er du ikke tilmeldt, spørger appen, når du åbner den: <b>Der er 3 ledige pladser. Vil du være med?</b></p>
<p>Tryk <b>Meld mig til</b>, så er du med. Trykker du <b>Ikke denne gang</b>, spørger appen ikke igen om den dag, og det giver aldrig bøde.</p>`,
  },
  {
    cat: 'Tilmelding og konto', group: true,
    q: 'Hvorfor står jeg på venteliste?',
    a: `<p>Der spilles 4 på hver bane, og det er først til mølle. Hver gang der er 4 tilmeldte, er en bane klar. Er I fx 6, er 4 klar til bane 1, og 2 står på venteliste, indtil der kommer 2 mere.</p>
<p>Er alle dagens baner fyldt, kommer resten også på venteliste. Melder nogen fra, rykker ventelisten automatisk op. Du kan se dit nummer på ventelisten på fredagen.</p>`,
  },
  {
    cat: 'Tilmelding og konto', group: true,
    q: 'Hvordan inviterer jeg en ven?',
    a: `<p>Det er kun gruppens admin, der kan invitere. Spørg en admin, så sender de et link. Din ven opretter en profil (eller logger ind), og når admin har godkendt, kan de tilmelde sig.</p>`,
  },
  {
    cat: 'Tilmelding og konto', group: true,
    q: 'Hvad er grupper, og kan jeg være med i flere?',
    a: `<p>Hver gruppe, fx Fredagspadel og Lørdagspadel, har sine egne spilledage og spillere. Du ser kun de grupper, du er med i.</p>
<p>Du kan godt være med i flere grupper, hvis gruppens admin har godkendt dig. Har du flere grupper, skifter du mellem dem med knapperne øverst på Spilledage og Rangliste. Der er <b>én fælles rangliste</b>, så du har de samme point, uanset hvilken gruppe du spiller i.</p>`,
  },
  {
    cat: 'Tilmelding og konto',
    q: 'Skal jeg logge ind hver gang?',
    a: `<p>Nej. Når <b>Husk mig på denne enhed</b> er slået til ved login, forbliver du logget ind, og din e-mail er udfyldt næste gang. Slå det fra, hvis du logger ind på en fælles computer. Så bliver du logget ud, når browseren lukkes.</p>`,
  },
  {
    cat: 'Tilmelding og konto',
    q: 'Hvordan opdaterer jeg appen?',
    a: `<p>I appen (og når appen er lagt på hjemmeskærmen) er der ingen genindlæs-knap. <b>Træk siden ned fra toppen</b>, til der står <b>Slip for at opdatere</b>, og slip. Har appen ligget i baggrunden i over en halv time, henter den selv den nyeste version, når du åbner den igen.</p>`,
  },
  {
    cat: 'Tilmelding og konto', group: true,
    q: 'Kan jeg få spilledagene i min kalender?',
    a: `<p>Ja. Tryk <b>📅 Få dine spilledage i kalenderen</b> på en spilledag, du er tilmeldt, eller <b>📅 Padel i min kalender</b> under Min padel. Vælg iPhone/Outlook eller Google Kalender. Det skal kun sættes op én gang. Derefter kommer alle de spilledage, du tilmelder dig, selv i kalenderen, og de bliver opdateret, hvis tiden ændres, eller dagen aflyses. Står du på venteliste, står det i kalenderen. Google Kalender kan være et par timer om at hente ændringer.</p>`,
  },
  {
    cat: 'Resultater', group: true,
    q: 'Hvad hvis der ikke er net i hallen?',
    a: `<p>Indtast resultatet som normalt. Er der ingen forbindelse, gemmes det på telefonen, og der står <b>⏳ … sendes, når der er net</b> på kampen. Så snart telefonen har net igen, sendes resultatet af sig selv. Luk ikke appen ned og slet den ikke imens.</p>`,
  },
  {
    cat: 'Resultater', group: true,
    q: 'Hvordan indtaster jeg et resultat hurtigst?',
    a: `<p>Spiller I sæt, trykker du bare på tallene 0 til 7 under hvert hold. Spiller I til et fast antal point (fx americano til 24), skriver du jeres egne point, så regner appen modstandernes ud. Du kan altid rette tallet, før du trykker <b>Gem resultat</b>.</p>`,
  },
  {
    cat: 'Tilmelding og konto', group: true,
    q: 'Hvordan finder jeg vej til centret?',
    a: `<p>Tryk på centrets navn (📍) øverst på spilledagen. Så åbner kortet med vejvisning: Apple Kort på iPhone, ellers Google Maps. Den præcise adresse lægges ind af superadmin under <b>Admin → Centre og baner → Adresse</b>.</p>`,
  },
  {
    cat: 'Roller og adgang', group: true,
    q: 'Vi mangler én spiller. Kan appen hjælpe?',
    a: `<p>Ja. Står der fx <b>Mangler 1 spiller til næste bane</b>, kan admin og superbrugere trykke <b>📣 Mangler én: giv besked</b> på spilledagen. Så får alle i gruppen, der ikke er tilmeldt, en notifikation med et link til dagen. Der kan sendes højst én besked hver anden time pr. dag, så ingen bliver spammet.</p>`,
  },
  {
    cat: 'Tilmelding og konto',
    q: 'Kan jeg gøre teksten større?',
    a: `<p>Ja. Gå til <b>Min padel → Indstillinger → Udseende og tekststørrelse</b>, og vælg <b>Stor</b> eller <b>Størst</b>. Det gælder kun på den telefon, du sidder med.</p>`,
  },
  {
    cat: 'Tilmelding og konto',
    q: 'Hvordan går jeg tilbage til den forrige side?',
    a: `<p>Tryk <b>‹ Tilbage</b> øverst, eller <b>swipe mod højre</b> hen over skærmen. Når den lille pil i venstre side lyser op, kan du slippe. Det virker ikke inde i tekstfelter, i ting man selv kan rulle sidelæns (fx faner og tabeller), eller når en boks er åben.</p>`,
  },
  {
    cat: 'Tilmelding og konto',
    q: 'Hvor henter jeg appen?',
    a: `<p>Padelklubben er gratis i <a href="https://apps.apple.com/dk/app/id6838013332" target="_blank" rel="noopener">App Store</a> (iPhone og iPad) og <a href="https://play.google.com/store/apps/details?id=dk.padelklubben.app" target="_blank" rel="noopener">Google Play</a> (Android). Log ind med samme e-mail og adgangskode som før, og sig ja til notifikationer.</p><p>Har du tidligere lagt Padelklubben på hjemmeskærmen fra browseren, så slet den gamle genvej: hold fingeren på ikonet, og vælg <b>Fjern</b>. Linkene står også under <b>Min padel → ⚙️ Indstillinger → 📲 Hent appen</b>.</p>`,
  },
  {
    cat: 'Tilmelding og konto',
    q: 'Jeg har glemt min adgangskode',
    a: `<p>Log ud, skriv din e‑mail på loginsiden og tryk <b>Glemt adgangskode?</b>. Du får en mail med et link til at vælge en ny.</p>`,
  },
  {
    cat: 'Tilmelding og konto', group: true,
    q: 'Hvad kan en superbruger og en admin?',
    a: `<p>Roller gælder pr. gruppe.</p>
<p><b>Superbruger</b> kan køre en spilledag: lave dagsplan, starte runder ved Rotation på tid, lave en runde om, rette hold og baner, til‑ og afmelde spillere, indtaste, godkende og rette resultater direkte og afslutte dagen.</p>
<p><b>Admin</b> kan det samme for sin gruppe og desuden oprette spilledage, ændre spiltype, invitere og godkende spillere, give roller, lægge Americano på ranglisten og styre bødekassen. Superbrugere kan også give bøder, men kun admin og den bødeansvarlige godkender betalinger.</p>
<p><b>Superadmin</b> opretter grupper og vælger, hvilke centre hver gruppe må bruge. Under Admin → Grupper står gruppens admins øverst på kortet, og medlemmer og roller ligger foldet sammen under <b>Medlemmer og roller</b>. Nederst kan superadmin slette (arkivere) gruppen, så ingen kan bruge den længere; kampe og point gemmes, og gruppen kan hentes tilbage. Superadmin kan også slå <b>Redigeringstilstand</b> til under Admin og så rette og slette spilledage, kampe, bøder, takster, point og forslag direkte, hvor de står.</p>`,
  },
  {
    cat: 'Tilmelding og konto',
    q: 'Kan jeg ændre appens farver?',
    a: `<p>Ja, under <b>Min padel → 🎨 Udseende</b>. Der er mørke farver (fx Pink, Hav, Lilla, Skov, Rubin og Sort og guld) og lyse farver (Lys, Lyserød, Himmelblå, Mint, Sand og Lavendel). Det gælder kun for dig og følger med på alle dine telefoner.</p>`,
  },
  {
    cat: 'Tilmelding og konto',
    q: 'Kan jeg få notifikationer på telefonen?',
    a: `<p>Ja. Tryk på <b>🔔</b> på Spilledage (eller <b>Min padel → Beskeder og notifikationer</b>) og slå <b>Notifikationer på denne enhed</b> til.</p>
<p>Du får fx besked, når du får en plads fra ventelisten. Admins får besked, når nogen vil være med i gruppen, og en popup med Godkend og Afvis, når de åbner appen. Alle beskeder står også under 🔔 i appen.</p>
<p>Bruger du <b>Padelklubben-appen fra App Store eller Google Play</b>, spørger telefonen, om appen må sende notifikationer. Sig ja. Har du sagt nej, kan det ændres under telefonens <b>Indstillinger → Padelklubben → Notifikationer</b>.</p>
<p>Mister telefonen nettet, står der en rød bjælke øverst. Siden opdateres selv, når nettet er tilbage.</p>`,
  },
  {
    cat: 'Tilmelding og konto',
    q: 'Kan jeg slette min profil?',
    a: `<p>Ja, under <b>Min padel → ⚙️ Indstillinger → Slet min profil</b>. Du forsvinder fra grupperne og ranglisten.</p>
<p>Dine kampe og point gemmes. Kommer du igen med samme mail (du logger bare ind) eller samme telefonnummer, får du de samme point, som da du gik. En admin skal godkende dig i gruppen igen.</p>
<p>Admin kan også slette en spiller. En gruppeadmin kan kun slette spillere, der ikke er med i andre grupper; ellers fjerner han dem fra sin egen gruppe.</p>`,
  },
  {
    cat: 'Tilmelding og konto', group: true,
    q: 'Hvordan ser admin, at nogen vil være med i gruppen?',
    a: `<p>Når en spiller har brugt invitationslinket, står der et rødt tal ved <b>Admin</b> i menuen, og øverst på <b>Spilledage</b> kommer kortet <b>✋ Vil gerne være med</b>. Tryk <b>Godkend</b> eller <b>Afvis</b> direkte der. Der sendes ingen mails.</p>`,
  },
  {
    cat: 'Point og rangliste',
    q: 'Hvor kan jeg se mine point og min statistik?',
    a: `<p>Tryk <b>👤 Min padel</b> i bunden. Øverst står dit spillerkort med point, placering, form (de seneste kampe) og stime. Derunder sæsonens tal, dit næste mål, din bedste makker, din nemesis og dine seneste kampe.</p>
<p>Tryk <b>📊 Al statistik og grafer</b> for at se pointkurven, alle makkere og modstandere og sammenligne dig med en anden spiller. Dine indstillinger ligger bag ⚙️ øverst.</p>`,
  },
  {
    cat: 'Tilmelding og konto',
    q: 'Hvor sender jeg et forslag til appen?',
    a: `<p>Under <b>Min padel → 💡 Forslagskasse</b>. Skriv dit forslag og tryk <b>Send</b>. Kun den, der står for appen, kan læse det, og svaret kommer i appen (ikke på mail). Når der er et nyt svar, står der <b>Nyt svar</b> ved Forslagskasse.</p>
<p>Når du har spillet et vist antal kampe, eller i en klub når dit barn har været til et antal træninger (eller du har været med i 3 uger), spørger appen også én gang, om du har et forslag.</p>`,
  },
  {
    cat: 'Tilmelding og konto', group: true,
    q: 'Hvordan inviterer jeg nye spillere til gruppen?',
    a: `<p>Gå til <b>Admin → Spillere</b> og tryk <b>📤 Inviter</b> (eller <b>▦ QR</b>). Linket fører direkte til gruppen. QR-koden på TV-skærmen er også gruppens link. Nye beder om at komme med, og du får en popup med Godkend.</p>`,
  },
  {
    cat: 'Tilmelding og konto',
    q: 'Kan jeg selv oprette en padelgruppe?',
    a: `<p>Ja. Gå til <b>Min padel → ➕ Opret en ny padelgruppe</b>, giv gruppen et navn og vælg, hvor I spiller. Du bliver selv admin. Du kan skrive spillerne ind med det samme, ét navn pr. linje. De behøver ikke appen. Mangler jeres center, så skriv til kontakt@padelklubben.dk.</p>`,
  },
  {
    cat: 'Tilmelding og konto', group: true,
    q: 'Kan vi have gæster med, der ikke har appen?',
    a: `<p>Ja. Skriv navnet i <b>Tilmeld en spiller</b> på spilledagen, og tryk <b>➕ som gæst</b>. Så er gæsten tilmeldt og kommer med på hold. Du kan også tilføje flere på én gang under <b>Admin → Spillere → ➕ Opret → Flere på én gang</b>, eller indsætte en liste og trykke <b>➕ Gæster</b> ved dem, appen ikke kender. Resultaterne taster du eller en anden fra gruppen.</p>`,
  },
  {
    cat: 'Tilmelding og konto', group: true,
    q: 'Kan admin oprette en spiller, der ikke selv har oprettet sig?',
    a: `<p>Ja. Under <b>Admin → Spillere</b> kan gruppens admin trykke <b>Opret spiller</b> og skrive navn, køn og side. Telefonnummer er valgfrit. Spilleren er med i gruppen med det samme, kan tilmeldes spilledage, sættes på hold og få point. Der står "Uden login" ved navnet.</p>
<p>Når spilleren senere selv opretter sig med <b>samme telefonnummer</b>, overtager de profilen med alle kampe, point, grupper og bøder.</p>`,
  },
  {
    cat: 'Tilmelding og konto', group: true,
    q: 'Hvordan skriver jeg en besked til dem, der er tilmeldt?',
    a: `<p>Admin og superbrugere trykker <b>✏️ Skriv en besked til de tilmeldte</b> øverst på spilledagen, fx at banen er booket, koden til døren, eller at alle selv skal have bolde med. Alle tilmeldte (også på ventelisten) får en notifikation, og beskeden kommer op, næste gang de åbner appen.</p>
<p>Spillerne kan give beskeden et 👍. Under beskeden kan admin og den, der skrev den, se, hvem der har set og liket den, og hvem der ikke har set den endnu.</p>
<p>Tager spillerne selv bolde med, så sæt flueben i <b>Pris uden bolde</b>, når du opretter eller retter dagen. Så trækkes boldene fra prisen.</p>`,
  },
  {
    cat: 'Bødekasse',
    q: 'Hvad er bødekassen?',
    a: `<p>Hver gruppe kan have sin egen bødekasse. Gruppens admin bestemmer, om den er slået til (under <b>Admin</b>), og slår de takster til, gruppen bruger, fx for sent fremmøde eller afbud på dagen.</p>
<p>Har gruppen en MobilePay Box, finder admin linket i MobilePay ved at åbne boksen og trykke <b>Del boks</b>. Linket sættes ind under <b>Bøder → Indstillinger</b>.</p>
<p>Når den er slået til, kan alle i gruppen se bøderne under <b>💸 Bøder</b> i menuen. Admin og superbrugere giver bøderne, enten i bødekassen eller med <b>💸 Giv en bøde</b> nederst på spilledagen.</p>
<p>Får du en bøde, får du en notifikation, og den vises næste gang du åbner appen. Er den ikke betalt efter to dage, får du en påmindelse, og derefter højst én om ugen.</p>
<p>Har du en ubetalt bøde, kan du ikke selv melde dig til spilledage i gruppen, før du har betalt og trykket <b>Jeg har betalt</b>. Admin kan slå spærringen fra under <b>Bøder → Indstillinger</b>.</p>`,
  },
  {
    cat: 'Roller og adgang',
    q: 'Hvordan sender vi et nyhedsbrev?',
    a: `<p>Gå til <b>Admin → 📰 Nyhedsbrev</b> og tryk <b>Skriv et nyt nyhedsbrev</b>. Skriv en overskrift (den bliver også emnet på mailen), en indledning og et eller flere afsnit. Hvert afsnit kan få en knap med et link, fx til en tilmelding. Ved siden af (på telefonen nedenunder) ser du, hvordan mailen kommer til at se ud.</p>
<p>Tryk <b>Send en test til mig</b> for at se mailen i din egen indbakke, og <b>Send</b>, når den er klar. Du kan også gemme som kladde og skrive videre senere. Mailen får gruppens eller klubbens farve, og svarer nogen på den, går svaret til den mail, der er sat op under Påmindelser på mail.</p>
<p>Skriver du linjer, der starter med en bindestreg, bliver de til en punktliste i mailen.</p>
<p>Admin kan altid sende nyhedsbreve. Andre kan få lov med fluebenet <b>📰 Nyhedsbrev</b> under <b>Admin → 🔑 Rettigheder</b>.</p>`,
  },
  {
    cat: 'Roller og adgang',
    q: 'Hvordan slår jeg nyhedsbreve fra?',
    a: `<p>Tryk <b>Afmeld her</b> nederst i mailen, eller gå til <b>Min padel → ⚙️ → 🔔 Notifikationer og mails</b> og slå nyhedsbreve fra for gruppen eller klubben. Du får stadig påmindelser og beskeder om dine spilledage og træninger.</p>`,
  },
  {
    cat: 'Roller og adgang',
    q: 'Kan påmindelser også komme på mail?',
    a: `<p>Ja. Under <b>Admin → ⚙️ Indstillinger → ✉️ Påmindelser på mail</b> kan gruppens admin slå det til. Så får alle, der ikke har svaret <b>Kommer</b> eller <b>Afbud</b> til en træning, også påmindelsen på mail, uanset om de har notifikationer slået til. Dem, der har svaret, får ingen mail. Mailen kommer 3 dage før træningen (falder det i weekenden, kommer den om fredagen) og igen dagen før.</p>
<p>I en spillegruppe som Fredagspadel får dem, der ikke er tilmeldt næste spilledag, en mail 4 dage før (mandag for en fredag), 2 dage før og dagen før, med hvor mange spillere der mangler. Er dagen fuld, kommer der ingen mail.</p>
<p>Mailen kommer fra appen med gruppens navn som afsender, og svarer nogen på mailen, går svaret til den mail, admin har skrevet.</p>`,
  },
  {
    cat: 'Tilmelding og konto',
    q: 'Kan jeg bruge appen på computeren?',
    a: `<p>Ja. Åbn <b>padelklubben.dk</b> i din browser og log ind som på telefonen. På en stor skærm ligger menuen i venstre side, og siderne bruger hele bredden: spilledage og træninger i flere kolonner, dagsplanen med pris og tilmeldte ved siden af, og admin i to spalter.</p>`,
  },
  {
    cat: 'Bødekasse',
    q: 'Får jeg automatisk en bøde, hvis jeg melder fra?',
    a: `<p>Ja, hvis gruppen har en takst, der er sat til <b>automatisk</b>. Som standard koster det <b>Afbud efter tilmelding</b>, når du melder fra, og <b>Afbud på dagen</b>, hvis du melder fra samme dag. Appen skriver beløbet, før du bekræfter afmeldingen.</p>
<p>Det gælder alle tilmeldte, også selvom banen ikke er fyldt op endnu. Der kommer kun ingen bøde, hvis alle dagens baner er fyldt, og du står på ventelisten, eller hvis du melder fra inden for 15 minutter efter, du meldte dig til (fx hvis du trykkede forkert). Admin kan altid annullere en bøde.</p>`,
  },
  {
    cat: 'Bødekasse',
    q: 'Hvordan betaler jeg en bøde?',
    a: `<p>Under <b>Bøder</b> kan du se <b>Dit udestående</b>. Har admin lagt et link til gruppens <b>MobilePay Box</b> ind, trykker du <b>Betal i MobilePay Box</b>, så åbner boksen, og du skriver beløbet. Har admin i stedet skrevet et mobilnummer, så tryk <b>📱 MobilePay</b> (nummeret kopieres), send beløbet, og tryk derefter <b>Jeg har betalt</b>. Så står bøderne som <b>Afventer</b>, til en admin har set pengene.</p>
<p>Betalinger godkendes af gruppens admin eller af den <b>bødeansvarlige</b>, som admin kan vælge under Bøder → Indstillinger. Superbrugere kan give bøder, men ikke godkende betalinger. En admins egen bøde skal godkendes af en anden admin eller af den bødeansvarlige. Er der ingen andre, kan admin godkende den selv.</p>`,
  },
  {
    cat: 'Bødekasse',
    q: 'Kan en bøde fjernes igen?',
    a: `<p>Ja. Admin og den bødeansvarlige kan annullere en bøde, der er givet ved en fejl. Har nogen trykket "Jeg har betalt" uden at betale, eller er en bøde markeret som betalt ved en fejl, kan den sættes tilbage til ubetalt med <b>Fortryd betalt</b>.</p>
<p>Bøder har intet med dine point på ranglisten at gøre.</p>`,
  },

  // ---------- Padelregler (efter FIP's officielle regler, skrevet kort) ----------
  {
    cat: 'Padelregler',
    q: 'Hvordan skal man serve?',
    a: `<ul><li>Stå med fødderne bag servelinjen i din egen halvdel af banen (mellem midterlinjen og sidevæggen). Du må ikke træde på linjerne</li>
<li>Lad bolden hoppe én gang på jorden i dit servefelt, og slå den, mens den er i <b>hoftehøjde eller lavere</b></li>
<li>Mindst én fod skal røre jorden, når du rammer bolden</li>
<li>Server <b>diagonalt</b> over nettet. Første bold i et parti serveres fra højre side</li>
<li>Du har to forsøg. Fejler begge, mister I bolden</li></ul>`,
  },
  {
    cat: 'Padelregler',
    q: 'Må man løbe eller hoppe, når man server?',
    a: `<p>Nej. Du skal stå bag servelinjen og blive der, indtil du har ramt bolden, og mindst én fod skal røre jorden i slaget. Du må altså hverken tage tilløb, hoppe eller træde ind over linjen.</p>`,
  },
  {
    cat: 'Padelregler',
    q: 'Hvornår er en serv fejl?',
    a: `<ul><li>Bolden lander uden for modstanderens servefelt (rammer den linjen, er den god)</li>
<li>Bolden lander i feltet, men rammer så <b>hegnet/metalnettet</b>, før den hopper anden gang</li>
<li>Du slår over hoftehøjde, træder på linjen eller rammer slet ikke bolden</li>
<li>Bolden rammer dig selv eller din makker</li></ul>
<p>Rammer bolden <b>glasset</b> efter at have landet i feltet, er serven god.</p>`,
  },
  {
    cat: 'Padelregler',
    q: 'Serven rammer nettet. Hvad nu?',
    a: `<p>Rammer serven nettet og lander i det rigtige felt (uden at ramme hegnet bagefter), er det en <b>net‑bold</b>, og serven tages om. Det gælder også, hvis den rammer en modspiller efter nettet. En net‑bold tæller ikke som et forsøg.</p>`,
  },
  {
    cat: 'Padelregler',
    q: 'Må man tage serven på flugt?',
    a: `<p>Nej. Modtageren skal lade serven hoppe i sit felt og slå den, før den hopper anden gang. Rammer serven modtageren eller battet, før den hopper, vinder serveholdet bolden.</p>`,
  },
  {
    cat: 'Padelregler',
    q: 'Var bolden ude eller inde?',
    a: `<p>I padel er der stort set kun linjer ved serven. Under en bold gælder:</p>
<ul><li>Dit slag skal <b>hoppe på jorden i modstandernes halvdel</b>, før det rammer deres glas eller hegn. Rammer det glasset eller hegnet direkte, er bolden ude, og I taber den</li>
<li>Når bolden har hoppet på deres side, må den gerne ramme glas og hegn bagefter. Så er det et godt slag</li>
<li>Går bolden ud over glasset eller ud af banen efter at have hoppet på jeres side, mister I bolden</li>
<li>Lander bolden præcis i hjørnet mellem gulv og glas, er den god</li></ul>
<p><b>God skik</b> (ikke en officiel regel): uden dommer afgør hvert par de bolde, der lander på deres egen side. Er I i tvivl, så tag bolden om.</p>`,
  },
  {
    cat: 'Padelregler',
    q: 'Må man røre nettet?',
    a: `<p>Nej. Rører du eller dit bat nettet, stolperne eller modstandernes banehalvdel, mens bolden er i spil, taber I bolden. Det gælder også tøj og ting, du har på. Du må heller ikke hoppe over nettet.</p>`,
  },
  {
    cat: 'Padelregler',
    q: 'Må man slå bolden, før den er kommet over nettet?',
    a: `<p>Nej. Du må gerne tage bolden på flugt (før den hopper), men først når den er kommet over nettet til din side. Rækker du ind over nettet og slår den på modstandernes side, taber I bolden.</p>`,
  },
  {
    cat: 'Padelregler',
    q: 'Hvad med glasset og hegnet på min egen side?',
    a: `<ul><li>Når bolden har hoppet på din side, må du gerne lade den ramme dit glas eller hegn og spille den bagefter, så længe den ikke hopper på gulvet igen</li>
<li>Du må også slå bolden ind i dit <b>eget glas</b>, så den derfra går over nettet. Den skal så hoppe i modstandernes halvdel som normalt</li>
<li>Rammer dit slag dit eget <b>hegn</b> (metalnettet) på vej over, taber I bolden</li></ul>`,
  },
  {
    cat: 'Padelregler',
    q: 'Bolden rammer en spiller. Hvem får bolden?',
    a: `<ul><li>Rammer modstandernes slag dig eller din makker (andet end battet), taber I bolden, også selvom du stod uden for banen</li>
<li>Rammer dit eget slag dig selv eller din makker, taber I bolden</li>
<li>Rammer dit slag en modspiller, vinder I bolden</li></ul>`,
  },
  {
    cat: 'Padelregler',
    q: 'Hvornår taber man bolden? (oversigt)',
    a: `<ul><li>Bolden hopper to gange på jeres side</li><li>Dit slag rammer modstandernes glas eller hegn uden at hoppe først</li>
<li>Dit slag rammer nettet og bliver på jeres side</li><li>Du rører nettet eller modstandernes banehalvdel</li>
<li>Du slår bolden to gange, eller både du og din makker rammer den</li><li>Bolden rammer dig eller din makker</li>
<li>Du kaster battet efter bolden eller taber den</li></ul>`,
  },
  {
    cat: 'Padelregler',
    q: 'Må man spille bolden uden for banen?',
    a: `<p>Kun på baner, hvor der er sikkerhedszone udenfor, og centret tillader det. Så må du løbe ud gennem døren og slå bolden tilbage, så længe den ikke har hoppet to gange eller ramt noget uden for banen. Er det ikke tilladt i jeres center, er bolden død, når den forlader banen.</p>`,
  },
  {
    cat: 'Padelregler',
    q: 'Bolden hopper tilbage over nettet (backspin). Må modstanderen tage den?',
    a: `<p>Ja. Hopper bolden i modstandernes halvdel og ruller eller hopper tilbage til jeres side, må de gerne slå den, men de må ikke røre nettet eller jeres banehalvdel. Når du har slået et godt slag, der går tilbage over nettet, har du vundet bolden, hvis de ikke når den.</p>`,
  },
  {
    cat: 'Padelregler',
    q: 'Hvordan tæller man point, parti og sæt?',
    a: `<ul><li><b>Point:</b> 15, 30, 40, parti. Ved 40‑40 (lige) skal man vinde to bolde i træk</li>
<li><b>Gyldent point:</b> mange spiller i stedet én afgørende bold ved 40‑40. Modtagerne vælger, hvem af dem der tager serven</li>
<li><b>Sæt:</b> først til 6 partier med 2 i forskel. Ved 5‑5 spilles til 7‑5, ved 6‑6 en tiebreak</li>
<li><b>Kamp:</b> bedst af tre sæt</li></ul>`,
  },
  {
    cat: 'Padelregler',
    q: 'Hvordan spiller man tiebreak?',
    a: `<ul><li>Man tæller 1, 2, 3 … og først til 7 med 2 i forskel vinder sættet 7‑6</li>
<li>Den, der står for tur, server én bold fra højre. Derefter server modstanderne to bolde (første fra venstre), og så skiftes man med to serv hver</li>
<li>Man skifter side for hver 6 point</li></ul>`,
  },
  {
    cat: 'Padelregler',
    q: 'Hvornår skifter man side?',
    a: `<p>Efter 1. parti, 3. parti og derefter efter hvert ulige parti (5., 7. …). I en tiebreak skifter man for hver 6 point.</p>`,
  },
  {
    cat: 'Padelregler',
    q: 'Hvornår tager man bolden om?',
    a: `<ul><li>Bolden går i stykker under spillet</li><li>En bold eller ting fra en anden bane ruller ind og forstyrrer</li>
<li>Noget uventet afbryder spillet, som ikke skyldes spillerne</li><li>Serven var en net‑bold</li></ul>
<p>Sig det med det samme. Spiller I videre, er retten til at tage bolden om væk.</p>`,
  },
  {
    cat: 'Padelregler',
    q: 'Hvor kommer reglerne fra?',
    a: `<p>Svarene bygger på det internationale padelforbund FIP's officielle regler, skrevet kort og i vores egne ord. Er I i tvivl om noget særligt, så tjek <a class="link" href="https://www.padelfip.com/wp-content/uploads/2025/12/FIP_Rules-of-Padel.pdf" target="_blank" rel="noopener">FIP's regler (PDF)</a>. Spørgsmål om at spille uden for banen afhænger også af jeres center.</p>`,
  },
  {
    cat: 'Juniorklub', club: true,
    q: 'Hvad er en juniorklub i appen?',
    a: `<p>En juniorklub (fx Gribskov Padelklub Junior) er en særlig slags gruppe til børn og unge. I stedet for spilledage og rangliste har den <b>Træning</b>, <b>Opslag</b> fra trænerne, indmeldelse af børn og kontingent.</p>
<p>Forældre og juniorer kommer ikke på voksnes rangliste.</p>`,
  },
  {
    cat: 'Juniorklub', club: true,
    q: 'Hvordan melder jeg mit barn ind?',
    a: `<p>Åbn klubbens invitationslink (eller scan QR-koden fra træneren), opret dig som forælder, og udfyld barnets navn og fødselsår. Har du flere børn, trykker du <b>Tilføj et barn mere</b>.</p>
<p>En træner godkender indmeldelsen og sætter barnet på et hold. Du får besked i appen. Senere kan du melde flere børn ind under <b>Min padel → Mine børn</b>.</p>
<p>Man kan kun melde et barn ind i en klub via klubbens eget link, eller når man selv er med i klubben. Har du ikke linket, så spørg klubben eller træneren.</p>`,
  },
  {
    cat: 'Juniorklub', club: true,
    q: 'Kan voksne også melde sig ind i en klub?',
    a: `<p>Ja, hvis klubben også er for voksne. Åbn klubbens link, opret dig, og vælg <b>Mig selv</b> på indmeldelsen. Navnet tages fra din profil, og du udfylder fødselsdato, køn, billeder og evt. hvad trænerne skal vide. I en klub for både børn og voksne kan du også vælge <b>Et barn</b> og melde dine børn ind samme sted.</p>
<p>En træner godkender dig og sætter dig på et hold. Bagefter svarer du selv <b>✓ Kommer</b> eller <b>Afbud</b> under Træning, ligesom forældre gør for deres børn. Dine oplysninger retter du under <b>Min padel → Mit medlemskab</b>.</p>
<p>Klubbens admin vælger under <b>Admin → ⚙️ Indstillinger → Klubbens indstillinger</b>, om klubben er for børn, voksne eller begge dele.</p>`,
  },
  {
    cat: 'Juniorklub', club: true,
    q: 'Hvordan melder jeg mit barn til eller fra træning?',
    a: `<p>Under <b>Træning</b> står de næste træninger. Ingen er meldt til automatisk: tryk <b>✓ Kommer</b> eller <b>Afbud</b> ud for barnet ved hver træning. Har du ikke svaret, står der <b>Ikke svaret</b>, og træneren kan se det. Du kan altid skifte dit svar.</p>
<p>Har du ikke svaret på den næste træning, spørger appen, når du åbner den: <b>Kommer Frederik?</b> Tryk Kommer eller Afbud direkte i beskeden. Den spørger kun om dine egne børn og kun om den næste træning.</p>
<p>Aflyser træneren en træning, står den som aflyst, og du får en notifikation.</p>`,
  },
  {
    cat: 'Juniorklub', club: true,
    q: 'Kan mit barn få sit eget login? Og den anden forælder eller bedsteforældre?',
    a: `<p>Ja. Under <b>Min padel → Mine børn</b> trykker du på barnet:</p>
<ul><li><b>📱 Eget login</b> viser en QR-kode, som barnet scanner med sin telefon. Barnet trykker <b>Kom i gang</b> og er logget ind. Der skal ikke bruges e-mail eller adgangskode. Koden står også som tekst, så den kan skrives ind under <b>Barn uden e-mail? Log ind med din kode</b> (fx når appen er lagt på hjemmeskærmen på en iPhone). Barnet kan se sin kode under Min padel → ⚙️ Indstillinger. Trykker du <b>Nyt login</b>, laves en ny kode, og den gamle holder op med at virke. Børn kan ikke selv melde andre ind.</li>
<li><b>👪 Familie</b> sender et link til den anden forælder, bedsteforældre eller andre, der henter og bringer. De får samme adgang som dig: de kan se træninger, give afbud og får påmindelser. Linket virker én gang, så tryk igen for hver person.</li></ul>
<p>Under barnet kan du se, hvem der har adgang, og fjerne en person med ✕. Er forældrene skilt, kan begge forældre have adgang, så den, der har barnet, selv kan give afbud. Under <b>🔔 Påmindelser</b> ved barnet kan hver forælder vælge kun at få påmindelser i <b>lige uger</b>, <b>ulige uger</b> eller på <b>bestemte dage</b> (fx 7/7, 9/5 eller weekender). Man kan stadig altid se træningerne og give afbud. Har ingen i familien valgt en dag, får alle påmindelsen.</p>`,
  },
  {
    cat: 'Juniorklub', club: true,
    q: 'Hvordan betaler jeg kontingent?',
    a: `<p>Når klubben har sat kontingent op, står det øverst under <b>Træning</b>. Tryk <b>💳 MobilePay</b> for at betale til klubbens MobilePay Box, eller <b>Har betalt</b> hvis du har betalt på anden måde. Har klubben skrevet et <b>kontonummer</b>, står det også der: overfør beløbet, skriv barnets navn i beskeden, og tryk <b>Har betalt</b>. Kassereren hakker betalingen af under Kontingent, når pengene er kommet.</p>
<p>Klubbens admin skriver kontonummeret under <b>Admin → ⚙️ Indstillinger → Klubbens indstillinger</b>.</p>`,
  },
  {
    cat: 'Juniorklub', club: true,
    q: 'Hvordan skriver træneren en beskrivelse af holdet og en velkomst?',
    a: `<p><b>Beskrivelse af holdet:</b> Under <b>Admin → Hold og tider</b> trykker træneren på holdet og skriver i feltet <b>Beskrivelse</b>, fx hvilken alder og hvilket niveau holdet er for. Forældre og spillere ser beskrivelsen med holdets tider, når de melder ind, og når de ønsker et andet hold.</p>
<p><b>Velkomstbesked:</b> Klubbens trænere og admin skriver den øverst under <b>Admin → Hold og tider → 👋 Velkomstbesked</b>. Den står øverst på indmeldelsen og vises for nye medlemmer under Træning, til de lukker den.</p>`,
  },
  {
    cat: 'Juniorklub', club: true,
    q: 'Kan træneren minde forældrene om at svare?',
    a: `<p>Ja. Under <b>Træning</b> trykker træneren på en træning og vælger under <b>🔔 Send påmindelse</b>:</p>
<ul><li><b>Ikke svaret</b>: forældrene til børn, der hverken har svaret Kommer eller Afbud, får en notifikation og bliver bedt om at svare.</li>
<li><b>Alle</b>: alle, der ikke har meldt afbud, får en påmindelse om træningen.</li></ul>
<p>Appen sender også selv en påmindelse dagen før, hvis klubben har slået det til.</p>`,
  },
  {
    cat: 'Juniorklub', club: true,
    q: 'Kan jeg ønske et bestemt hold?',
    a: `<p>Ja. Ved indmeldelsen kan du vælge <b>Ønsket hold</b>. Holdene står med dag og tidspunkt, så du kan vælge det, der passer bedst. Træneren ser ønsket og bestemmer.</p>
<p>Er barnet allerede på et hold, kan du under <b>Min padel → Mine børn</b> trykke på barnet og vælge <b>Ønsk et andet hold</b>. Trænerne får besked og kan flytte barnet eller afvise ønsket. Ønsket forsvinder, når barnet er flyttet.</p>`,
  },
  {
    cat: 'Juniorklub', club: true,
    q: 'Jeg er træner. Hvad kan jeg?',
    a: `<p>Klubbens admin gør dig til <b>Træner</b> og sætter dig på dine hold under Admin → Hold og tider. Som træner kan du på dine egne hold:</p>
<ul><li>godkende nye børn og sætte dem på hold (Admin → Børn)</li>
<li>oprette nye hold og rette træningstider (Admin → Hold og tider). Opretter du et hold, bliver du selv træner på det</li>
<li>se hvem der kommer, krydse fremmøde af og aflyse en træning (Træning)</li>
<li>skrive opslag til hele klubben eller dine hold (Opslag)</li></ul>
<p>🚫📷 betyder, at barnet ikke må være på billeder, og ⚠️ at forældrene har skrevet noget, som er godt at vide om barnet (tryk på barnet for at læse det).</p>`,
  },
  {
    cat: 'Juniorklub', club: true,
    q: 'Hvem gør hvad i klubben?',
    a: `<ul><li><b>Admin</b> styrer klubbens indstillinger, kontingent, hold, trænere og kasserer og ser alle børn.</li>
<li><b>Træner</b> styrer sine egne hold.</li>
<li><b>Kasserer</b> ser og bekræfter kontingent, sender påmindelser og henter en liste til regnskabet (Admin → Kontingent). Der er også et overblik med beløb, lagkage, pr. hold og indbetalinger over tid.</li>
<li><b>Forældre</b> ser kun deres egne børn, giver afbud og retter barnets oplysninger under Min padel → Mine børn.</li></ul>
<p>Admin registrerer også, hvornår der er indhentet børneattest på trænerne (Admin → ⚙️ Indstillinger → Bestyrelse og børneattest). Læs mere om, hvad der gemmes, under Min padel → ⚙️ Indstillinger → Privatliv.</p>`,
  },
  {
    cat: 'Juniorklub', club: true,
    q: 'Kan jeg få træningerne i min kalender?',
    a: `<p>Ja. Tryk <b>📅 Få træningerne i din kalender</b> nederst under Træning (eller <b>📅 Padel i min kalender</b> under Min padel). Vælg iPhone/Outlook eller Google Kalender. Så kommer træningerne i telefonens kalender og opdateres selv, hvis en tid ændres eller en træning aflyses. Spilledage, du er tilmeldt, kommer med i samme kalender.</p>
<p>Linket er personligt. Har du delt det ved en fejl, kan du lave et nyt samme sted.</p>`,
  },
  {
    cat: 'Juniorklub', club: true,
    q: 'Får jeg en påmindelse før træning? Og hvad er afbudsfristen?',
    a: `<p>Hvis klubben har slået det til, får du en notifikation om eftermiddagen dagen før træning. Har du ikke svaret, får du også en påmindelse 3 dage før (falder det i weekenden, om fredagen), og du bliver bedt om at trykke Kommer eller Afbud. Har klubben slået mail til, kommer de påmindelser også på mail. Har du givet afbud, får du ingen påmindelse.</p>
<p>Klubben kan sætte en <b>afbudsfrist</b>, fx 2 timer før. Du kan stadig give afbud efter fristen, men så får holdets trænere besked, og du kan skrive en kort grund.</p>`,
  },
  {
    cat: 'Juniorklub', club: true,
    q: 'Hvor ser jeg fremmøde?',
    a: `<p>Trænere ser under <b>Admin → Fremmøde</b>, hvor ofte hvert barn er kommet de sidste 4, 8 eller 16 uger. Vælg <b>Alle hold</b> for at se hele klubben samlet eller ét hold ad gangen. Der er lagkager over mødt, afbud og udeblevet, en graf uge for uge og en bjælke pr. hold (tryk på et hold for at se det alene). Det tæller de træninger, hvor fremmødet er krydset af under Træning. Børn med lavt fremmøde står øverst.</p>`,
  },
  {
    cat: 'Juniorklub', club: true,
    q: 'Hvordan virker arrangementer og forældrehjælp?',
    a: `<p>Trænerne kan oprette arrangementer, fx stævner, klubmesterskab eller sommerafslutning, med <b>➕ Arrangement</b> under Træning. De står mellem træningerne med 📅.</p>
<ul><li>Tryk <b>Tilmeld</b> ud for dit barn. Er der maks. antal, står der "Fuldt", når pladserne er brugt.</li>
<li>Koster det noget, kan du betale med MobilePay eller trykke "Har betalt". Træneren bekræfter.</li>
<li>Under <b>🙋 Forældrehjælp</b> kan du melde dig til fx kørsel eller kage. Alle kan se, hvem der hjælper.</li></ul>`,
  },
  {
    cat: 'Juniorklub', club: true,
    q: 'Hvordan melder jeg, at jeg tager kage med til træning?',
    a: `<p>Nederst på hver træning under <b>Træning</b> står <b>🍰 Kage</b>. Tryk <b>Jeg tager kage med</b>, så kan de andre forældre og trænerne se det, og I undgår at få fem kager eller ingen. Har en anden allerede meldt sig, står der, hvem det er. Tryk på knappen igen, hvis du fortryder.</p>`,
  },
  {
    cat: 'Juniorklub', club: true,
    q: 'Hvad er venteliste og prøvetræning?',
    a: `<p>Admin kan sætte <b>maks. antal børn</b> på et hold. Er holdet fuldt, kan træneren sætte et nyt barn på <b>venteliste</b>. Forældrene får besked, og trænerne får besked, når der bliver plads.</p>
<p>Ved indmeldelse kan man krydse af, at barnet gerne vil <b>prøve 1-2 træninger</b> først. Træneren kan så give barnet prøvetræning. Barnet er med til træning og betaler ikke kontingent, indtil træneren melder det ind som medlem.</p>`,
  },
  {
    cat: 'Juniorklub', club: true,
    q: 'Kan vi selv invitere resten af bestyrelsen?',
    a: `<p>Ja. Gå til <b>Admin → ⚙️ Indstillinger → Bestyrelse og børneattest</b> og tryk <b>✉️ Invitér med mail</b>. Skriv navn og mail, og vælg posten.</p>
<p>Er personen allerede i appen, kommer de med i klubben med det samme. Ellers får de en mail med klubbens link, og når de opretter sig med samme mail, kommer de automatisk med med den rigtige post. Indtil da står de under <b>Venter på at oprette sig</b>, hvor invitationen også kan annulleres.</p>`,
  },
  {
    cat: 'Juniorklub', club: true,
    q: 'Hvordan sætter formanden bestyrelse og rettigheder op?',
    a: `<p><b>Bestyrelsen</b>: Klubbens admin (typisk formanden) går til <b>Admin → ⚙️ Indstillinger → Bestyrelse og børneattest</b> og vælger en eller flere poster: formand, næstformand, kasserer, sekretær, bestyrelsesmedlem, suppleant, revisor eller udvikler af appen. En træner kan også sidde i bestyrelsen. Kasserer og revisor får automatisk adgang til kontingent. Vælger man <b>Formand</b>, bliver personen klubbens admin.</p>
<p><b>Rettigheder</b>: Under <b>Admin → 🔑 Rettigheder</b> sætter man flueben ved, hvad hver person må:</p>
<ul><li>🗓 <b>Træninger</b>: se alle hold, tilmeldinger og afbud og krydse fremmøde af. Man kan ikke rette hold og tider eller aflyse.</li>
<li>🧒 <b>Medlemmer</b>: godkende nye og sætte dem på hold.</li>
<li>💳 <b>Kontingent</b>: se og registrere, hvem der har betalt.</li>
<li>📣 <b>Opslag</b>: skrive opslag til hele klubben.</li>
<li>🎉 <b>Arrangementer</b>: oprette og styre arrangementer.</li>
<li>📰 <b>Nyhedsbrev</b>: skrive og sende nyhedsbreve på mail til klubben.</li></ul>
<p>Det gemmes med det samme. Admin har altid alle rettigheder, og trænere styrer deres egne hold. Alle i klubben kan se bestyrelse og trænere med telefonnummer under <b>Opslag → Bestyrelse og trænere</b>.</p>`,
  },
  {
    cat: 'Juniorklub', club: true,
    q: 'Hvordan skriver jeg til trænerne eller bestyrelsen?',
    a: `<p>Gå til <b>Min padel → Skriv til klubben</b> (eller tryk <b>✉️ Skriv til trænerne</b> på Træning). Vælg om beskeden er til <b>trænerne</b>, <b>bestyrelsen</b>, <b>kassereren</b> eller <b>klubbens admin</b>, og hvilket barn det drejer sig om.</p>
<p>Svarene kommer samme sted, og du får en notifikation. Barnets anden forælder kan også læse med.</p>`,
  },
  {
    cat: 'Juniorklub', club: true,
    q: 'Hvorfor får jeg en besked om nye børn, når jeg åbner appen?',
    a: `<p>Er du træner, viser appen en lille besked, når du åbner den, hvis der er <b>nye børn, der venter på godkendelse</b>, eller <b>optagne børn, der mangler et hold</b>. Tryk <b>Tag stilling nu</b>, så kommer du direkte til Admin → Børn. Trykker du <b>Senere</b>, kommer beskeden igen næste gang, du åbner appen, indtil det er klaret. Admin får ikke beskeden, men ser tallet ved Admin i menuen.</p>`,
  },
  {
    cat: 'Juniorklub', club: true,
    q: 'Kan jeg oprette træninger med tale?',
    a: `<p>Ja. Under <b>Admin → Hold og tider</b> står <b>🎤 Ny træning med tale</b>. Tryk <b>Sig det</b> og sig fx <i>"Begyndere tirsdag fra 16 til 17.30 de næste 6 uger"</i>, eller skriv det i feltet og tryk <b>Udfyld</b>.</p>
<p>Appen udfylder hold, dag, tid, sted og datoer. Tjek det, og tryk <b>Opret træning</b>. Siger du et hold, der ikke findes, bliver det oprettet. Uden antal uger eller slutdato gentages træningen hver uge.</p>`,
  },
  {
    cat: 'Juniorklub', club: true,
    q: 'Hvordan kommer en ny træner eller et bestyrelsesmedlem med i klubben?',
    a: `<p>Send klubbens invitationslink (Admin → Medlemmer → Inviter). Både admin og trænere kan finde linket og QR-koden dér. Personen opretter sig og trykker <b>🙋 Bed om adgang</b> nederst på siden, hvor man ellers melder et barn ind.</p>
<p>Klubbens admin får en besked og godkender under <b>Admin → Medlemmer → Venter på godkendelse</b>, enten som <b>Træner</b> eller <b>Medlem</b>. En post i bestyrelsen vælges bagefter under Admin → ⚙️ Indstillinger → Bestyrelse og børneattest, og hvad personen må, under Admin → 🔑 Rettigheder.</p>`,
  },
  {
    cat: 'Juniorklub', club: true,
    q: 'Kan jeg se, hvem der har oprettet en træning eller et arrangement?',
    a: `<p>Ja, hvis du er klubbens admin. Under <b>Admin → Hold og tider</b> og på trænerens kort under Træning står der <b>Oprettet af</b> ved hver træningstid. Det samme står i arrangementerne. Er en træning aflyst, står der også, hvem der aflyste den.</p>
<p>Træningstider, der blev oprettet før denne funktion kom, viser ikke, hvem der har oprettet dem.</p>`,
  },
  {
    cat: 'Juniorklub', club: true,
    q: 'Kan en træner skrive privat til mit barn?',
    a: `<p>Nej. Et barn er aldrig alene i en samtale med en voksen i appen:</p>
<ul><li>Skriver barnet selv (med eget login), er barnets forældre automatisk med i samtalen.</li>
<li>Skriver en træner om et barn, går beskeden til forældrene. Har barnet eget login, kan barnet læse med, men kun sammen med forældrene.</li></ul>
<p>Det sikres i selve databasen, så det kan ikke slås fra.</p>`,
  },
  {
    cat: 'Juniorklub', club: true,
    q: 'Hvordan svarer jeg som træner eller bestyrelse på beskeder?',
    a: `<p>Beskeder til dig står under <b>Min padel → Samtaler med medlemmer</b>, og du får en notifikation. Trænere får kun beskeder om børn på deres egne hold.</p>
<p>Når sagen er klaret, kan du trykke <b>✓ Løst</b>. Skriver nogen igen, åbner samtalen igen. Under <b>Admin → Børn</b> kan du også trykke <b>✉️ Skriv til forældrene</b> ud for et barn.</p>`,
  },
  {
    cat: 'Roller og adgang',
    q: 'Der står, at min e-mail allerede er brugt. Hvad gør jeg?',
    a: `<p>Så har du allerede en konto i appen med den e-mail. Tryk <b>Log ind</b> og brug den adgangskode, du har i forvejen. Bagefter udfylder du din profil her i appen.</p>
<p>Kan du ikke huske adgangskoden, så skriv din e-mail og tryk <b>Glemt adgangskode?</b>, så får du en mail med et link.</p>`,
  },
  {
    cat: 'Roller og adgang', group: true,
    q: 'Hvordan skriver jeg til gruppens admin?',
    a: `<p>Gå til <b>Min padel → Skriv til admin</b>, og skriv din besked. Alle gruppens admins kan se den og svare. Svaret kommer samme sted, og du får en notifikation.</p>
<p>Beskederne kan kun læses af dem, der er med i samtalen.</p>`,
  },
  {
    cat: 'Roller og adgang',
    q: 'Jeg har oprettet mig, men står ikke i nogen gruppe. Hvad gør jeg?',
    a: `<p>Tryk på invitationslinket igen, mens du er logget ind. Så kommer du med i gruppen (eller kan melde dit barn ind i klubben). I en spillegruppe skal en admin måske godkende dig først.</p>
<p>Har du ikke linket, så bed gruppens admin eller klubbens træner om det.</p>`,
  },
  {
    cat: 'Roller og adgang',
    q: 'Kan jeg sende et billede i en samtale?',
    a: `<p>Ja. Tryk <b>📷 Billede</b> under beskeden eller svaret, og vælg et billede eller tag et med kameraet. Du kan skrive tekst til, eller bare sende billedet alene. Tryk på et billede i samtalen for at se det stort.</p>
<p>Billederne gøres mindre, før de sendes, og kan kun ses af dem, der er med i samtalen.</p>`,
  },
  {
    cat: 'Tilmelding og konto',
    q: 'Hvad kommer der i appen?',
    a: `<p>Se under <b>Min padel → Nyt og på vej</b>. Der står, hvad der er bygget, hvad vi arbejder på lige nu, og hvad der er på tegnebrættet. Tryk 👍 ved det, du gerne vil have.</p>
<p>Listen kan også ses uden login på <a href="/nyt" target="_blank" rel="noopener">padelklubben.dk/nyt</a>. Har du en idé, så skriv den i <a href="#/forslag">Forslagskassen</a>.</p>`,
  },
  {
    cat: 'Roller og adgang',
    q: 'Kan jeg tilmelde mange spillere på én gang?',
    a: `<p>Ja. Åbn spilledagen og tryk <b>📋 Indsæt en liste</b> under de tilmeldte. Sæt én spiller ind pr. linje: navn, mail eller telefonnummer, fx kopieret fra MATCHi, Excel eller en besked.</p>
<p>Alle, appen kender, bliver tilmeldt med det samme og kommer med i gruppen. Dem, appen ikke kender, får du en liste over, så du kan sende dem invitationslinket.</p>`,
  },
  {
    cat: 'Roller og adgang',
    q: 'Kan jeg give nogen lov til mere uden at gøre dem til admin?',
    a: `<p>Ja. Gå til <b>Admin → 🔑 Rettigheder</b>, find personen og sæt flueben ved det, de må. Det gemmes med det samme, og <b>Ingen</b> fjerner det hele igen.</p>
<p>I en spillegruppe kan du give:</p>
<ul><li>▶️ <b>Køre spilledagen</b>: starte runder, rette hold, til- og afmelde andre og godkende resultater (det samme som en superbruger).</li>
<li>📅 <b>Spilledage</b>: oprette og rette spilledage.</li>
<li>👥 <b>Spillere</b>: godkende nye spillere og rette deres oplysninger (men ikke ændre roller).</li>
<li>💸 <b>Bødekasse</b>: godkende bøder og betalinger.</li>
<li>📰 <b>Nyhedsbrev</b>: skrive og sende nyhedsbreve på mail til gruppen.</li></ul>
<p>I en klub kan du give Træninger, Medlemmer, Kontingent, Opslag, Arrangementer og Nyhedsbrev. Admin må altid alt.</p>`,
  },
  {
    cat: 'Roller og adgang',
    q: 'Kan jeg se appen som almindelig bruger, selvom jeg er admin?',
    a: `<p>Ja. Under <b>Min padel → ⚙️ Indstillinger → Visning</b> kan du vælge <b>Bruger</b>, så ser du appen som en almindelig spiller. Superadmin kan også vælge <b>Mine roller</b>, så ser man kun de grupper og klubber, man selv er med i, med den rolle man har dér.</p>
<p>Så længe du ikke ser appen med alle dine rettigheder, står der en bjælke øverst med en knap, som skifter tilbage.</p>`,
  },
];
