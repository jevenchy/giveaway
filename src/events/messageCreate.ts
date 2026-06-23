import type { Message } from 'discord.js'
import { trackMessage } from '../services/antiSpamService.js'

export default {
  name: 'messageCreate',
  async execute(message: Message): Promise<void> {
    if (message.author.bot || !message.guildId) return
    await trackMessage(message.guildId, message.author.id)
  }
}
