import { MessageFlags } from 'discord.js'
import type { ButtonInteraction } from 'discord.js'
import { GIVEAWAY_SETTINGS } from '../../config/giveawayConfig.js'
import { CUSTOM_IDS } from '../../constants/customIds.js'
import { getDropClaimedEmbed, getDropClaimRow } from '../../embeds/dropEmbed.js'
import { getErrorEmbed } from '../../embeds/errorEmbed.js'
import { getSuccessEmbed } from '../../embeds/successEmbed.js'
import { claimDrop } from '../../services/dropService.js'

export default {
  customId: CUSTOM_IDS.dropClaim,
  async execute(interaction: ButtonInteraction): Promise<void> {
    const dropId = interaction.customId.split(':')[2]

    const claimResult = await claimDrop(dropId, interaction.user.id)
    if (claimResult.status === 'notFound') {
      await interaction.reply({ ...getErrorEmbed('This drop no longer exists.'), flags: MessageFlags.Ephemeral })
      return
    }

    if (claimResult.status === 'alreadyClaimed') {
      await interaction.reply({ ...getErrorEmbed('This drop has already been claimed.'), flags: MessageFlags.Ephemeral })
      return
    }

    await interaction.message.edit({
      ...getDropClaimedEmbed({ ...claimResult.drop, isClaimed: true, winnerId: interaction.user.id }, interaction.client.user!),
      components: [getDropClaimRow(dropId, true)]
    }).catch(() => {})

    await interaction.reply({ ...getSuccessEmbed(`You claimed **${claimResult.drop.prize}**!`), flags: MessageFlags.Ephemeral })

    if (interaction.channel?.isSendable()) {
      await interaction.channel.send(
        GIVEAWAY_SETTINGS.dropWinnerAnnouncementMessage
          .replace('{winner}', `<@${interaction.user.id}>`)
          .replace('{prize}', claimResult.drop.prize)
      ).catch(() => {})
    }
  }
}
