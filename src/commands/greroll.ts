import { ActionRowBuilder, MessageFlags, PermissionFlagsBits, SlashCommandBuilder, StringSelectMenuBuilder } from 'discord.js'
import type { ChatInputCommandInteraction, GuildMember } from 'discord.js'
import { GIVEAWAY_SETTINGS } from '../config/giveawayConfig.js'
import { CUSTOM_IDS } from '../constants/customIds.js'
import { database } from '../database/database.js'
import { getErrorEmbed } from '../embeds/errorEmbed.js'
import { MAX_SELECT_MENU_OPTIONS } from '../utils/discord.js'
import { isGiveawayAdmin } from '../utils/permissions.js'

export default {
  data: new SlashCommandBuilder()
    .setName('greroll')
    .setDescription('Draw an additional winner for an ended giveaway')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    if (!interaction.guildId) return

    if (!isGiveawayAdmin(interaction.member as GuildMember)) {
      await interaction.reply({ ...getErrorEmbed('You do not have permission to use this command.'), flags: MessageFlags.Ephemeral })
      return
    }

    const endedGiveaways = await database.getEndedGiveaways(interaction.guildId, MAX_SELECT_MENU_OPTIONS)
    if (endedGiveaways.length === 0) {
      await interaction.reply({ ...getErrorEmbed('There are no completed giveaways to reroll.'), flags: MessageFlags.Ephemeral })
      return
    }

    const select = new StringSelectMenuBuilder()
      .setCustomId(CUSTOM_IDS.giveawayReroll)
      .setPlaceholder('Select a giveaway to reroll')
      .addOptions(
        endedGiveaways.map((giveaway) => ({
          label: giveaway.prize.slice(0, 100),
          description: `Winners: ${giveaway.winners.length}`,
          value: giveaway.id,
          emoji: GIVEAWAY_SETTINGS.rerollEmoji
        }))
      )

    await interaction.reply({
      content: 'Select a giveaway to draw a new winner for:',
      components: [new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(select)],
      flags: MessageFlags.Ephemeral
    })
  }
}
