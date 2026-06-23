import { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } from 'discord.js'
import type { BaseMessageOptions, User } from 'discord.js'
import { GIVEAWAY_SETTINGS } from '../config/giveawayConfig.js'
import { COLORS } from '../constants/colors.js'
import { CUSTOM_IDS } from '../constants/customIds.js'
import type { Drop } from '../types/giveaway.js'
import { getEmbedFooter } from '../utils/discord.js'

export const getDropEmbed = (drop: Drop, botUser: User): BaseMessageOptions => ({
  embeds: [
    new EmbedBuilder()
      .setTitle(`${GIVEAWAY_SETTINGS.dropEmoji} ${drop.prize}`)
      .setDescription(`First click wins! Press the button below to claim this drop.\n\nHosted by: <@${drop.hostId}>\nDrop ID: ${drop.id}`)
      .setColor(COLORS.giveaway)
      .setFooter(getEmbedFooter(botUser))
      .setTimestamp()
  ]
})

export const getDropClaimedEmbed = (drop: Drop, botUser: User): BaseMessageOptions => ({
  embeds: [
    new EmbedBuilder()
      .setTitle(`${GIVEAWAY_SETTINGS.dropEmoji} ${drop.prize}`)
      .setDescription(`Claimed by: <@${drop.winnerId}>\n\nHosted by: <@${drop.hostId}>\nDrop ID: ${drop.id}`)
      .setColor(COLORS.giveaway)
      .setFooter(getEmbedFooter(botUser))
      .setTimestamp()
  ]
})

export const getDropClaimRow = (dropId: string, disabled = false): ActionRowBuilder<ButtonBuilder> =>
  new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId(`${CUSTOM_IDS.dropClaim}:${dropId}`)
      .setEmoji(GIVEAWAY_SETTINGS.dropEmoji)
      .setStyle(ButtonStyle.Success)
      .setDisabled(disabled)
  )
