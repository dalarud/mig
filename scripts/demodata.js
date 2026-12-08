// Skapar några påhittade exempelärenden för att prova baksidan.
// Kör: node scripts/demodata.js  (servern måste vara igång på PORT, default 3000)
const PORT = process.env.PORT || 3000;
const d = n => { const x = new Date(); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
const ex = [
  { name: 'Amina Yusuf', email: 'amina@example.com', type: 'familj', stage: 'beslut', authority: 'Migrationsverket', servedDate: d(-16), deadline: d(5), hasCounsel: 'nej', payer: 'jag', incomeBand: 'A', householdAdults: 1, householdChildren: 2, requestFree: true, freeReason: 'Jag har försörjningsstöd och två barn.', description: 'Min man har fått avslag på uppehållstillstånd som anhörig. Migrationsverket skriver att de inte tror att vi har ett etablerat förhållande, men vi har varit gifta i fyra år och har två barn tillsammans.', goal: 'Att familjen ska kunna leva tillsammans i Sverige.', language: 'svenska, somaliska', country: 'Sverige' },
  { name: 'Lars Bergström (Nordtech AB)', email: 'hr@example.com', type: 'arbetstillstand', stage: 'vantar', authority: 'Migrationsverket', hasCounsel: 'nej', payer: 'arbetsgivare', incomeBand: '', description: 'Vi har en utvecklare från Indien som väntat 7 månader på arbetstillstånd. Vi vill förstå varför det dröjer och om underlaget är komplett.', goal: 'Snabbare beslut.', language: 'svenska', country: 'Sverige' },
  { name: 'Mehmet Kaya', email: 'mehmet@example.com', type: 'visum', stage: 'beslut', authority: 'Ambassad / generalkonsulat', servedDate: d(-4), hasCounsel: 'nej', payer: 'anhorig', incomeBand: 'C', description: 'Min mamma fick avslag på besöksvisum till min dotters dop. Ambassaden skriver att de tvivlar på att hon återvänder.', goal: 'Att mamma ska kunna besöka oss i sommar.', language: 'turkiska, engelska', country: 'Sverige' },
  { name: 'Sara Haile', email: 'sara@example.com', type: 'medborgarskap', stage: 'vantar', authority: 'Migrationsverket', hasCounsel: 'nej', payer: 'jag', incomeBand: 'B', description: 'Jag har väntat 26 månader på beslut om medborgarskap. Jag har ringt flera gånger men får inget besked om när det blir klart.', goal: 'Få ett beslut.', language: 'svenska', country: 'Sverige' },
  { name: 'Omar Haddad', email: 'omar@example.com', type: 'avslag-ut', stage: 'overklagat', authority: 'Migrationsdomstol', hasCounsel: 'offentligt', payer: 'jag', incomeBand: 'A', description: 'Jag har fått utvisningsbeslut och har ett offentligt biträde, men hon svarar sällan. Jag vill förstå vad som händer i min process.', goal: 'Förstå mitt ärende.', language: 'arabiska', country: 'Sverige' },
];
(async () => {
  for (const e of ex) {
    const r = await fetch(`http://localhost:${PORT}/api/ansokan`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...e, consent: true }) });
    console.log(e.name, '→', (await r.json()).ref);
  }
})();
