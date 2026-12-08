'use strict';
{
  const { esc } = window.VT;
  // Skälen följer EU:s standardformulär för avslag (viseringskodexen, bilaga VI).
  const SKAL = [
    { n: 1, kort: 'En falsk, förfalskad eller ändrad resehandling har visats upp.', allvar: 'Allvarligt',
      betyder: 'Ambassaden bedömer att passet eller en annan resehandling inte är äkta eller har ändrats.',
      ambassad: 'Bedömningen görs ofta efter dokumentgranskning med tekniska hjälpmedel. Den kan leda till en registrering som påverkar framtida ansökningar i hela Schengen.',
      starker: ['Ett intyg från den myndighet som utfärdade passet', 'En förklaring till eventuella avvikelser, till exempel byte av namn eller skadat pass'],
      vag: 'Här behövs oftast kvalificerad hjälp. Hör av dig för en bedömning, så hänvisar jag vidare om det behövs.' },
    { n: 2, kort: 'Syftet med och villkoren för den planerade vistelsen har inte styrkts.', allvar: 'Vanligt',
      betyder: 'Underlaget visar inte tydligt varför du ska resa, vad du ska göra och hur vistelsen är ordnad.',
      ambassad: 'Handläggaren ska kunna förstå resan utan att gissa. Allmänna formuleringar som ”besöka vänner” utan detaljer räcker sällan.',
      starker: ['En utförlig inbjudan med värdens kontaktuppgifter, relation till dig och planer för vistelsen', 'Resplan, boende och program, till exempel konferens, dop eller bröllop', 'Bevis på relationen: foton, kommunikation över tid, släktbevis'],
      vag: 'Ofta snabbast att söka igen med komplett underlag.' },
    { n: 3, kort: 'Du har inte visat att du har tillräckliga medel för uppehälle under vistelsen och för återresan.', allvar: 'Vanligt',
      betyder: 'Det framgår inte att du, eller någon som står för dina kostnader, har pengar för hela resan.',
      ambassad: 'Plötsliga stora insättningar strax före ansökan väcker frågor. Regelbunden inkomst och ett konto som används över tid väger tyngre än ett högt saldo en enskild dag.',
      starker: ['Kontoutdrag för flera månader och lönebesked eller intyg om inkomst', 'Om värden betalar: värdens åtagande och bevis på värdens inkomst', 'En budget som stämmer med resans längd'],
      vag: 'Ofta snabbast att söka igen med kompletta ekonomiska underlag.' },
    { n: 4, kort: 'Du har redan vistats 90 dagar under den aktuella 180-dagarsperioden.', allvar: 'Tekniskt',
      betyder: 'Med de dagar du redan har varit i Schengen skulle du gå över gränsen 90 dagar under 180 dagar.',
      ambassad: 'Bedömningen görs utifrån stämplar och registrerade in- och utresor. Räkna med EU-kommissionens kalkylator för korta vistelser.',
      starker: ['Ändra resdatumen så att du håller dig inom 90 dagar', 'Kontrollera om en in- eller utresa är felregistrerad. Fel kan rättas.'],
      vag: 'Sök igen med nya datum, eller visa att beräkningen är fel.' },
    { n: 5, kort: 'En medlemsstat har registrerat en spärr mot dig i Schengens informationssystem (SIS).', allvar: 'Allvarligt',
      betyder: 'Ett Schengenland har registrerat ett inreseförbud eller en liknande spärr mot dig.',
      ambassad: 'Ambassaden kan inte bortse från spärren. Den måste hävas eller rättas av det land som har registrerat den.',
      starker: ['Begär att få veta vad som är registrerat. Du har rätt till insyn i registrerade uppgifter.', 'Begär rättelse eller radering om registreringen är felaktig eller har upphört'],
      vag: 'Kräver ofta åtgärder i det land som har registrerat spärren. Få en bedömning först.' },
    { n: 6, kort: 'En eller flera medlemsstater anser att du är ett hot mot allmän ordning, inre säkerhet eller folkhälsa, eller mot internationella förbindelser.', allvar: 'Allvarligt',
      betyder: 'Ett eller flera Schengenländer har invändningar mot din inresa, ofta efter samråd mellan länderna.',
      ambassad: 'Motiveringen är ofta knapphändig eftersom underlaget kan vara sekretessbelagt. Tidigare överträdelser, till exempel att ha stannat för länge, kan spela in.',
      starker: ['Begär ut de handlingar du har rätt att ta del av', 'Redogör för förändrade omständigheter'],
      vag: 'Svårt att angripa utan hjälp. Hör av dig för en bedömning.' },
    { n: 7, kort: 'Du har inte visat att du har en giltig och tillräcklig medicinsk reseförsäkring.', allvar: 'Enkelt att åtgärda',
      betyder: 'Försäkringen saknades, gällde inte hela vistelsen eller hela Schengenområdet, eller hade för lågt belopp.',
      ambassad: 'Försäkringen ska täcka minst 30 000 euro och gälla i hela Schengen under hela vistelsen. Det kontrolleras rutinmässigt.',
      starker: ['Ett försäkringsbrev som visar belopp, giltighetstid och att försäkringen gäller i hela Schengen'],
      vag: 'Sök igen med rätt försäkring. Ett överklagande behövs sällan.' },
    { n: 8, kort: 'Uppgifterna om syftet med och villkoren för vistelsen var inte tillförlitliga.', allvar: 'Bedömning av trovärdighet',
      betyder: 'Ambassaden tror inte på uppgifterna. Det är något annat än att underlag saknas, som vid skäl 2.',
      ambassad: 'Vanliga orsaker är motsägelser mellan dig och din värd, dokument som inte går att verifiera, eller en resa som inte går ihop med din situation.',
      starker: ['Konsekventa och kontrollerbara uppgifter från både dig och värden', 'En förklaring till de motsägelser som kan ha uppfattats', 'Hellre färre och starka handlingar än många och svaga'],
      vag: 'Tänk efter innan du söker igen. Nya uppgifter som avviker från de gamla stärker misstron. Få gärna en bedömning först.' },
    { n: 9, kort: 'Din avsikt att lämna medlemsstaternas territorium innan visumet löper ut kunde inte fastställas.', allvar: 'Vanligast',
      betyder: 'Ambassaden är inte övertygad om att du kommer att resa hem i tid. Det är det vanligaste avslagsskälet.',
      ambassad: 'Bedömningen gäller dina band till hemlandet: arbete, familj, egendom, studier och tidigare resor. Den görs mot bakgrund av erfarenheter från ditt land och din situation, och det är sällan ett omdöme om dig som person.',
      starker: ['Anställningsintyg med beviljad ledighet och datum då du ska tillbaka', 'Familj som stannar kvar, egendom, pågående studier eller eget företag', 'Tidigare resor där du har återvänt i tid, till exempel visum och stämplar', 'En kortare vistelse med tydligt syfte'],
      vag: 'Både överklagande och ny ansökan kan fungera. Det avgörande är att visa nya eller tydligare band till hemlandet.' },
    { n: 10, kort: 'Du har inte visat att du inte kunde ansöka om visum i förväg, vilket krävs för visum vid gränsen.', allvar: 'Sällsynt',
      betyder: 'Gäller bara ansökan om visum vid gränsen. Gränsmyndigheten anser att du kunde ha sökt i förväg på en ambassad.',
      ambassad: 'Visum vid gränsen är ett undantag för oförutsedda och tvingande skäl.',
      starker: ['Bevis på att resan var oförutsedd och brådskande, till exempel ett sjukdoms- eller dödsfall'],
      vag: 'Sök på vanligt sätt hos ambassad eller konsulat.' },
  ];
  const valda = new Set([9]);
  const reasons = document.getElementById('reasons'), expl = document.getElementById('expl');
  reasons.innerHTML = SKAL.map(s => `<label class="reason"><span class="no">${s.n}.</span><input type="checkbox" value="${s.n}" ${valda.has(s.n) ? 'checked' : ''}><span class="bx"></span><span>${esc(s.kort)}</span></label>`).join('');

  function render() {
    const lista = SKAL.filter(s => valda.has(s.n));
    if (!lista.length) { expl.innerHTML = '<p class="intro">Kryssa i de skäl som är markerade på ditt avslag. Exemplet visar skäl 9, det vanligaste.</p>'; }
    else expl.innerHTML = (lista.length > 1 ? `<p class="intro" style="margin-bottom:22px"><b>${lista.length} skäl.</b> När flera skäl anges hänger de ofta ihop, och ett svagt underlag på en punkt påverkar bedömningen av de andra. Bemöt alla skäl, inte bara det som verkar viktigast.</p>` : '') +
      lista.map(s => `<div class="expl"><h3><span>Skäl ${s.n} · ${esc(s.allvar)}</span>${esc(s.betyder)}</h3>
        <dl><div><dt>Så brukar ambassaden resonera</dt><dd>${esc(s.ambassad)}</dd></div>
        <div><dt>Det här stärker nästa ansökan eller ett överklagande</dt><dd><ul>${s.starker.map(x => `<li>${esc(x)}</li>`).join('')}</ul></dd></div>
        <div><dt>Väg framåt</dt><dd>${esc(s.vag)}</dd></div></dl></div>`).join('');
    const q = new URLSearchParams({ typ: 'visum', skede: 'beslut', myndighet: 'Ambassad / generalkonsulat', kalla: 'visumavslag', text: lista.length ? `Avslag på visum. Ikryssade skäl: ${lista.map(s => s.n).join(', ')}.` : '' });
    document.getElementById('cta').href = '/ansok/?' + q;
  }
  reasons.addEventListener('change', e => { const v = +e.target.value; e.target.checked ? valda.add(v) : valda.delete(v); render(); });
  render();
}
