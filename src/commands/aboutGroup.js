const supabase = require('../../config/supabase');
const { isOwner } = require('../middlewares/roles');
const { getSession, setSession, clearSession } = require('../utils/session');

async function aboutGroupCommand(ctx) {
  const { data, error } = await supabase
    .from('about_group')
    .select('*')
    .limit(1)
    .single();

  const userId = ctx.from.id;
  const ownerAccess = await isOwner(userId);

  const content = data?.content || '_Belum ada informasi tentang group ini._';

  const keyboard = ownerAccess
    ? { inline_keyboard: [[{ text: '✏️ Edit Info Group', callback_data: 'about_group_edit' }]] }
    : { inline_keyboard: [] };

  await ctx.reply(
    `🏠 *Tentang Group*\n\n${content}`,
    { parse_mode: 'Markdown', reply_markup: keyboard }
  );
}

async function handleAboutGroupEdit(ctx) {
  const userId = ctx.from.id;
  const ownerAccess = await isOwner(userId);

  if (!ownerAccess) {
    return ctx.answerCbQuery('❌ Hanya Owner yang bisa mengedit ini.', { show_alert: true });
  }

  setSession(userId, { action: 'edit_about_group' });
  await ctx.answerCbQuery();
  await ctx.reply(
    '✏️ *Edit Info Group*\n\nKirimkan teks baru untuk info group:',
    {
      parse_mode: 'Markdown',
      reply_markup: {
        inline_keyboard: [[{ text: '❌ Cancel', callback_data: 'about_group_cancel_edit' }]]
      }
    }
  );
}

async function handleAboutGroupMessage(ctx) {
  const userId = ctx.from.id;
  const session = getSession(userId);

  if (!session || session.action !== 'edit_about_group') return false;

  const newContent = ctx.message.text;

  const { error } = await supabase
    .from('about_group')
    .update({ content: newContent, updated_by: userId, updated_at: new Date().toISOString() })
    .eq('id', 1);

  clearSession(userId);

  if (error) {
    await ctx.reply('❌ Gagal menyimpan. Coba lagi.');
    return true;
  }

  await ctx.reply('✅ *Info Group berhasil diperbarui!*', { parse_mode: 'Markdown' });
  return true;
}

module.exports = { aboutGroupCommand, handleAboutGroupEdit, handleAboutGroupMessage };
