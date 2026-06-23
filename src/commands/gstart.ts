import { ActionRowBuilder, MessageFlags, ModalBuilder, PermissionFlagsBits, SlashCommandBuilder, TextInputBuilder, TextInputStyle } from 'discord.js'
import type { ChatInputCommandInteraction, GuildMember } from 'discord.js'
import { GIVEAWAY_SETTINGS } from '../config/giveawayConfig.js'
import { CUSTOM_IDS } from '../constants/customIds.js'
import { getErrorEmbed } from '../embeds/errorEmbed.js'
import { isGiveawayAdmin } from '../utils/permissions.js'

export default {
  data: new SlashCommandBuilder()
    .setName('gstart')
    .setDescription('Start a timed giveaway')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    if (!interaction.guildId) return

    if (!isGiveawayAdmin(interaction.member as GuildMember)) {
      await interaction.reply({ ...getErrorEmbed('You do not have permission to use this command.'), flags: MessageFlags.Ephemeral })
      return
    }

    const modal = new ModalBuilder()
      .setCustomId(CUSTOM_IDS.giveawayCreate)
      .setTitle('Start a Giveaway')
      .addComponents(
        new ActionRowBuilder<TextInputBuilder>().addComponents(
          new TextInputBuilder()
            .setCustomId('prize_input')
            .setLabel('Prize')
            .setPlaceholder('e.g. Nitro Classic')
            .setStyle(TextInputStyle.Short)
            .setMaxLength(GIVEAWAY_SETTINGS.prizeMaxLength)
            .setRequired(true)
        ),
        new ActionRowBuilder<TextInputBuilder>().addComponents(
          new TextInputBuilder()
            .setCustomId('duration_input')
            .setLabel('Duration')
            .setPlaceholder('e.g. 30m, 1h, 2d, 1w')
            .setStyle(TextInputStyle.Short)
            .setMaxLength(10)
            .setRequired(true)
        ),
        new ActionRowBuilder<TextInputBuilder>().addComponents(
          new TextInputBuilder()
            .setCustomId('winner_count_input')
            .setLabel('Number of Winners')
            .setPlaceholder('1-20')
            .setStyle(TextInputStyle.Short)
            .setMaxLength(2)
            .setRequired(true)
        )
      )

    await interaction.showModal(modal)
  }
}
