import { supabase } from './supabase.js';

function newId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const random = (Math.random() * 16) | 0;
    const value = char === 'x' ? random : (random & 0x3) | 0x8;
    return value.toString(16);
  });
}

// The Supabase tables already exist and their exact columns may evolve.
// We send a full, friendly payload and drop any column PostgREST reports as
// unknown, so a schema tweak never breaks order saving.
function extractMissingColumn(error) {
  const message = String(error?.message || '');
  const quoted = message.match(/Could not find the '([^']+)' column/i);
  if (quoted) return quoted[1];
  const pg = message.match(/column "([^"]+)" (?:of relation "[^"]+" )?does not exist/i);
  if (pg) return pg[1];
  const single = message.match(/'([^']+)' column/i);
  if (single) return single[1];
  return null;
}

async function insertResilient(table, initialPayload, maxAttempts = 12) {
  if (!supabase) {
    return {
      data: null,
      error: { message: 'Supabase is not configured for this build.' },
    };
  }

  let payload = { ...initialPayload };
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    if (Object.keys(payload).length === 0) break;
    try {
      const { error } = await supabase.from(table).insert(payload);
      if (!error) {
        return { data: { id: initialPayload.id ?? null, payload }, error: null };
      }
      const column = extractMissingColumn(error);
      if (column && Object.prototype.hasOwnProperty.call(payload, column)) {
        const next = { ...payload };
        delete next[column];
        payload = next;
        continue;
      }
      return { data: null, error };
    } catch (error) {
      return {
        data: null,
        error: { message: error?.message || 'We could not reach the bar. Please try again.' },
      };
    }
  }

  return { data: null, error: { message: `Could not save to ${table}.` } };
}

export async function saveDrinkOrder({ user, recipe, price, summary }) {
  if (!user?.id) {
    return { data: null, error: { message: 'Please sign in to confirm your order.' } };
  }

  const id = newId();
  const toppings = Array.isArray(recipe.toppings) ? recipe.toppings : [];
  const payload = {
    id,
    user_id: user.id,
    glass: recipe.glass,
    category: recipe.category,
    flavor: recipe.flavor,
    ice_level: recipe.ice,
    toppings,
    price,
    status: 'confirmed',
    details: {
      glass: recipe.glass,
      category: recipe.category,
      flavor: recipe.flavor,
      ice: recipe.ice,
      toppings,
      summary: summary || '',
      price,
    },
    created_at: new Date().toISOString(),
  };

  return insertResilient('drink_orders', payload);
}

export async function saveScratchReward({ user, orderId, message, discountCode = 'CHILL10' }) {
  if (!user?.id) {
    return { data: null, error: { message: 'Please sign in to save your reward.' } };
  }

  const id = newId();
  const payload = {
    id,
    user_id: user.id,
    order_id: orderId ?? null,
    message,
    discount_code: discountCode,
    revealed: true,
    created_at: new Date().toISOString(),
  };

  return insertResilient('scratch_rewards', payload);
}

export async function fetchOrders(userId) {
  if (!supabase || !userId) return { data: [], error: null };
  try {
    const { data, error } = await supabase
      .from('drink_orders')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(30);
    if (error) return { data: [], error };
    return { data: Array.isArray(data) ? data : [], error: null };
  } catch (error) {
    return { data: [], error: { message: error?.message || 'Could not load your orders.' } };
  }
}
