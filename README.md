# Examenopdracht Front-end Web Development & Web Services

> Schrap hierboven eventueel wat niet past

- Student: Leandro Rimaux
- Studentennummer: 202303105
- E-mailadres: <leandro.rimaux@student.hogent.be>
- Student: Bryan Lushnjari
- Studentennummer: 202408992
- E-mailadres: <bryan.lushnjari@student.hogent.be>

## Vereisten

> Vul de vereisten eventueel aan

Ik verwacht dat volgende software reeds geïnstalleerd is:

- [NodeJS](https://nodejs.org)
- [pnpm](https://pnpm.io)
- [MySQL Community Server](https://dev.mysql.com/downloads/mysql/)

> Je kan ook een aparte README per project (in de respectievelijke map) voorzien. Verwijs er dan hier naar.

## Front-end

## Opstarten

Maak een bestand `.env` aan in de map `recipes-frontend` met de URL van de API:

```ini
VITE_API_URL='http://localhost:3000/api'
```

Start daarna de front-end (de back-end moet draaien):

```bash
cd recipes-frontend
pnpm install
pnpm dev
```

De app draait op <http://localhost:5173>. Alle pagina's (recepten, weekplanning, ingrediënten en tags) zijn enkel zichtbaar na het aanmelden. Maak een account aan via **Registreren**, of meld aan met een gebruiker uit de seed van de back-end (bv. `jonas.peeters@example.com` met wachtwoord `12345678`).

Wat je kan doen:

- **Recepten**: toevoegen, bewerken en verwijderen, met ingrediënten (hoeveelheid en eenheid), bereidingsstappen (toevoegen, verplaatsen, verwijderen), tags en een foto.
- **Weekplanning**: per dag recepten inplannen voor een aantal personen. De detailpagina toont de week en de boodschappenlijst met de hoeveelheden opgeteld en omgerekend.
- **Ingrediënten** en **tags** beheren.
- **Gebruikers** (enkel voor een admin, bv. `sofie.willems@example.com` met wachtwoord `12345678`): alle accounts bekijken en andere gebruikers verwijderen. Een gewone gebruiker ziet de link niet en wordt van `/users` doorgestuurd naar de recepten.
- Licht en donker thema via het zon/maan-icoon.

### Installeren als app (PWA)

De front-end is een Progressive Web App ([vite-plugin-pwa](https://vite-pwa-org.netlify.app)): bij `pnpm build` maakt de plugin een manifest en een service worker. Je kan de app installeren via het installeer-icoon in de adresbalk van Chrome/Edge (op een gsm: **Toevoegen aan startscherm**). Ze opent dan in een eigen venster met eigen icoon. De app-schil (html, js, css, iconen) staat in de cache, zodat de app ook zonder internet opent. Gegevens komen altijd van de API.

De service worker draait enkel in de gebouwde versie (Docker, online, of `pnpm build` gevolgd door `pnpm preview`), niet bij `pnpm dev`. Controleren kan in de DevTools van de browser, tab **Application** (Manifest en Service workers).

## Testen

De e2e-testen gebruiken [Playwright](https://playwright.dev). Installeer eenmalig de browser:

```bash
cd recipes-frontend
pnpm exec playwright install chromium
```

Start de back-end met een geseede databank (zie [Back-end > Opstarten](#opstarten-1)): de testen melden zich aan met `jonas.peeters@example.com` en voegen een recept toe en verwijderen het weer. Playwright start de front-end zelf (`pnpm dev`), de `.env` van hierboven moet dus bestaan.

```bash
pnpm test      # alle testen in de terminal
pnpm test:ui   # met de Playwright UI (vink het project "chromium" aan)
```

Het rapport van de laatste run open je met `pnpm exec playwright show-report`.

## Docker

De front-end wordt gebouwd met Node en geserveerd door nginx (`Dockerfile`, `nginx.conf`). `VITE_API_URL` wordt bij het bouwen in de app gezet en staat als build-argument in `docker-compose.yml`.

```bash
cd recipes-frontend
docker compose up -d --build   # starten op http://localhost
docker compose down            # stoppen
```

De back-end moet `http://localhost` toelaten in `CORS_ORIGINS`, bv. `CORS_ORIGINS=["http://localhost:5173","http://localhost"]` in `.env.docker-local`.

Online (vichogent) staat de front-end als extra service in dezelfde `docker-compose.yml` als de back-end, met `VITE_API_URL: https://<groep>-webservices.vichogent.be/api` als build-argument en poort `80:80`.

## Back-end

## Opstarten

Maak een bestand `.env` aan in de map `recipes-api`:

```ini
NODE_ENV=development
PORT=3000
DATABASE_URL=mysql://devusr:devpwd@localhost:3307/recipes?allowPublicKeyRetrieval=true
CORS_ORIGINS=["http://localhost:5173"]
CORS_MAX_AGE=10800
AUTH_JWT_SECRET=<een lange willekeurige string>
STORAGE_ACCESS_KEY=devstorage
STORAGE_SECRET_KEY=devstoragepwd
LOG_LEVELS=["log","error","warn","debug"]
```

`AUTH_JWT_SECRET` is verplicht: zonder secret kan de API geen tokens aanmaken (aanmelden en registreren geven dan een 500). Genereer er een met `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.

Optioneel (de standaardwaarde staat tussen haakjes): `LOG_LEVELS` (`["log","error","warn"]`), `LOG_DISABLED` (`false`), `AUTH_JWT_EXPIRATION_INTERVAL` (3600 seconden), `AUTH_JWT_AUDIENCE` en `AUTH_JWT_ISSUER` (`recipes.local`), `AUTH_HASH_LENGTH` (32), `AUTH_HASH_TIME_COST` (6) en `AUTH_HASH_MEMORY_COST` (65536).

Start daarna de databank en de foto-opslag, start de API (die voert de migraties zelf uit bij het opstarten) en vul de databank met de seed:

```bash
cd recipes-api
pnpm install
docker compose up -d
pnpm start:dev
pnpm db:seed   # in een tweede terminal, nadat de API gestart is
```

`pnpm db:migrate` voert de migraties uit zonder de API te starten.

De seed maakt gebruikers aan met wachtwoord `12345678`, onder wie een admin (`sofie.willems@example.com`) en twee gewone gebruikers met elk een weekplanning (`jonas.peeters@example.com` en `emma.claes@example.com`).

### API-documentatie (Swagger)

Als de API draait, vind je de Swagger UI op <http://localhost:3000/docs> en de OpenAPI-specificatie op <http://localhost:3000/docs-json>. Pas de poort aan als je een andere `PORT` gebruikt.

Om de beveiligde routes uit te proberen: voer `POST /api/sessions` uit met een gebruiker uit de seed, kopieer het token uit de response en plak het bij **Authorize**.

### Ingrediënten, stappen en tags van een recept

Ingrediënten en tags beheer je via `/api/ingredients` en `/api/tags`. Je koppelt ze aan een recept in de body van `POST /api/recipes` of `PUT /api/recipes/:id`:

```json
{
  "name": "Spaghetti bolognese",
  "description": "Klassieke pasta met tomatensaus en gehakt.",
  "servings": 4,
  "ingredients": [{ "ingredientId": 1, "amount": 400, "unit": "g" }],
  "instructions": ["Snipper de ui.", "Bak het gehakt rul."],
  "tagIds": [1]
}
```

- `unit` is `g`, `kg`, `ml`, `l` of `stuk`; `amount` is een geheel getal
- `instructions` zijn de bereidingsstappen in volgorde (elk 1 tot 1000 tekens), bewaard als JSON-array in de kolom `instructions`
- `ingredients`, `instructions` en `tagIds` zijn optioneel: laat je ze weg bij een `PUT`, dan blijven ze ongewijzigd; een lege array maakt ze leeg
- `GET /api/recipes` geeft per recept de tags terug, `GET /api/recipes/:id` ook de ingrediënten en de stappen

### Weekplanning en boodschappenlijst

Elke gebruiker beheert zijn eigen weekplanningen via `/api/meal-plans` (een admin ziet alle planningen). De planning van iemand anders geeft een 404. Je plant recepten in de body van `POST` of `PUT`:

```json
{
  "weekStart": "2026-12-14",
  "recipes": [{ "recipeId": 1, "day": 1, "servings": 2 }]
}
```

- `weekStart` is een datum `YYYY-MM-DD`, `day` loopt van 1 (maandag) tot 7 (zondag), `servings` is het aantal personen
- bij een `PUT` worden de geplande recepten volledig vervangen
- `GET /api/meal-plans/:id/shopping-list` berekent de boodschappenlijst: alle ingrediënten van de week, omgerekend naar het geplande aantal porties en opgeteld per ingrediënt (bv. 1500 g wordt 1.5 kg)

### Foto's (RustFS)

Receptfoto's worden met Multer ontvangen en bewaard in [RustFS](https://rustfs.com), een S3-compatibele objectopslag die `docker compose up -d` mee opstart. De API maakt de bucket zelf aan bij het opstarten.

- Uploaden: `PUT /api/recipes/:id/image` met `multipart/form-data` en het bestand in het veld `image` (JPEG, PNG of WebP, max. 5 MB)
- Verwijderen: `DELETE /api/recipes/:id/image`
- Webconsole: <http://localhost:9001/rustfs/console/> (aanmelden met `devstorage` / `devstoragepwd`)

`STORAGE_ACCESS_KEY` en `STORAGE_SECRET_KEY` moeten overeenkomen met `RUSTFS_ACCESS_KEY` en `RUSTFS_SECRET_KEY` in `docker-compose.yml`. Optioneel: `STORAGE_ENDPOINT` (`localhost`), `STORAGE_PORT` (9000), `STORAGE_USE_SSL` (`false`), `STORAGE_BUCKET` (`recipe-images`) en `API_PUBLIC_URL` (`http://localhost:3000`, de publieke URL van de API). De browser haalt een foto op via `GET /api/recipes/:id/image`: de API stuurt ze door vanuit RustFS, zodat de opslag zelf niet publiek bereikbaar moet zijn.

## Testen

De integratietesten starten zelf een MySQL-databank in Docker via [Testcontainers](https://testcontainers.com) en voeren de migraties uit. Docker moet dus draaien. De foto-opslag wordt in de testen vervangen door een nep-versie, RustFS hoeft niet te draaien.

Maak een bestand `.env.test` aan in de map `recipes-api`:

```ini
NODE_ENV=testing
PORT=3000
CORS_ORIGINS=["http://localhost:5173"]
CORS_MAX_AGE=10800
AUTH_JWT_SECRET=<een lange willekeurige string>
AUTH_JWT_AUDIENCE=recipes.hogent.be
AUTH_JWT_ISSUER=recipes.hogent.be
AUTH_HASH_LENGTH=32
AUTH_HASH_TIME_COST=6
AUTH_HASH_MEMORY_COST=65536
LOG_DISABLED=true
```

`DATABASE_URL` hoort hier niet bij: die zet Testcontainers zelf.

```bash
cd recipes-api
pnpm test            # unit-testen
pnpm test:e2e        # integratietesten
pnpm test:e2e:cov    # integratietesten met coverage (rapport in coverage/lcov-report/index.html)
```

## Docker

De volledige back-end (API, databank en foto-opslag) start met `docker-compose-backend.yml`. Maak eerst een bestand `.env.docker-local` aan in de map `recipes-api`:

```ini
NODE_ENV=production
PORT=3000
CORS_ORIGINS=["http://localhost:5173"]
CORS_MAX_AGE=10800
DATABASE_URL=mysql://devusr:devpwd@db:3306/recipes?allowPublicKeyRetrieval=true
LOG_LEVELS=["log","error","warn"]
LOG_DISABLED=false
AUTH_JWT_SECRET=<een lange willekeurige string>
STORAGE_ENDPOINT=storage
STORAGE_PORT=9000
STORAGE_ACCESS_KEY=devstorage
STORAGE_SECRET_KEY=devstoragepwd
API_PUBLIC_URL=http://localhost:3000
```

`db` en `storage` zijn de namen van de services in de compose-file (de interne DNS van Docker). Stop eerst de development-containers (`docker compose down`), anders is poort 9000 al bezet.

```bash
cd recipes-api
docker compose -f docker-compose-backend.yml up -d --build   # starten
docker compose -f docker-compose-backend.yml down            # stoppen
```

De API draait op <http://localhost:3000/api> en voert de migraties uit bij het opstarten. Bij de eerste start kan de API een paar keer herstarten tot MySQL klaar is (`restart: unless-stopped`). De databank is bereikbaar op poort 3308, zo seed je ze:

```bash
DATABASE_URL="mysql://devusr:devpwd@localhost:3308/recipes?allowPublicKeyRetrieval=true" pnpm exec tsx src/drizzle/seed.ts
```

### Online (vichogent)

Op de server: clone de repository met een deploy key, maak een `.env.production` aan met dezelfde inhoud als `.env.docker-local` (met `CORS_ORIGINS` en `API_PUBLIC_URL` aangepast naar de online URL's), verwijs in `docker-compose-backend.yml` bij `env_file` naar `.env.production` en start met `docker compose -f docker-compose-backend.yml up -d --build`. Seeden kan via een SSH-tunnel: `ssh vicuser@vichogent.be -p <poort> -L 3308:localhost:3308` en daarna het seed-commando hierboven.
