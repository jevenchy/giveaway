export interface Giveaway {
  id: string
  channelId: string
  messageId: string
  hostId: string
  prize: string
  winnerCount: number
  endAt: number
  isEnded: boolean
  winners: string[]
  postedAt: number
}

export interface GuildGiveawayStore {
  guildId: string
  giveaways: Giveaway[]
}

export interface GiveawayEntryRow {
  userId: string
  enteredAt: number
}

export interface GiveawayEntriesStore {
  id: string
  entries: GiveawayEntryRow[]
}

export interface GuildEntriesStore {
  guildId: string
  giveaways: GiveawayEntriesStore[]
}

export interface Drop {
  id: string
  channelId: string
  messageId: string
  hostId: string
  prize: string
  isClaimed: boolean
  winnerId: string | null
  createdAt: number
}

export interface GuildDropStore {
  guildId: string
  drops: Drop[]
}

export type GlistFilter = 'all' | 'giveaways' | 'drops'

export interface GuildMessageActivity {
  guildId: string
  users: Record<string, number>
}
