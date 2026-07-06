const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

async function createSubscription(email, topics) {
  try {
    const { data, error } = await supabase
      .from('subscriptions')
      .insert([
        {
          email,
          topics: JSON.stringify(topics),
          created_at: new Date(),
          is_active: true
        }
      ])
      .select();

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    console.error('Supabase insert error:', error);
    throw error;
  }
}

async function getSubscription(email) {
  try {
    const { data, error } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('email', email)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  } catch (error) {
    console.error('Supabase query error:', error);
    return null;
  }
}

async function updateSubscription(email, topics) {
  try {
    const { data, error } = await supabase
      .from('subscriptions')
      .update({
        topics: JSON.stringify(topics),
        updated_at: new Date()
      })
      .eq('email', email)
      .select();

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    console.error('Supabase update error:', error);
    throw error;
  }
}

async function getAllActiveSubscriptions() {
  try {
    const { data, error } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('is_active', true);

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Supabase query error:', error);
    return [];
  }
}

module.exports = {
  supabase,
  createSubscription,
  getSubscription,
  updateSubscription,
  getAllActiveSubscriptions
};
