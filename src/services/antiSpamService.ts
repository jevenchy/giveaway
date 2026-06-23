import type { GuildMember } from 'discord.js'
import { GIVEAWAY_SETTINGS } from '../config/giveawayConfig.js'
import { database } from '../database/database.js'
import type { Giveaway } from '../types/giveaway.js'

const MS_PER_DAY = 24 * 60 * 60 * 1000
const MS_PER_MIN = 60 * 1000

const getAccountAgeMs = (userId: string): number =>
  Date.now() - Number((BigInt(userId) >> 22n) + 1420070400000n)

const ENTRY_TIMESTAMPS = new Map<string, number[]>()

const recordEntryTimestamp = (userId: string): void => {
  const now = Date.now()
  const timestamps = (ENTRY_TIMESTAMPS.get(userId) ?? []).filter(
    (timestamp) => now - timestamp < GIVEAWAY_SETTINGS.velocityWindowMs
  )
  timestamps.push(now)
  ENTRY_TIMESTAMPS.set(userId, timestamps)
}

const getVelocityBlock = (userId: string): { isBlocked: true, retryAfterMs: number } | null => {
  const now = Date.now()
  const timestamps = (ENTRY_TIMESTAMPS.get(userId) ?? []).filter(
    (timestamp) => now - timestamp < GIVEAWAY_SETTINGS.velocityWindowMs
  )
  if (timestamps.length < GIVEAWAY_SETTINGS.velocityMaxEntries) return null
  return { isBlocked: true, retryAfterMs: GIVEAWAY_SETTINGS.velocityWindowMs - (now - timestamps[0]) }
}

type BlockReason =
  | 'account_too_new'
  | 'server_join_too_recent'
  | 'not_enough_messages'
  | 'reaction_too_fast'
  | 'too_many_entries'

type AntiSpamCheckResult =
  | { isBlocked: true, reason: Exclude<BlockReason, 'too_many_entries'> }
  | { isBlocked: true, reason: 'too_many_entries', retryAfterMs: number }
  | { isBlocked: false, reason: null }

export const checkEntryEligibility = async (
  member: GuildMember,
  giveaway: Giveaway
): Promise<AntiSpamCheckResult> => {
  const accountAgeMs = getAccountAgeMs(member.user.id)
  if (accountAgeMs < GIVEAWAY_SETTINGS.minAccountAgeDays * MS_PER_DAY) {
    return { isBlocked: true, reason: 'account_too_new' }
  }

  if (member.joinedAt && Date.now() - member.joinedAt.getTime() < GIVEAWAY_SETTINGS.minServerAgeMins * MS_PER_MIN) {
    return { isBlocked: true, reason: 'server_join_too_recent' }
  }

  const messageCount = await database.getMessageCount(member.guild.id, member.user.id)
  if (messageCount < GIVEAWAY_SETTINGS.minMessageCount) {
    return { isBlocked: true, reason: 'not_enough_messages' }
  }

  if (Date.now() - giveaway.postedAt < GIVEAWAY_SETTINGS.minReactionTimeMs) {
    return { isBlocked: true, reason: 'reaction_too_fast' }
  }

  const velocityBlock = getVelocityBlock(member.user.id)
  if (velocityBlock) {
    return { isBlocked: true, reason: 'too_many_entries', retryAfterMs: velocityBlock.retryAfterMs }
  }

  recordEntryTimestamp(member.user.id)
  return { isBlocked: false, reason: null }
}

export const getBlockMessage = (result: AntiSpamCheckResult & { isBlocked: true }): string => {
  switch (result.reason) {
    case 'account_too_new':
      return GIVEAWAY_SETTINGS.accountTooNewMessage.replace('{days}', String(GIVEAWAY_SETTINGS.minAccountAgeDays))
    case 'server_join_too_recent':
      return GIVEAWAY_SETTINGS.serverJoinTooRecentMessage.replace('{mins}', String(GIVEAWAY_SETTINGS.minServerAgeMins))
    case 'not_enough_messages':
      return GIVEAWAY_SETTINGS.notEnoughMessagesMessage.replace('{count}', String(GIVEAWAY_SETTINGS.minMessageCount))
    case 'reaction_too_fast':
      return GIVEAWAY_SETTINGS.reactionTooFastMessage
    case 'too_many_entries':
      return GIVEAWAY_SETTINGS.tooManyEntriesMessage.replace('{mins}', String(Math.ceil(result.retryAfterMs / MS_PER_MIN)))
  }
}

export const trackMessage = async (guildId: string, userId: string): Promise<void> => {
  await database.incrementMessageCount(guildId, userId)
}
