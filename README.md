# Giveaway

A simple Discord bot for giveaways and drops, managed with slash commands.

## How it Works

- **Giveaways**: a timed giveaway collects entries, draws and announces random winners.
- **Entries**: pressing the button toggles a member in or out, and the embed updates the live entry count.
- **Drops**: an instant prize with no timer - the first member to press Claim wins.
- **Anti-spam**: entry checks block bots and alt accounts before they can join a giveaway.
- **Persistence**: JSON-backed storage with a scheduler that handles missed deadlines on restart.

## Commands

| Command | Permission | Description |
| --- | --- | --- |
| `/gstart` | Administrator | Start a timed giveaway (prize, duration, winners). |
| `/gend` | Administrator | End an active giveaway early and draw its winners. |
| `/greroll` | Administrator | Draw an additional winner for an ended giveaway. |
| `/gdrop` | Administrator | Launch an instant drop - first click wins. |
| `/glist` | Everyone | Show active giveaways and drops with filter buttons. |
| `/ghelp` | Everyone | List all available commands. |

## Permissions

Invite with the `bot` and `applications.commands` scopes (slash commands). Grant **View Channel**, **Send Messages**, **Embed Links**, and **Read Message History**.

Use this invite link directly, replacing `<client-id>` with your application's client ID:

```
https://discord.com/api/oauth2/authorize?client_id=<client-id>&permissions=84992&scope=bot+applications.commands
```

## Setup

Requires Node.js 22 or newer.

```bash
npm install
cp .env.example .env
```

Edit `.env` with your bot credentials:

```env
DISCORD_TOKEN=...
DATABASE_PATH=./data
```

Edit `src/config/giveawayConfig.ts` to tweak:

- `checkIntervalMs` - how often the scheduler checks for due giveaways
- `minWinnerCount` / `maxWinnerCount` - allowed range for the `/gstart` winner count
- `maxDurationMs` - max giveaway duration accepted by `/gstart`
- `prizeMaxLength` - max prize length accepted by the giveaway and drop modals
- `giveawayEmoji` / `dropEmoji` / `rerollEmoji` - emoji used on embeds, buttons, and select menus
- `winnerAnnouncementMessage` / `dropWinnerAnnouncementMessage` / `noWinnerAnnouncementMessage` / `rerollAnnouncementMessage` - announcement templates (`{prize}`, `{winners}`, `{winner}` placeholders)
- `minAccountAgeDays` - minimum account age in days
- `minServerAgeMins` - minimum server membership in minutes
- `minMessageCount` - minimum messages sent in the server
- `minReactionTimeMs` - minimum ms after posting before an entry is valid
- `velocityMaxEntries` / `velocityWindowMs` - max entries within a rolling time window

Start the bot:

```bash
npm start
```

## Data Storage

Data is stored as JSON files under `DATABASE_PATH`:

- `giveaways.json` - giveaway records, including winners once ended
- `entries.json` - giveaway entries per user
- `drops.json` - instant drop records
- `messages.json` - per-user message counts per server, used for anti-spam checks

## File Structure

```
giveaway/
├── .env.example
└── src/
    ├── core/          # Discord client setup and login
    ├── events/        # Discord event listeners
    ├── commands/      # Slash commands (gstart, gend, greroll, gdrop, glist, ghelp)
    ├── interactions/  # Modal, button and select menu handlers
    ├── handlers/      # Command and interaction dispatch
    ├── services/      # Giveaway and drop lifecycle, scheduler
    ├── database/      # JSON-backed data storage
    ├── embeds/        # Embed and component builders
    ├── utils/         # Logger, channel fetch, permissions, duration parsing
    ├── types/         # Shared type definitions
    ├── constants/     # Colors and customId strings
    ├── config/        # Env vars and giveaway settings
    └── index.ts       # Entry point (process lifecycle)
```
