# Så får du Vidare i skarp drift – gratis

Den här guiden tar dig från noll till en fungerande webbplats med HTTPS, ansökningar, dokumentuppladdning, e-post och dagliga säkerhetskopior. Allt ligger inom EU och kostar 0 kr.

Det tar ungefär en timme första gången. Du behöver inte kunna programmera, men du kommer att klistra in några kommandon.

| Del | Tjänst | Kostnad |
|---|---|---|
| Server | Oracle Cloud, gratisnivån *Always Free*, datacenter i Stockholm eller Frankfurt | 0 kr |
| Adress | DuckDNS, t.ex. `vidare-hjalp.duckdns.org` | 0 kr |
| HTTPS | Let's Encrypt, ordnas automatiskt av programmet Caddy | 0 kr |
| E-post | Brevo, gratisnivån (300 mejl per dag) | 0 kr |
| Betalning (valfritt) | Stripe. Utan Stripe faktureras den som accepterar i stället. | Ingen fast avgift, bara en avgift per betalning |

> **Innan riktiga ärenden tas emot**, se avsnittet *Innan du tar emot riktiga ansökningar* längst ned.

---

## 1. Skapa ett konto hos Oracle Cloud

1. Gå till **oracle.com/cloud/free** och välj *Start for free*.
2. Välj **hemregion**: *Sweden Central (Stockholm)* eller *Germany Central (Frankfurt)*. Den går inte att ändra senare, och det är där all data kommer att ligga.
3. Oracle ber om ett betalkort för att kontrollera att du är en verklig person. Gratisresurserna (*Always Free*) debiteras inte.

**Bra att veta:** Oracle kan stänga av gratisservrar som har varit nästan helt overksamma i en vecka. En webbplats med få besökare kan räknas som overksam. Det skyddar du dig mot genom att uppgradera kontot till *Pay As You Go* under *Billing* → *Upgrade*. Gratisresurserna förblir gratis, men då bör du bara skapa sådant som är märkt *Always Free eligible*.

## 2. Skapa servern

1. I Oracles meny: **Compute → Instances → Create instance**.
2. **Image:** välj *Canonical Ubuntu 24.04*.
3. **Shape:** välj *VM.Standard.E2.1.Micro* (AMD) eller *VM.Standard.A1.Flex* med 1 OCPU och 6 GB (Ampere). Båda är märkta *Always Free eligible* och räcker gott.
   - Får du felet *Out of host capacity*, prova den andra typen eller försök igen senare.
4. **SSH keys:** välj *Generate a key pair for me* och **ladda ner den privata nyckeln**. Den behövs för att logga in och kan inte hämtas igen.
5. **Networking:** se till att *Assign a public IPv4 address* är valt.
6. Klicka *Create*. När servern är igång står dess **publika IP-adress** på sidan. Skriv upp den.

## 3. Öppna för webbtrafik

Oracle blockerar webbtrafik som standard. Så här öppnar du:

1. Klicka på serverns *Virtual cloud network* → *Security Lists* → *Default Security List*.
2. **Add Ingress Rules**, två gånger:
   - Source CIDR `0.0.0.0/0`, IP Protocol *TCP*, Destination Port **80**
   - Source CIDR `0.0.0.0/0`, IP Protocol *TCP*, Destination Port **443**

Installationsskriptet öppnar samma portar i serverns egen brandvägg.

## 4. Skaffa en adress hos DuckDNS

1. Gå till **duckdns.org** och logga in, till exempel med ett Google- eller GitHub-konto.
2. Skriv ett namn, till exempel `vidare-hjalp`, och klicka *add domain*.
3. Fyll i serverns IP-adress i fältet *current ip* och klicka *update ip*.

Adressen blir `vidare-hjalp.duckdns.org`. Vill du byta till en egen domän senare kör du bara installationen igen med det nya namnet.

## 5. Skapa e-post hos Brevo

1. **Skaffa först en separat e-postadress för Vidare**, till exempel en ny adress hos Proton Mail eller Gmail. Använd inte din privata adress: avsändaren syns för de sökande, och du vill inte synas med namn.
2. Skapa ett gratiskonto på **brevo.com**.
3. **Senders, domains & dedicated IPs → Senders → Add a sender:** lägg till Vidare-adressen och bekräfta den via mejlet du får.
4. **SMTP & API → API keys → Generate a new API key.** Kopiera nyckeln. Den visas bara en gång.

Mejl från en gratisadress kan ibland hamna i skräpposten. Med en egen domän senare blir det bättre.

## 5 b. Betalning med Stripe (valfritt)

Utan Stripe fungerar allt ändå. Den som accepterar ett erbjudande får då veta att en faktura kommer, och du får ett mejl om att skicka den. Kostnadsfria erbjudanden behöver aldrig någon betalning.

Med Stripe betalar personen direkt när hen accepterar, och ärendet blir aktivt av sig självt.

1. Skapa ett konto på **stripe.com**. Stripe kräver att verksamheten är registrerad och har ett bankkonto för utbetalningar.
2. Under **Settings → Payment methods** väljer du vilka betalsätt som ska erbjudas, till exempel kort. Har ditt konto fler alternativ, som Klarna eller Swish, visas de automatiskt i kassan när du slår på dem.
3. **Developers → API keys:** kopiera den hemliga nyckeln (`sk_live_…`). Börja gärna med testnyckeln (`sk_test_…`) och testkortet `4242 4242 4242 4242`.
4. **Developers → Webhooks → Add endpoint:**
   - adress: `https://DIN-ADRESS/api/stripe/webhook`
   - händelser: `checkout.session.completed` och `checkout.session.async_payment_succeeded`
   - Kopiera sedan *Signing secret* (`whsec_…`).

Installationsskriptet frågar efter båda nycklarna. Har du redan installerat kör du skriptet igen och tar Enter på resten av frågorna.

## 6. Installera Vidare på servern

**Logga in på servern.** Öppna Terminal (Mac) eller PowerShell (Windows) och skriv:

```bash
ssh -i sökväg/till/nyckeln.key ubuntu@SERVERNS-IP
```

Svara `yes` på frågan om att lita på servern. På Mac kan du behöva köra `chmod 600 sökväg/till/nyckeln.key` först.

**Hämta koden.** Koden ligger i ett privat GitHub-arkiv, så du behöver en åtkomstnyckel:

1. På GitHub: *Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token*.
2. Under *Repository access* väljer du bara `dalarud/mig`.
3. Under *Permissions* sätter du *Contents* till *Read-only*.
4. Kopiera nyckeln.

Skriv sedan på servern:

```bash
sudo apt-get update && sudo apt-get install -y git
git clone -b claude/upbeat-edison-ilye9v https://github.com/dalarud/mig.git vidare
```

När git frågar efter användarnamn skriver du ditt GitHub-namn. Som lösenord klistrar du in nyckeln.

**Installera:**

```bash
cd vidare
sudo bash deploy/installera.sh
```

Skriptet frågar efter:

- **Adressen**, till exempel `vidare-hjalp.duckdns.org`.
- **Lösenord till baksidan.** Lämnar du fältet tomt skapas ett starkt lösenord som visas en gång i slutet. Spara det i en lösenordshanterare.
- **Brevo-nyckeln, avsändaradressen och din adress för aviseringar.** Aviseringarna innehåller bara referensnummer och frist, aldrig namn eller ärendets innehåll.
- **Stripe-nycklarna** (valfritt, se 5 b).

Efter några minuter skriver skriptet ut adressen. Öppna den i webbläsaren. Första besöket kan ta en halv minut medan HTTPS-certifikatet hämtas.

## 7. Prova allt en gång

1. Skicka en testansökan till din egen e-postadress och ladda upp en bild.
2. Kontrollera att du fått **kvittot** och, efter ungefär en och en halv minut, **aviseringen**.
3. Logga in på `/admin/`, öppna ärendet, visa dokumentet och skicka en kompletteringslänk till dig själv. Ladda upp något via länken.
4. Skicka erbjudandet till dig själv, öppna länken och acceptera. Med Stripes testnyckel kan du betala med testkortet. Ärendet ska sedan stå som *Betalt* på baksidan.
5. Radera testärendet. Det kräver två klick.

---

## Drift i vardagen

| Vad | Hur |
|---|---|
| Uppdatera till senaste koden | `sudo vidare-uppdatera` |
| Ändra lösenord, adress eller e-post | `cd vidare && sudo bash deploy/installera.sh` (Enter behåller ett värde) |
| Se vad servern gör | `journalctl -u vidare -n 50` |
| Säkerhetskopior | Skapas varje natt i `/var/backups/vidare` och sparas i 30 dagar |
| Ladda hem den senaste kopian | på din egen dator: `ssh -i nyckeln.key ubuntu@SERVERNS-IP 'sudo sh -c "ls -t /var/backups/vidare/*.tar.gz \| head -1 \| xargs cat"' > vidare-kopia.tar.gz` |

Säkerhetskopiorna ligger på samma server. Ladda hem en kopia någon gång i månaden och förvara den krypterat, till exempel i en krypterad mapp. Då klarar du dig även om servern skulle försvinna.

**Var data finns:** ärenden ligger i `/var/lib/vidare/arenden.json` och dokument i `/var/lib/vidare/filer/`. Bara tjänstens eget konto kan läsa dem, och Oracle krypterar disken.

## Innan du tar emot riktiga ansökningar

- **Verksamhetsform och F-skatt.** Du behöver en registrerad verksamhet för att ta betalt. Se KONCEPT.md för för- och nackdelar med enskild firma, aktiebolag och ideell förening, bland annat vad som blir offentligt om dig.
- **Bisyssla.** Är du fortfarande statligt anställd, anmäl bisysslan till arbetsgivaren (7 § LOA).
- **Personuppgiftsbiträdesavtal.** Oracle och Brevo har sådana avtal som en del av sina villkor. Spara en kopia av dem. Du är personuppgiftsansvarig.
- **Gallring.** Integritetspolicyn lovar att ansökningar som inte leder till uppdrag raderas senast sex månader efter beskedet. Gå igenom arkivet varje månad.
- **Ansvarsförsäkring.** Överväg en konsultansvarsförsäkring.

Demoversionen på claude.ai påverkas inte av något av detta. Den kan ligga kvar som visningsexempel.
