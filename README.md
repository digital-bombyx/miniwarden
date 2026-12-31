<div align="center">
  <img src="./assets/logo.png" width="90" alt="" />
  <h1>Miniwarden</h1>
  <p>A lightweight, single-user fork of <a href="https://github.com/linkwarden/linkwarden">Linkwarden</a>.<br/>Just links and folders: fast, dark, self-hosted.</p>
</div>

<p align="center"><img src="./assets/screenshot.jpg" alt="Dashboard" /></p>

## What is different

Based on Linkwarden v2.16.0.

**Removed from the interface**

- page archiving (screenshots, PDF, reader view) and file uploads
- tags, RSS subscriptions, AI tagging
- sharing, public pages, user administration, avatars
- access tokens, light theme, every language except English

**Changed**

- folders are compact one-line cards with their own icon
- links are shown as a list everywhere, pinned links included
- middle click anywhere on a link opens it in a new tab

**Faster and smaller**

- pages load about 0.5 MB of compressed JavaScript instead of 1.7 MB: icons are loaded on demand rather than all 1,512 at once
- no separate worker process and no Chromium: search indexing runs inside the web server
- site icons are cached on disk

Collections, sub-collections, full-text search, bulk editing, import and export work as in Linkwarden.

## Install

You need Docker with Compose. The image is built from source on the first start.

```bash
git clone https://github.com/digital-bombyx/miniwarden.git
cd miniwarden
cp .env.sample .env
cp docker-compose.example.yml docker-compose.yml
```

Fill in the empty values in `.env`, then:

```bash
docker compose up -d --build
```

1. Open <http://localhost:3000/register> and create your account.
2. Set `NEXT_PUBLIC_DISABLE_REGISTRATION=true` in `.env` and run `docker compose up -d` again, so that nobody else can sign up.

Everything is stored in Docker volumes, so `docker compose down -v` deletes your links. To back up the database:

```bash
docker compose exec -T postgres pg_dump -U postgres --clean --if-exists postgres > backup.sql
```

## Good to know

- It is meant for one person on their own machine or private network. Much of what was removed is only hidden: the API behind it still exists.
- There is no way to turn archiving back on in this fork. Use Linkwarden if you need it.
- This is an unofficial fork, not affiliated with or supported by the Linkwarden team. Please report problems with it here, not to them.

## License

[AGPL-3.0](./LICENSE.md), the same as Linkwarden. All credit for the original work goes to [its authors and contributors](https://github.com/linkwarden/linkwarden/graphs/contributors). If you let other people use a modified version over a network, the license requires you to offer them its source code.
