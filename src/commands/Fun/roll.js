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
      const {
    SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    ComponentType,
} = require('discord.js');
const fs = require('fs');
const path = require('path');

// File paths
const CHARACTERS = require('../data/characters.json');
const USERS_PATH = path.join(__dirname, '../data/users.json');

// Cooldown tracker (stored in memory)
const cooldowns = new Map();
const COOLDOWN_SECONDS = 10;

// Helper: Weighted random character selection
function getRandomCharacter(pool) {
    const totalWeight = pool.reduce((sum, char) => sum + char.weight, 0);
    let random = Math.random() * totalWeight;

    for (const char of pool) {
        if (random < char.weight) return char;
        random -= char.weight;
    }
}

// Helper: Save claimed character to users.json
function saveCharacterToUser(userId, character) {
    let usersData = {};
    if (fs.existsSync(USERS_PATH)) {
        usersData = JSON.parse(fs.readFileSync(USERS_PATH, 'utf8'));
    }

    if (!usersData[userId]) {
        usersData[userId] = [];
    }

    usersData[userId].push({
        name: character.name,
        series: character.series,
        rarity: character.rarity,
        claimedAt: new Date().toISOString(),
    });

    fs.writeFileSync(USERS_PATH, JSON.stringify(usersData, null, 2));
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('roll')
        .setDescription('Roll for a random character and claim them!'),

    async execute(interaction) {
        const userId = interaction.user.id;
        const now = Date.now();

        // 1. Check Cooldown
        if (cooldowns.has(userId)) {
            const expirationTime = cooldowns.get(userId) + COOLDOWN_SECONDS * 1000;
            if (now < expirationTime) {
                const timeLeft = ((expirationTime - now) / 1000).toFixed(1);
                return interaction.reply({
                    content: `⏳ Slow down! You can roll again in **${timeLeft}s**.`,
                    ephemeral: true,
                });
            }
        }
        cooldowns.set(userId, now);

        // 2. Roll Character & Build Embed
        const pulled = getRandomCharacter(CHARACTERS);

        const embed = new EmbedBuilder()
            .setTitle(`✨ ${pulled.name} ✨`)
            .setDescription(`**Series:** ${pulled.series}\n**Rarity:** \`${pulled.rarity}\``)
            .setColor(pulled.color)
            .setImage(pulled.image)
            .setFooter({ text: `Rolled by ${interaction.user.username} • 30s to claim!` });

        // 3. Build Claim Button
        const claimButton = new ButtonBuilder()
            .setCustomId('claim_character')
            .setLabel('Claim')
            .setEmoji('💖')
            .setStyle(ButtonStyle.Success);

        const row = new ActionRowBuilder().addComponents(claimButton);

        const response = await interaction.reply({
            embeds: [embed],
            components: [row],
            fetchReply: true,
        });

        // 4. Listen for Button Clicks (30-second window)
        const collector = response.createMessageComponentCollector({
            componentType: ComponentType.Button,
            time: 30_000,
        });

        let claimed = false;

        collector.on('collect', async (btnInteraction) => {
            if (btnInteraction.customId !== 'claim_character') return;

            // Optional: Uncomment the block below if ONLY the person who rolled can claim it
            /*
            if (btnInteraction.user.id !== userId) {
                return btnInteraction.reply({
                    content: '❌ Only the person who rolled this character can claim it!',
                    ephemeral: true,
                });
            }
            */

            claimed = true;
            saveCharacterToUser(btnInteraction.user.id, pulled);

            // Disable button & update embed
            claimButton.setDisabled(true).setLabel(`Claimed by ${btnInteraction.user.username}`);
            embed.setFooter({ text: `💖 Claimed by ${btnInteraction.user.username}` });

            await btnInteraction.update({
                embeds: [embed],
                components: [new ActionRowBuilder().addComponents(claimButton)],
            });

            collector.stop();
        });

        // 5. Handle Expiration (if nobody claimed within 30s)
        collector.on('end', async () => {
            if (!claimed) {
                claimButton
                    .setDisabled(true)
                    .setLabel('Expired')
                    .setStyle(ButtonStyle.Secondary);
                embed.setFooter({ text: '💨 Nobody claimed this character in time.' });

                await interaction.editReply({
                    embeds: [embed],
                    components: [new ActionRowBuilder().addComponents(claimButton)],
                }).catch(() => {}); // Ignores error if message was deleted
            }
        });
    },
};
               

