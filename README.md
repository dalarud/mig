# Vidare

Vägledning i migrations-, visum- och medborgarskapsärenden. Projektet innehåller en publik webbplats, ett ansökningsformulär och en baksida där ärenden bedöms och prissätts.

**Läs först:** [KONCEPT.md](KONCEPT.md). Där finns namn, positionering, affärsmodell, avgiftstrappa och juridiska förutsättningar.

## Kör lokalt

Kräver Node 20 eller senare. Inga beroenden behöver installeras.

```bash
ADMIN_PASSWORD='välj-ett-långt-lösenord' npm start
npm run demo   # valfritt: lägger in fem påhittade exempelärenden
```

- Publik sida: http://localhost:3000
- Ansökan: http://localhost:3000/ansok/
- Verktyg: http://localhost:3000/verktyg/
- Baksida: http://localhost:3000/admin/

## Struktur

| Fil | Innehåll |
|---|---|
| `server.js` | Server, API, inloggning, lagring i `data/arenden.json` |
| `public/modell.js` | **Affärsmodellen**: tjänster, priser, nivåer, kriterier och matris. Ändra här. |
| `public/index.html` | Publik sida (platshållare inom `[hakparenteser]`) |
| `public/verktyg/` | Gratisverktyg: Beslutsröntgen, Fristkollen, Väntat för länge? och Visumavslag förklarat. Körs helt i webbläsaren. |
| `public/ansok/` | Ansökningsformulär i fyra steg med fristvarning |
| `public/admin/` | Baksida: inkorg, bedömning, prisförslag, erbjudandetext, anteckningar, gallring |
| `public/integritet.html` | Utkast till integritetspolicy |

## Innan skarp drift

Ärendena innehåller känsliga personuppgifter. Kör servern bakom HTTPS på en EU-host med krypterad disk och säkerhetskopior, och helst med tvåfaktorsinloggning framför `/admin`. Se KONCEPT.md, avsnitt 8.
