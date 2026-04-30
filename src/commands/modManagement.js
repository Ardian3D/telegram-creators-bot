const supabase = require('../../config/supabase');
const { isOwner, getUserRole } = require('../middlewares/roles');
const { getSession, setSession, clearSession } = require('../utils/session');

// /addmod <user_id> atau reply ke pesan user
async function addModCommand(ctx) {
  const userId = ctx.from.id;
  const ownerAccess = await isOwner(userId);

  if (!ownerAccess) {
    return ctx.reply('❌ Hanya Owner yang bisa menambahkan Mod.');
  }

  const args = ctx.message.text.split(' ').slice(1);
  if (args.length === 0) {
    return ctx.reply(
      '⚙️ *Cara menambahkan Mod:*\n\n' +
      '`/addmod <user_id>`\n\n' +
      'Contoh: `/addmod 123456789`\n\n' +
      '_Untuk mendapatkan user_id, minta user ketik /myid di bot ini._',
      { parse_mode: 'Markdown' }
    );
  }

  const targetUserId = parseInt(args[0]);
  if (isNaN(targetUserId)) {
    return ctx.reply('❌ User ID tidak valid. Gunakan angka.');
  }

  const { error } = await supabase
    .from('roles')
    .upsert({
      user_id: targetUserId,
      role: 'mod',
      added_by: userId
    }, { onConflict: 'user_id' });

  if (error) {
    return ctx.reply('❌ Gagal menambahkan Mod. Coba lagi.');
  }

  await ctx.reply(`✅ User ID \`${targetUserId}\` berhasil dijadikan *Mod*!`, { parse_mode: 'Markdown' });
}

// /removemod <user_id>
async function removeModCommand(ctx) {
  const userId = ctx.from.id;
  const ownerAccess = await isOwner(userId);

  if (!ownerAccess) {
    return ctx.reply('❌ Hanya Owner yang bisa menghapus Mod.');
  }

  const args = ctx.message.text.split(' ').slice(1);
  if (args.length === 0) {
    return ctx.reply('Gunakan: `/removemod <user_id>`', { parse_mode: 'Markdown' });
  }

  const targetUserId = parseInt(args[0]);

  const { error } = await supabase
    .from('roles')
    .delete()
    .eq('user_id', targetUserId);

  if (error) {
    return ctx.reply('❌ Gagal menghapus Mod.');
  }

  await ctx.reply(`✅ User ID \`${targetUserId}\` berhasil dihapus dari Mod.`, { parse_mode: 'Markdown' });
}

// /listmod - lihat semua mod
async function listModCommand(ctx) {
  const userId = ctx.from.id;
  const ownerAccess = await isOwner(userId);

  if (!ownerAccess) {
    return ctx.reply('❌ Hanya Owner yang bisa melihat daftar Mod.');
  }

  const { data, error } = await supabase
    .from('roles')
    .select('*')
    .eq('role', 'mod');

  if (error || !data || data.length === 0) {
    return ctx.reply('📋 Belum ada Mod yang ditambahkan.');
  }

  const list = data.map((m, i) =>
    `${i + 1}. ${m.username ? '@' + m.username : 'No username'} — ID: \`${m.user_id}\``
  ).join('\n');

  await ctx.reply(`👥 *Daftar Mod:*\n\n${list}`, { parse_mode: 'Markdown' });
}

// /myid - user bisa lihat ID mereka
async function myIdCommand(ctx) {
  await ctx.reply(`🆔 User ID kamu: \`${ctx.from.id}\``, { parse_mode: 'Markdown' });
}

module.exports = { addModCommand, removeModCommand, listModCommand, myIdCommand };
