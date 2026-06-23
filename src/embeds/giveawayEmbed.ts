import { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } from 'discord.js'
import type { BaseMessageOptions, User } from 'discord.js'
import { GIVEAWAY_SETTINGS } from '../config/giveawayConfig.js'
import { COLORS } from '../constants/colors.js'
import { CUSTOM_IDS } from '../constants/customIds.js'
import type { Giveaway } from '../types/giveaway.js'
import { discordTimestamp, getEmbedFooter } from '../utils/discord.js'

interface GiveawayEmbedOptions {
  giveaway: Giveaway
  entryCount: number
  botUser: User
}

export const getGiveawayEmbed = ({ giveaway, entryCount, botUser }: GiveawayEmbedOptions): BaseMessageOptions => ({
  embeds: [
    new EmbedBuilder()
      .setTitle(`${GIVEAWAY_SETTINGS.giveawayEmoji} ${giveaway.prize}`)
      .setDescription(
        `Ends: ${discordTimestamp(giveaway.endAt)} (${discordTimestamp(giveaway.endAt, 'f')})\n` +
        `Winners: ${giveaway.winnerCount}\n` +
        `Entries: ${entryCount}\n` +
        `Hosted by: <@${giveaway.hostId}>\n` +
        `Giveaway ID: ${giveaway.id}`
      )
      .setColor(COLORS.giveaway)
      .setFooter(getEmbedFooter(botUser))
      .setTimestamp()
  ]
})

export const getGiveawayEndedEmbed = ({ giveaway, entryCount, botUser }: GiveawayEmbedOptions): BaseMessageOptions => {
  const winnersText = giveaway.winners.length > 0
    ? giveaway.winners.map((winnerId) => `<@${winnerId}>`).join(', ')
    : 'No valid entries'

  return {
    embeds: [
      new EmbedBuilder()
        .setTitle(`${GIVEAWAY_SETTINGS.giveawayEmoji} ${giveaway.prize}`)
        .setDescription(
          `Ended: ${discordTimestamp(giveaway.endAt)}\n` +
          `Winners: ${winnersText}\n` +
          `Entries: ${entryCount}\n` +
          `Hosted by: <@${giveaway.hostId}>\n` +
          `Giveaway ID: ${giveaway.id}`
        )
        .setColor(COLORS.giveaway)
        .setFooter(getEmbedFooter(botUser))
        .setTimestamp()
    ]
  }
}

export const getGiveawayEnterRow = (giveawayId: string, disabled = false): ActionRowBuilder<ButtonBuilder> =>
  new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId(`${CUSTOM_IDS.giveawayEnter}:${giveawayId}`)
      .setEmoji(GIVEAWAY_SETTINGS.giveawayEmoji)
      .setStyle(ButtonStyle.Primary)
      .setDisabled(disabled)
  )
