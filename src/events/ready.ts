import type { Client } from 'discord.js'
import { COMMANDS } from '../handlers/commandHandler.js'
import { startGiveawayScheduler } from '../services/giveawaySchedulerService.js'
import { LOGGER } from '../utils/logger.js'

export default {
  name: 'clientReady',
  async execute(client: Client): Promise<void> {
    LOGGER.info('Logged in', { tag: client.user!.tag })

    if (client.guilds.cache.size === 0) {
      LOGGER.info('Bot is not in any guild.')
    }

    await client.application!.commands.set(COMMANDS.map((command) => command.data.toJSON()))
    LOGGER.info('Registered commands', { commands: COMMANDS.map((command) => command.data.name).join(', ') })

    startGiveawayScheduler(client)
  }
}
