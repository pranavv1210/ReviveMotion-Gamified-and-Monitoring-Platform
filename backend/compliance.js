const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
  throw new Error('Missing SUPABASE_URL or SUPABASE_ANON_KEY in .env');
}
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

async function calculateComplianceScore(userId, sessionData) {
  const { exercise_form, exercise_reps, game_accuracy } = sessionData;
  const formScore = exercise_form || 0;
  const repsScore = Math.min(exercise_reps / 10, 1);
  const gameScore = game_accuracy || 0;

  // Check login streak
  let loginStreak = 1; // Default for demo
  const { data: userData, error: userError } = await supabase
    .from('users')
    .select('last_login')
    .eq('id', userId)
    .single();
  if (userError) {
    console.error('Failed to fetch last_login:', userError.message);
    // Continue with default streak
  } else if (userData?.last_login) {
    const lastLogin = new Date(userData.last_login);
    const today = new Date();
    const daysDiff = (today - lastLogin) / (1000 * 60 * 60 * 24);
    loginStreak = daysDiff < 1 ? 1 : 0;
  }

  // Update last_login
  const { error: updateError } = await supabase
    .from('users')
    .update({ last_login: new Date() })
    .eq('id', userId);
  if (updateError) {
    console.error('Failed to update last_login:', updateError.message);
  }

  // Calculate score (50% form, 30% reps, 10% game, 10% login)
  const score = (0.5 * formScore + 0.3 * repsScore + 0.1 * gameScore + 0.1 * loginStreak) * 100;
  return { score: Math.round(score), loginStreak };
}

module.exports = { calculateComplianceScore };