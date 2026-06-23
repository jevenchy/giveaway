import type { StringSelectMenuInteraction } from 'discord.js'
import { CUSTOM_IDS } from '../../constants/customIds.js'
import { getErrorEmbed } from '../../embeds/errorEmbed.js'
import { getSuccessEmbed } from '../../embeds/successEmbed.js'
import { finishGiveaway, getActiveGiveaway } from '../../services/giveawayService.js'

export default {
  customId: CUSTOM_IDS.giveawayEnd,
  async execute(interaction: StringSelectMenuInteraction): Promise<void> {
    const giveawayId = interaction.values[0]

    const giveaway = await getActiveGiveaway(giveawayId)
    if (!giveaway) {
      await interaction.update({ ...getErrorEmbed('This giveaway has already ended.'), components: [] })
      return
    }

    await interaction.deferUpdate()

    await finishGiveaway(interaction.client, giveaway)

    await interaction.editReply({ ...getSuccessEmbed(`Giveaway for **${giveaway.prize}** has been ended.`), components: [] })
  }
}
