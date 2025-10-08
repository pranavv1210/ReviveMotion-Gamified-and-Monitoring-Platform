const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
  throw new Error('Missing SUPABASE_URL or SUPABASE_ANON_KEY in .env');
}
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

async function login(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw new Error(error.message);

  // Update last_login, handle potential errors gracefully
  const { error: updateError } = await supabase
    .from('users')
    .update({ last_login: new Date() })
    .eq('id', data.user.id);
  if (updateError) {
    console.error('Failed to update last_login:', updateError.message);
    // Continue despite error for MVP
  }

  const { data: userData, error: userError } = await supabase
    .from('users')
    .select('role')
    .eq('id', data.user.id)
    .single();
  if (userError) throw new Error(userError.message);
  return { ...data, role: userData?.role };
}

async function signup(email, password, role) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });
  if (error) throw new Error(error.message);
  const { error: insertError } = await supabase
    .from('users')
    .insert([{ id: data.user.id, email, role }]);
  if (insertError) throw new Error(insertError.message);
  return { ...data, role };
}

module.exports = { login, signup };