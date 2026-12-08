// Vidare – affärsmodellen i kod. Samma fil används av den publika sidan
// (prislistan) och baksidan (bedömning och prisförslag). Ändra priser,
// nivåer och kriterier här så slår det igenom överallt.
'use strict';
(function (root) {
  // Låga trösklar: symboliska slutpriser för privatpersoner. Avgiften ska
  // aldrig vara skälet till att någon avstår (momsbefriad verksamhet – se KONCEPT.md).
  const TJANSTER = [
    { id: 'bedomning', namn: 'Första bedömning', kort: 'Jag läser din ansökan och svarar om, hur och till vilket pris jag kan hjälpa.', pris: 0, alltidGratis: true, tid: '≈ 30 min' },
    { id: 'samtal', namn: 'Vägledningssamtal', kort: '30 minuter per video eller telefon. Vi går igenom ditt ärende och dina möjligheter.', pris: 200, tid: '30 min' },
    { id: 'granskning', namn: 'Granskning inför ansökan', kort: 'Jag går igenom din ansökan om visum, uppehållstillstånd eller medborgarskap innan du skickar in den.', pris: 400, tid: '≈ 1,5 h' },
    { id: 'beslut', namn: 'Beslutsgenomgång', kort: 'Skriftlig analys av ditt beslut: hur det är byggt, var det är svagt och vad du kan göra.', pris: 500, tid: '≈ 2,5 h' },
    { id: 'yttrande', namn: 'Yttrande eller komplettering', kort: 'Jag formulerar ett yttrande eller en komplettering till myndighet eller domstol.', pris: 700, tid: '≈ 4 h' },
    { id: 'overklagande', namn: 'Överklagande', kort: 'Ett färdigt, välgrundat överklagande med bevisning och argument i rätt ordning.', pris: 900, tid: '≈ 6 h' },
    { id: 'helhet', namn: 'Ärendestöd hela vägen', kort: 'Jag är ditt ombud genom ärendet: kontakter, skrivelser och uppföljning, upp till 12 timmar.', pris: 1900, tid: '≤ 12 h' },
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
    { id: 'A', namn: 'Under 6 000 kr', text: 'Mycket begränsade marginaler (t.ex. dagersättning, försörjningsstöd, ingen inkomst)' },
    { id: 'B', namn: '6 000 – 12 000 kr', text: 'Små marginaler' },
    { id: 'C', namn: '12 000 – 20 000 kr', text: 'Viss marginal' },
    { id: 'D', namn: 'Över 20 000 kr', text: 'God marginal' },
    { id: 'E', namn: 'Arbetsgivare/företag betalar', text: 'Ett företag eller en organisation står för kostnaden' },
  ];

  // Omständigheter som påverkar betalningsförmågan utöver inkomsten.
  // steg < 0 sänker bandet (mer stöd), steg > 0 höjer det.
  const FAKTORER = [
    { id: 'barn', namn: 'Försörjer barn eller andra anhöriga', steg: -1 },
    { id: 'skulder', namn: 'Skulder hos Kronofogden eller betydande skulder', steg: -1 },
    { id: 'utland', namn: 'Bor och betalar från ett land med betydligt lägre lönenivå', steg: -1 },
    { id: 'kris', namn: 'Akut ekonomisk påfrestning (sjukdom, arbetslöshet, separation)', steg: -1 },
    { id: 'ingenratt', namn: 'Saknar rätt att arbeta i Sverige just nu', steg: -1 },
    { id: 'sponsor', namn: 'En anhörig med god ekonomi betalar', steg: 1 },
    { id: 'buffert', namn: 'Har sparade medel som täcker kostnaden', steg: 1 },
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

  const kr = v => new Intl.NumberFormat('sv-SE').format(v) + ' kr';

  root.VIDARE = { TJANSTER, NIVAER, INKOMSTBAND, FAKTORER, foreslaBand, KRITERIER, SPARRAR, MATRIS, foreslaNiva, pris, kr, behovsniva };
})(typeof window !== 'undefined' ? window : globalThis);
