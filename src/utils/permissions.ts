import { PermissionFlagsBits } from 'discord.js'
import type { GuildMember } from 'discord.js'

export const isGiveawayAdmin = (member: GuildMember): boolean =>
  member.permissions.has(PermissionFlagsBits.Administrator)
