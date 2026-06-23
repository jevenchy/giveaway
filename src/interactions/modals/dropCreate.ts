import { MessageFlags } from 'discord.js'
import type { ModalSubmitInteraction, TextChannel } from 'discord.js'
import { CUSTOM_IDS } from '../../constants/customIds.js'
import { getSuccessEmbed } from '../../embeds/successEmbed.js'
import { createDrop } from '../../services/dropService.js'

export default {
  customId: CUSTOM_IDS.dropCreate,
  async execute(interaction: ModalSubmitInteraction): Promise<void> {
    if (!interaction.guild) return

    const prize = interaction.fields.getTextInputValue('prize_input').trim()

    await interaction.deferReply({ flags: MessageFlags.Ephemeral })

    await createDrop({
      channel: interaction.channel as TextChannel,
      host: interaction.user,
      prize
    })

    await interaction.editReply(getSuccessEmbed('Drop launched!'))
  }
}
