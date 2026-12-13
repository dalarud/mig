// Vidare – affärsmodellen i kod. Samma fil används av den publika sidan
// (prislistan) och baksidan (bedömning och prisförslag). Ändra priser,
// nivåer och kriterier här så slår det igenom överallt.
'use strict';
(function (root) {
  // Låga trösklar: symboliska slutpriser för privatpersoner. Avgiften ska
  // aldrig vara skälet till att någon avstår (momsbefriad verksamhet – se KONCEPT.md).
  const TJANSTER = [
    { id: 'bedomning', namn: 'Första bedömning', kort: 'Jag läser din ansökan och svarar om, hur och till vilket pris jag kan hjälpa.', pris: 0, alltidGratis: true, tid: '≈ 30 min', en: { namn: 'First assessment', kort: 'I read your application and tell you whether, how and at what price I can help.', tid: '≈ 30 min' } },
    { id: 'samtal', namn: 'Vägledningssamtal', kort: '30 minuter per video eller telefon. Vi går igenom ditt ärende och dina möjligheter.', pris: 200, tid: '30 min', en: { namn: 'Guidance call', kort: '30 minutes by video or phone. We go through your case and your options.', tid: '30 min' } },
    { id: 'granskning', namn: 'Granskning inför ansökan', kort: 'Jag går igenom din ansökan om visum, uppehållstillstånd eller medborgarskap innan du skickar in den.', pris: 400, tid: '≈ 1,5 h', en: { namn: 'Review before you apply', kort: 'I go through your visa, residence permit or citizenship application before you submit it.', tid: '≈ 1.5 h' } },
    { id: 'beslut', namn: 'Beslutsgenomgång', kort: 'Skriftlig analys av ditt beslut: hur det är byggt, var det är svagt och vad du kan göra.', pris: 500, tid: '≈ 2,5 h', en: { namn: 'Decision review', kort: 'A written analysis of your decision: how it is built, where it is weak and what you can do.', tid: '≈ 2.5 h' } },
    { id: 'yttrande', namn: 'Yttrande eller komplettering', kort: 'Jag formulerar ett yttrande eller en komplettering till myndighet eller domstol.', pris: 700, tid: '≈ 4 h', en: { namn: 'Statement or supplement', kort: 'I draft a statement or a supplement to the agency or the court.', tid: '≈ 4 h' } },
    { id: 'overklagande', namn: 'Överklagande', kort: 'Ett färdigt, välgrundat överklagande med bevisning och argument i rätt ordning.', pris: 900, tid: '≈ 6 h', en: { namn: 'Appeal', kort: 'A complete, well-founded appeal with evidence and arguments in the right order.', tid: '≈ 6 h' } },
    { id: 'helhet', namn: 'Ärendestöd hela vägen', kort: 'Jag är ditt ombud genom ärendet: kontakter, skrivelser och uppföljning, upp till 12 timmar.', pris: 1900, tid: '≤ 12 h', en: { namn: 'Support all the way', kort: 'I represent you through the case: contacts, letters and follow-up, up to 12 hours.', tid: '≤ 12 h' } },
  ];

  // Prisnivåer – andel av standardpris.
  const NIVAER = [
    { id: 'fri', namn: 'Kostnadsfri', andel: 0, text: 'När behovet är stort och resurserna små.' },
    { id: 'solidaritet', namn: 'Solidaritetspris', andel: 0.25, text: 'Du betalar en fjärdedel av standardpriset.' },
    { id: 'reducerad', namn: 'Reducerat pris', andel: 0.5, text: 'Du betalar halva standardpriset.' },
    { id: 'standard', namn: 'Standardpris', andel: 1, text: 'Fast pris, inga överraskningar.' },
    { id: 'arbetsgivare', namn: 'Arbetsgivarpris', andel: 1.5, text: 'När ett företag betalar. Mellanskillnaden finansierar avgiftsfri hjälp.' },
  ];

  // Betalningsförmåga: kvar att leva på per vuxen och månad, efter boendekostnad.
  const INKOMSTBAND = [
    { id: 'A', namn: 'Under 6 000 kr', text: 'Mycket begränsade marginaler (t.ex. dagersättning, försörjningsstöd, ingen inkomst)', en: { namn: 'Under 6,000 SEK', text: 'Very limited margins (e.g. daily allowance, income support, no income)' } },
    { id: 'B', namn: '6 000 – 12 000 kr', text: 'Små marginaler', en: { namn: '6,000 – 12,000 SEK', text: 'Small margins' } },
    { id: 'C', namn: '12 000 – 20 000 kr', text: 'Viss marginal', en: { namn: '12,000 – 20,000 SEK', text: 'Some margin' } },
    { id: 'D', namn: 'Över 20 000 kr', text: 'God marginal', en: { namn: 'Over 20,000 SEK', text: 'Good margin' } },
    { id: 'E', namn: 'Arbetsgivare/företag betalar', text: 'Ett företag eller en organisation står för kostnaden', en: { namn: 'An employer or company pays', text: 'A company or organisation covers the cost' } },
  ];

  // Omständigheter som påverkar betalningsförmågan utöver inkomsten.
  // steg < 0 sänker bandet (mer stöd), steg > 0 höjer det.
  const FAKTORER = [
    { id: 'barn', namn: 'Försörjer barn eller andra anhöriga', steg: -1, en: { namn: 'I support children or other relatives' } },
    { id: 'skulder', namn: 'Skulder hos Kronofogden eller betydande skulder', steg: -1, en: { namn: 'Debts with the Enforcement Authority or significant debts' } },
    { id: 'utland', namn: 'Bor och betalar från ett land med betydligt lägre lönenivå', steg: -1, en: { namn: 'I live and pay from a country with much lower wages' } },
    { id: 'kris', namn: 'Akut ekonomisk påfrestning (sjukdom, arbetslöshet, separation)', steg: -1, en: { namn: 'Acute financial strain (illness, unemployment, separation)' } },
    { id: 'ingenratt', namn: 'Saknar rätt att arbeta i Sverige just nu', steg: -1, en: { namn: 'I am not allowed to work in Sweden right now' } },
    { id: 'sponsor', namn: 'En anhörig med god ekonomi betalar', steg: 1, en: { namn: 'A relative with good finances is paying' } },
    { id: 'buffert', namn: 'Har sparade medel som täcker kostnaden', steg: 1, en: { namn: 'I have savings that cover the cost' } },
  ];
  const BANDORDNING = ['A', 'B', 'C', 'D'];
  /** Föreslår band utifrån självskattad marginal + omständigheter. */
  function foreslaBand(inkomstband, faktorer = [], betalare = '') {
    if (betalare === 'arbetsgivare') return { band: 'E', motivering: ['En arbetsgivare betalar.'] };
    const start = BANDORDNING.includes(inkomstband) ? inkomstband : 'C';
    let i = BANDORDNING.indexOf(start);
    const mot = [inkomstband ? `Marginal per vuxen: band ${start}.` : 'Marginal ej angiven, utgår från C.'];
    const minus = FAKTORER.filter(f => faktorer.includes(f.id) && f.steg < 0);
    const plus = FAKTORER.filter(f => faktorer.includes(f.id) && f.steg > 0);
    // Högst två steg nedåt och ett uppåt – omständigheter ska nyansera, inte ta över.
    i = Math.max(0, Math.min(3, i - Math.min(2, minus.length) + Math.min(1, plus.length)));
    minus.forEach(f => mot.push('− ' + f.namn));
    plus.forEach(f => mot.push('+ ' + f.namn));
    return { band: BANDORDNING[i], motivering: mot };
  }

  // Behovsbedömning: sex kriterier, 0–3 poäng vardera (max 18).
  const KRITERIER = [
    { id: 'bradska', namn: 'Brådska', steg: ['Ingen frist', 'Frist > 3 v', 'Frist 1–3 v', 'Frist < 1 v / verkställighet'] },
    { id: 'konsekvens', namn: 'Konsekvens för personen', steg: ['Begränsad', 'Kännbar (t.ex. försenad resa)', 'Allvarlig (försörjning, arbete, studier)', 'Mycket allvarlig (utvisning, familj splittras)'] },
    { id: 'sarbarhet', namn: 'Sårbarhet', steg: ['Ingen särskild', 'Språk-/kunskapshinder', 'Barn berörda / ohälsa', 'Flera sårbarheter / skyddsbehov'] },
    { id: 'komplexitet', namn: 'Komplexitet', steg: ['Enkel fråga', 'Normal', 'Krävande bevisning/praxis', 'Mycket komplex'] },
    { id: 'paverkan', namn: 'Min hjälp kan påverka', steg: ['Nej – utfallet ändras inte', 'Liten möjlighet', 'Rimlig möjlighet', 'Tydlig möjlighet'] },
    { id: 'stod', namn: 'Saknar annat stöd', steg: ['Har ombud/offentligt biträde', 'Har visst stöd (nätverk, org.)', 'Litet stöd', 'Inget stöd alls'] },
  ];

  // Spärrar – leder till hänvisning eller avböjande i stället för erbjudande.
  const SPARRAR = [
    { id: 'jav', namn: 'Jäv: jag har tidigare handlagt eller beslutat i ärendet/hos närstående', utfall: 'avbojd' },
    { id: 'offentligt', namn: 'Offentligt biträde är eller bör förordnas (t.ex. asyl, utvisning, förvar)', utfall: 'hanvisad' },
    { id: 'advokat', namn: 'Kräver advokat (brottmål, kvalificerad EU-rätt, skadestånd m.m.)', utfall: 'hanvisad' },
    { id: 'kapacitet', namn: 'Jag hinner inte före fristen', utfall: 'hanvisad' },
  ];

  function behovsniva(poang) {
    if (poang >= 12) return { id: 'hogt', namn: 'Högt behov' };
    if (poang >= 7) return { id: 'medel', namn: 'Måttligt behov' };
    return { id: 'lagt', namn: 'Lägre behov' };
  }

  // Matris: inkomstband × behov -> prisnivå
  const MATRIS = {
    A: { hogt: 'fri', medel: 'fri', lagt: 'solidaritet' },
    B: { hogt: 'fri', medel: 'solidaritet', lagt: 'reducerad' },
    C: { hogt: 'reducerad', medel: 'reducerad', lagt: 'standard' },
    D: { hogt: 'standard', medel: 'standard', lagt: 'standard' },
    E: { hogt: 'arbetsgivare', medel: 'arbetsgivare', lagt: 'arbetsgivare' },
  };

  /**
   * Föreslår prisnivå. Returnerar { niva, behov, poang, motivering[], varningar[], sparr }
   * - poang: { bradska: 0..3, ... }
   * - band: 'A'..'E'
   * - sparrar: { jav: true, ... }
   * - friaDennaManad / friKvot: för att hålla verksamheten hållbar
   */
  function foreslaNiva({ poang = {}, band = 'D', sparrar = {}, friaDennaManad = 0, friKvot = 4 }) {
    const motivering = [], varningar = [];
    const sparr = SPARRAR.find(s => sparrar[s.id]);
    const summa = KRITERIER.reduce((s, k) => s + (Number(poang[k.id]) || 0), 0);
    const behov = behovsniva(summa);
    if (sparr) {
      return { niva: null, behov, summa, sparr, motivering: [`Spärr: ${sparr.namn}`], varningar };
    }
    let nivaId = (MATRIS[band] || MATRIS.D)[behov.id];
    motivering.push(`Behov ${summa}/18 (${behov.namn.toLowerCase()}) och betalningsförmåga ${band} ger ${NIVAER.find(n => n.id === nivaId).namn.toLowerCase()}.`);

    if ((Number(poang.paverkan) || 0) === 0) {
      varningar.push('Min hjälp bedöms inte kunna påverka utfallet. Överväg att avböja vänligt och ge ett kostnadsfritt besked i stället för att ta betalt.');
    }
    if (nivaId === 'fri' && friaDennaManad >= friKvot) {
      nivaId = 'solidaritet';
      varningar.push(`Kvoten för avgiftsfria ärenden denna månad (${friKvot}) är nådd. Föreslår solidaritetspris – eller ta beslutet att gå över kvoten medvetet.`);
    }
    if ((Number(poang.stod) || 0) === 0) {
      varningar.push('Personen har redan ombud/offentligt biträde. Erbjud bara det som kompletterar, och undvik dubbelarbete.');
    }
    if ((Number(poang.bradska) || 0) === 3) {
      varningar.push('Fristen är mycket nära. Svara samma dag – även om svaret är att du inte kan hjälpa.');
    }
    return { niva: NIVAER.find(n => n.id === nivaId), behov, summa, sparr: null, motivering, varningar };
  }

  function pris(tjanstId, nivaId) {
    const t = TJANSTER.find(x => x.id === tjanstId), n = NIVAER.find(x => x.id === nivaId);
    if (!t || !n) return 0;
    return Math.round((t.pris * n.andel) / 50) * 50; // avrunda till 50 kr
  }


  // ---------- Erbjudande: pris med synliga rabatter ----------
  // Ordinarie pris = prislistan på webbplatsen (det högsta en privatperson betalar).
  // Rabatterna är verkliga: behovsprövad rabatt utifrån prisnivån, och paketrabatt
  // när två eller fler betalda tjänster köps tillsammans (står i den publika prislistan).
  const PAKETRABATT = 0.15;
  const r50 = v => Math.round(v / 50) * 50;
  function offert(tjanster = [], nivaId = 'standard') {
    const niva = NIVAER.find(n => n.id === nivaId) || NIVAER.find(n => n.id === 'standard');
    const rader = tjanster.map(id => TJANSTER.find(t => t.id === id)).filter(t => t && !t.alltidGratis)
      .map(t => ({ id: t.id, namn: t.namn, kort: t.kort, tid: t.tid, lista: niva.id === 'arbetsgivare' ? pris(t.id, 'arbetsgivare') : t.pris, pris: pris(t.id, niva.id) }));
    const lista = rader.reduce((s, r) => s + r.lista, 0);
    const efterNiva = rader.reduce((s, r) => s + r.pris, 0);
    const paket = rader.length >= 2 && efterNiva > 0 ? efterNiva - r50(efterNiva * (1 - PAKETRABATT)) : 0;
    const total = efterNiva - paket;
    const nivaRabatt = Math.max(0, lista - efterNiva);
    const rabatt = lista - total;
    return { niva: { id: niva.id, namn: niva.namn }, rader, lista, nivaRabatt, paket, total, rabatt, rabattProcent: lista ? Math.round(rabatt / lista * 100) : 0, gratis: total === 0 };
  }

  // ---------- Förstabedömning: genereras enbart från ansökan ----------
  // Samma uppgifter ger alltid samma förslag. Varje poäng har en skriven regel,
  // så att bedömningen går att förklara och ompröva.
  const EFTER_BESLUT = ['beslut', 'overklagat', 'laga-kraft'];
  const SKYDD = /\b(asyl\w*|skyddsstatus|flykting\w*|utvisning\w*|avvisning\w*|förvar|verkställighet\w*|tidsbegränsat skydd)\b/iu;
  function dagarKvar(datum, idag = new Date()) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(datum || '')) return null;
    const [y, m, d] = datum.split('-').map(Number);
    const t = new Date(idag.getFullYear(), idag.getMonth(), idag.getDate());
    return Math.round((new Date(y, m - 1, d) - t) / 864e5);
  }
  function forstaBedomning(c, idag = new Date()) {
    const k = c.case || {}, e = c.economy || {}, a = c.applicant || {};
    const poang = {}, skal = {}, varningar = [];
    const efter = EFTER_BESLUT.includes(k.stage);
    const dagar = dagarKvar(k.deadline, idag);
    const sprak = !!a.language && !/svensk|engelsk|swedish|english/i.test(a.language);
    const ombud = ['offentligt', 'annat'].includes(k.hasCounsel);

    // Brådska
    if (dagar === null) {
      const vantat = k.stage === 'vantar' && k.appliedDate ? -dagarKvar(k.appliedDate, idag) : 0;
      poang.bradska = vantat >= 183 ? 1 : 0;
      skal.bradska = vantat >= 183 ? 'Ingen frist, men väntan är över sex månader.' : 'Ingen frist angiven.';
    } else if (dagar < 0) { poang.bradska = 2; skal.bradska = 'Fristen har passerat – andra vägar behöver prövas snabbt.'; }
    else if (dagar < 7) { poang.bradska = 3; skal.bradska = `${dagar} dagar kvar till fristen.`; }
    else if (dagar <= 21) { poang.bradska = 2; skal.bradska = `${dagar} dagar kvar till fristen.`; }
    else { poang.bradska = 1; skal.bradska = `${dagar} dagar kvar till fristen.`; }

    // Konsekvens: vad ärendet gäller och om ett beslut redan har fattats
    const KONS = { familj: [2, 3, 'familjen kan splittras'], 'avslag-ut': [2, 3, 'rätten att stanna står på spel'], forlangning: [2, 3, 'rätten att stanna står på spel'],
      arbetstillstand: [2, 2, 'försörjning och arbete påverkas'], studier: [2, 2, 'studierna påverkas'], overklagande: [2, 2, 'ett beslut ska prövas'],
      annat: [1, 2, 'oklart vad som står på spel'], medborgarskap: [1, 1, 'personen har redan rätt att bo kvar'], visum: [1, 1, 'gäller ett besök'] };
    const [fore, eft, txt] = KONS[k.type] || KONS.annat;
    poang.konsekvens = efter ? eft : fore;
    skal.konsekvens = `${efter ? 'Beslut finns' : 'Inget beslut ännu'} – ${txt}.`;

    // Sårbarhet
    const barn = (Number(e.householdChildren) || 0) > 0 || (e.factors || []).includes('barn');
    const svarigheter = ['kris', 'ingenratt', 'skulder'].filter(f => (e.factors || []).includes(f));
    const sp = (barn ? 2 : 0) + svarigheter.length + (sprak ? 1 : 0);
    poang.sarbarhet = Math.min(3, sp);
    skal.sarbarhet = sp ? [barn && 'barn i hushållet', svarigheter.length && `${svarigheter.length} ekonomisk/social påfrestning`, sprak && 'föredrar annat språk än svenska/engelska'].filter(Boolean).join(', ').replace(/^./, x => x.toUpperCase()) + '.' : 'Inga särskilda omständigheter angivna.';

    // Komplexitet: skedet
    const KOMP = { 'fore-ansokan': [1, 'Ansökan förbereds.'], vantar: [1, 'Ärendet handläggs.'], beslut: [2, 'Ett beslut ska analyseras och bemötas.'], overklagat: [2, 'Ärendet ligger i domstol.'], 'laga-kraft': [3, 'Beslutet gäller – det krävs nya omständigheter.'] };
    [poang.komplexitet, skal.komplexitet] = KOMP[k.stage] || [1, 'Skede ej angivet.'];

    // Påverkan: hur mycket hjälp kan ändra utfallet i detta skede
    if (k.stage === 'fore-ansokan') { poang.paverkan = 3; skal.paverkan = 'Störst effekt: ansökan kan göras rätt från början.'; }
    else if (k.stage === 'beslut' && (dagar === null || dagar >= 0)) { poang.paverkan = 3; skal.paverkan = 'Beslutet kan fortfarande överklagas.'; }
    else if (k.stage === 'laga-kraft' || (k.stage === 'beslut' && dagar < 0)) { poang.paverkan = 1; skal.paverkan = 'Beslutet går inte längre att överklaga.'; }
    else { poang.paverkan = 2; skal.paverkan = 'Det finns konkreta steg att ta i det här skedet.'; }

    // Annat stöd
    if (ombud) { poang.stod = 0; skal.stod = k.hasCounsel === 'offentligt' ? 'Har offentligt biträde.' : 'Har advokat eller annat ombud.'; }
    else { poang.stod = sprak ? 3 : 2; skal.stod = sprak ? 'Inget ombud och språkhinder.' : 'Inget ombud angivet.'; }

    // Betalningsförmåga
    const fb = foreslaBand(e.incomeBand, e.factors || [], e.payer);

    // Tjänster utifrån skedet
    let tjanster;
    if (k.stage === 'fore-ansokan') tjanster = ['granskning'];
    else if (k.stage === 'beslut') tjanster = dagar === null || dagar >= 0 ? ['beslut', 'overklagande'] : ['beslut'];
    else if (k.stage === 'overklagat') tjanster = ['yttrande'];
    else if (k.stage === 'laga-kraft') tjanster = ['beslut'];
    else tjanster = ['samtal'];

    if (SKYDD.test(k.description || '')) varningar.push(`Ansökan nämner "${(k.description.match(SKYDD) || [''])[0]}". Kontrollera om offentligt biträde gäller innan du erbjuder hjälp.`);
    if (e.requestFree) varningar.push('Personen ber om kostnadsfri prövning' + (e.freeReason ? `: "${String(e.freeReason).slice(0, 160)}"` : '.'));
    if (!e.incomeBand && e.payer !== 'arbetsgivare') varningar.push('Personen har inte angett sin ekonomiska marginal. Förslaget utgår från band C.');

    return { poang, skal, band: fb.band, bandMotivering: fb.motivering, tjanster, varningar };
  }

  // ---------- Dokument: vad som behövs för ett ärende ----------
  // Används både i ansökan (checklista att ladda upp mot) och på baksidan
  // (vad som har kommit in och vad som saknas).
  const DOK = {
    beslut:     { namn: 'Beslutet du har fått', varfor: 'Hela beslutet, alla sidor. Det är det viktigaste dokumentet, för det är skälen i beslutet som ska bemötas.', en: { namn: 'The decision you received', varfor: 'The whole decision, every page. It is the most important document, because the reasons in it are what must be answered.' } },
    delgivning: { namn: 'Det som visar när du fick beslutet', varfor: 'Delgivningskvitto, kuvert med poststämpel eller mejlet med beslutet. Det avgör när fristen går ut.', en: { namn: 'What shows when you received the decision', varfor: 'Receipt of service, an envelope with a postmark or the email with the decision. It decides when the deadline expires.' } },
    ansokan:    { namn: 'Din ansökan och det du skickade in', varfor: 'Så att jag ser samma underlag som myndigheten hade framför sig.', en: { namn: 'Your application and what you submitted', varfor: 'So that I see the same material the authority had in front of it.' } },
    kvitto:     { namn: 'Kvitto eller bekräftelse på ansökan', varfor: 'Visar vilket datum du ansökte. Det behövs för att räkna väntetiden.', en: { namn: 'Receipt or confirmation of your application', varfor: 'Shows the date you applied. It is needed to count the waiting time.' } },
    begaran:    { namn: 'Brev eller frågor från myndigheten', varfor: 'Till exempel en begäran om komplettering eller kallelse till intervju. Svaret ska passa det som efterfrågas.', en: { namn: 'Letters or questions from the authority', varfor: 'For example a request for more information or an interview summons. Your answer should match what is asked for.' } },
    domstol:    { namn: 'Överklagandet och domstolens beslut eller dom', varfor: 'Visar vad som redan har prövats och vad domstolen grundade sig på.', en: { namn: 'The appeal and the court\'s decision or judgment', varfor: 'Shows what has already been examined and what the court based its decision on.' } },
    id:         { namn: 'Pass eller id-handling', varfor: 'Sidan med foto och personuppgifter räcker.', en: { namn: 'Passport or ID document', varfor: 'The page with your photo and personal details is enough.' } },
    visumskal:  { namn: 'Avslagsblanketten med ikryssade skäl', varfor: 'Ambassadens standardblankett. Rutorna som är ikryssade styr vad en ny ansökan måste visa.', en: { namn: 'The refusal form with the ticked reasons', varfor: 'The embassy\'s standard form. The ticked boxes decide what a new application must show.' } },
    inbjudan:   { namn: 'Inbjudan och resplan', varfor: 'Vem du ska besöka, varför och hur länge.', en: { namn: 'Invitation and travel plan', varfor: 'Who you will visit, why and for how long.' } },
    atervand:   { namn: 'Det som binder dig till hemlandet', varfor: 'Anställningsintyg med beviljad ledighet, studieintyg, familj, egendom. Det väger tungt i visumärenden.', en: { namn: 'What ties you to your home country', varfor: 'Employment certificate with approved leave, proof of studies, family, property. It weighs heavily in visa cases.' } },
    medel:      { namn: 'Kontoutdrag eller bevis på medel', varfor: 'Visar att resan och vistelsen är finansierad, av dig eller av den som bjuder in.', en: { namn: 'Bank statements or proof of funds', varfor: 'Shows that the trip and the stay are financed, by you or by the person inviting you.' } },
    relation:   { namn: 'Det som visar er relation', varfor: 'Vigselbevis, bilder från olika tillfällen, kommunikation över tid. Några tydliga exempel räcker, inte allt.', en: { namn: 'What shows your relationship', varfor: 'Marriage certificate, photos from different occasions, messages over time. A few clear examples are enough, not everything.' } },
    forsorjning:{ namn: 'Försörjning och bostad i Sverige', varfor: 'Anställningsbevis, lönespecifikationer och hyreskontrakt för den som bor i Sverige, om försörjningskrav gäller.', en: { namn: 'Income and housing in Sweden', varfor: 'Employment contract, payslips and tenancy agreement for the person living in Sweden, if a maintenance requirement applies.' } },
    barn:       { namn: 'Barnens födelsebevis', varfor: 'Om barn berörs. Barnets bästa ska alltid vägas in.', en: { namn: 'The children\'s birth certificates', varfor: 'If children are affected. The best interests of the child must always be considered.' } },
    anstallning:{ namn: 'Anställningserbjudande och anställningsavtal', varfor: 'Lön, omfattning och villkor jämförs med kraven för arbetstillstånd.', en: { namn: 'Job offer and employment contract', varfor: 'Salary, hours and conditions are compared with the requirements for a work permit.' } },
    lon:        { namn: 'Lönespecifikationer och försäkringar', varfor: 'Vid förlängning: visar att anställningen följt villkoren under hela tiden.', en: { namn: 'Payslips and insurance', varfor: 'For an extension: shows that the employment has met the conditions throughout.' } },
    antagning:  { namn: 'Antagningsbesked och studieintyg', varfor: 'Visar att studierna är på heltid och pågår som de ska.', en: { namn: 'Admission letter and proof of studies', varfor: 'Shows that the studies are full-time and progressing as they should.' } },
    tidigare:   { namn: 'Tidigare beslut om tillstånd', varfor: 'Visar vilket tillstånd du har haft och på vilken grund.', en: { namn: 'Previous permit decisions', varfor: 'Shows which permit you have had and on what basis.' } },
    vistelse:   { namn: 'Det som visar din tid i Sverige', varfor: 'Till exempel personbevis eller tidigare tillstånd. Hemvisttiden räknas noga i medborgarskapsärenden.', en: { namn: 'What shows your time in Sweden', varfor: 'For example a population register extract or previous permits. Residence time is counted carefully in citizenship cases.' } },
    ovrigt:     { namn: 'Annat du tycker är viktigt', varfor: 'Intyg, utlåtanden eller annat som stöder det du berättar. Lägg bara med hälsouppgifter om de har betydelse för ärendet.', en: { namn: 'Anything else you think is important', varfor: 'Certificates, statements or anything else that supports what you tell me. Only include health information if it matters for the case.' } },
  };
  const TYP_DOK = {
    'avslag-ut':     ['relation', 'forsorjning', 'barn', 'id'],
    familj:          ['relation', 'forsorjning', 'barn', 'id'],
    visum:           ['inbjudan', 'atervand', 'medel', 'id'],
    medborgarskap:   ['vistelse', 'id'],
    arbetstillstand: ['anstallning', 'lon', 'id'],
    studier:         ['antagning', 'medel', 'id'],
    forlangning:     ['tidigare', 'id'],
    overklagande:    ['id'],
    annat:           ['id'],
  };
  function dokumentFor(typ, skede, sprak) {
    const efterBeslut = ['beslut', 'overklagat', 'laga-kraft'].includes(skede);
    const ids = [];
    if (efterBeslut) ids.push(typ === 'visum' ? 'visumskal' : 'beslut', 'delgivning');
    if (skede === 'overklagat' || skede === 'laga-kraft') ids.push('domstol');
    if (skede === 'vantar') ids.push('kvitto', 'begaran');
    if (skede !== 'fore-ansokan') ids.push('ansokan');
    ids.push(...(TYP_DOK[typ] || TYP_DOK.annat));
    ids.push('ovrigt');
    // namnSv skickas alltid till servern, så att baksidans checklista känner igen dokumentet
    return [...new Set(ids)].map((id, i) => ({ id, ...DOK[id], ...(sprak === 'en' && DOK[id].en ? DOK[id].en : {}), namnSv: DOK[id].namn, viktig: efterBeslut ? i < 2 : i === 0 && skede === 'vantar' }));
  }

  const kr = v => new Intl.NumberFormat('sv-SE').format(v) + ' kr';

  root.VIDARE = { TJANSTER, NIVAER, INKOMSTBAND, FAKTORER, foreslaBand, KRITERIER, SPARRAR, MATRIS, foreslaNiva, pris, kr, behovsniva, DOK, dokumentFor, PAKETRABATT, offert, forstaBedomning, dagarKvar };
})(typeof window !== 'undefined' ? window : globalThis);
