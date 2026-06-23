import { EmbedBuilder } from 'discord.js'
import type { BaseMessageOptions, User } from 'discord.js'
import { GIVEAWAY_SETTINGS } from '../config/giveawayConfig.js'
import { COLORS } from '../constants/colors.js'
import { getEmbedFooter } from '../utils/discord.js'

export const getHelpEmbed = (botUser: User): BaseMessageOptions => ({
  embeds: [
    new EmbedBuilder()
      .setTitle(`${GIVEAWAY_SETTINGS.giveawayEmoji} Help`)
      .setDescription('Host giveaways and drops, and manage them with the commands below.')
      .setColor(COLORS.giveaway)
      .addFields(
        { name: '/gstart (Admin)', value: 'Start a timed giveaway (prize, duration, winners).' },
        { name: '/gend (Admin)', value: 'End an active giveaway early and draw its winners.' },
        { name: '/greroll (Admin)', value: 'Draw an additional winner for an ended giveaway.' },
        { name: '/gdrop (Admin)', value: 'Launch an instant drop - first click wins.' },
        { name: '/glist', value: 'Show active giveaways and drops with filter buttons.' },
        { name: '/ghelp', value: 'List all available commands.' }
      )
      .setFooter(getEmbedFooter(botUser))
      .setTimestamp()
  ]
})
