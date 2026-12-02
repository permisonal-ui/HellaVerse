import { SlashCommandBuilder } from 'discord.js';
import { successEmbed } from '../../utils/embeds.js';
import { logger } from '../../utils/logger.js';
import { TitanBotError, ErrorTypes } from '../../utils/errorHandler.js';

import { InteractionHelper } from '../../utils/interactionHelper.js';
export default {
      ),
  category: 'Fun',
    
[data: new SlashCommandBuilder()
    .setName("roll")
    .addStringOption((option) =>
      option
     from discord.ext import commands
import json
import random
import time

# --- CONFIGURATION ---
TOKEN = "YOUR_BOT_TOKEN_HERE"
ROLLS_PER_HOUR = 8
CLAIM_COOLDOWN_SECONDS = 10800  # 3 hours

intents = discord.Intents.default()
intents.message_content = True
bot = commands.Bot(command_prefix="$", intents=intents)

# Track user cooldowns in memory (resets if bot restarts)
user_data = {}

def load_chars():
    with open("characters.json", "r", encoding="utf-8") as f:
        return json.load(f)

def save_chars(data):
    with open("characters.json", "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)

def get_user_stats(user_id):
    now = time.time()
    if user_id not in user_data:
        user_data[user_id] = {"rolls": ROLLS_PER_HOUR, "roll_reset": now + 3600, "next_claim": 0}
    
    # Reset rolls every hour
    if now >= user_data[user_id]["roll_reset"]:
        user_data[user_id]["rolls"] = ROLLS_PER_HOUR
        user_data[user_id]["roll_reset"] = now + 3600
        
    return user_data[user_id]

# --- CLAIM BUTTON UI ---
class ClaimView(discord.ui.View):
    def __init__(self, char_index):
        super().__init__(timeout=45)  # Button expires after 45 seconds
        self.char_index = char_index

    @discord.ui.button(label="Claim Soul", style=discord.ButtonStyle.danger, emoji="❤️")
    async def claim_button(self, interaction: discord.Interaction, button: discord.ui.Button):
        chars = load_chars()
        char = chars[self.char_index]
        stats = get_user_stats(interaction.user.id)
        now = time.time()

        # Check if already claimed
        if char["owner_id"] is not None:
            await interaction.response.send_message("Too late! Someone already claimed them.", ephemeral=True)
            return

        # Check claim cooldown
        if now < stats["next_claim"]:
            mins = int((stats["next_claim"] - now) // 60)
            await interaction.response.send_message(f"You can't claim yet! Wait **{mins} minutes**.", ephemeral=True)
            return

        # Claim the character
        char["owner_id"] = interaction.user.id
        save_chars(chars)
        stats["next_claim"] = now + CLAIM_COOLDOWN_SECONDS

        # Update the message embed & disable button
        embed = interaction.message.embeds[0]
        embed.set_footer(text=f"Claimed by {interaction.user.display_name}")
        button.disabled = True
        button.label = "Claimed"
        button.style = discord.ButtonStyle.secondary

        await interaction.response.edit_message(embed=embed, view=self)
        await interaction.followup.send(f"🔥 **{interaction.user.display_name}** claimed **{char['name']}**!")

# --- BOT COMMANDS ---
bot.command(name="roll", aliases=["r"])
async def roll(ctx):
    stats = get_user_stats(ctx.author.id)
    if stats["rolls"] <= 0:
        mins = int((stats["roll_reset"] - time.time()) // 60)
        await ctx.send(f"Out of rolls! Next reset in **{mins} minutes**.")
        return

    stats["rolls"] -= 1
    chars = load_chars()
    idx = random.randrange(len(chars))
    char = chars[idx]

    embed = discord.Embed(
        title=char["name"],
        description=f"**Series:** {char['show']}\n**Value:** {char['value']} Souls",
        color=discord.Color.dark_red()
    )
    embed.set_image(url=char["image"])

    if char["owner_id"]:
        owner = bot.get_user(char["owner_id"]) or f"User ({char['owner_id']})"
        embed.set_footer(text=f"Owned by {owner}")
        await ctx.send(embed=embed)
    else:
        await ctx.send(embed=embed, view=ClaimView(idx))

@bot.command(name="collection", aliases=["harem", "c"])
async def collection(ctx):
    chars = load_chars()
    owned = [c for c in chars if c["owner_id"] == ctx.author.id]
    
    if not owned:
        await ctx.send("You haven't claimed any characters yet!")
        return

    char_list = "\n".join([f"• **{c['name']}** ({c['show']}) - {c['value']} Souls" for c in owned])
    embed = discord.Embed(title=f"{ctx.author.display_name}'s Collection", description=char_list, color=discord.Color.gold())
    await ctx.send(embed=embed)

  {
    "name": "Alastor",
    "show": "Hazbin Hotel",
    "value": 500,
    "image": "https://i.imgur.com/ExXWXsJ.jpg",
    "owner_id": null
  },
  {
    "name": "Blitzø",
    "show": "Helluva Boss",
    "value": 450,
    "image": "https://nocookie.net",
    "owner_id": null
  },
  import discord
