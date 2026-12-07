# API-sopimus

## Tietomalli

- User: id, name, email (yksilöllinen), passwordHash.
- Project: id, name, description, ownerId.
- ProjectMember: projectId, userId, role.
- Task: id, projectId, title, description, status, dueDate, assigneeId.
- Tehtävän status on yksi arvoista `open`, `in_progress` tai `done`.
- Salasana tallennetaan aina tiivisteenä, ei selväkielisenä.
- Tehtävään voi liittää vastuuhenkilön vain, jos hän kuuluu kyseiseen projektiin.

## API-reitit

- `POST /api/auth/register` – luo käyttäjätili.
- `POST /api/auth/login` – kirjaa käyttäjän sisään.
- `GET /api/projects` – listaa kirjautuneen käyttäjän projektit.
- `POST /api/projects` – luo projektin.
- `GET /api/projects/:projectId/tasks` – listaa projektin tehtävät.
- `POST /api/projects/:projectId/tasks` – luo tehtävän projektiin.
- `PATCH /api/tasks/:taskId` – päivittää tehtävää.
- `DELETE /api/tasks/:taskId` – poistaa tehtävän.

## Käyttöoikeudet ja virheet

- Kirjautumista vaativat reitit tarkistavat käyttäjän tunnistautumisen.
- Projektin ja tehtävien lukeminen tai muuttaminen tarkistaa projektin jäsenyyden.
- `400` tarkoittaa virheellisiä syötetietoja, `401` kirjautumisen puuttumista ja `404` löytymätöntä resurssia.

## Esimerkki

Pyyntö: `POST /api/projects/123/tasks`

```json
{
  "title": "Suunnittele tietokanta",
  "description": "Määrittele sovelluksen taulut",
  "status": "open",
  "dueDate": "2026-12-08",
  "assigneeId": null
}
```

Onnistunut vastaus palauttaa luodun tehtävän JSON-muodossa ja HTTP-tilan `201`.
