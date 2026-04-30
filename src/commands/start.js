async function startCommand(ctx) {
  const name = ctx.from.first_name || ctx.from.username || 'User';

  const text =
    `👋 Hallo *${name}*! Saya adalah bot Group Creators Alpha.\n\n` +
    `Berikut command yang tersedia:\n\n` +
    `📌 /InfoCreators — View All Campaign Creators yang masih aktif\n` +
    `🏠 /AboutGroup — View info tentang group ini\n` +
    `🤝 /PartnerShip — View all Campaign Partnership aktif\n` +
    `🌟 /AmbassadorInfo — View all Ambassador yang apply`;

  await ctx.reply(text, { parse_mode: 'Markdown' });
}

module.exports = startCommand;
