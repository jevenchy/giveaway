import type { ButtonInteraction } from 'discord.js'
import { CUSTOM_IDS } from '../../constants/customIds.js'
import { database } from '../../database/database.js'
import { getGlistEmbed, getGlistRow } from '../../embeds/glistEmbed.js'
import type { GlistFilter } from '../../types/giveaway.js'

const FILTER_BY_CUSTOM_ID: Record<string, GlistFilter> = {
  [CUSTOM_IDS.glistAll]: 'all',
  [CUSTOM_IDS.glistGiveaways]: 'giveaways',
  [CUSTOM_IDS.glistDrops]: 'drops'
}

const getActiveFilter = (interaction: ButtonInteraction): GlistFilter => {
  const fromStaticButton = FILTER_BY_CUSTOM_ID[interaction.customId]
  if (fromStaticButton) return fromStaticButton

  return (interaction.customId.split(':')[2] as GlistFilter) ?? 'all'
}

export default {
  customIds: [CUSTOM_IDS.glistAll, CUSTOM_IDS.glistGiveaways, CUSTOM_IDS.glistDrops] as string[],
  async execute(interaction: ButtonInteraction): Promise<void> {
    if (!interaction.guildId) return

    const filter = getActiveFilter(interaction)

    const giveaways = await database.getActiveGiveaways(interaction.guildId)
    const drops = await database.getActiveDrops(interaction.guildId)

    await interaction.update({
      ...getGlistEmbed({ giveaways, drops, filter, botUser: interaction.client.user! }),
      components: [getGlistRow(filter)]
    })
  }
}
