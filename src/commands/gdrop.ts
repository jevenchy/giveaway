import { ActionRowBuilder, MessageFlags, ModalBuilder, PermissionFlagsBits, SlashCommandBuilder, TextInputBuilder, TextInputStyle } from 'discord.js'
import type { ChatInputCommandInteraction, GuildMember } from 'discord.js'
import { GIVEAWAY_SETTINGS } from '../config/giveawayConfig.js'
import { CUSTOM_IDS } from '../constants/customIds.js'
import { getErrorEmbed } from '../embeds/errorEmbed.js'
import { isGiveawayAdmin } from '../utils/permissions.js'

export default {
  data: new SlashCommandBuilder()
    .setName('gdrop')
    .setDescription('Launch an instant drop - first click wins')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    if (!interaction.guildId) return

    if (!isGiveawayAdmin(interaction.member as GuildMember)) {
      await interaction.reply({ ...getErrorEmbed('You do not have permission to use this command.'), flags: MessageFlags.Ephemeral })
      return
    }

    const modal = new ModalBuilder()
      .setCustomId(CUSTOM_IDS.dropCreate)
      .setTitle('Launch a Drop')
      .addComponents(
        new ActionRowBuilder<TextInputBuilder>().addComponents(
          new TextInputBuilder()
            .setCustomId('prize_input')
            .setLabel('Prize')
            .setPlaceholder('e.g. Steam Game Key')
            .setStyle(TextInputStyle.Short)
            .setMaxLength(GIVEAWAY_SETTINGS.prizeMaxLength)
            .setRequired(true)
        )
      )

    await interaction.showModal(modal)
  }
}
