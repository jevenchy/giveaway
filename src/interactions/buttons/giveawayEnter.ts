import { MessageFlags } from 'discord.js'
import type { ButtonInteraction, GuildMember } from 'discord.js'
import { CUSTOM_IDS } from '../../constants/customIds.js'
import { getErrorEmbed } from '../../embeds/errorEmbed.js'
import { getGiveawayEmbed } from '../../embeds/giveawayEmbed.js'
import { getSuccessEmbed } from '../../embeds/successEmbed.js'
import { checkEntryEligibility, getBlockMessage } from '../../services/antiSpamService.js'
import { getActiveGiveaway, toggleGiveawayEntry } from '../../services/giveawayService.js'

export default {
  customId: CUSTOM_IDS.giveawayEnter,
  async execute(interaction: ButtonInteraction): Promise<void> {
    const giveawayId = interaction.customId.split(':')[2]

    const giveaway = await getActiveGiveaway(giveawayId)
    if (!giveaway) {
      await interaction.reply({ ...getErrorEmbed('This giveaway has already ended.'), flags: MessageFlags.Ephemeral })
      return
    }

    const member = interaction.member as GuildMember
    const eligibility = await checkEntryEligibility(member, giveaway)
    if (eligibility.isBlocked) {
      await interaction.reply({ ...getErrorEmbed(getBlockMessage(eligibility)), flags: MessageFlags.Ephemeral })
      return
    }

    const { hasEntered, entryCount } = await toggleGiveawayEntry(giveawayId, interaction.guildId!, interaction.user.id)

    await interaction.message.edit(
      getGiveawayEmbed({ giveaway, entryCount, botUser: interaction.client.user! })
    ).catch(() => {})

    await interaction.reply({
      ...getSuccessEmbed(
        hasEntered
          ? `You entered the giveaway for **${giveaway.prize}**!`
          : `You left the giveaway for **${giveaway.prize}**. Your entry has been removed.`
      ),
      flags: MessageFlags.Ephemeral
    })
  }
}
