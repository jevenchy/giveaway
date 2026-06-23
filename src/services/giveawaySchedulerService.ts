import type { Client } from 'discord.js'
import { GIVEAWAY_SETTINGS } from '../config/giveawayConfig.js'
import { database } from '../database/database.js'
import { LOGGER } from '../utils/logger.js'
import { finishGiveaway } from './giveawayService.js'

const checkDueGiveaways = async (client: Client): Promise<void> => {
  for (const giveaway of await database.getDueGiveaways(Date.now())) {
    await finishGiveaway(client, giveaway)
  }
}

export const startGiveawayScheduler = (client: Client): void => {
  setInterval(() => {
    checkDueGiveaways(client).catch((error: unknown) => LOGGER.error('Giveaway scheduler failed', { error }))
  }, GIVEAWAY_SETTINGS.checkIntervalMs)
}
