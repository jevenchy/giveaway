import { randomUUID } from 'node:crypto'
import type { Client, TextChannel, User } from 'discord.js'
import { GIVEAWAY_SETTINGS } from '../config/giveawayConfig.js'
import { database } from '../database/database.js'
import { getGiveawayEmbed, getGiveawayEndedEmbed, getGiveawayEnterRow } from '../embeds/giveawayEmbed.js'
import type { Giveaway } from '../types/giveaway.js'
import { fetchChannel } from '../utils/discord.js'

interface CreateGiveawayOptions {
  channel: TextChannel
  host: User
  prize: string
  winnerCount: number
  durationMs: number
}

export const createGiveaway = async ({ channel, host, prize, winnerCount, durationMs }: CreateGiveawayOptions): Promise<Giveaway> => {
  const now = Date.now()
  const giveaway: Giveaway = {
    id: randomUUID(),
    channelId: channel.id,
    messageId: '',
    hostId: host.id,
    prize,
    winnerCount,
    endAt: now + durationMs,
    isEnded: false,
    winners: [],
    postedAt: now
  }

  const message = await channel.send({
    ...getGiveawayEmbed({ giveaway, entryCount: 0, botUser: channel.client.user! }),
    components: [getGiveawayEnterRow(giveaway.id)]
  })

  giveaway.messageId = message.id
  await database.createGiveaway(channel.guildId, giveaway)

  return giveaway
}

interface ToggleGiveawayEntryResult {
  hasEntered: boolean
  entryCount: number
}

export const toggleGiveawayEntry = async (giveawayId: string, guildId: string, userId: string): Promise<ToggleGiveawayEntryResult> => {
  const hasEntered = await database.toggleEntry(giveawayId, guildId, userId, Date.now())
  const entryCount = (await database.getEntries(giveawayId)).length
  return { hasEntered, entryCount }
}

const pickWinners = (entries: string[], count: number): string[] => {
  const winners: string[] = []
  const available = [...entries]

  while (winners.length < count && available.length > 0) {
    const index = Math.floor(Math.random() * available.length)
    winners.push(available.splice(index, 1)[0])
  }

  return winners
}

export const finishGiveaway = async (client: Client, giveaway: Giveaway): Promise<void> => {
  const entries = await database.getEntries(giveaway.id)
  const winners = pickWinners(entries, giveaway.winnerCount)

  await database.endGiveaway(giveaway.id, winners)

  const channel = await fetchChannel<TextChannel>(client, giveaway.channelId)
  if (!channel) return

  const message = await channel.messages.fetch(giveaway.messageId).catch(() => null)
  if (message) {
    await message.edit({
      ...getGiveawayEndedEmbed({ giveaway: { ...giveaway, isEnded: true, winners }, entryCount: entries.length, botUser: client.user! }),
      components: [getGiveawayEnterRow(giveaway.id, true)]
    }).catch(() => {})
  }

  const announcement = winners.length > 0
    ? GIVEAWAY_SETTINGS.winnerAnnouncementMessage
      .replace('{winners}', winners.map((winnerId) => `<@${winnerId}>`).join(', '))
      .replace('{prize}', giveaway.prize)
    : GIVEAWAY_SETTINGS.noWinnerAnnouncementMessage.replace('{prize}', giveaway.prize)

  await channel.send(announcement).catch(() => {})
}

export const rerollGiveaway = async (client: Client, giveaway: Giveaway): Promise<string | null> => {
  const entries = await database.getEntries(giveaway.id)
  const pool = entries.filter((userId) => !giveaway.winners.includes(userId))
  const candidates = pool.length > 0 ? pool : entries

  if (candidates.length === 0) return null

  const [newWinnerId] = pickWinners(candidates, 1)
  const winners = [...giveaway.winners, newWinnerId]

  await database.setGiveawayWinners(giveaway.id, winners)

  const channel = await fetchChannel<TextChannel>(client, giveaway.channelId)
  if (channel) {
    const message = await channel.messages.fetch(giveaway.messageId).catch(() => null)
    if (message) {
      await message.edit(
        getGiveawayEndedEmbed({ giveaway: { ...giveaway, winners }, entryCount: entries.length, botUser: client.user! })
      ).catch(() => {})
    }

    await channel.send(
      GIVEAWAY_SETTINGS.rerollAnnouncementMessage
        .replace('{prize}', giveaway.prize)
        .replace('{winner}', `<@${newWinnerId}>`)
    ).catch(() => {})
  }

  return newWinnerId
}

export const getActiveGiveaway = async (giveawayId: string): Promise<Giveaway | null> => {
  const giveaway = await database.getGiveaway(giveawayId)
  return giveaway && !giveaway.isEnded ? giveaway : null
}

export const getEndedGiveaway = async (giveawayId: string): Promise<Giveaway | null> => {
  const giveaway = await database.getGiveaway(giveawayId)
  return giveaway && giveaway.isEnded ? giveaway : null
}
