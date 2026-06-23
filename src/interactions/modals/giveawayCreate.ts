import { MessageFlags } from 'discord.js'
import type { ModalSubmitInteraction, TextChannel } from 'discord.js'
import { GIVEAWAY_SETTINGS } from '../../config/giveawayConfig.js'
import { CUSTOM_IDS } from '../../constants/customIds.js'
import { getErrorEmbed } from '../../embeds/errorEmbed.js'
import { getSuccessEmbed } from '../../embeds/successEmbed.js'
import { createGiveaway } from '../../services/giveawayService.js'
import { formatRemaining, parseDuration } from '../../utils/duration.js'

export default {
  customId: CUSTOM_IDS.giveawayCreate,
  async execute(interaction: ModalSubmitInteraction): Promise<void> {
    if (!interaction.guild) return

    const prize = interaction.fields.getTextInputValue('prize_input').trim()
    const durationInput = interaction.fields.getTextInputValue('duration_input').trim()
    const winnerCountInput = interaction.fields.getTextInputValue('winner_count_input').trim()

    const durationMs = parseDuration(durationInput)
    if (!durationMs) {
      await interaction.reply({ ...getErrorEmbed('Invalid duration. Use a number followed by s, m, h, d or w (e.g. 30m, 1h, 2d, 1w).'), flags: MessageFlags.Ephemeral })
      return
    }

    if (durationMs > GIVEAWAY_SETTINGS.maxDurationMs) {
      await interaction.reply({ ...getErrorEmbed(`Duration must be at most ${formatRemaining(GIVEAWAY_SETTINGS.maxDurationMs)}.`), flags: MessageFlags.Ephemeral })
      return
    }

    const winnerCount = Number(winnerCountInput)
    if (!Number.isInteger(winnerCount) || winnerCount < GIVEAWAY_SETTINGS.minWinnerCount || winnerCount > GIVEAWAY_SETTINGS.maxWinnerCount) {
      await interaction.reply({ ...getErrorEmbed(`Number of winners must be a whole number between ${GIVEAWAY_SETTINGS.minWinnerCount} and ${GIVEAWAY_SETTINGS.maxWinnerCount}.`), flags: MessageFlags.Ephemeral })
      return
    }

    await interaction.deferReply({ flags: MessageFlags.Ephemeral })

    await createGiveaway({
      channel: interaction.channel as TextChannel,
      host: interaction.user,
      prize,
      winnerCount,
      durationMs
    })

    await interaction.editReply(getSuccessEmbed('Giveaway started!'))
  }
}
