# Vidare

Vägledning i migrations-, visum- och medborgarskapsärenden. Projektet innehåller en publik webbplats, ett ansökningsformulär och en baksida där ärenden bedöms och prissätts.

**Läs först:** [KONCEPT.md](KONCEPT.md). Där finns namn, positionering, affärsmodell, avgiftstrappa och juridiska förutsättningar.

## Kör lokalt

Kräver Node 20 eller senare. Inga beroenden behöver installeras.

```bash
ADMIN_PASSWORD='välj-ett-långt-lösenord' npm start
npm run demo   # valfritt: bygger en fristående demoversion i dist-demo/
```

- Publik sida: http://localhost:3000
- Ansökan: http://localhost:3000/ansok/
- Verktyg: http://localhost:3000/verktyg/
- Baksida: http://localhost:3000/admin/

## Struktur

| Fil | Innehåll |
|---|---|
| `server.js` | Server, API, inloggning, lagring i `data/arenden.json` och dokument i `data/filer/` |
| `public/modell.js` | **Affärsmodellen**: tjänster, priser, nivåer, kriterier och matris. Ändra här. |
| `public/index.html` | Publik sida |
| `public/verktyg/` | Gratisverktyg: Beslutsröntgen, Fristkollen, Väntat för länge? och Visumavslag förklarat. Körs helt i webbläsaren. |
| `public/ansok/` | Ansökan i fem steg: ärende, berättelse med vägledning, dokument (checklista per ärendetyp), situation och kontakt med sammanfattning. `komplettera/` tar emot dokument i efterhand via en personlig länk från baksidan. |
| `public/erbjudande/` | Erbjudandet som mottagaren öppnar via en personlig länk: ordinarie pris, rabatter, att betala, villkor. Accepteras med ett klick (kostnadsfritt) eller med betalning via Stripe. |
| `public/admin/` | Baksida: förstabedömning genererad från ansökan, inkorg, dokument (visa, ladda ner, radera, checklista över vad som saknas), kompletteringslänk, bedömning, prisförslag, erbjudandetext, anteckningar, gallring |
| `public/integritet.html` | Integritetspolicy |
| `scripts/bygg-demo.js` | Bygger en fristående demo i `dist-demo/` där API:t körs i webbläsaren |

## Dokument

Sökande kan ladda upp PDF, JPG, PNG, HEIC och Word (.docx), högst 10 MB per fil (4 MB på Netlify, där stora foton förminskas automatiskt i webbläsaren), 15 filer och 40 MB per ärende. Servern kontrollerar filens innehåll, inte bara filändelsen. Uppladdning kräver en nyckel som gäller i två timmar efter ansökan, eller 14 dagar när du skapar en kompletteringslänk på baksidan. Raderas ärendet raderas dokumenten.

## Skarp drift

Se **[DRIFT.md](DRIFT.md)**. Två gratis vägar:

- **Netlify** (enklast): koppla förrådet, sätt `ADMIN_PASSWORD`, klart. Sidorna i `public/` serveras direkt och API:t körs som funktionen `netlify/functions/api.mjs` med lagring i Netlify Blobs (`netlify/lagring.mjs`). Prova lokalt med `npm install && ADMIN_PASSWORD=test node scripts/netlify-lokal.mjs`.
- **Egen server**: drift i EU med Oracle Cloud, DuckDNS, automatisk HTTPS (Caddy), e-post via Brevo och dagliga säkerhetskopior. Installationen görs med `sudo bash deploy/installera.sh`.

Betalning slås på med `STRIPE_SECRET_KEY` och `STRIPE_WEBHOOK_SECRET`. Utan dem faktureras den som accepterar ett erbjudande.

E-post slås på med miljövariablerna `BREVO_API_KEY`, `MAIL_FROM` och `NOTIFY_TO`. Då får den sökande ett kvitto, du får en avisering utan personuppgifter, och besked kan skickas direkt från baksidan.

## Innan skarp drift

Ärendena innehåller känsliga personuppgifter. Kör servern bakom HTTPS på en EU-host med krypterad disk och säkerhetskopior, och helst med tvåfaktorsinloggning framför `/admin`. Se KONCEPT.md, avsnitt 8.
