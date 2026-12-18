# Dossier

## 📋 Studentgegevens

- **Student:** Leandro Rimaux
- **Studentennummer:** 202303105
- **E-mailadres:** <leandro.rimaux@student.hogent.be>
- **Student:** Bryan Lushnjari
- **Studentennummer:** 202408992
- **E-mailadres:** <bryan.lushnjari@student.hogent.be>
- **GitHub repository:** https://github.com/brylush/lushnjaririmaux-frontendweb
- **Online versies:**
  - **Back-end:** https://ws19-webservices.vichogent.be/docs
  - **Front-end:** https://ws19-frontendweb.vichogent.be

## 🔐 Logingegevens

### Lokale omgeving

- **E-mailadres**: <sofie.willems@example.com>
- **Wachtwoord**: 12345678
- **Rol**: admin

- **E-mailadres**: <jonas.peeters@example.com>
- **Wachtwoord**: 12345678
- **Rol**: user

### Online omgeving

- **E-mailadres**: <sofie.willems@example.com>
- **Wachtwoord**: 12345678
- **Rol**: admin

- **E-mailadres**: <jonas.peeters@example.com>
- **Wachtwoord**: 12345678
- **Rol**: user

## 📖 Projectbeschrijving

**Onze webapplicatie** is bedoelt voor als je je recepten wilt bijhouden, je maaltijden wilt plannen voor de week en automatisch dan je boodschappenlijstje te maken.
**Het doel** is dus om makkelijker bij te houden wat je allemaal wil eten op een week, om snel je eigen recepten te zien en te kunnen inplannen en om ook snel te zien wat je allemaal in de winkel moet gaan halen.
**De doelgroep** is iedereen die eigenlijk zelf thuis kookt en maaltijden op voorhand wilt plannen.
**De functionaliteiten** zijn vooral dus je eigen recepten kunnen zien, aanmaken, bewerken, weekplanning kunnen zien, boodschappenlijstje, accounts om alles van jezelf bij te houden en ook PWA om het te kunnen installeren op je gsm voor snel de boodschappenlijst te zien in de winkel.

![ERD](erd.png)

De databank bevat 8 tabellen, waarvan 3 tussentabellen voor veel-op-veelrelaties.
- **users**: de accounts. `roles` is een JSON-lijst (`user`, `admin`), het wachtwoord staat er enkel gehasht (argon2).
- **recipes**: de recepten, gedeeld door alle gebruikers. `instructions` is een JSON-lijst met de bereidingsstappen in volgorde: een stap heeft geen eigen velden en geen zin zonder zijn recept, dus een aparte tabel zou enkel extra joins vragen. `image_key` verwijst naar de foto in RustFS (null = geen foto).
- **ingredients** en **tags**: lijsten met een unieke naam, die je over recepten heen hergebruikt.
- **recipe_ingredients** (veel-op-veel recept ↔ ingrediënt): met `amount` en `unit` (bv. 500 g). De samengestelde sleutel (recept, ingrediënt) zorgt dat een ingrediënt maar één keer per recept voorkomt. Een ingrediënt dat nog in een recept zit, kan niet verwijderd worden (`no action`). Een recept verwijderen verwijdert zijn ingrediëntlijnen mee (`cascade`).
- **recipe_tags** (veel-op-veel recept ↔ tag): een tag of recept verwijderen haalt enkel de koppeling weg.
- **meal_plans**: een weekplanning van één gebruiker (één-op-veel), die start op een maandag (`week_start`). Wordt een gebruiker verwijderd, dan verdwijnen zijn weekplanningen mee.
- **meal_plan_recipes** (veel-op-veel weekplanning ↔ recept): welk recept op welke dag (`day` 1–7), voor hoeveel personen (`servings`). Uit deze tabel, samen met `recipe_ingredients`, maakt de API de boodschappenlijst: de hoeveelheden worden omgerekend van de porties van het recept naar het geplande aantal personen, en per ingrediënt opgeteld.

## ✅ Ontvankelijkheidscriteria

- [x] Het project van Web Services voldoet aan **alle** ontvankelijkheidscriteria zoals beschreven in de rubrics.
- [x] Het project van Front-end Web Development voldoet aan **alle** ontvankelijkheidscriteria zoals beschreven in de rubrics.

## 🚀 Extra technologieën

### Front-end Web Development

- [vite-plugin-pwa](https://www.npmjs.com/package/vite-plugin-pwa) (Progressive Web App)
  - De app is installeerbaar op gsm en pc, met eigen icoon en een eigen venster zonder adresbalk. Zo heb je je weekplanning en boodschappenlijst in de winkel met één tik open.
  - De plugin maakt bij het bouwen een manifest en een service worker (Workbox). De app-schil staat in de cache: de app laadt sneller en opent ook zonder internet. Elke URL valt terug op `index.html`, zodat React Router ook offline werkt. Gegevens komen altijd van de API, zodat je nooit verouderde recepten ziet.
  - `registerType: 'autoUpdate'`: zodra een nieuwe versie online staat, vervangt de service worker de oude bij het volgende bezoek.

### Web Services

- [multer](https://www.npmjs.com/package/multer) (via `FileInterceptor` van `@nestjs/platform-express`) en [minio](https://www.npmjs.com/package/minio) met [RustFS](https://rustfs.com) als opslag (foto's uploaden)
  - Bij elk recept kun je een foto opladen (JPEG, PNG of WebP, max. 5 MB). Een recept met een foto is veel herkenbaarder in het overzicht en op de weekplanning.
  - Multer leest het bestand uit een `multipart/form-data`-request (`PUT /api/recipes/:id/image`). Een `ParseFilePipe` controleert het type en de grootte en geeft anders een 400 met een duidelijke foutboodschap.
  - De foto's staan niet in MySQL maar in RustFS, een S3-compatibele objectopslag die als extra service in de docker-compose draait. Zo blijft de databank klein: in de tabel `recipes` staat enkel de sleutel (`image_key`). De `minio`-client praat met RustFS via de standaard S3-API, dus dezelfde code werkt ook met MinIO of Amazon S3.
  - Elke upload krijgt een willekeurige naam (UUID), zodat namen niet te raden zijn en twee uploads nooit botsen. Een foto vervangen of verwijderen ruimt het oude bestand in de opslag op. De `StorageService` maakt de bucket automatisch aan bij het opstarten, zodat een lege opslag meteen werkt.
  - De API geeft de foto terug via `GET /api/recipes/:id/image`. De opslag zelf is niet publiek bereikbaar. De URL krijgt een versie (`?v=...`), zodat de browser na het vervangen de nieuwe foto toont in plaats van de oude uit de cache.
  - Waarom RustFS in plaats van MinIO: het officiële MinIO-image wordt niet meer verdeeld. RustFS is een drop-in vervanger die dezelfde S3-API spreekt.

## 🤔 Reflectie

**Wat heb je geleerd?**

- **Leandro:** Hoe je een REST API in lagen opbouwt en veel-op-veelrelaties met extra kolommen modelleert, en hoe je een React-app met formulieren, SWR en Docker online zet.
- **Bryan:** Hoe je een NestJS-project opzet en routes beveiligt met JWT, guards en rollen.

**Wat vond je goed aan dit project?**

- **Leandro:** Dat het een echt bruikbare app is geworden: van recept tot boodschappenlijst.
- **Bryan:** Dat we zelf een onderwerp konden kiezen en de boodschappenlijst echt iets doet.

**Wat zou je anders doen?**

- **Leandro:** Vroeger beginnen dat alles goed optijd afgeraakt.
- **Bryan:** Vroeger beginnen dat alles goed optijd afgeraakt.

**Wat waren de grootste uitdagingen?**

- **Leandro:** De foto-upload met een aparte opslag en het online zetten op vichogent, met CORS en Docker.
- **Bryan:** De authenticatie en autorisatie correct krijgen op alle routes.

**Wat zou je behouden aan de cursus?**

- **Leandro:** De opbouw per hoofdstuk met een voorbeeldapplicatie die je stap voor stap volgt.
- **Bryan:** De duidelijke uitleg van authenticatie en testen.

**Wat zou je toevoegen/aanpassen?**

- **Leandro:** Meer uitleg over het online zetten.
- **Bryan:** Meer uitleg over het online zetten.
### Reflectie groepswerk

**Hoe verliep het groepswerk?**

- **[Leandro]:**

  - [ ] Ik heb minder bijgedragen dan mijn groepsgenoot
  - [x] Ik heb evenveel bijgedragen als mijn groepsgenoot
  - [ ] Ik heb meer bijgedragen dan mijn groepsgenoot

- **[Bryan]:**
  - [ ] Ik heb minder bijgedragen dan mijn groepsgenoot
  - [x] Ik heb evenveel bijgedragen als mijn groepsgenoot
  - [ ] Ik heb meer bijgedragen dan mijn groepsgenoot

**Welke functionaliteiten heeft elk groepslid toegevoegd voor Web Services?**

- **[Leandro]:**
  - Datalaag met Drizzle: schema, migraties (ook bij het opstarten), seed en connectie die sluit bij afsluiten
  - CRUD voor ingrediënten en tags, en recepten met ingrediënten (hoeveelheid en eenheid), tags en bereidingsstappen
  - Weekplanning (CRUD) en de boodschappenlijst-route op basis van de bouwfunctie
  - Foto-upload met Multer en RustFS (extra technologie)(samengezeten)
  - Gebruikers bijwerken en verwijderen, toegangscontrole (`CheckUserAccessGuard`, `me`) en duidelijke foutboodschappen (validatie, 409 bij duplicaten)
  - Logging, CORS, API-documentatie met Swagger
  - Integratietesten met Testcontainers voor alle entiteiten
    
- **[Bryan]:**
  - Opzet van het NestJS-project, health-route en API-prefix
  - Eerste receptmodule: DTO's en CRUD-routes (nog met mock data)
  - Boodschappenlijst: eenheden omrekenen en de functie die de lijst opbouwt (`buildShoppingList`)
  - Foto-upload met Multer en RustFS (extra technologie)(samengezeten)
  - Gebruikers en authenticatie: user-module, registreren, aanmelden met JWT (`POST /api/sessions`), guards en decorators (`@Public`, `@Roles`)

**Welke functionaliteiten heeft elk groepslid toegevoegd voor Front-end Web Development?**

- **[Leandro]:**
  - Alleen gedaan

- **[Bryan]:**
  - Geen front-end
