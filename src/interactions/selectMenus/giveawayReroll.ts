import type { StringSelectMenuInteraction } from 'discord.js'
import { CUSTOM_IDS } from '../../constants/customIds.js'
import { getErrorEmbed } from '../../embeds/errorEmbed.js'
import { getSuccessEmbed } from '../../embeds/successEmbed.js'
import { getEndedGiveaway, rerollGiveaway } from '../../services/giveawayService.js'

export default {
  customId: CUSTOM_IDS.giveawayReroll,
  async execute(interaction: StringSelectMenuInteraction): Promise<void> {
    const giveawayId = interaction.values[0]

    const giveaway = await getEndedGiveaway(giveawayId)
    if (!giveaway) {
      await interaction.update({ ...getErrorEmbed('This giveaway is no longer available to reroll.'), components: [] })
      return
    }

    await interaction.deferUpdate()

    const newWinnerId = await rerollGiveaway(interaction.client, giveaway)

    if (!newWinnerId) {
      await interaction.editReply({ ...getErrorEmbed(`No eligible entries to draw a new winner for **${giveaway.prize}**.`), components: [] })
      return
    }

    await interaction.editReply({ ...getSuccessEmbed(`New winner for **${giveaway.prize}**: <@${newWinnerId}>`), components: [] })
  }
}
