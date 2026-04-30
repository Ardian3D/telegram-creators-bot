// src/middlewares/roles.js

const supabase = require('../../config/supabase');
require('dotenv').config();

// Support multiple OWNER_IDs, pisah koma: OWNER_ID=111,222,333
const OWNER_IDS = process.env.OWNER_ID
  ? process.env.OWNER_ID.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id))
  : [];

async function getUserRole(userId) {
  if (OWNER_IDS.includes(userId)) return 'owner';

  const { data, error } = await supabase
    .from('roles')
    .select('role')
    .eq('user_id', userId)
    .single();

  if (error || !data) return 'user';
  return data.role;
}

async function isOwner(userId) {
  return OWNER_IDS.includes(userId);
}

async function isOwnerOrMod(userId) {
  const role = await getUserRole(userId);
  return role === 'owner' || role === 'mod';
}

module.exports = { getUserRole, isOwner, isOwnerOrMod, OWNER_IDS };