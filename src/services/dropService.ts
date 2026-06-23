import { randomUUID } from 'node:crypto'
import type { TextChannel, User } from 'discord.js'
import { database } from '../database/database.js'
import { getDropClaimRow, getDropEmbed } from '../embeds/dropEmbed.js'
import type { Drop } from '../types/giveaway.js'

interface CreateDropOptions {
  channel: TextChannel
  host: User
  prize: string
}

export const createDrop = async ({ channel, host, prize }: CreateDropOptions): Promise<Drop> => {
  const drop: Drop = {
    id: randomUUID(),
    channelId: channel.id,
    messageId: '',
    hostId: host.id,
    prize,
    isClaimed: false,
    winnerId: null,
    createdAt: Date.now()
  }

  const message = await channel.send({
    ...getDropEmbed(drop, channel.client.user!),
    components: [getDropClaimRow(drop.id)]
  })

  drop.messageId = message.id
  await database.createDrop(channel.guildId, drop)

  return drop
}

type ClaimDropResult =
  | { status: 'claimed', drop: Drop }
  | { status: 'alreadyClaimed', drop: Drop }
  | { status: 'notFound' }

export const claimDrop = async (dropId: string, userId: string): Promise<ClaimDropResult> => {
  const drop = await database.getDrop(dropId)
  if (!drop) return { status: 'notFound' }

  const won = await database.claimDrop(dropId, userId)
  if (!won) return { status: 'alreadyClaimed', drop }

  return { status: 'claimed', drop }
}
