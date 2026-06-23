import { MessageFlags, SlashCommandBuilder } from 'discord.js'
import type { ChatInputCommandInteraction } from 'discord.js'
import { getHelpEmbed } from '../embeds/helpEmbed.js'

export default {
  data: new SlashCommandBuilder()
    .setName('ghelp')
    .setDescription('List all available commands'),

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    await interaction.reply({ ...getHelpEmbed(interaction.client.user!), flags: MessageFlags.Ephemeral })
  }
}
