import { MessageFlags } from 'discord.js'
import type { Interaction } from 'discord.js'
import { CUSTOM_IDS } from '../constants/customIds.js'
import { getErrorEmbed } from '../embeds/errorEmbed.js'
import dropClaim from '../interactions/buttons/dropClaim.js'
import giveawayEnter from '../interactions/buttons/giveawayEnter.js'
import glistFilter from '../interactions/buttons/glistFilter.js'
import dropCreate from '../interactions/modals/dropCreate.js'
import giveawayCreate from '../interactions/modals/giveawayCreate.js'
import giveawayEnd from '../interactions/selectMenus/giveawayEnd.js'
import giveawayReroll from '../interactions/selectMenus/giveawayReroll.js'
import { LOGGER } from '../utils/logger.js'
import { handleCommand } from './commandHandler.js'

const ACTION_TIMEOUT_MS = 8000

const getHandler = (interaction: Interaction): (() => Promise<void>) | null => {
  if (interaction.isChatInputCommand()) {
    return () => handleCommand(interaction)
  }

  if (interaction.isModalSubmit()) {
    switch (interaction.customId) {
      case CUSTOM_IDS.giveawayCreate: return () => giveawayCreate.execute(interaction)
      case CUSTOM_IDS.dropCreate: return () => dropCreate.execute(interaction)
    }
  }

  if (interaction.isStringSelectMenu()) {
    switch (interaction.customId) {
      case CUSTOM_IDS.giveawayEnd: return () => giveawayEnd.execute(interaction)
      case CUSTOM_IDS.giveawayReroll: return () => giveawayReroll.execute(interaction)
    }
  }

  if (interaction.isButton()) {
    if (interaction.customId.startsWith(`${CUSTOM_IDS.giveawayEnter}:`)) return () => giveawayEnter.execute(interaction)
    if (interaction.customId.startsWith(`${CUSTOM_IDS.dropClaim}:`)) return () => dropClaim.execute(interaction)
    if (glistFilter.customIds.includes(interaction.customId) || interaction.customId.startsWith(`${CUSTOM_IDS.glistRefresh}:`)) return () => glistFilter.execute(interaction)
  }

  return null
}

const replyWithError = async (interaction: Interaction, description: string): Promise<void> => {
  if (!interaction.isRepliable()) return
  const errorReply = getErrorEmbed(description)
  if (interaction.deferred || interaction.replied) {
    await interaction.editReply(errorReply).catch(() => {})
  } else {
    await interaction.reply({ ...errorReply, flags: MessageFlags.Ephemeral }).catch(() => {})
  }
}

export const handleInteraction = async (interaction: Interaction): Promise<void> => {
  const handler = getHandler(interaction)
  if (!handler) return

  let isTimedOut = false

  const timeout = new Promise<void>((resolve) =>
    setTimeout(() => {
      isTimedOut = true
      resolve()
    }, ACTION_TIMEOUT_MS)
  )

  try {
    await Promise.race([handler(), timeout])
  } catch (error) {
    LOGGER.error('Interaction handler failed', { error })
    await replyWithError(interaction, 'Something went wrong while processing this action.')
    return
  }

  if (isTimedOut && interaction.isRepliable() && (interaction.deferred || interaction.replied)) {
    await interaction.editReply(
      getErrorEmbed('This is taking longer than expected. It will finish shortly.')
    ).catch(() => {})
  }
}
