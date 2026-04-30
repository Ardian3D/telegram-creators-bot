// src/index.js

require('dotenv').config();
const { Telegraf } = require('telegraf');
const http = require('http');

const startCommand = require('./commands/start');
const { aboutGroupCommand, handleAboutGroupEdit, handleAboutGroupMessage } = require('./commands/aboutGroup');
const { addModCommand, removeModCommand, listModCommand, myIdCommand } = require('./commands/modManagement');
const { sendListMenu, sendItemDetail, startAddForm, handleFormStep, handleDeleteItem } = require('./utils/listHelper');
const { clearSession } = require('./utils/session');

const bot = new Telegraf(process.env.BOT_TOKEN);

// =============================================
// COMMANDS
// =============================================

bot.start(startCommand);

bot.command('InfoCreators', async (ctx) => {
  await sendListMenu(ctx, 'creators_info', 'Campaign Creators Aktif');
});

bot.command('PartnerShip', async (ctx) => {
  await sendListMenu(ctx, 'partnership', 'Partnership Aktif');
});

bot.command('AmbassadorInfo', async (ctx) => {
  await sendListMenu(ctx, 'ambassador_info', 'Ambassador Info');
});

bot.command('AboutGroup', aboutGroupCommand);

bot.command('addmod', addModCommand);
bot.command('removemod', removeModCommand);
bot.command('listmod', listModCommand);
bot.command('myid', myIdCommand);

// =============================================
// CALLBACK QUERIES
// =============================================

bot.on('callback_query', async (ctx) => {
  const data = ctx.callbackQuery.data;

  // --- CREATORS INFO ---
  if (data === 'creators_info_back') {
    await ctx.answerCbQuery();
    return sendListMenu(ctx, 'creators_info', 'Campaign Creators Aktif');
  }
  if (data === 'creators_info_add_prompt') {
    return startAddForm(ctx, 'creators_info');
  }
  if (data === 'creators_info_cancel_form') {
    clearSession(ctx.from.id);
    await ctx.answerCbQuery('Form dibatalkan.');
    return ctx.reply('❌ Form dibatalkan.');
  }
  if (data.startsWith('creators_info_view_')) {
    const id = data.replace('creators_info_view_', '');
    return sendItemDetail(ctx, 'creators_info', id);
  }
  if (data.startsWith('creators_info_delete_')) {
    const id = data.replace('creators_info_delete_', '');
    return handleDeleteItem(ctx, 'creators_info', id);
  }

  // --- PARTNERSHIP ---
  if (data === 'partnership_back') {
    await ctx.answerCbQuery();
    return sendListMenu(ctx, 'partnership', 'Partnership Aktif');
  }
  if (data === 'partnership_add_prompt') {
    return startAddForm(ctx, 'partnership');
  }
  if (data === 'partnership_cancel_form') {
    clearSession(ctx.from.id);
    await ctx.answerCbQuery('Form dibatalkan.');
    return ctx.reply('❌ Form dibatalkan.');
  }
  if (data.startsWith('partnership_view_')) {
    const id = data.replace('partnership_view_', '');
    return sendItemDetail(ctx, 'partnership', id);
  }
  if (data.startsWith('partnership_delete_')) {
    const id = data.replace('partnership_delete_', '');
    return handleDeleteItem(ctx, 'partnership', id);
  }

  // --- AMBASSADOR INFO ---
  if (data === 'ambassador_info_back') {
    await ctx.answerCbQuery();
    return sendListMenu(ctx, 'ambassador_info', 'Ambassador Info');
  }
  if (data === 'ambassador_info_add_prompt') {
    return startAddForm(ctx, 'ambassador_info');
  }
  if (data === 'ambassador_info_cancel_form') {
    clearSession(ctx.from.id);
    await ctx.answerCbQuery('Form dibatalkan.');
    return ctx.reply('❌ Form dibatalkan.');
  }
  if (data.startsWith('ambassador_info_view_')) {
    const id = data.replace('ambassador_info_view_', '');
    return sendItemDetail(ctx, 'ambassador_info', id);
  }
  if (data.startsWith('ambassador_info_delete_')) {
    const id = data.replace('ambassador_info_delete_', '');
    return handleDeleteItem(ctx, 'ambassador_info', id);
  }

  // --- ABOUT GROUP ---
  if (data === 'about_group_edit') {
    return handleAboutGroupEdit(ctx);
  }
  if (data === 'about_group_cancel_edit') {
    clearSession(ctx.from.id);
    await ctx.answerCbQuery('Edit dibatalkan.');
    return ctx.reply('❌ Edit dibatalkan.');
  }
});

// =============================================
// MESSAGE HANDLER (multi-step form)
// =============================================

bot.on('text', async (ctx) => {
  if (ctx.message.text.startsWith('/')) return;

  const handled_about = await handleAboutGroupMessage(ctx);
  if (handled_about) return;

  const handled_creators = await handleFormStep(ctx, 'creators_info');
  if (handled_creators) return;

  const handled_partner = await handleFormStep(ctx, 'partnership');
  if (handled_partner) return;

  const handled_ambassador = await handleFormStep(ctx, 'ambassador_info');
  if (handled_ambassador) return;
});

// =============================================
// BOT MASUK GROUP
// =============================================

bot.on('my_chat_member', async (ctx) => {
  const update = ctx.myChatMember;
  const newStatus = update.new_chat_member.status;

  if ((newStatus === 'member' || newStatus === 'administrator') && ctx.chat.type !== 'private') {
    const groupName = ctx.chat.title || 'Group';
    await ctx.reply(
      `👋 Hallo *${groupName}*! Terimakasih sudah menambahkan saya.\n\n` +
      `Berikut command yang tersedia:\n\n` +
      `📌 /InfoCreators — View All Campaign Creators aktif\n` +
      `🏠 /AboutGroup — View info tentang group\n` +
      `🤝 /PartnerShip — View all Campaign Partnership aktif\n` +
      `🌟 /AmbassadorInfo — View all Ambassador`,
      { parse_mode: 'Markdown' }
    );
  }
});

// =============================================
// HEALTH CHECK SERVER (untuk Render / Koyeb)
// =============================================

const PORT = process.env.PORT || 3000;
http.createServer((req, res) => {
  res.writeHead(200);
  res.end('Bot is running!');
}).listen(PORT, () => {
  console.log(`✅ Health check server on port ${PORT}`);
});

// =============================================
// ERROR HANDLING & START
// =============================================

bot.catch((err, ctx) => {
  console.error(`Error untuk ${ctx.updateType}:`, err);
});

bot.launch()
  .then(() => console.log('✅ Bot berhasil berjalan!'))
  .catch((err) => console.error('❌ Gagal menjalankan bot:', err));

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));