import type { ChatInputCommandInteraction } from 'discord.js'
import gdrop from '../commands/gdrop.js'
import gend from '../commands/gend.js'
import ghelp from '../commands/ghelp.js'
import glist from '../commands/glist.js'
import greroll from '../commands/greroll.js'
import gstart from '../commands/gstart.js'

export const COMMANDS = [gdrop, gend, ghelp, glist, greroll, gstart]

export const handleCommand = async (interaction: ChatInputCommandInteraction): Promise<void> => {
  const command = COMMANDS.find((item) => item.data.name === interaction.commandName)
  if (!command) return

  await command.execute(interaction)
}
