# Examenopdracht Front-end Web Development & Web Services

> Schrap hierboven eventueel wat niet past

- Student: VOORNAAM NAAM
- Studentennummer: xxxxxxxxx
- E-mailadres: <voornaam.naam@student.hogent.be>
- Student: VOORNAAM NAAM
- Studentennummer: xxxxxxxxx
- E-mailadres: <voornaam.naam@student.hogent.be>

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

De recepten en ingrediënten zijn enkel zichtbaar na het aanmelden. Maak een account aan via **Registreren**, of meld aan met een gebruiker uit de seed van de back-end (bv. `pieter.vanderhelst@hogent.be` met wachtwoord `12345678`).

## Testen

> Schrijf hier hoe we de testen uitvoeren (.env bestanden aanmaken, commando's om uit te voeren...)

## Docker

> Schrijf hier hoe we de applicatie starten/stoppen in Docker (commando's om uit te voeren...)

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
```

`AUTH_JWT_SECRET` is verplicht: zonder secret kan de API geen tokens aanmaken (aanmelden en registreren geven dan een 500). Genereer er een met `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.

Optioneel (de standaardwaarde staat tussen haakjes): `AUTH_JWT_EXPIRATION_INTERVAL` (3600 seconden), `AUTH_JWT_AUDIENCE` en `AUTH_JWT_ISSUER` (`recipes.local`), `AUTH_HASH_LENGTH` (32), `AUTH_HASH_TIME_COST` (6) en `AUTH_HASH_MEMORY_COST` (65536).

Start daarna de databank, voer de migraties en de seed uit en start de API:

```bash
cd recipes-api
pnpm install
docker compose up -d
pnpm db:migrate
pnpm db:seed
pnpm start:dev
```

De seed maakt gebruikers aan met wachtwoord `12345678`, onder wie een admin (`thomas.aelbrecht@hogent.be`).

### API-documentatie (Swagger)

Als de API draait, vind je de Swagger UI op <http://localhost:3000/docs> en de OpenAPI-specificatie op <http://localhost:3000/docs-json>. Pas de poort aan als je een andere `PORT` gebruikt.

Om de beveiligde routes uit te proberen: voer `POST /api/sessions` uit met een gebruiker uit de seed, kopieer het token uit de response en plak het bij **Authorize**.

### Ingrediënten en tags van een recept

Ingrediënten en tags beheer je via `/api/ingredients` en `/api/tags`. Je koppelt ze aan een recept in de body van `POST /api/recipes` of `PUT /api/recipes/:id`:

```json
{
  "name": "Spaghetti bolognese",
  "description": "Klassieke pasta met tomatensaus en gehakt.",
  "servings": 4,
  "ingredients": [{ "ingredientId": 1, "amount": 400, "unit": "g" }],
  "tagIds": [1]
}
```

- `unit` is `g`, `kg`, `ml`, `l` of `stuk`; `amount` is een geheel getal
- `ingredients` en `tagIds` zijn optioneel: laat je ze weg bij een `PUT`, dan blijven ze ongewijzigd; een lege array maakt ze leeg
- `GET /api/recipes` geeft per recept de tags terug, `GET /api/recipes/:id` ook de ingrediënten

### Foto's (RustFS)

Receptfoto's worden met Multer ontvangen en bewaard in [RustFS](https://rustfs.com), een S3-compatibele objectopslag die `docker compose up -d` mee opstart. De API maakt de bucket zelf aan bij het opstarten.

- Uploaden: `PUT /api/recipes/:id/image` met `multipart/form-data` en het bestand in het veld `image` (JPEG, PNG of WebP, max. 5 MB)
- Verwijderen: `DELETE /api/recipes/:id/image`
- Webconsole: <http://localhost:9001/rustfs/console/> (aanmelden met `devstorage` / `devstoragepwd`)

`STORAGE_ACCESS_KEY` en `STORAGE_SECRET_KEY` moeten overeenkomen met `RUSTFS_ACCESS_KEY` en `RUSTFS_SECRET_KEY` in `docker-compose.yml`. Optioneel: `STORAGE_ENDPOINT` (`localhost`), `STORAGE_PORT` (9000), `STORAGE_USE_SSL` (`false`), `STORAGE_BUCKET` (`recipe-images`) en `STORAGE_PUBLIC_URL` (`http://localhost:9000`, de URL waarop de browser de foto's ophaalt).

## Testen

> Schrijf hier hoe we de testen uitvoeren (.env bestanden aanmaken, commando's om uit te voeren...)

## Docker

> Schrijf hier hoe we de applicatie starten/stoppen in Docker (commando's om uit te voeren...)
