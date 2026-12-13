// Svarssidor på svenska. Varje sida svarar på en fråga som folk faktiskt söker på.
// Bygg med: node scripts/bygg-guider.mjs
// Håll texten saklig och uppdatera ”granskad” när innehållet har kontrollerats.

export const granskad = '2026-12-13';

export const guider = [
  {
    slug: 'avslag-migrationsverket',
    en: 'refused-by-migrationsverket',
    title: 'Fått avslag från Migrationsverket – vad gör du nu?',
    kort: 'Fått avslag?',
    desc: 'Fått avslag på uppehållstillstånd eller medborgarskap? Så läser du beslutet, räknar fristen och väljer mellan att överklaga och att söka igen. Av en tidigare beslutsfattare på Migrationsverket.',
    lead: 'Ett avslag känns slutgiltigt, men det är det sällan. Beslutet talar om vad myndigheten ansåg saknades, och det är just det du kan bemöta. Så här gör du de första dagarna.',
    body: `
<h2>1. Ta reda på när fristen går ut</h2>
<p>Ett överklagande ska i regel ha <b>kommit in inom tre veckor</b> från den dag du fick del av beslutet. Det är inte datumet på beslutet som räknas, utan när du fick det. Fick du beslutet med post genom så kallad förenklad delgivning anses du ha fått det två veckor efter att det skickades. Slutar fristen på en helgdag räcker det att överklagandet kommer in nästa vardag.</p>
<p>Kontrollera alltid överklagandehänvisningen sist i ditt beslut. Där står vilken frist som gäller just dig. <a href="/verktyg/frist/">Fristkollen</a> räknar ut sista dagen åt dig.</p>

<h2>2. Läs skälen, inte bara slutsatsen</h2>
<p>Ett beslut blandar fakta, bedömningar och påståenden om vad som saknas. Fakta, som att du ansökte ett visst datum, är sällan det som avgör. Det är bedömningarna, till exempel att något ”inte har gjorts sannolikt”, som ett överklagande ska angripa.</p>
<p>Leta efter tre saker:</p>
<ul>
<li><b>Vad myndigheten anser saknas.</b> Står det att något inte är styrkt eller sannolikt? Då vet du vad som behöver visas.</li>
<li><b>Om du har fått chansen att bemöta det.</b> Grundas avslaget på uppgifter du aldrig fick kommentera kan det vara ett skäl att överklaga i sig.</li>
<li><b>Om barn berörs.</b> Då ska barnets bästa vägas in, och det ska synas i beslutet.</li>
</ul>
<p><a href="/verktyg/beslutsrontgen/">Beslutsröntgen</a> plockar isär texten åt dig och gör en checklista.</p>

<h2>3. Begär ut handlingarna</h2>
<p>Som part har du rätt att ta del av handlingarna i ditt ärende, till exempel protokollet från en intervju. Där syns ofta hur handläggaren resonerade. Begär dem direkt, så att du har dem innan fristen går ut.</p>

<h2>4. Överklaga eller söka igen?</h2>
<p>Bygger avslaget på en <b>bedömning</b> som du menar är fel, till exempel om din trovärdighet eller om ert förhållande, är ett överklagande oftast rätt väg. Saknades ett <b>konkret underlag</b> kan en ny ansökan ibland vara snabbare, men en ny ansökan har egna krav, till exempel på var den får lämnas in. Tänk igenom det innan du låter fristen gå ut.</p>

<h2>5. Så går ett överklagande till</h2>
<ol>
<li>Du skickar överklagandet till <b>Migrationsverket</b>, inte till domstolen.</li>
<li>Migrationsverket prövar först om beslutet ska ändras. Om inte skickas ärendet vidare till en <b>migrationsdomstol</b>.</li>
<li>Domstolen prövar ärendet på nytt, oftast skriftligt. Du kan begära muntlig förhandling, till exempel när din trovärdighet är det som avgör.</li>
<li>Domstolens dom kan överklagas till Migrationsöverdomstolen, men den kräver prövningstillstånd och tar upp få mål.</li>
</ol>
<p>Hinner du inte skriva klart, skicka ett kort överklagande i tid och skriv att du kommer att komplettera. Läs mer i <a href="/guider/skriva-overklagande/">Så skriver du ett överklagande</a>.</p>

<h2>När du har rätt till mer hjälp</h2>
<p>Gäller beslutet asyl eller innehåller det en utvisning har du ofta rätt till ett offentligt biträde som staten betalar. Begär det. Jag kan ge vägledning vid sidan av, men jag ersätter aldrig ett biträde.</p>`,
    kallor: [['Migrationsverket: Överklaga ett beslut', 'https://www.migrationsverket.se/ordforklaringar/overklaga-ett-beslut.html']],
    relaterat: ['skriva-overklagande', 'avslag-forhallande-seriost', 'lang-handlaggningstid'],
  },
  {
    slug: 'skriva-overklagande',
    en: 'how-to-write-an-appeal',
    title: 'Så skriver du ett överklagande till migrationsdomstolen',
    kort: 'Skriva ett överklagande',
    desc: 'Mall och tips för ett överklagande av ett beslut från Migrationsverket: vad det ska innehålla, hur du bemöter skälen och vilken bevisning som väger tyngst.',
    lead: 'Ett bra överklagande är inte långt. Det svarar på beslutets skäl, ett i taget, och visar med bevisning varför bedömningen blev fel. Så här bygger du det.',
    body: `
<h2>Det här ska alltid finnas med</h2>
<ul>
<li>Ditt namn, födelsedatum och adress.</li>
<li>Vilket beslut du överklagar: datum och ärendenummer, eller kontrollnummer.</li>
<li>Vilken ändring du vill ha, till exempel att du ska beviljas uppehållstillstånd.</li>
<li>Varför beslutet är fel, och vilken bevisning du hänvisar till.</li>
<li>Din underskrift, eller ditt ombuds.</li>
</ul>
<p>Skicka överklagandet till Migrationsverket, inom fristen. Det ska ha <b>kommit in</b> senast sista dagen. Det räcker inte att det är postat.</p>

<h2>En enkel struktur</h2>
<ol>
<li><b>Yrkande.</b> En mening: ”Jag yrkar att migrationsdomstolen upphäver Migrationsverkets beslut och beviljar mig uppehållstillstånd.”</li>
<li><b>Bakgrund.</b> Några rader om vad ärendet gäller. Upprepa inte hela historien.</li>
<li><b>Skäl.</b> Ta beslutets skäl i tur och ordning. Citera vad Migrationsverket skrev och förklara varför det är fel.</li>
<li><b>Bevisning.</b> Numrera bilagorna och skriv vad varje bilaga ska visa.</li>
<li><b>Muntlig förhandling.</b> Begär det om din trovärdighet är avgörande och du behöver förklara dig själv.</li>
</ol>

<h2>Lägg kraften på bedömningarna</h2>
<p>Domstolen prövar ärendet på nytt. Det som avgör är sällan fakta som ingen bestrider, utan bedömningar som att något ”inte framstår som trovärdigt” eller ”inte har styrkts”. Det är dem du ska bemöta, med förklaringar och bevis.</p>
<ul>
<li><b>Motstridiga uppgifter?</b> Förklara varje motsägelse konkret. Missförstånd i tolkning, olika sätt att räkna datum eller en fråga som ställdes otydligt är vanliga förklaringar.</li>
<li><b>Fel beviskrav?</b> ”Styrkt” och ”sannolikt” är olika nivåer. Har myndigheten krävt mer än lagen gör kan det vara ett skäl i sig.</li>
<li><b>Barn som inte nämns?</b> Om barn berörs ska deras bästa beaktas. Saknas det i beslutet, skriv det.</li>
</ul>

<h2>Bevisning som väger tungt</h2>
<p>Hellre några tydliga bevis än många svaga. Handlingar som är skapade över tid, till exempel kommunikation, kvitton och intyg från oberoende personer, väger tyngre än skrivelser som tagits fram efter avslaget. Bifoga översättning av viktiga handlingar på andra språk än svenska och engelska.</p>

<h2>Inte klart i tid?</h2>
<p>Skicka ett kort överklagande innan fristen går ut: vilket beslut det gäller, att du överklagar och att du kommer att komplettera med skäl och bevisning. Komplettera sedan så snart du kan.</p>
<p><a href="/verktyg/beslutsrontgen/">Beslutsröntgen</a> ger dig en numrerad lista över skälen du behöver bemöta.</p>`,
    kallor: [['Migrationsverket: Överklaga ett beslut', 'https://www.migrationsverket.se/ordforklaringar/overklaga-ett-beslut.html']],
    relaterat: ['avslag-migrationsverket', 'avslag-forhallande-seriost', 'visum-avslag'],
  },
  {
    slug: 'visum-avslag',
    en: 'schengen-visa-refused-sweden',
    title: 'Avslag på Schengenvisum till Sverige: överklaga eller söka igen?',
    kort: 'Avslag på visum',
    desc: 'Fått avslag på visum till Sverige? Vad skälen på blanketten betyder, hur du överklagar till ambassaden inom tre veckor och när det är bättre att söka igen.',
    lead: 'Ett visumavslag kommer på en standardblankett med förtryckta skäl. Skälen är korta, men de säger mycket om vad ambassaden saknade. Det avgör om du ska överklaga eller göra en ny ansökan.',
    body: `
<h2>Vad skälen betyder</h2>
<p>Avslaget har kryss i en eller flera rutor. De vanligaste gäller att <b>syftet med resan inte har styrkts</b>, att <b>medlen för resan inte har visats</b> eller att ambassaden <b>tvivlar på att du kommer att lämna Schengenområdet</b> innan visumet går ut. <a href="/verktyg/visumavslag/">Visumavslag förklarat</a> går igenom varje skäl och vad som stärker nästa ansökan.</p>

<h2>Söka igen eller överklaga?</h2>
<ul>
<li><b>Saknades något konkret</b>, som reseförsäkring, kontoutdrag eller en inbjudan? Då är en ny, komplett ansökan oftast snabbast.</li>
<li><b>Bygger avslaget på en bedömning</b> av din avsikt att återvända eller av din trovärdighet? Då kan ett överklagande vara rätt väg, men det måste bemöta skälen direkt och med bevisning.</li>
</ul>

<h2>Så överklagar du</h2>
<ol>
<li>Överklagandet ska vara skriftligt och ha <b>kommit in inom tre veckor</b> från den dag du fick beslutet.</li>
<li>Skicka det till den <b>ambassad eller det generalkonsulat</b> som fattade beslutet.</li>
<li>Skriv ärendenumret från beslutet, varför du anser att beslutet är fel och vilken ändring du vill ha. Ange namn, födelsedatum, postadress och telefonnummer.</li>
<li>Ambassaden prövar först om beslutet ska ändras. Ändras det inte går överklagandet vidare till en migrationsdomstol i Sverige.</li>
</ol>
<p>Kommer överklagandet in för sent avvisas det, och då återstår en ny ansökan. Läs alltid överklagandehänvisningen i ditt beslut.</p>

<h2>Begär ut handlingarna</h2>
<p>Blankettens skäl är korta. Som part har du rätt att ta del av handlingarna i ditt ärende, och där framgår ofta hur handläggaren resonerade. Det är det bästa underlaget för både ett överklagande och en ny ansökan.</p>

<h2>Påverkar avslaget framtida ansökningar?</h2>
<p>Avslaget registreras i EU:s gemensamma visumsystem och syns för andra Schengenländers ambassader. Det stänger inga dörrar, men nästa ansökan bör tydligt visa vad som har ändrats eller kompletterats sedan sist.</p>

<h2>Värden i Sverige kan hjälpa</h2>
<p>En utförlig inbjudan, uppgifter om värdens bostad och ekonomi och en förklaring av hur ni känner varandra väger ofta tungt. Det gäller särskilt när syftet eller återvändandet har ifrågasatts.</p>`,
    kallor: [['Migrationsverket: Du har fått nej på din ansökan om visum', 'https://www.migrationsverket.se/du-har-fatt-beslut/besoka-sverige/du-har-fatt-nej-pa-din-ansokan-om-visum.html']],
    relaterat: ['avslag-migrationsverket', 'skriva-overklagande', 'lang-handlaggningstid'],
  },
  {
    slug: 'lang-handlaggningstid',
    en: 'long-processing-time',
    title: 'Lång handläggningstid hos Migrationsverket – vad kan du göra?',
    kort: 'Lång väntan på beslut',
    desc: 'Väntat mer än sex månader på Migrationsverket? Enligt 12 § förvaltningslagen kan du begära att ärendet avgörs. Så fungerar det, och när du ska tänka efter först.',
    lead: 'Att vänta i månader på ett beslut är vanligt, men du är inte maktlös. Efter sex månader kan du kräva att myndigheten avgör ärendet. Det är ett starkt verktyg, och därför ska det användas med eftertanke.',
    body: `
<h2>Regeln i förvaltningslagen</h2>
<p>Enligt 12 § förvaltningslagen får du <b>skriftligen begära att ärendet avgörs</b> om det inte har avgjorts inom sex månader från att du ansökte. Myndigheten har sedan <b>fyra veckor</b> på sig att antingen avgöra ärendet eller avslå din begäran i ett särskilt beslut. Det beslutet kan du överklaga till domstol, som prövar om handläggningen har dragit ut onödigt länge.</p>
<p>Regeln gäller ärenden som du själv har startat, till exempel en ansökan om uppehållstillstånd eller medborgarskap, och som inte har avgjorts i första instans. Den gäller inte ärenden som ligger hos domstol.</p>
<p><a href="/verktyg/vantetid/">Väntat för länge?</a> räknar ut var du står och skriver begäran åt dig.</p>

<h2>Tänk efter innan du begär ett avgörande</h2>
<p>Myndigheten kan avgöra ärendet på det underlag som finns. Är något inte inskickat, eller har reglerna ändrats till din nackdel, kan en begäran leda till ett snabbare <b>avslag</b>. Se därför till att:</p>
<ul>
<li>allt underlag är inskickat och att du har svarat på alla kompletteringar</li>
<li>uppgifterna på Mina sidor stämmer, till exempel adress och anställning</li>
<li>du uppfyller kraven som gäller nu, inte bara de som gällde när du ansökte</li>
</ul>
<p>Det sista är särskilt viktigt för dig som väntar på medborgarskap. Läs <a href="/guider/medborgarskap-nya-regler-2026/">Nya regler för medborgarskap 2026</a>.</p>

<h2>Innan sex månader har gått</h2>
<ul>
<li>Kontrollera att ansökan var komplett när den kom in. Om den var ofullständig kan myndigheten anse att ärendet startade senare.</li>
<li>Svara snabbt på kompletteringar och spara kvitton på allt du skickar.</li>
<li>Meddela ändringar direkt, till exempel ny adress eller ny arbetsgivare.</li>
</ul>
<p>Myndigheten ska också själv meddela dig om avgörandet kommer att bli väsentligt försenat.</p>`,
    kallor: [['Förvaltningslag (2017:900), 12 §', 'https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/forvaltningslag-2017900_sfs-2017-900/']],
    relaterat: ['medborgarskap-nya-regler-2026', 'avslag-migrationsverket', 'skriva-overklagande'],
  },
  {
    slug: 'avslag-forhallande-seriost',
    en: 'relationship-not-genuine',
    title: 'Avslag för att förhållandet inte anses seriöst menat',
    kort: 'Förhållandet ifrågasatt',
    desc: 'Fått avslag på uppehållstillstånd som make, maka eller sambo för att förhållandet inte anses seriöst menat? Så resonerar Migrationsverket och så bemöter du skälen.',
    lead: 'Det är ett av de vanligaste avslagsskälen i anhörigärenden, och ett av de mest smärtsamma. Men det är en bedömning, inte ett konstaterande. En bedömning kan bemötas.',
    body: `
<h2>Vad Migrationsverket bedömer</h2>
<p>Den som ansöker ska göra det <b>sannolikt</b> att förhållandet är seriöst menat. Det är en helhetsbedömning. Handläggaren tittar bland annat på:</p>
<ul>
<li>hur och när ni träffades, och hur ofta ni har träffats i verkligheten</li>
<li>hur väl ni känner till varandras liv, familj, arbete och vardag</li>
<li>om era uppgifter stämmer överens, särskilt i intervjuerna</li>
<li>hur länge förhållandet har pågått och hur ni har hållit kontakten</li>
</ul>
<p>Ofta är det <b>motstridiga uppgifter</b> i intervjuerna som fäller avgörandet: olika svar om var ni träffades, om datum eller om varandras familjer.</p>

<h2>Så bemöter du skälen</h2>
<ol>
<li><b>Begär ut intervjuprotokollen.</b> Du behöver se exakt vad som sades och hur frågorna ställdes.</li>
<li><b>Gå igenom varje motsägelse.</b> Beslutet ska peka ut vilka uppgifter som är motstridiga. Gör det inte det, skriv det. Förklara sedan varje motsägelse konkret.</li>
<li><b>Leta efter vanliga förklaringar.</b> Tolkning som brast, olika kalendrar, kulturella skillnader i hur man beskriver en relation eller en fråga som kunde förstås på två sätt.</li>
<li><b>Visa förhållandet över tid.</b> Kommunikation, resor, foton från olika tillfällen, pengar som skickats och intyg från personer som känner er. Några tydliga exempel räcker.</li>
<li><b>Begär muntlig förhandling</b> om det är er trovärdighet som avgör. Det kan vara lättare att förklara sig i domstolen än på papper.</li>
</ol>

<h2>Kontrollera barnperspektivet</h2>
<p>Berörs barn ska deras bästa beaktas och framgå av beslutet. Saknas det är det ett eget skäl att lyfta i överklagandet.</p>

<h2>Fristen</h2>
<p>Överklagandet ska i regel ha kommit in till Migrationsverket inom tre veckor från att du fick beslutet. Räkna ut dagen med <a href="/verktyg/frist/">Fristkollen</a>.</p>`,
    kallor: [['Migrationsverket: Överklaga ett beslut', 'https://www.migrationsverket.se/Privatpersoner/Flytta-till-nagon-i-Sverige/Om-du-vill-overklaga.html']],
    relaterat: ['skriva-overklagande', 'avslag-migrationsverket', 'lang-handlaggningstid'],
  },
  {
    slug: 'medborgarskap-nya-regler-2026',
    en: 'swedish-citizenship-new-rules-2026',
    title: 'Nya regler för svenskt medborgarskap 2026: vad gäller för dig som väntar?',
    kort: 'Medborgarskap 2026',
    desc: 'Sedan 6 juni 2026 gäller skärpta krav för svenskt medborgarskap, även för ansökningar som redan väntar. Åtta års hemvist, krav på försörjning och kunskaper. Så påverkas ditt ärende.',
    lead: 'Den 6 juni 2026 skärptes kraven för svenskt medborgarskap. Reglerna infördes utan övergångsbestämmelser, så de gäller även dig som ansökte tidigare och fortfarande väntar.',
    body: `
<h2>Det här har ändrats</h2>
<ul>
<li><b>Hemvist:</b> huvudregeln är nu åtta års hemvist i Sverige, i stället för fem.</li>
<li><b>Försörjning:</b> ett nytt krav på att du kan försörja dig själv.</li>
<li><b>Kunskaper:</b> krav på kunskaper i svenska språket och om det svenska samhället. Proven införs stegvis, med ett prov i samhällskunskap först och ett språkprov senare.</li>
<li><b>Skötsamhet:</b> kraven på ett hederligt och skötsamt levnadssätt har skärpts.</li>
<li><b>Anmälan:</b> bara vissa grupper kan bli medborgare genom anmälan, till exempel vuxna nordiska medborgare, statslösa barn och unga vuxna som är födda i Sverige. Alla andra måste ansöka.</li>
</ul>

<h2>Jag ansökte före den 6 juni. Vad gäller?</h2>
<p>Migrationsverket prövar alla ärenden som inte var avgjorda den 6 juni 2026 enligt de nya reglerna. Det gäller även om du ansökte långt innan och uppfyllde kraven när du ansökte.</p>

<h2>Vad du kan göra nu</h2>
<ol>
<li><b>Gå igenom kraven</b> som de ser ut i dag. Räkna din hemvisttid, se över din försörjning och ta reda på vilka prov som gäller när ditt ärende ska avgöras.</li>
<li><b>Tänk efter innan du begär ett avgörande.</b> Efter sex månader kan du begära att ärendet avgörs, men uppfyller du inte de nya kraven blir resultatet troligen ett avslag. Ibland är det bättre att vänta tills du uppfyller dem. Läs mer om <a href="/guider/lang-handlaggningstid/">lång handläggningstid</a>.</li>
<li><b>Har du fått avslag</b> enligt de nya reglerna? Kontrollera vilket krav som inte ansågs uppfyllt och hur hemvisttiden har räknats. Fel i beräkningen är vanliga, till exempel kring perioder utomlands. Fristen för att överklaga är i regel tre veckor.</li>
</ol>

<h2>Uppgifterna ändras</h2>
<p>Hur de nya kraven tillämpas, och vilka prov som finns, kan ändras över tid. Kontrollera alltid Migrationsverkets egen information om vad som gäller när ditt ärende avgörs.</p>`,
    kallor: [
      ['Migrationsverket: Nya regler för svenskt medborgarskap gäller från 6 juni', 'https://www.migrationsverket.se/nyheter/2026-06-05-nya-regler-for-svenskt-medborgarskap-galler-fran-6-juni.html'],
      ['Regeringens proposition 2025/26:175 Skärpta krav för svenskt medborgarskap', 'https://www.riksdagen.se/sv/dokument-och-lagar/dokument/proposition/skarpta-krav-for-svenskt-medborgarskap_hd03175/html/'],
    ],
    relaterat: ['lang-handlaggningstid', 'avslag-migrationsverket', 'skriva-overklagande'],
  },
  {
    slug: 'forsorjningskrav-anhoriginvandring',
    en: 'maintenance-requirement-family',
    title: 'Försörjningskravet vid anhöriginvandring – nya regler från 1 oktober 2026',
    kort: 'Försörjningskravet för familj',
    desc: 'Vad försörjningskravet innebär när din familj ska flytta till Sverige, vad som ändrades 1 oktober 2026, tvåårskravet för den som har tidsbegränsat tillstånd och vad som gäller vid förlängning.',
    lead: 'Den 1 oktober 2026 skärptes reglerna för anhöriginvandring. Beloppet höjdes, kravet gäller nu också när familjen ska förlänga sina tillstånd, och den som själv har ett tidsbegränsat tillstånd måste i regel ha bott här i två år. Så här hänger det ihop.',
    body: `
<h2>Vad försörjningskravet är</h2>
<p>När en familjemedlem söker uppehållstillstånd för att bo med dig i Sverige kan du, som <b>anknytningsperson</b>, behöva visa att du kan försörja dig själv och familjen och att ni har en bostad som är tillräckligt stor och lämplig. Försörjningen räknas som det som blir kvar varje månad efter att boendekostnaden är betald.</p>
<p>Kravet gäller inte i alla situationer. Det finns undantag, till exempel i vissa fall när anknytningspersonen har fått skydd i Sverige och familjen fanns redan innan hen kom hit. Vilket som gäller i ditt fall avgörs av din och familjens situation.</p>

<h2>Det här ändrades 1 oktober 2026</h2>
<ul>
<li><b>Högre belopp.</b> Det belopp som anknytningspersonen måste ha kvar efter boendekostnaden höjdes. Beloppet räknas om, så kontrollera alltid aktuell siffra hos Migrationsverket innan ni ansöker.</li>
<li><b>Kravet gäller också vid förlängning.</b> Tidigare prövades försörjningen främst vid första ansökan. Nu gäller kravet även när familjemedlemmen söker förlängt tillstånd. Vid förlängning kan som huvudregel även familjemedlemmarnas inkomster räknas med, om ni bor i samma hushåll.</li>
<li><b>Tvåårskrav.</b> Har anknytningspersonen själv ett tidsbegränsat uppehållstillstånd måste hen som huvudregel ha bott i Sverige med uppehållstillstånd i två år när familjen ansöker. Det finns undantag, bland annat för flyktingar när förhållandet fanns innan de kom till Sverige.</li>
</ul>

<h2>Övergångsregeln du ska känna till</h2>
<p>Har familjemedlemmen fått sitt tillstånd <b>före 1 oktober 2026</b> och söker förlängning <b>senast 1 oktober 2027</b> gäller inte det högre beloppet. Från och med 2 oktober 2027 gäller det högre beloppet för alla ansökningar. Ska ni förlänga under det kommande året lönar det sig alltså att inte vänta för länge, men tidigast när förlängning får sökas.</p>

<h2>Vanliga orsaker till avslag</h2>
<ul>
<li><b>Inkomsten är inte varaktig.</b> En provanställning eller ett kort vikariat kan räcka sämre än en tillsvidareanställning. Skicka med anställningsbevis, lönespecifikationer och gärna intyg om hur länge anställningen gäller.</li>
<li><b>Bostaden räcker inte till.</b> Ett förstahandskontrakt eller ett ägt boende med tillräckligt många rum för familjen väger tyngst. Ett andrahandskontrakt måste gälla tillräckligt länge.</li>
<li><b>Beräkningen stämmer inte.</b> Kontrollera hur myndigheten har räknat. Fel i boendekostnaden eller i vilka inkomster som räknats med är vanligare än man tror, och det kan överklagas.</li>
</ul>

<h2>Unga vuxna</h2>
<p>Från 1 oktober 2026 kan unga vuxna som fått uppehållstillstånd som barn söka förlängt tillstånd på grund av anknytning till sina föräldrar, om de är mellan 18 och 21 år, eller äldre om de bor med föräldern och är särskilt beroende av hen. Det finns också tillfälliga regler till och med 31 december 2027. De gäller både unga vuxna med ett utvisningsbeslut och ansökningar om arbets- eller studietillstånd som får göras inifrån Sverige. Läs villkoren noga hos Migrationsverket.</p>

<p>Har ni fått avslag på grund av försörjningskravet? Läs <a href="/guider/avslag-migrationsverket/">Fått avslag från Migrationsverket</a> om hur du räknar fristen.</p>`,
    kallor: [
      ['Migrationsverket: Nya regler för anhöriginvandring och unga vuxna från 1 oktober', 'https://www.migrationsverket.se/nyheter/nyhetsarkiv/2026-10-01-nya-regler-for-anhoriginvandring-och-unga-vuxna-fran-1-oktober.html'],
      ['Regeringens proposition 2025/26:301 Skärpta villkor för anhöriginvandring', 'https://data.riksdagen.se/dokument/hd03301'],
    ],
    relaterat: ['avslag-forhallande-seriost', 'forlanga-uppehallstillstand', 'avslag-migrationsverket'],
  },
  {
    slug: 'arbetstillstand-lonekrav',
    en: 'work-permit-salary-requirement',
    title: 'Lönekravet för arbetstillstånd 2026 – 90 procent av medianlönen',
    kort: 'Lönekravet för arbetstillstånd',
    desc: 'Lönekravet för arbetstillstånd är 90 procent av medianlönen sedan 1 juni 2026. Så räknas det, vilka yrken som har lägre krav, vad som gäller vid förlängning och andra nyheter för arbetstillstånd.',
    lead: 'Sedan 1 juni 2026 måste lönen för ett arbetstillstånd vara minst 90 procent av medianlönen i Sverige. Övergångsregeln för förlängningar har nu löpt ut. Här är vad det innebär för dig och din arbetsgivare.',
    body: `
<h2>Hur mycket lönen måste vara</h2>
<p>Månadslönen måste vara <b>minst 90 procent av den medianlön</b> som Statistiska centralbyrån (SCB) har publicerat och som gäller när du ansöker. Med medianlönen 38 300 kronor, som gäller från 16 juni 2026, blir kravet <b>34 470 kronor i månaden</b>. Beloppet ändras när SCB publicerar en ny medianlön, så kontrollera alltid aktuell siffra hos Migrationsverket.</p>
<p>Lönen måste dessutom vara i nivå med svenska kollektivavtal eller det som är brukligt i yrket. Det räcker alltså inte att klara beloppsgränsen om lönen ändå ligger under avtalsnivån.</p>

<h2>Yrken och grupper med lägre krav</h2>
<p>För vissa yrken och grupper gäller i stället <b>75 procent av medianlönen</b>, i dag 28 725 kronor. Det gäller bland annat:</p>
<ul>
<li>vissa yrken inom vård och omsorg, som undersköterskor och vårdbiträden</li>
<li>vissa tekniska yrken, som IT-tekniker, svetsare och underhållsmekaniker</li>
<li>vissa yrken inom jord, skog och livsmedelsindustri</li>
<li>den som har studerat eller forskat i Sverige och söker sitt första arbetstillstånd, under en begränsad tid</li>
<li>läkare, tandläkare och sjuksköterskor med utländsk utbildning som håller på att få svensk legitimation</li>
</ul>
<p>Listan över yrken finns i utlänningsförordningen och kan ändras. Står ditt yrke inte kvar på listan när du ska förlänga gäller det vanliga kravet på 90 procent.</p>

<h2>Förlängning</h2>
<p>Under en övergångsperiod kunde den som sökte förlängning <b>senast 1 december 2026</b> prövas mot det gamla kravet på 80 procent. Den perioden är slut. Söker du förlängning nu gäller det nya lönekravet. Ligger lönen under gränsen, prata med arbetsgivaren i god tid innan tillståndet går ut. Läs också <a href="/guider/forlanga-uppehallstillstand/">Förlänga uppehållstillstånd</a>.</p>

<h2>Andra nyheter från 1 juni 2026</h2>
<ul>
<li><b>Sjukförsäkring.</b> Ska du vara i Sverige högst ett år måste du ha, eller ha sökt, en heltäckande sjukförsäkring.</li>
<li><b>Arbetsgivarens bakgrund prövas hårdare.</b> Tillstånd kan nekas om arbetsgivaren till exempel har dömts för vissa brott eller fått sanktioner för att ha anställt personer utan arbetstillstånd.</li>
<li><b>Nya brott.</b> Att exploatera utländsk arbetskraft och att handla med arbetstillstånd är nu brott. Ber någon dig betala för ett arbetstillstånd eller en anställning är det en varningssignal.</li>
<li><b>EU-blåkort</b> kan nu gälla i upp till fyra år.</li>
</ul>

<h2>Vanliga orsaker till avslag</h2>
<ul>
<li>Lönen i anställningserbjudandet ligger under gränsen, till exempel för att den anges per timme och deltid.</li>
<li>Försäkringar saknas eller är inte tecknade av arbetsgivaren.</li>
<li>Vid förlängning: lönen eller villkoren under den tidigare perioden har inte motsvarat det som tillståndet byggde på. Spara lönespecifikationer för hela tiden.</li>
</ul>`,
    kallor: [
      ['Migrationsverket: Lönekrav för arbetstillstånd', 'https://www.migrationsverket.se/ordforklaringar/lonekrav-for-arbetstillstand.html'],
      ['Migrationsverket: Nya regler för arbetstillstånd från 1 juni 2026', 'https://www.migrationsverket.se/nyhetsarkiv/nyareglerforarbetstillstandfran1juni2026.5.4d7d222919d2a911cf74c2.html'],
    ],
    relaterat: ['forlanga-uppehallstillstand', 'avslag-migrationsverket', 'lang-handlaggningstid'],
  },
  {
    slug: 'utvisning-efter-avslag',
    en: 'removal-after-final-refusal',
    title: 'Avslaget har vunnit laga kraft – vad händer nu?',
    kort: 'Efter ett slutligt avslag',
    desc: 'När ett avslag med beslut om avvisning eller utvisning inte längre går att överklaga: tid för frivillig avresa, återreseförbud, verkställighetshinder och när beslutet slutar gälla.',
    lead: 'När ett beslut har vunnit laga kraft går det inte längre att överklaga. Men det betyder inte att alla vägar är stängda. Här är vad som gäller, och vad som är viktigt att inte göra fel.',
    body: `
<h2>Vad laga kraft betyder</h2>
<p>Ett beslut vinner laga kraft när det inte längre kan överklagas, antingen för att fristen har gått ut eller för att domstolen har sagt sitt sista ord. Innehåller beslutet en avvisning eller utvisning ska den då verkställas, det vill säga du ska lämna Sverige.</p>

<h2>Tid för frivillig avresa</h2>
<p>I beslutet står i regel hur lång tid du har på dig att lämna landet frivilligt. Lämnar du inom den tiden brukar du kunna undvika ett återreseförbud. Lämnar du inte i tid kan Migrationsverket besluta om ett <b>återreseförbud</b>. Det gäller i hela Schengenområdet och kan vara i upp till fem år, längre om personen anses vara ett allvarligt hot mot allmän ordning och säkerhet.</p>

<h2>När beslutet slutar gälla</h2>
<p>Sedan 1 april 2025 slutar ett beslut om avvisning eller utvisning från Migrationsverket eller en migrationsdomstol att gälla <b>fem år från den dag du har lämnat landet</b> enligt beslutet. Finns ett återreseförbud som löper längre gäller beslutet tills förbudet har gått ut. Det betyder att ett beslut <b>inte</b> preskriberas medan du stannar kvar i Sverige, så som många tror utifrån de äldre reglerna.</p>

<h2>Verkställighetshinder</h2>
<p>Har något nytt hänt efter beslutet kan det finnas hinder mot att verkställa det. Det kan till exempel vara att du har drabbats av en allvarlig sjukdom, att landet du ska till inte tar emot dig, eller att du riskerar förföljelse på grund av något som inte har prövats tidigare.</p>
<ul>
<li>Migrationsverket kan självmant bevilja ett tillstånd om det finns ett hinder (12 kap. 18 § utlänningslagen).</li>
<li>Du kan också själv åberopa <b>nya omständigheter</b> och begära en ny prövning (12 kap. 19 §). Kraven är höga: omständigheterna ska vara nya, de ska kunna antas utgöra ett bestående hinder, och du ska inte ha kunnat åberopa dem tidigare eller ha en giltig ursäkt för att inte ha gjort det.</li>
</ul>
<p>Att upprepa samma skäl som redan har prövats leder inte till en ny prövning. Det som avgör är om det finns något genuint nytt.</p>

<h2>Söka tillstånd på annan grund</h2>
<p>Möjligheten att byta spår från asyl till arbetstillstånd inifrån Sverige har tagits bort. Andra tillstånd, som arbete eller familj, ska som huvudregel sökas från hemlandet efter att du har lämnat. Det finns tillfälliga undantag, bland annat för unga vuxna som fått tillstånd som barn. Läs <a href="/guider/forsorjningskrav-anhoriginvandring/">guiden om anhöriginvandring</a> för de nya reglerna.</p>

<h2>Få hjälp</h2>
<p>I ärenden om verkställighetshinder kan du ibland ha rätt till ett offentligt biträde. Begär det. Jag kan hjälpa dig att se om det finns något nytt som är värt att åberopa och att ordna underlaget, men jag kan inte lova något om utgången.</p>`,
    kallor: [
      ['Riksdagen: Betänkande 2024/25:SfU17 Preskription av avlägsnandebeslut', 'https://www.riksdagen.se/sv/dokument-och-lagar/dokument/betankande/preskription-av-avlagsnandebeslut-avskaffande-av_hc01sfu17/'],
      ['Regeringens proposition 2024/25:92', 'https://www.riksdagen.se/sv/dokument-och-lagar/dokument/proposition/preskription-av-avlagsnandebeslut-och-vissa-fragor-om_hc0392/'],
    ],
    relaterat: ['avslag-migrationsverket', 'skriva-overklagande', 'forsorjningskrav-anhoriginvandring'],
  },
  {
    slug: 'forlanga-uppehallstillstand',
    en: 'extending-a-residence-permit',
    title: 'Förlänga uppehållstillstånd – så undviker du de vanligaste misstagen',
    kort: 'Förlänga tillståndet',
    desc: 'När och hur du söker förlängt uppehållstillstånd eller arbetstillstånd, om du får stanna och arbeta medan du väntar, varför du ska undvika att resa och vilka nya krav som gäller 2026.',
    lead: 'Det viktigaste med en förlängning är att söka innan det nuvarande tillståndet går ut. Gör du det har du i regel rätt att stanna, och ofta att arbeta, medan du väntar. Här är resten du behöver veta.',
    body: `
<h2>Sök innan tillståndet går ut</h2>
<p>Ansökan ska ha kommit in till Migrationsverket <b>innan ditt nuvarande tillstånd slutar gälla</b>. Söker du för sent blir det en ny första ansökan, och då kan kravet vara att du söker från hemlandet. Det finns också en tidigaste tidpunkt då förlängning får sökas, som står hos Migrationsverket för ditt tillståndsslag.</p>

<h2>Får du stanna och arbeta medan du väntar?</h2>
<ul>
<li><b>Stanna:</b> Har du sökt i tid får du i regel stanna i Sverige tills beslutet kommer, även om det gamla kortet går ut.</li>
<li><b>Arbeta:</b> Har du haft arbetstillstånd i minst sex månader och sökt förlängning innan det gick ut får du fortsätta arbeta medan du väntar. Har du haft det kortare tid gäller inte det.</li>
<li><b>Visa för arbetsgivaren:</b> Spara bekräftelsen på att ansökan kom in. Den visar att du sökte i tid.</li>
</ul>

<h2>Undvik att resa</h2>
<p>För att resa in i Sverige igen behöver du ett giltigt tillstånd. Reser du ut medan ansökan prövas och kortet har gått ut kan du bli tvungen att stanna utomlands tills beslutet kommer. Måste du resa, ta reda på vad som gäller för dig innan.</p>

<h2>Nya krav som slår igenom vid förlängning 2026</h2>
<ul>
<li><b>Arbetstillstånd:</b> lönen måste nu vara minst 90 procent av medianlönen även vid förlängning. Övergångsregeln gällde bara ansökningar som kom in senast 1 december 2026. Läs <a href="/guider/arbetstillstand-lonekrav/">Lönekravet för arbetstillstånd</a>.</li>
<li><b>Familj:</b> sedan 1 oktober 2026 prövas försörjningskravet även vid förlängning. Läs <a href="/guider/forsorjningskrav-anhoriginvandring/">Försörjningskravet vid anhöriginvandring</a>.</li>
</ul>

<h2>Vanliga misstag</h2>
<ul>
<li><b>Lönen sjönk under perioden.</b> Vid förlängning av arbetstillstånd kontrolleras att lön och villkor under hela den tidigare perioden motsvarade det tillståndet byggde på. En period med för låg lön kan leda till avslag. Det finns undantag, till exempel om arbetsgivaren själv har upptäckt och rättat felet.</li>
<li><b>Bytt arbetsgivare utan att söka nytt tillstånd.</b> Under de första åren är arbetstillståndet kopplat till en viss arbetsgivare och ett visst yrke.</li>
<li><b>Ofullständig ansökan.</b> Ansökan väntar tills det som saknas har kommit in. Skicka med allt från början.</li>
</ul>
<p>Har handläggningen dragit ut på tiden? Läs <a href="/guider/lang-handlaggningstid/">Lång handläggningstid</a>.</p>`,
    kallor: [
      ['Migrationsverket: Du har ansökt om förlängning (arbete)', 'https://www.migrationsverket.se/du-vantar-pa-beslut/arbeta/du-har-ansokt-om-forlangning.html'],
      ['Migrationsverket: Lönekrav för arbetstillstånd', 'https://www.migrationsverket.se/ordforklaringar/lonekrav-for-arbetstillstand.html'],
    ],
    relaterat: ['arbetstillstand-lonekrav', 'forsorjningskrav-anhoriginvandring', 'lang-handlaggningstid'],
  },
];
