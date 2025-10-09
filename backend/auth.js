const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

// Register a new user
async function registerUser(email, password, role, name) {
  if (!['patient', 'therapist', 'admin'].includes(role)) {
    throw new Error('Invalid role');
  }
  
  // Sign up user with Supabase Auth
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
  });
  
  if (authError) {
    if (authError.message.includes('User already registered')) {
      throw new Error('Email already exists');
    }
    throw new Error(authError.message);
  }

  // Insert user into users table
  const { error: dbError } = await supabase.from('users').insert([
    {
      id: authData.user.id,
      email,
      role,
      name,
      tutorial_completed: false
    }
  ]);

  if (dbError) {
    // Roll back auth user creation if DB insert fails
    await supabase.auth.admin.deleteUser(authData.user.id);
    throw new Error(dbError.message);
  }

  return { user: authData.user };
}

// Authenticate user (patient/clinician)
async function loginUser(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw new Error(error.message);
  return data;
}

// Update login streak and bonus
async function updateLoginStreak(userId) {
  const { data: user, error } = await supabase
    .from('users')
    .select('last_login, login_streak, badges')
    .eq('id', userId)
    .single();

  console.log('Query result for userId:', userId, 'Data:', user, 'Error:', error); // Debug
  if (error || !user) {
    throw new Error(error?.message || 'User not found in users table');
  }

  const today = new Date().toISOString().split('T')[0];
  const lastLogin = user.last_login ? new Date(user.last_login).toISOString().split('T')[0] : null;
  let login_streak = 1;
  let login_bonus = 10;

  // Check if login is consecutive
  if (lastLogin && isConsecutiveDay(lastLogin, today)) {
    login_streak = user.login_streak + 1;
  }

  // Badge logic
  let badges = user.badges || [];
  if (login_streak === 5 && !badges.includes('5-Day Streak')) {
    badges.push('5-Day Streak');
  }

  // Update streak, last login, and badges
  const { error: updateError } = await supabase
    .from('users')
    .update({ login_streak, last_login: new Date(), badges })
    .eq('id', userId);

  if (updateError) throw new Error(updateError.message);
  return { login_streak, login_bonus };
}

// Helper to check consecutive days
function isConsecutiveDay(last, today) {
  const lastDate = new Date(last);
  const todayDate = new Date(today);
  return (todayDate - lastDate) === 24 * 60 * 60 * 1000;

}

module.exports = { loginUser, updateLoginStreak, registerUser };