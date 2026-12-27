require('dotenv').config();
const { REST, Routes, ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, MessageFlags } = require('discord.js');
const CLIENT_ID = process.env.CLIENT_ID;
const TOKEN = process.env.TOKEN;
const schedule = require('node-schedule');
const fetch = require('node-fetch');

const rest = new REST({ version: '10' }).setToken(TOKEN);
const { Client, GatewayIntentBits, Partials } = require('discord.js');
const client = new Client({
	intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.GuildMessageReactions],
	partials: [Partials.Message, Partials.Channel, Partials.Reaction]
});

const tenorAPI = process.env.TENOR_API_KEY;

const { loadState, updateState } = require('./stateManager');
const { startDbanner, resumeDbanner, handleDbannerButton } = require('./dbanner');

/* ================================= SCHEDULE START ================================= */

const channel_staff_announce = process.env.CHANNEL_STAFF_ANNOUNCE;
const channels_weekly_feature = process.env.CHANNEL_WEEKLY_FEATURE;
const channels_community_collection = process.env.CHANNEL_COMMUNITY_COLLECTION;
const channels_gotm = process.env.CHANNEL_GLAM_OF_THE_MONTH;
const channels_arrw = process.env.CHANNEL_ARRW

const staffDiscordId = process.env.STAFF_DISCORD_ID;
const testDiscordId = process.env.ROBOT_YULIA_SERVER_ID;

const yuliaPing = process.env.YULIA;
const staffEditorRole = process.env.STAFF_EDITOR_ROLE;
const ricardoRole = process.env.STAFF_RICARDO_ROLE;

const staffPing = process.env.STAFF_PING;
const hiatusPing = process.env.HIATUS_PING;
const designerPing = process.env.DESIGNER;
const glamArtistPing = process.env.GLAM_ARTIST;
const artistPing = process.env.ARTIST;
const authorPing = process.env.AUTHOR;
const photographerPing = process.env.PHOTOGRAPHER;
const proofreaderPing = process.env.PROOFREADER;
const qaPing = process.env.QA;

const contestAlertsPing = process.env.CONTEST_ALERTS_PING;


const hammerTimeHelper = (d, format) => {
	try {
		const epoch = parseInt(d.getTime() / 1000);
		return `<t:${epoch}:${format}>`;
	} catch (error) {
		console.log(`[[HAMMERTIME HELPER ERROR - d = ${d} // format = ${format}]] ${error}`);
		return d;
	}
}

// ==================================== WEEKLY FEATURE ======================================

// WEEKLY FEATURE OPEN
schedule.scheduleJob({hour: 12, minute: 0, dayOfWeek: 0, tz: 'America/New_York'}, function(){
  client.channels.cache.get(channels_weekly_feature).send(`<@&${contestAlertsPing}> **[Submissions for the Weekly Feature are now OPEN!]**`).catch(console.error);
});

// WEEKLY FEATURE CLOSE
schedule.scheduleJob({hour: 12, minute: 0, dayOfWeek: 5, tz: 'America/New_York'}, function(){
  client.channels.cache.get(channels_weekly_feature).send(`<@&${contestAlertsPing}> **[WEEKLY FEATURE SUBMISSIONS ARE NOW CLOSED!]**`).catch(console.error);
  //console.log(`Weekly Feature closed.`);
});

// ==================================== COMMUNITY COLLECTION ===================================

const ccol_embed = {
	"title": `Community Collection submissions for the next issue is now open!`,
	"description": `Submit **up to FOUR of your best screenshots or FFXIV-related artworks** to be featured in the magazine. Remember that **modded screenshots/custom poses/NSFW are NOT allowed** to be submitted here.`,
	"color": 0x005f73
  }

// COMMUNITY COLLECTION OPEN - 1ST JAN
var ccolopen = schedule.scheduleJob({month: 0, date: 1, hour: 12, minute: 30, tz: 'America/New_York'}, function(){
  //client.channels.cache.get(channels_community_collection).send(`<@&${contestAlertsPing}> **[Submissions for the Community Collection are now OPEN!]**`).catch(console.error);
  client.channels.cache.get(channels_community_collection).send({content: `<@&${contestAlertsPing}>`,  embeds: [ccol_embed] }).catch(console.error); 
  //console.log(`Community Collection opened.`);
});

// COMMUNITY COLLECTION CLOSE - 20TH JAN
var ccolclose = schedule.scheduleJob({month: 0, date: 20, hour: 0, minute: 30, tz: 'America/New_York'}, function(){
  client.channels.cache.get(channels_community_collection).send(`<@&${contestAlertsPing}> **[COMMUNITY COLLECTION SUBMISSIONS ARE NOW CLOSED!]**`).catch(console.error);
  //console.log(`Community Collection closed.`);
});

// =========================================== NO GOTM ==============================================

 
// ============================================= NO REALM REWORN =========================================

// ==================== DISCORD BANNER RAFFLE - 20TH OF EVERY MONTH ==================================
const channel_dbanner = process.env.CHANNEL_DISCORD_BANNER;

var dbbanner_notif = schedule.scheduleJob({date: 20, hour: 12, minute: 0, tz: 'America/New_York'}, async function(){
	try {
		const channel = await client.channels.fetch(channel_dbanner);
		const started = await startDbanner((payload) => channel.send(payload));
		if (!started) console.log('Banner raffle skipped: one is already running.');
	} catch (error) {
		console.error(error);
	}
});

// ============================================= NO STAFF MEETINGS ========================================


// ============================================= CONTRIBUTORS SHEET ==================================

// STAFF CONTRIBUTORS TAB DEADLINE - JAN 10
var rule_sheet_notif = new schedule.RecurrenceRule();
	rule_sheet_notif.tz = 'America/New_York';
	rule_sheet_notif.month = 0;
	rule_sheet_notif.date = 10;
	rule_sheet_notif.hour = 0;
	rule_sheet_notif.minute = 0;
	rule_sheet_notif.second = 0;
	var sheet_notif = schedule.scheduleJob(rule_sheet_notif, function(){
		client.channels.cache.get(channel_staff_announce).send(`<@&${staffPing}> <@&${hiatusPing}> **Today is the deadline to sign the contributor's tab for the February pre-Evercold issue!** Those who have not signed up yet will be in trouble. *Staff on hiatus are also required to do this.*`).catch(console.error);
	});

// ============================================== ARTIST =============================================

// HOLIDAY ARTIST HARD DEADLINE - DEC 1ST
var rule_hol_artist_hard_notif = new schedule.RecurrenceRule();
	rule_hol_artist_hard_notif.tz = 'America/New_York';
	rule_hol_artist_hard_notif.month = 11;
	rule_hol_artist_hard_notif.date = 1;
	rule_hol_artist_hard_notif.hour = 12;
	rule_hol_artist_hard_notif.minute = 2;
	rule_hol_artist_hard_notif.second = 0;
	var hol_artist_hard_notif = schedule.scheduleJob(rule_hol_artist_hard_notif, function(){
		client.channels.cache.get(channel_staff_announce).send(`<@&${artistPing}> **hard jolli-deadline for the December issue is today**! Make sure you have submitted all artwork by the end of the day and ping your relevant Designer.`).catch(console.error);
	});

// ARTIST HARD DEADLINE - JAN 28TH
var rule_artist_hard_notif = new schedule.RecurrenceRule();
	rule_artist_hard_notif.tz = 'America/New_York';
	rule_artist_hard_notif.month = 0;
	rule_artist_hard_notif.date = 8;
	rule_artist_hard_notif.hour = 12;
	rule_artist_hard_notif.minute = 2;
	rule_artist_hard_notif.second = 0;
	var artist_hard_notif = schedule.scheduleJob(rule_artist_hard_notif, function(){
		client.channels.cache.get(channel_staff_announce).send(`<@&${artistPing}> **hard jolli-deadline for all articles of the pre-Evercold issue is today**! Make sure you have submitted all artwork by the end of the day and ping your relevant Designer.`).catch(console.error);
	});

// ==================================== MAGAZINE DATES ========================================

// GLAM ARTIST LIMIT - JAN 7TH
var rule_glamartist_limit_lift_notif = new schedule.RecurrenceRule();
	rule_glamartist_limit_lift_notif.tz = 'America/New_York';
	rule_glamartist_limit_lift_notif.month = 0;
	rule_glamartist_limit_lift_notif.date = 7;
	rule_glamartist_limit_lift_notif.hour = 0;
	rule_glamartist_limit_lift_notif.minute = 1;
	rule_glamartist_limit_lift_notif.second = 0;
	var glamartist_limit_lift_notif = schedule.scheduleJob(rule_glamartist_limit_lift_notif, function(){
		client.channels.cache.get(channel_staff_announce).send(`<@&${glamArtistPing}> **The limit on picking up glam slots for the pre-Evercold issue has now been removed for the month.**`).catch(console.error);
	});

// GLAM ARTIST CHECK-IN DEADLINE - JAN 11TH
var rule_glam_checkin_notif = new schedule.RecurrenceRule();
	rule_glam_checkin_notif.tz = 'America/New_York';
	rule_glam_checkin_notif.month = 0;
	rule_glam_checkin_notif.date = 11;
	rule_glam_checkin_notif.hour = 12;
	rule_glam_checkin_notif.minute = 0;
	rule_glam_checkin_notif.second = 0;
	var glam_checkin_notif = schedule.scheduleJob(rule_glam_checkin_notif, function(){
		client.channels.cache.get(channel_staff_announce).send(`<@&${glamArtistPing}> **check-in jolli-deadline for the pre-Evercold issue CC glamours is today**! If you already haven't, make sure to submit your glams in the glam artist channel by the end of the day for review.`).catch(console.error);
	});

// GLAM ARTIST HARD DEADLINE - JAN 13TH
var rule_glam_hard_notif = new schedule.RecurrenceRule();
	rule_glam_hard_notif.tz = 'America/New_York';
	rule_glam_hard_notif.month = 0;
	rule_glam_hard_notif.date = 13;
	rule_glam_hard_notif.hour = 12;
	rule_glam_hard_notif.minute = 0;
	rule_glam_hard_notif.second = 0;
	var glam_hard_notif = schedule.scheduleJob(rule_glam_hard_notif, function(){
		client.channels.cache.get(channel_staff_announce).send(`<@&${glamArtistPing}> **hard jolli-deadline for the pre-Evercold issue CC glamours is today**! If you already haven't, make sure to submit your work in the proofreading QA channel by the end of the day and upload your chara files.`).catch(console.error);
	});

// AUTHOR SOFT DEADLINE - JAN 15TH
var rule_auth_soft_notif = new schedule.RecurrenceRule();
  rule_auth_soft_notif.tz = 'America/New_York';
	rule_auth_soft_notif.month = 0;
	rule_auth_soft_notif.date = 15;
	rule_auth_soft_notif.hour = 12;
	rule_auth_soft_notif.minute = 0;
	rule_auth_soft_notif.second = 0;
	var auth_soft_notif = schedule.scheduleJob(rule_auth_soft_notif, function(){
		client.channels.cache.get(channel_staff_announce).send(`<@&${authorPing}> **soft jolli-deadline for the pre-Evercold issue is today**. If you have not submitted your work yet for proofreading, you are required to submit your draft documents to the author's channel by the end of the day.`).catch(console.error);
	});

// GLAM ARTIST REVISION DEADLINE - JAN 15TH
var rule_glam_rev_notif = new schedule.RecurrenceRule();
	rule_glam_rev_notif.tz = 'America/New_York';
	rule_glam_rev_notif.month = 0;
	rule_glam_rev_notif.date = 15;
	rule_glam_rev_notif.hour = 12;
	rule_glam_rev_notif.minute = 1;
	rule_glam_rev_notif.second = 0;
	var glam_rev_notif = schedule.scheduleJob(rule_glam_rev_notif, function(){
		client.channels.cache.get(channel_staff_announce).send(`<@&${glamArtistPing}> **revision jolli-deadline for the pre-Evercold CC glamours is today**! If you already haven't, make sure to submit your work by the end of the day in the proofreader's channel and your glam's chara file in the glam folder so that the Photographers can finish work.
			\nThis marks the <@&${proofreaderPing}> soft deadline for CC articles. Everyone must have had one CC glamour proofread by today.
			`).catch(console.error);
	});

// PROOF CC DEADLINE - JAN 18TH
var rule_proof_cc_hard_notif = new schedule.RecurrenceRule();
	rule_proof_cc_hard_notif.tz = 'America/New_York';
	rule_proof_cc_hard_notif.month = 0;
	rule_proof_cc_hard_notif.date = 18;
	rule_proof_cc_hard_notif.hour = 12;
	rule_proof_cc_hard_notif.minute = 0;
	rule_proof_cc_hard_notif.second = 0;
	var proof_cc_hard_notif = schedule.scheduleJob(rule_proof_cc_hard_notif, function(){
	  client.channels.cache.get(channel_staff_announce).send(`<@&${proofreaderPing}> **hard jolli-deadline for proofreading the pre-Evercold CC glamour sheets is today**! Make sure you have finished proofreading them by the end of the day.`).catch(console.error);
	});

// AUTHOR HARD DEADLINE - JAN 19th
var rule_auth_hard_notif = new schedule.RecurrenceRule();
  rule_auth_hard_notif.tz = 'America/New_York';
	rule_auth_hard_notif.month = 0;
	rule_auth_hard_notif.date = 19;
	rule_auth_hard_notif.hour = 12;
	rule_auth_hard_notif.minute = 0;
	rule_auth_hard_notif.second = 0;
	var auth_hard_notif = schedule.scheduleJob(rule_auth_hard_notif, function(){
		client.channels.cache.get(channel_staff_announce).send(`<@&${authorPing}> **hard jolli-deadline for the pre-Evercold issue is today**. Make sure you have submitted your completed works by the end of the day.
			\nThis marks the <@&${proofreaderPing}> soft deadline for general articles. Everyone must have had one article proofread by today.
			`).catch(console.error);
	});

// CC PHOTO HARD DEADLINE - JAN 21ST
var rule_cc_photo_hard_notif = new schedule.RecurrenceRule();
	rule_cc_photo_hard_notif.tz = 'America/New_York';
	rule_cc_photo_hard_notif.month = 0
	rule_cc_photo_hard_notif.date = 21;
	rule_cc_photo_hard_notif.hour = 12;
	rule_cc_photo_hard_notif.minute = 0;
	rule_cc_photo_hard_notif.second = 0;
	var cc_photo_hard_notif = schedule.scheduleJob(rule_cc_photo_hard_notif, function(){
		client.channels.cache.get(channel_staff_announce).send(`<@&${photographerPing}> **hard jolli-deadline for the pre-Evercold Community Couture articles is today**. Make sure you have submitted all photography work for Community Couture articles by the end of the day.
			\nThis marks the <@&${qaPing}> soft deadline for CC articles. Everyone must have had one glam photo set checked by today.
			`).catch(console.error);
	});

// PROOFREADING GENERAL DEADLINE - JAN 22ND
var rule_proof_hard_notif = new schedule.RecurrenceRule();
	rule_proof_hard_notif.tz = 'America/New_York';
	rule_proof_hard_notif.month = 0;
	rule_proof_hard_notif.date = 22;
	rule_proof_hard_notif.hour = 12;
	rule_proof_hard_notif.minute = 1;
	rule_proof_hard_notif.second = 0;
	var proof_hard_notif = schedule.scheduleJob(rule_proof_hard_notif, function(){
	  client.channels.cache.get(channel_staff_announce).send(`<@&${proofreaderPing}> **hard jolli-deadline for all pre-Evercold issue articles is today**! Make sure you have finished proofreading all articles by the end of the day.`).catch(console.error);
	});

// QA CC PHOTO DEADLINE - JAN 24TH
var rule_qa_cc_photo_hard_notif = new schedule.RecurrenceRule();
	rule_qa_cc_photo_hard_notif.tz = 'America/New_York';
	rule_qa_cc_photo_hard_notif.month = 0;
	rule_qa_cc_photo_hard_notif.date = 24;
	rule_qa_cc_photo_hard_notif.hour = 12;
	rule_qa_cc_photo_hard_notif.minute = 0;
	rule_qa_cc_photo_hard_notif.second = 0;
	  var qa_cc_photo_hard_notif = schedule.scheduleJob(rule_qa_cc_photo_hard_notif, function(){
		  client.channels.cache.get(channel_staff_announce).send(`<@&${qaPing}> **hard jolli-deadline for all pre-Evercold CC photo QA is today**! Ensure that all CC photos have **three** QA before the end of the day. Tag your relevant photographer if there are any urgent changes needed.`).catch(console.error);
	  });

// PHOTO HARD DEADLINE - JAN 28TH
var rule_photo_hard_notif = new schedule.RecurrenceRule();
  rule_photo_hard_notif.tz = 'America/New_York';
	rule_photo_hard_notif.month = 0;
	rule_photo_hard_notif.date = 28;
	rule_photo_hard_notif.hour = 12;
	rule_photo_hard_notif.minute = 0;
	rule_photo_hard_notif.second = 0;
	var photo_hard_notif = schedule.scheduleJob(rule_photo_hard_notif, function(){
		client.channels.cache.get(channel_staff_announce).send(`<@&${photographerPing}> **hard jolli-deadline for all pre-Evercold issue articles is today**! Make sure you have submitted all photography work by the end of the day.
			\nThis marks the <@&${qaPing}> soft deadline for general articles. Everyone must have had three sets of photos from the general articles checked by today.
			`).catch(console.error);
	});

// QA PHOTO DEADLINE - JAN 31ST
var rule_qa_photo_hard_notif = new schedule.RecurrenceRule();
	rule_qa_photo_hard_notif.tz = 'America/New_York';
	rule_qa_photo_hard_notif.month = 0;
	rule_qa_photo_hard_notif.date = 31;
	rule_qa_photo_hard_notif.hour = 12;
	rule_qa_photo_hard_notif.minute = 0;
	rule_qa_photo_hard_notif.second = 0;
	  var qa_photo_hard_notif = schedule.scheduleJob(rule_qa_photo_hard_notif, function(){
		  client.channels.cache.get(channel_staff_announce).send(`<@&${qaPing}> **hard jolli-deadline for all pre-Evercold issue photo QA is today**! Ensure that all photos have **three** QA before the end of the day. Tag your relevant photographer if there are any urgent changes needed.`).catch(console.error);
	  });

// =============================== DESIGNER - HOLIDAY SCHEDULE ==============================

// DESIGNER LIMIT - OCT 15TH
var rule_hol_design_first_notif = new schedule.RecurrenceRule();
  rule_hol_design_first_notif.tz = 'America/New_York';
	rule_hol_design_first_notif.month = 9; 
	rule_hol_design_first_notif.date = 15;
	rule_hol_design_first_notif.hour = 0;
	rule_hol_design_first_notif.minute = 1;
	rule_hol_design_first_notif.second = 0;
	var hol_design_first_notif = schedule.scheduleJob(rule_hol_design_first_notif, function(){
		client.channels.cache.get(channel_staff_announce).send(`<@&${designerPing}> **The limit on picking up articles has now been removed for the December issue.**`).catch(console.error);
	});

// HOLIDAY DESIGNER SOFT DEADLINE - DEC 12TH
var rule_hol_design_soft_notif = new schedule.RecurrenceRule();
	rule_hol_design_soft_notif.tz = 'America/New_York';
	rule_hol_design_soft_notif.month = 11;
	rule_hol_design_soft_notif.date = 12;
	rule_hol_design_soft_notif.hour = 12;
	rule_hol_design_soft_notif.minute = 0;
	rule_hol_design_soft_notif.second = 0;
	var hol_design_soft_notif = schedule.scheduleJob(rule_hol_design_soft_notif, function(){
		client.channels.cache.get(channel_staff_announce).send(`<@&${designerPing}> **soft jolli-deadline for the December issue is today**. If you have not submitted your work for QA yet, you are required to submit a PDF of your work-in-progress to the designers channel by the end of the day.`).catch(console.error);
	});

// HOLIDAY DESIGNER HARD DEADLINE - DEC 15TH
var rule_hol_design_hard_notif = new schedule.RecurrenceRule();
	rule_hol_design_hard_notif.tz = 'America/New_York';
	rule_hol_design_hard_notif.month = 11;
	rule_hol_design_hard_notif.date = 15;
	rule_hol_design_hard_notif.hour = 12;
	rule_hol_design_hard_notif.minute = 0;
	rule_hol_design_hard_notif.second = 0;
	var hol_design_hard_notif = schedule.scheduleJob(rule_hol_design_hard_notif, function(){
		client.channels.cache.get(channel_staff_announce).send(`<@&${designerPing}> **hard jolli-deadline for the December issue is today**! Make sure you have submitted the PDFs of your completed designs for QA by the end of the day.
			\nThis marks the <@&${qaPing}> soft deadline for designs. Everyone must have had four sets design QA'd by today.`).catch(console.error);
	});

// HOLIDAY QA DESIGN HARD DEADLINE - DEC 18TH
var rule_hol_design_qa_hard_notif = new schedule.RecurrenceRule();
	rule_hol_design_qa_hard_notif.tz = 'America/New_York';
	rule_hol_design_qa_hard_notif.month = 11;
	rule_hol_design_qa_hard_notif.date = 18;
	rule_hol_design_qa_hard_notif.hour = 12;
	rule_hol_design_qa_hard_notif.minute = 0;
	rule_hol_design_qa_hard_notif.second = 0;
	var hol_design_qa_hard_notif = schedule.scheduleJob(rule_hol_design_qa_hard_notif, function(){
		client.channels.cache.get(channel_staff_announce).send(`<@&${qaPing}> **hard jolli-deadline for the December issue Designer QA is today**! Ensure that all designs have **three** QA before the end of the day.`).catch(console.error);
	});

// HOLIDAY DESIGNER REVISION DEADLINE - DEC 19TH
var rule_hol_design_rev_hard_notif = new schedule.RecurrenceRule();
	rule_hol_design_rev_hard_notif.tz = 'America/New_York';
	rule_hol_design_rev_hard_notif.month = 11;
	rule_hol_design_rev_hard_notif.date = 19;
	rule_hol_design_rev_hard_notif.hour = 12;
	rule_hol_design_rev_hard_notif.minute = 0;
	rule_hol_design_rev_hard_notif.second = 0;
	var hol_design_rev_hard_notif = schedule.scheduleJob(rule_hol_design_rev_hard_notif, function(){
		client.channels.cache.get(channel_staff_announce).send(`<@&${designerPing}> **revision jolli-deadline for the December issue is today**! Ensure that your InDesign packages are uploaded to the Drive with the right revisions! **Front Cover Designer and Recruitment Page Designer** should also ensure that the social media and website promos are done and submitted to the Publishing folder in the Drive before magazine release.`).catch(console.error);
	});

// =============================== DESIGNER - PRE EVERCOLD ==============================

const monthsDesignerNormal = [0, 2, 4, 7, 9]; // jan, mar, may, aug, oct, [NOT NOVEMBER]

// DESIGNER LIMIT - JAN 10TH
var rule_design_first_notif = new schedule.RecurrenceRule();
  rule_design_first_notif.tz = 'America/New_York';
	rule_design_first_notif.month = 0;
	rule_design_first_notif.date = 10;
	rule_design_first_notif.hour = 0;
	rule_design_first_notif.minute = 1;
	rule_design_first_notif.second = 0;
	var design_first_notif = schedule.scheduleJob(rule_design_first_notif, function(){
		client.channels.cache.get(channel_staff_announce).send(`<@&${designerPing}> **The limit on picking up articles for the pre-Evercold issue has now been removed for the month.**`).catch(console.error);
	});

// DESIGNER SOFT DEADLINE - FEB 4TH
var rule_design_soft_notif = new schedule.RecurrenceRule();
  rule_design_soft_notif.tz = 'America/New_York';
	rule_design_soft_notif.month = 1;
	rule_design_soft_notif.date = 4;
	rule_design_soft_notif.hour = 12;
	rule_design_soft_notif.minute = 0;
	rule_design_soft_notif.second = 0;
	var design_soft_notif = schedule.scheduleJob(rule_design_soft_notif, function(){
		client.channels.cache.get(channel_staff_announce).send(`<@&${designerPing}> **soft jolli-deadline for the pre-Evercold issue is today**. If you have not submitted your work for QA yet, you are required to submit a PDF of your work-in-progress to the designers channel by the end of the day.`).catch(console.error);
	});

// DESIGNER HARD DEADLINE - FEB 9TH
var rule_design_hard_notif = new schedule.RecurrenceRule();
	rule_design_hard_notif.tz = 'America/New_York';
	rule_design_hard_notif.month = 1;
	rule_design_hard_notif.date = 9;
	rule_design_hard_notif.hour = 12;
	rule_design_hard_notif.minute = 0;
	rule_design_hard_notif.second = 0;
	var design_hard_notif = schedule.scheduleJob(rule_design_hard_notif, function(){
		client.channels.cache.get(channel_staff_announce).send(`<@&${designerPing}> **hard jolli-deadline for the pre-Evercold issue is today**! Make sure you have submitted the PDFs of your completed designs for QA by the end of the day.
			\nThis marks the <@&${qaPing}> soft deadline for designs. Everyone must have had four sets of designs QA'd by today.
			`).catch(console.error);
	});

// QA DESIGN HARD DEADLINE - FEB 12TH
var rule_design_qa_hard_notif = new schedule.RecurrenceRule();
	rule_design_qa_hard_notif.tz = 'America/New_York';
	rule_design_qa_hard_notif.month = 1;
	rule_design_qa_hard_notif.date = 12;
	rule_design_qa_hard_notif.hour = 12;
	rule_design_qa_hard_notif.minute = 0;
	rule_design_qa_hard_notif.second = 0;
	var design_qa_hard_notif = schedule.scheduleJob(rule_design_qa_hard_notif, function(){
		client.channels.cache.get(channel_staff_announce).send(`<@&${qaPing}> **hard jolli-deadline for the pre-Evercold issue designer QA today**! Ensure that all designs have **three** QA before the end of the day.`).catch(console.error);
	});

// DESIGNER REVISION DEADLINE - FEB 13TH
var rule_design_rev_hard_notif = new schedule.RecurrenceRule();
	rule_design_rev_hard_notif.tz = 'America/New_York';
	rule_design_rev_hard_notif.month = 1;
	rule_design_rev_hard_notif.date = 13;
	rule_design_rev_hard_notif.hour = 12;
	rule_design_rev_hard_notif.minute = 0;
	rule_design_rev_hard_notif.second = 0;
	var design_rev_hard_notif = schedule.scheduleJob(rule_design_rev_hard_notif, function(){
		client.channels.cache.get(channel_staff_announce).send(`<@&${designerPing}> **revision jolli-deadline for the pre-Evercold issue is today**! Ensure that your InDesign packages are uploaded to the Drive with the right revisions! **Front Cover Designer and Recruitment Page Designer** should also ensure that the social media and website promos are done and submitted to the Publishing folder in the Drive before magazine release.`).catch(console.error);
	});


/* ================================= SCHEDULE END =========================================== */

/*
	f : dd MM yyyy hh:mm
	F : dayofweek dd MM yyyy hh:mm
	R : time till
*/

const pauseNextStaffMeeting = (interaction) => {
	interaction.reply(`This command is not available at the moment.`);
	return;
}

const commands = [
    {
      name: 'urmom',
      description: 'Replies with gay.',
    },
	{
		name: 'jollidance',
		description: 'I will Jollidance for you.'
	},
	{
		name: 'ricardo',
		description: 'A random Ricardo.'
	},
	{
		name: 'skip-staff-meeting',
		description: '[ADMIN ONLY FUNCTION] Skip next staff meeting.',
	},
	{
		name: 'when-meeting',
		description: '[STAFF DISCORD ONLY] Lets you know when your next staff meeting is.'
	},
	{
		name: 'when-deadlines',
		description: '[STAFF DISCORD ONLY] Lets you know when all the deadlines are'
	},
	{
		name: 'when-ccol',
		description: '[STAFF DISCORD ONLY] When is the next Community Collection times'
	},
	{
		name: 'when-gotm',
		description: '[STAFF DISCORD ONLY] When is the next Glam of the Month times'
	},
	{
		name: 'when-arrw',
		description: '[STAFF DISCORD ONLY] When is the next A Realm Reworn times and what is the next prompt'
	},
	{
		name: 'test-arrw',
		description: '[STAFF DISCORD ONLY]'
	},
	{
		name: 'set-arrw',
		description: '[STAFF DISCORD ONLY] Set next A Realm Reworn Item and Theme',
		options: [
			{
				name: 'theme',
				description: 'Theme set',
				type: 3, // 3 = STRING
				required: true
			},
			{
				name: 'item',
				description: 'Item set',
				type: 3, // 3 = STRING
				required: true
			}
		]
	},
	{
		name: 'test-dbanner',
		description: '[STAFF DISCORD ONLY]'
	},
	{
		name: 'when-dbanner',
		description: '[STAFF DISCORD ONLY] When is the next Discord Banner monthly raffle.'
	}
  ];

(async () => {
  try {
    console.log('Started refreshing application (/) commands.');

    await rest.put(Routes.applicationCommands(CLIENT_ID), { body: commands });

    console.log('Successfully reloaded application (/) commands.');
  } catch (error) {
    console.error(error);
  }
})();

client.on('ready', () => {
 	console.log(`Logged in as ${client.user.tag}!`);
	client.user.setPresence({game: [{name: 'Eating Chickenjoy with Rice'}], status: 'online'});
	console.log('Current state:', loadState());
	resumeDbanner(client);
});

// https://discord.js.org/docs/packages/discord.js/14.14.1/Events:Enum#/docs/discord.js/main/class/Client?scrollTo=e-messageReactionRemove
client.on('messageReactionRemove', (reaction, user) => {
    if (reaction.message.channel.id === '465932520266137600') {
        client.channels.cache.get('1082385963675811921').send(`**${user.username}** removed their "${reaction.emoji.name}" reaction at https://discord.com/channels/465931452085829643/465932520266137600/${reaction.message.id}`);
    }
});

client.on('interactionCreate', async interaction => {
	try {
		if (!interaction.isChatInputCommand() && !interaction.isButton()) return;
		if (interaction.isButton() && await handleDbannerButton(interaction)) return;

    if (interaction.commandName === 'urmom') {
        await interaction.reply('gay');
    }

	if (interaction.commandName === 'skip-staff-meeting') {
		// EDITOR ONLY
		if (interaction.member.roles.cache.some(r => r.id === staffEditorRole) || interaction.member.roles.cache.some(r => r.id === ricardoRole)) {
			await interaction.reply(`This command is unavailable at the time!`);
			// BUTTONS PARSED IN BUTTON INTERACTIONS
		} else {
			await interaction.reply(`**STOP RIGHT THERE!** You're not allowed to set the staff meeting times!`);
		}
    }

	if (interaction.commandName === 'when-meeting') {
		if (interaction.guildId === staffDiscordId || interaction.guildId === testDiscordId) {
			await interaction.reply(`There is no scheduled staff meeting until the release of Evercold!`);
		}
		else {
			await interaction.reply(`**STOP RIGHT THERE!** You're not allowed to see that!`);
		}
	}

    if (interaction.commandName === 'when-ccol') {
		if (interaction.guildId === staffDiscordId || interaction.guildId === testDiscordId) {
			const opentime = ccolopen.nextInvocation();
			const closetime = ccolclose.nextInvocation();
			await interaction.reply(`Your next scheduled Community Collection Open is at ${hammerTimeHelper(opentime, 'F')} which is ${hammerTimeHelper(opentime, 'R')} from now. Closing is at ${hammerTimeHelper(closetime, 'F')} which is ${hammerTimeHelper(closetime, 'R')} from now.`);
		}
		else {
			await interaction.reply(`**STOP RIGHT THERE!** You're not allowed to see that!`);
		}
	}

	if (interaction.commandName === 'when-gotm') {
		if (interaction.guildId === staffDiscordId || interaction.guildId === testDiscordId) {
			await interaction.reply(`There is no upcoming Glam of the Month until after the release of Evercold.`);
		}
		else {
			await interaction.reply(`**STOP RIGHT THERE!** You're not allowed to see that!`);
		}
	}

	if (interaction.commandName === 'when-arrw') {
		if (interaction.guildId === staffDiscordId || interaction.guildId === testDiscordId) {
			await interaction.reply(`There is no upcoming Glam of the Month until after the release of Evercold.`);
		}
		else {
			await interaction.reply(`**STOP RIGHT THERE!** You're not allowed to see that!`);
		}
	}

	if (interaction.commandName === 'when-deadlines') {
		if (interaction.guildId === staffDiscordId || interaction.guildId === testDiscordId) {
			let isNovDec = (new Date().getMonth() === 10 || new Date().getMonth() === 11);

			const deadlineEmbed = new EmbedBuilder()
				.setColor(0xff0000)
				.setAuthor({name: 'Jollibot', iconURL: 'https://i.imgur.com/gdb9maz.jpg'})
				.setTitle('GPOSERS Special Staff Deadlines Pre-Evercold Schedules')
				.setDescription(`<:sparklehaps:671438024235679775> Here are the GPOSERS Special Staff deadlines. The dates displayed here will only be applicable until the release of Evercold. *Timestamps shown here which are after the Evercold release can be ignored*. For more accurate dates, you would be better off checking our [GPOSERS Calendar](https://teamup.com/ksy3urantc127obi1z)!`)
				.addFields(
					...(isNovDec ? [{
						name: 'DECEMBER ISSUE DEADLINES',
						value: `Designer Limit Lift - Oct 15th - ${hammerTimeHelper(hol_design_first_notif.nextInvocation(), 'F')} ${hammerTimeHelper(hol_design_first_notif.nextInvocation(), 'R')}
							Artist Hard Deadline - Dec 1st - ${hammerTimeHelper(hol_artist_hard_notif.nextInvocation(), 'F')} ${hammerTimeHelper(hol_artist_hard_notif.nextInvocation(), 'R')}
							Designer Soft Deadline - Dec 10th - ${hammerTimeHelper(hol_design_soft_notif.nextInvocation(), 'F')} ${hammerTimeHelper(hol_design_hard_notif.nextInvocation(), 'R')}
							Designer Hard Deadline - Dec 15th - ${hammerTimeHelper(hol_design_hard_notif.nextInvocation(), 'F')} ${hammerTimeHelper(hol_design_hard_notif.nextInvocation(), 'R')}
							QA Design Hard Deadline - Dec 18th - ${hammerTimeHelper(hol_design_qa_hard_notif.nextInvocation(), 'F')} ${hammerTimeHelper(hol_design_qa_hard_notif.nextInvocation(), 'R')}
							Designer Indesign Turn In Deadline - Dec 19th - ${hammerTimeHelper(hol_design_rev_hard_notif.nextInvocation(), 'F')} ${hammerTimeHelper(hol_design_rev_hard_notif.nextInvocation(), 'R')}`
					}] : []),
					{
						"name": `CONTRIBUTORS TAB`,
						"value": `Deadline - Jan 10th - ${hammerTimeHelper(sheet_notif.nextInvocation(), 'F')} ${hammerTimeHelper(sheet_notif.nextInvocation(), 'R')}`
					},
					{
						"name": `GLAM ARTIST`,
						"value": `Glam Artist Limit Lift - Jan 7th - ${hammerTimeHelper(glamartist_limit_lift_notif.nextInvocation(), 'F')} ${hammerTimeHelper(glamartist_limit_lift_notif.nextInvocation(), 'R')}
							Check-in Deadline - Jan 11th - ${hammerTimeHelper(glam_checkin_notif.nextInvocation(), 'F')} ${hammerTimeHelper(glam_checkin_notif.nextInvocation(), 'R')}
							Hard Deadline - Jan 13th - ${hammerTimeHelper(glam_hard_notif.nextInvocation(), 'F')} ${hammerTimeHelper(glam_hard_notif.nextInvocation(), 'R')}
							Revision Deadline - Jan 15th - ${hammerTimeHelper(glam_rev_notif.nextInvocation(), 'F')} ${hammerTimeHelper(glam_rev_notif.nextInvocation(), 'R')}`
					},
					  {
						"name": `AUTHOR`,
						"value": `Soft Deadline - Jan 15th - ${hammerTimeHelper(auth_soft_notif.nextInvocation(), 'F')} ${hammerTimeHelper(auth_soft_notif.nextInvocation(), 'R')}
							Hard Deadline - Jan 19th - ${hammerTimeHelper(auth_hard_notif.nextInvocation(), 'F')} ${hammerTimeHelper(auth_hard_notif.nextInvocation(), 'R')}`
					  },
					  {
						"name": `PHOTOGRAPHER`,
						"value": `CC Hard Deadline - Jan 21st - ${hammerTimeHelper(cc_photo_hard_notif.nextInvocation(), 'F')} ${hammerTimeHelper(cc_photo_hard_notif.nextInvocation(), 'R')}
							Hard Deadline - Jan 28th - ${hammerTimeHelper(photo_hard_notif.nextInvocation(), 'F')} ${hammerTimeHelper(photo_hard_notif.nextInvocation(), 'R')}`
					  },
					  {
						"name": `ARTIST`,
						"value": `Hard Deadline - Jan 28th - ${hammerTimeHelper(artist_hard_notif.nextInvocation(), 'F')} ${hammerTimeHelper(artist_hard_notif.nextInvocation(), 'R')}`
					  },
					  {
						"name": `DESIGNER`,
						"value": `Designer Limit Lift - Jan 10th - ${hammerTimeHelper(design_first_notif.nextInvocation(), 'F')} ${hammerTimeHelper(design_first_notif.nextInvocation(), 'R')}
							Soft Deadline - Feb 4th - ${hammerTimeHelper(design_soft_notif.nextInvocation(), 'F')} ${hammerTimeHelper(design_soft_notif.nextInvocation(), 'R')}
							Hard Deadline - Feb 9th - ${hammerTimeHelper(design_hard_notif.nextInvocation(), 'F')} ${hammerTimeHelper(design_hard_notif.nextInvocation(), 'R')}
							Indesign Turn In Deadline - Feb 13th - ${hammerTimeHelper(design_rev_hard_notif.nextInvocation(), 'F')} ${hammerTimeHelper(design_rev_hard_notif.nextInvocation(), 'R')}`
					  },
					  {
						"name": `QA / PROOFREADER`,
						"value": `Proofreader CC Hard Deadline - Jan 18th - ${hammerTimeHelper(proof_cc_hard_notif.nextInvocation(), 'F')} ${hammerTimeHelper(proof_cc_hard_notif.nextInvocation(), 'R')}
							Proofreader Hard Deadline - Jan 22nd ${hammerTimeHelper(proof_hard_notif.nextInvocation(), 'F')} ${hammerTimeHelper(proof_hard_notif.nextInvocation(), 'R')}
							QA CC Photo Hard Deadline - Jan 24th ${hammerTimeHelper(qa_cc_photo_hard_notif.nextInvocation(), 'F')} ${hammerTimeHelper(qa_cc_photo_hard_notif.nextInvocation(), 'R')}
							QA Photo Hard Deadline - Jan 31st - ${hammerTimeHelper(qa_photo_hard_notif.nextInvocation(), 'F')} ${hammerTimeHelper(qa_photo_hard_notif.nextInvocation(), 'R')}
							QA Design Hard Deadline - Feb 12th - ${hammerTimeHelper(design_qa_hard_notif.nextInvocation(), 'F')} ${hammerTimeHelper(design_qa_hard_notif.nextInvocation(), 'R')}`
					  }
				)
				.setTimestamp()

			interaction.reply({ embeds: [deadlineEmbed] });
		}
		else {
			await interaction.reply(`**STOP RIGHT THERE!** You're not allowed to see that!`);
		}
	}

	if (interaction.commandName === 'test-arrw') {
		if (interaction.guildId === staffDiscordId || interaction.guildId === testDiscordId) {
			await interaction.reply(`There is no upcoming Glam of the Month until after the release of Evercold.`);
		}
		else {
			await interaction.reply(`**STOP RIGHT THERE!** You're not allowed to see that!`);
		}
	}

	if (interaction.commandName === 'set-arrw') {
		if (interaction.guildId === staffDiscordId || interaction.guildId === testDiscordId) {
			await interaction.reply(`There is no upcoming Glam of the Month until after the release of Evercold.`);
		}
		else {
			await interaction.reply(`**STOP RIGHT THERE!** You're not allowed to see that!`);
		}
	}

	if (interaction.commandName === 'test-dbanner') {
		if (interaction.guildId === staffDiscordId || interaction.guildId === testDiscordId) {
			const started = await startDbanner(async (payload) => {
				await interaction.reply(payload);
				return interaction.fetchReply();
			});
			if (!started) {
				await interaction.reply({ content: 'A raffle is already running.', flags: MessageFlags.Ephemeral });
			}
		} else {
			await interaction.reply(`**STOP RIGHT THERE!** You're not allowed to see that!`);
		}
	}

	if (interaction.commandName === 'when-dbanner') {
		if (interaction.guildId === staffDiscordId || interaction.guildId === testDiscordId) {
			const dbbannerstart = dbbanner_notif.nextInvocation();
			await interaction.reply(`Your next scheduled monthly Discord Banner raffle is at ${hammerTimeHelper(dbbannerstart, 'F')} which is ${hammerTimeHelper(dbbannerstart, 'R')} from now.`);
		}
		else {
			await interaction.reply(`**STOP RIGHT THERE!** You're not allowed to see that!`);
		}
	}

	if (interaction.commandName === 'jollidance') {
		await interaction.reply(`https://tenor.com/view/jollibee-chicken-joy-gif-26175242`);
	}

	if (interaction.commandName === 'ricardo') {
		await fetch(`https://g.tenor.com/v1/random?key=${tenorAPI}&q=ricardo%20milos&limit=1&media_filter=gif`)
			.then(response => response.json())
			.then(data => {
				const gifUrl = data.results[0].media[0].gif.url;
				interaction.reply(gifUrl);
			})
			.catch(e => {
				interaction.reply('Failed to find a Ricardo Gif');
				console.log(e);
				return;
			});
	}

    if (interaction.isButton()) {
      	// BUTTON COMMANDS
		if (interaction.customId === 'yesskipstaffmtgbutton') {
			// CANCEL STAFF MTG
			await pauseNextStaffMeeting(interaction);
		} else if (interaction.customId === 'noskipstaffmtgbutton') {
			// DONT CANCEL STAFF MTG
			await interaction.reply(`Gotcha! We keep the staff meeting for now.`);
		} else {
			return;
		}
    }
	} catch (error) {
		console.log(`SOMETHING WENT WRONG ON AN INTERACTION: ${error}`);
		return;
	}

    
	
});

client.login(TOKEN);