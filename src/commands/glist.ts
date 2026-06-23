import { SlashCommandBuilder } from 'discord.js'
import type { ChatInputCommandInteraction } from 'discord.js'
import { database } from '../database/database.js'
import { getGlistEmbed, getGlistRow } from '../embeds/glistEmbed.js'

export default {
  data: new SlashCommandBuilder()
    .setName('glist')
    .setDescription('Show active giveaways and drops'),

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    if (!interaction.guildId) return

    const giveaways = await database.getActiveGiveaways(interaction.guildId)
    const drops = await database.getActiveDrops(interaction.guildId)

    await interaction.reply({
      ...getGlistEmbed({ giveaways, drops, filter: 'all', botUser: interaction.client.user! }),
      components: [getGlistRow('all')]
    })
  }
}
