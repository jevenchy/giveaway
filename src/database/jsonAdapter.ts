import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { databasePath } from '../config/config.js'
import type { Drop, Giveaway, GuildDropStore, GuildEntriesStore, GuildGiveawayStore, GuildMessageActivity } from '../types/giveaway.js'

interface JsonStore {
  giveaways: GuildGiveawayStore[]
  entries: GuildEntriesStore[]
  drops: GuildDropStore[]
  messageActivity: GuildMessageActivity[]
}

const FILES = {
  giveaways: 'giveaways.json',
  entries: 'entries.json',
  drops: 'drops.json',
  messageActivity: 'messages.json'
} as const

export class JsonAdapter {
  private store: JsonStore | null = null
  private queue: Promise<unknown> = Promise.resolve()

  private async load(): Promise<JsonStore> {
    if (this.store) return this.store

    await mkdir(databasePath, { recursive: true })

    this.store = {
      giveaways: await this.readJson<GuildGiveawayStore>(FILES.giveaways),
      entries: await this.readJson<GuildEntriesStore>(FILES.entries),
      drops: await this.readJson<GuildDropStore>(FILES.drops),
      messageActivity: await this.readJson<GuildMessageActivity>(FILES.messageActivity)
    }
    return this.store
  }

  private async readJson<T>(fileName: string): Promise<T[]> {
    try {
      const raw = await readFile(path.join(databasePath, fileName), 'utf-8')
      return JSON.parse(raw) as T[]
    } catch {
      return []
    }
  }

  private async persist(store: JsonStore): Promise<void> {
    await writeFile(path.join(databasePath, FILES.giveaways), JSON.stringify(store.giveaways, null, 2))
    await writeFile(path.join(databasePath, FILES.entries), JSON.stringify(store.entries, null, 2))
    await writeFile(path.join(databasePath, FILES.drops), JSON.stringify(store.drops, null, 2))
    await writeFile(path.join(databasePath, FILES.messageActivity), JSON.stringify(store.messageActivity, null, 2))
  }

  private read<T>(task: (store: JsonStore) => T): Promise<T> {
    const run = this.queue.then(() => this.load()).then((store) => task(store))
    this.queue = run.then(() => undefined, () => undefined)
    return run
  }

  private write<T>(task: (store: JsonStore) => T): Promise<T> {
    const run = this.queue.then(() => this.load()).then(async (store) => {
      const outcome = task(store)
      await this.persist(store)
      return outcome
    })
    this.queue = run.then(() => undefined, () => undefined)
    return run
  }

  private getOrCreateGuildStore(store: JsonStore, guildId: string): GuildGiveawayStore {
    let guild = store.giveaways.find((item) => item.guildId === guildId)
    if (!guild) {
      guild = { guildId, giveaways: [] }
      store.giveaways.push(guild)
    }
    return guild
  }

  private findGiveaway(store: JsonStore, giveawayId: string): Giveaway | null {
    for (const guild of store.giveaways) {
      const giveaway = guild.giveaways.find((item) => item.id === giveawayId)
      if (giveaway) return giveaway
    }
    return null
  }

  async createGiveaway(guildId: string, giveaway: Giveaway): Promise<void> {
    await this.write((store) => {
      this.getOrCreateGuildStore(store, guildId).giveaways.push(giveaway)
    })
  }

  async getGiveaway(giveawayId: string): Promise<Giveaway | null> {
    return this.read((store) => this.findGiveaway(store, giveawayId))
  }

  async getActiveGiveaways(guildId: string): Promise<Giveaway[]> {
    return this.read((store) => {
      const guild = store.giveaways.find((item) => item.guildId === guildId)
      return guild?.giveaways.filter((giveaway) => !giveaway.isEnded) ?? []
    })
  }

  async getEndedGiveaways(guildId: string, limit: number): Promise<Giveaway[]> {
    return this.read((store) => {
      const guild = store.giveaways.find((item) => item.guildId === guildId)
      return (guild?.giveaways.filter((giveaway) => giveaway.isEnded) ?? [])
        .sort((first, second) => second.endAt - first.endAt)
        .slice(0, limit)
    })
  }

  async getDueGiveaways(now: number): Promise<Giveaway[]> {
    return this.read((store) =>
      store.giveaways.flatMap((guild) =>
        guild.giveaways.filter((giveaway) => !giveaway.isEnded && giveaway.endAt <= now)
      )
    )
  }

  async endGiveaway(giveawayId: string, winners: string[]): Promise<void> {
    await this.write((store) => {
      const giveaway = this.findGiveaway(store, giveawayId)
      if (!giveaway) return
      giveaway.isEnded = true
      giveaway.winners = winners
    })
  }

  async setGiveawayWinners(giveawayId: string, winners: string[]): Promise<void> {
    await this.write((store) => {
      const giveaway = this.findGiveaway(store, giveawayId)
      if (giveaway) giveaway.winners = winners
    })
  }

  async toggleEntry(giveawayId: string, guildId: string, userId: string, enteredAt: number): Promise<boolean> {
    return this.write((store) => {
      let guildStore = store.entries.find((item) => item.guildId === guildId)
      if (!guildStore) {
        guildStore = { guildId, giveaways: [] }
        store.entries.push(guildStore)
      }
      let giveawayStore = guildStore.giveaways.find((item) => item.id === giveawayId)
      if (!giveawayStore) {
        giveawayStore = { id: giveawayId, entries: [] }
        guildStore.giveaways.push(giveawayStore)
      }
      const index = giveawayStore.entries.findIndex((entry) => entry.userId === userId)
      if (index === -1) {
        giveawayStore.entries.push({ userId, enteredAt })
        return true
      }
      giveawayStore.entries.splice(index, 1)
      return false
    })
  }

  async getEntries(giveawayId: string): Promise<string[]> {
    return this.read((store) => {
      for (const guild of store.entries) {
        const giveawayStore = guild.giveaways.find((item) => item.id === giveawayId)
        if (giveawayStore) return giveawayStore.entries.map((entry) => entry.userId)
      }
      return []
    })
  }

  async createDrop(guildId: string, drop: Drop): Promise<void> {
    await this.write((store) => {
      let guildStore = store.drops.find((item) => item.guildId === guildId)
      if (!guildStore) {
        guildStore = { guildId, drops: [] }
        store.drops.push(guildStore)
      }
      guildStore.drops.push(drop)
    })
  }

  async getDrop(dropId: string): Promise<Drop | null> {
    return this.read((store) => {
      for (const guild of store.drops) {
        const drop = guild.drops.find((item) => item.id === dropId)
        if (drop) return drop
      }
      return null
    })
  }

  async getActiveDrops(guildId: string): Promise<Drop[]> {
    return this.read((store) => {
      const guildStore = store.drops.find((item) => item.guildId === guildId)
      return guildStore?.drops.filter((drop) => !drop.isClaimed) ?? []
    })
  }

  async claimDrop(dropId: string, userId: string): Promise<boolean> {
    return this.write((store) => {
      for (const guild of store.drops) {
        const drop = guild.drops.find((item) => item.id === dropId)
        if (drop) {
          if (drop.isClaimed) return false
          drop.isClaimed = true
          drop.winnerId = userId
          return true
        }
      }
      return false
    })
  }

  async incrementMessageCount(guildId: string, userId: string): Promise<void> {
    await this.write((store) => {
      let guild = store.messageActivity.find((item) => item.guildId === guildId)
      if (!guild) {
        guild = { guildId, users: {} }
        store.messageActivity.push(guild)
      }
      guild.users[userId] = (guild.users[userId] ?? 0) + 1
    })
  }

  async getMessageCount(guildId: string, userId: string): Promise<number> {
    return this.read((store) => {
      const guild = store.messageActivity.find((item) => item.guildId === guildId)
      return guild?.users[userId] ?? 0
    })
  }
}
