import { ActionRowBuilder, MessageFlags, PermissionFlagsBits, SlashCommandBuilder, StringSelectMenuBuilder } from 'discord.js'
import type { ChatInputCommandInteraction, GuildMember } from 'discord.js'
import { GIVEAWAY_SETTINGS } from '../config/giveawayConfig.js'
import { CUSTOM_IDS } from '../constants/customIds.js'
import { database } from '../database/database.js'
import { getErrorEmbed } from '../embeds/errorEmbed.js'
import { MAX_SELECT_MENU_OPTIONS } from '../utils/discord.js'
import { formatRemaining } from '../utils/duration.js'
import { isGiveawayAdmin } from '../utils/permissions.js'

export default {
  data: new SlashCommandBuilder()
    .setName('gend')
    .setDescription('End an active giveaway early and draw its winners')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    if (!interaction.guildId) return

    if (!isGiveawayAdmin(interaction.member as GuildMember)) {
      await interaction.reply({ ...getErrorEmbed('You do not have permission to use this command.'), flags: MessageFlags.Ephemeral })
      return
    }

    const activeGiveaways = await database.getActiveGiveaways(interaction.guildId)
    if (activeGiveaways.length === 0) {
      await interaction.reply({ ...getErrorEmbed('There are no active giveaways in this server.'), flags: MessageFlags.Ephemeral })
      return
    }

    const select = new StringSelectMenuBuilder()
      .setCustomId(CUSTOM_IDS.giveawayEnd)
      .setPlaceholder('Select a giveaway to end')
      .addOptions(
        activeGiveaways.slice(0, MAX_SELECT_MENU_OPTIONS).map((giveaway) => ({
          label: giveaway.prize.slice(0, 100),
          description: `${giveaway.winnerCount} winner(s) - ends in ${formatRemaining(giveaway.endAt - Date.now())}`,
          value: giveaway.id,
          emoji: GIVEAWAY_SETTINGS.giveawayEmoji
        }))
      )

    await interaction.reply({
      content: 'Select a giveaway to end now:',
      components: [new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(select)],
      flags: MessageFlags.Ephemeral
    })
  }
}
