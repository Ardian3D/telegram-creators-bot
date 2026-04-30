const supabase = require('../../config/supabase');
const { isOwnerOrMod } = require('../middlewares/roles');
const { getSession, setSession, clearSession } = require('./session');

// =============================================
// GENERIC LIST HANDLER
// Dipakai oleh: creators_info, partnership, ambassador_info
// =============================================

function buildListKeyboard(items, tableKey) {
  const buttons = items.map((item) => ([
    { text: item.title, callback_data: `${tableKey}_view_${item.id}` }
  ]));

  return {
    inline_keyboard: [
      ...buttons,
      [{ text: '➕ Add List', callback_data: `${tableKey}_add_prompt` }]
    ]
  };
}

function buildListKeyboardWithAddHidden(items, tableKey, canAdd) {
  const buttons = items.map((item) => ([
    { text: item.title, callback_data: `${tableKey}_view_${item.id}` }
  ]));

  const keyboard = [...buttons];
  if (canAdd) {
    keyboard.push([{ text: '➕ Add List (Owner/Mod)', callback_data: `${tableKey}_add_prompt` }]);
  }

  return { inline_keyboard: keyboard };
}

async function sendListMenu(ctx, tableName, labelText) {
  const userId = ctx.from.id;
  const canAdd = await isOwnerOrMod(userId);

  const { data: items, error } = await supabase
    .from(tableName)
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  if (error) {
    return ctx.reply('❌ Gagal mengambil data. Coba lagi nanti.');
  }

  if (!items || items.length === 0) {
    const keyboard = canAdd
      ? { inline_keyboard: [[{ text: '➕ Add List (Owner/Mod)', callback_data: `${tableName}_add_prompt` }]] }
      : { inline_keyboard: [] };

    return ctx.reply(
      `📋 *${labelText}*\n\nBelum ada data yang tersedia.`,
      { parse_mode: 'Markdown', reply_markup: keyboard }
    );
  }

  const keyboard = buildListKeyboardWithAddHidden(items, tableName, canAdd);

  await ctx.reply(
    `📋 *${labelText}*\n\nIni beberapa Campaign yang masih aktif:`,
    { parse_mode: 'Markdown', reply_markup: keyboard }
  );
}

async function sendItemDetail(ctx, tableName, itemId) {
  const userId = ctx.from.id;
  const canEdit = await isOwnerOrMod(userId);

  const { data: item, error } = await supabase
    .from(tableName)
    .select('*')
    .eq('id', itemId)
    .single();

  if (error || !item) {
    return ctx.answerCbQuery('❌ Data tidak ditemukan.', { show_alert: true });
  }

  const text =
    `📌 *${item.title}*\n\n` +
    `📝 *About:* ${item.about || '-'}\n` +
    `📅 *Start:* ${item.start_date || '-'}\n` +
    `📅 *End:* ${item.end_date || '-'}\n` +
    `🎯 *Content Type:* ${item.content_type || '-'}\n` +
    `🔗 *Link Info:* ${item.link_info || '-'}`;

  const keyboard = { inline_keyboard: [] };
  if (canEdit) {
    keyboard.inline_keyboard.push([
      { text: '✏️ Edit', callback_data: `${tableName}_edit_${item.id}` },
      { text: '🗑️ Hapus', callback_data: `${tableName}_delete_${item.id}` }
    ]);
  }
  keyboard.inline_keyboard.push([
    { text: '⬅️ Kembali', callback_data: `${tableName}_back` }
  ]);

  await ctx.editMessageText(text, {
    parse_mode: 'Markdown',
    reply_markup: keyboard
  });
  await ctx.answerCbQuery();
}

// Step-by-step form fields
const FORM_FIELDS = ['title', 'about', 'start_date', 'end_date', 'content_type', 'link_info'];
const FORM_LABELS = {
  title: '📌 Masukkan *Title*:',
  about: '📝 Masukkan *About* (deskripsi singkat):',
  start_date: '📅 Masukkan *Start Date* (contoh: 01 Jan 2025):',
  end_date: '📅 Masukkan *End Date* (contoh: 31 Jan 2025):',
  content_type: '🎯 Masukkan *Content Type* (contoh: Video, Post, Story):',
  link_info: '🔗 Masukkan *Link Info* (URL atau teks info):'
};

async function startAddForm(ctx, tableName) {
  const userId = ctx.from.id;
  const canAdd = await isOwnerOrMod(userId);
  if (!canAdd) {
    return ctx.answerCbQuery('❌ Kamu tidak punya akses untuk menambahkan.', { show_alert: true });
  }

  setSession(userId, {
    action: 'add',
    table: tableName,
    step: 0,
    data: {}
  });

  await ctx.answerCbQuery();
  await ctx.reply(
    `➕ *Form Add - Langkah 1/${FORM_FIELDS.length}*\n\n${FORM_LABELS[FORM_FIELDS[0]]}`,
    {
      parse_mode: 'Markdown',
      reply_markup: {
        inline_keyboard: [[{ text: '❌ Cancel', callback_data: `${tableName}_cancel_form` }]]
      }
    }
  );
}

async function handleFormStep(ctx, tableName) {
  const userId = ctx.from.id;
  const session = getSession(userId);

  if (!session || session.action !== 'add' || session.table !== tableName) return false;

  const text = ctx.message.text;
  const currentField = FORM_FIELDS[session.step];
  session.data[currentField] = text;
  session.step++;

  if (session.step >= FORM_FIELDS.length) {
    // Save to Supabase
    const { error } = await supabase.from(tableName).insert({
      ...session.data,
      added_by: userId,
      added_by_username: ctx.from.username || ctx.from.first_name
    });

    clearSession(userId);

    if (error) {
      await ctx.reply('❌ Gagal menyimpan data. Coba lagi.');
      return true;
    }

    await ctx.reply(
      `✅ *Berhasil!*\n\nCongratulations! *${session.data.title}* sudah tertambah ke daftar list.\nSilakan lihat di sini: /${tableName === 'creators_info' ? 'InfoCreators' : tableName === 'partnership' ? 'PartnerShip' : 'AmbassadorInfo'}`,
      { parse_mode: 'Markdown' }
    );
    return true;
  }

  setSession(userId, session);
  const nextField = FORM_FIELDS[session.step];

  await ctx.reply(
    `➕ *Form Add - Langkah ${session.step + 1}/${FORM_FIELDS.length}*\n\n${FORM_LABELS[nextField]}`,
    {
      parse_mode: 'Markdown',
      reply_markup: {
        inline_keyboard: [[{ text: '❌ Cancel', callback_data: `${tableName}_cancel_form` }]]
      }
    }
  );

  return true;
}

async function handleDeleteItem(ctx, tableName, itemId) {
  const userId = ctx.from.id;
  const canEdit = await isOwnerOrMod(userId);
  if (!canEdit) {
    return ctx.answerCbQuery('❌ Tidak punya akses.', { show_alert: true });
  }

  const { error } = await supabase
    .from(tableName)
    .update({ is_active: false })
    .eq('id', itemId);

  if (error) {
    return ctx.answerCbQuery('❌ Gagal menghapus.', { show_alert: true });
  }

  await ctx.answerCbQuery('✅ Berhasil dihapus!');
  // Kembali ke list
  const labelMap = {
    creators_info: 'Campaign Creators',
    partnership: 'Partnership',
    ambassador_info: 'Ambassador Info'
  };
  await sendListMenu(ctx, tableName, labelMap[tableName]);
}

module.exports = {
  sendListMenu,
  sendItemDetail,
  startAddForm,
  handleFormStep,
  handleDeleteItem,
  FORM_FIELDS,
  FORM_LABELS
};
