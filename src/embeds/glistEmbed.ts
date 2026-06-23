import { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } from 'discord.js'
import type { BaseMessageOptions, User } from 'discord.js'
import { GIVEAWAY_SETTINGS } from '../config/giveawayConfig.js'
import { COLORS } from '../constants/colors.js'
import { CUSTOM_IDS } from '../constants/customIds.js'
import type { Drop, Giveaway, GlistFilter } from '../types/giveaway.js'
import { discordTimestamp, getEmbedFooter } from '../utils/discord.js'

interface GlistEmbedOptions {
  giveaways: Giveaway[]
  drops: Drop[]
  filter: GlistFilter
  botUser: User
}

export const getGlistEmbed = ({ giveaways, drops, filter, botUser }: GlistEmbedOptions): BaseMessageOptions => {
  const lines: string[] = []

  if (filter !== 'drops') {
    for (const giveaway of giveaways) {
      lines.push(`${GIVEAWAY_SETTINGS.giveawayEmoji} **${giveaway.prize}** - ends ${discordTimestamp(giveaway.endAt)} in <#${giveaway.channelId}> (${giveaway.winnerCount} winner${giveaway.winnerCount === 1 ? '' : 's'})`)
    }
  }

  if (filter !== 'giveaways') {
    for (const drop of drops) {
      lines.push(`${GIVEAWAY_SETTINGS.dropEmoji} **${drop.prize}** - in <#${drop.channelId}>`)
    }
  }

  const emptyMessage = filter === 'giveaways'
    ? 'No giveaways are currently running.'
    : filter === 'drops'
      ? 'No drops are currently running.'
      : 'No giveaways or drops are currently running.'

  const list = lines.length > 0 ? lines.join('\n') : emptyMessage

  return {
    embeds: [
      new EmbedBuilder()
        .setTitle('Active Giveaways & Drops')
        .setDescription(`${list}\n\nFilter: ${filter}`)
        .setColor(COLORS.giveaway)
        .setFooter(getEmbedFooter(botUser))
        .setTimestamp()
    ]
  }
}

export const getGlistRow = (filter: GlistFilter): ActionRowBuilder<ButtonBuilder> =>
  new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder().setCustomId(CUSTOM_IDS.glistAll).setLabel('All').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId(CUSTOM_IDS.glistGiveaways).setLabel('Giveaways').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId(CUSTOM_IDS.glistDrops).setLabel('Drops').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId(`${CUSTOM_IDS.glistRefresh}:${filter}`).setLabel('Refresh').setStyle(ButtonStyle.Primary)
  )
