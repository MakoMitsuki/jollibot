const {
	ActionRowBuilder,
	ButtonBuilder,
	ButtonStyle,
	EmbedBuilder,
	MessageFlags
} = require('discord.js');
const { loadState, updateState } = require('./stateManager');

const DURATION_MS = 24 * 60 * 60 * 1000 // 24 hours
const EXCLUDED_ROLE_ID = process.env.STAFF_MAINDISCORD_ROLE;

const pingContestRole = (text = '') => {
	const roleId = process.env.CONTEST_ALERTS_PING;
	return { content: `<@&${roleId}> ${text}`.trim(), allowedMentions: { roles: [roleId] } };
};

const JOIN_ID = 'dbanner:join';
const LEAVE_ID = 'dbanner:leave';

const getEntrants = () => loadState().dbannerEntrants ?? [];
const saveEntrants = (dbannerEntrants) => updateState({ dbannerEntrants });
const getRaffle = () => loadState().dbannerRaffle ?? null;

const buttonRow = (customId, label, style, disabled = false) =>
	new ActionRowBuilder().addComponents(
		new ButtonBuilder().setCustomId(customId).setLabel(label).setStyle(style).setDisabled(disabled)
	);

const joinRow = (sourceId) => buttonRow(`${JOIN_ID}:${sourceId}`, 'Join', ButtonStyle.Primary);
const leaveRow = (sourceId) => buttonRow(`${LEAVE_ID}:${sourceId}`, 'Leave', ButtonStyle.Danger);

function buildDbannerMessage({ ended = false } = {}) {
	const embed = new EmbedBuilder()
		.setTitle('Discord Banner Feature Raffle')
		.setDescription("**Want to be featured on our Discord banner?**\nClick the button below for a chance to be featured for the entirety of next month! Good Luck!")
		.setColor('#005f73')
        .setThumbnail("https://i.postimg.cc/DZTWwYdH/GPOSERS-LOGO-2023-1.png")
		.addFields({ name: 'Current Entries', value: String(getEntrants().length) });

	return { embeds: [embed], components: [buttonRow(JOIN_ID, 'Join', ButtonStyle.Primary, ended)] };
}

let starting = false;
async function startDbanner(send) {
	if (starting || getRaffle()) return false;
	starting = true;
	try {
		saveEntrants([]);
		const message = await send({ ...buildDbannerMessage(), ...pingContestRole() });
		updateState({
			dbannerRaffle: {
				messageId: message.id,
				channelId: message.channelId,
				endsAt: Date.now() + DURATION_MS
			}
		});
		setTimer(message.client);
		return true;
	} finally {
		starting = false;
	}
}

function setTimer(client) {
	const raffle = getRaffle();
	if (!raffle) return;
	setTimeout(
		() => endDbanner(client).catch(console.error),
		Math.max(raffle.endsAt - Date.now(), 0)
	);
}

async function pickWinner(guild, entrants) {
	const pool = [...entrants];
	while (pool.length) {
		const [id] = pool.splice(Math.floor(Math.random() * pool.length), 1);
		try {
			return await guild.members.fetch({ user: id, force: true });
		} catch (error) {
			if (error.code !== 10007) throw error; // no longer in server check
		}
	}
	return null;
}

async function endDbanner(client) {
	const raffle = getRaffle();
	if (!raffle) return;

	const channel = await client.channels.fetch(raffle.channelId);
	const winner = await pickWinner(channel.guild, getEntrants());

	await channel.messages
		.edit(raffle.messageId, buildDbannerMessage({ ended: true }))
		.catch(console.error);

	await channel.send(
		winner
			? { content: `## Congratulations <@${winner.id}>!\n You will be our Discord Banner Feature for the next month! A staff member will contact you with further details.\n\n Thank you to everyone else who participated, and we’ll see you again next month!\n\n <@&${process.env.CONTEST_ALERTS_PING}>`, allowedMentions: { users: [winner.id], roles: [process.env.CONTEST_ALERTS_PING] } }
			: { content: 'The Discord Banner Feature Raffle has ended. There are no winners for this month. The editors will manually select a Discord Banner Feature.' }
	);

	const staffText = winner
		? `<@&${process.env.SMCC}> The winner for the banner feature has been chosen: ${winner.user.username}`
		: `<@&${process.env.SMCC}> No winner was chosen for the banner feature.`;
	await client.channels.fetch(process.env.CHANNEL_STAFF_SMBANNER)
		.then(staffChannel => staffChannel.send(staffText))
		.catch(console.error);

	updateState({ dbannerEntrants: [], dbannerRaffle: null });
}

async function handleDbannerButton(interaction) {
	const { user } = interaction;
	const [prefix, action, savedId] = interaction.customId.split(':');
	const customId = `${prefix}:${action}`;
	if (customId !== JOIN_ID && customId !== LEAVE_ID) return false;

	const isPrivate = interaction.message.flags.has(MessageFlags.Ephemeral);
	const sourceId = isPrivate ? savedId : interaction.message.id;

	const respond = (response) =>
		isPrivate
			? interaction.update(response)
			: interaction.reply({ ...response, flags: MessageFlags.Ephemeral });

	const raffle = getRaffle();
	if (!raffle || raffle.messageId !== sourceId || Date.now() >= raffle.endsAt) {
		await respond({
			content: 'Sorry, this raffle has ended.',
			components: [buttonRow(customId, action === 'join' ? 'Join' : 'Leave', ButtonStyle.Secondary, true)]
		});
		return true;
	}

	const entrants = getEntrants();
	const isEntered = entrants.includes(user.id);

	if (customId === JOIN_ID && interaction.member.roles.cache.has(EXCLUDED_ROLE_ID)) {
		await respond({ content: 'Staff are ineligible to join this contest.', components: [] });
		return true;
	}

	if (customId === JOIN_ID) {
		if (!isEntered) saveEntrants([...entrants, user.id]);
		await respond({
			content: isEntered ? "You're already in the banner raffle." : "You've joined the banner raffle. Good luck!",
			components: [leaveRow(sourceId)]
		});
	} else {
		if (isEntered) saveEntrants(entrants.filter(id => id !== user.id));
		await respond({
			content: isEntered ? "You've left the banner raffle." : "You're not in the banner raffle.",
			components: [joinRow(sourceId)]
		});
	}

	if (Date.now() < raffle.endsAt) {
		await interaction.channel.messages
			.edit(sourceId, { embeds: buildDbannerMessage().embeds })
			.catch(console.error);
	}
	return true;
}

module.exports = { startDbanner, resumeDbanner: setTimer, handleDbannerButton };