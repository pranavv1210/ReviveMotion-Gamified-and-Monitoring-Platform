const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();
const { login, signup } = require('./auth');
const { calculateComplianceScore } = require('./compliance');

const app = express();
app.use(cors());
app.use(express.json());

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
  throw new Error('Missing SUPABASE_URL or SUPABASE_ANON_KEY in .env');
}
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

// In-memory alerts store (for MVP)
let alerts = [];

// Real-time subscription for sessions
supabase
  .channel('sessions-channel')
  .on(
    'postgres_changes',
    { event: 'INSERT', schema: 'public', table: 'sessions' },
    (payload) => {
      const session = payload.new;
      if (session.compliance_score < 0.7) {
        const alert = {
          sessionId: session.id,
          userId: session.user_id,
          complianceScore: session.compliance_score,
          message: `Red Alert: Low Compliance for user ${session.user_id} (Score: ${Math.round(session.compliance_score * 100)})`,
          createdAt: new Date(session.created_at),
        };
        alerts.push(alert);
        console.log('New Alert:', alert);
      }
    }
  )
  .subscribe();

// Existing routes (login, signup, session, patients, sessions/:userId)
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const data = await login(email, password);
    res.json(data);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/signup', async (req, res) => {
  try {
    const { email, password, role } = req.body;
    const data = await signup(email, password, role);
    res.json(data);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/session', async (req, res) => {
  try {
    const { userId, exercise_form, exercise_reps, game_accuracy } = req.body;
    if (!userId || exercise_form == null || exercise_reps == null || game_accuracy == null) {
      throw new Error('Missing required fields: userId, exercise_form, exercise_reps, game_accuracy');
    }
    const { score, loginStreak } = await calculateComplianceScore(userId, {
      exercise_form,
      exercise_reps,
      game_accuracy,
    });
    const { data: insertData, error: insertError } = await supabase
      .from('sessions')
      .insert([
        {
          user_id: userId,
          exercise_form,
          exercise_reps,
          game_accuracy,
          login_streak: loginStreak,
          compliance_score: score / 100,
        },
      ])
      .select();
    if (insertError) throw new Error(insertError.message);
    if (!insertData || !insertData.length) throw new Error('No data returned from sessions insert');
    const alert = score < 70 ? 'Red Alert: Low Compliance' : 'Good Progress';
    res.json({ score, loginStreak, alert, sessionId: insertData[0].id });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/patients', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('id, email, role, created_at, last_login')
      .eq('role', 'patient');
    if (error) throw new Error(error.message);
    res.json(data || []);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/sessions/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { data, error } = await supabase
      .from('sessions')
      .select('id, user_id, exercise_form, exercise_reps, game_accuracy, login_streak, compliance_score, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    const sessions = data.map(session => ({
      ...session,
      alert: session.compliance_score < 0.7 ? 'Red Alert: Low Compliance' : 'Good Progress',
    }));
    res.json(sessions || []);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// New endpoint for alerts
app.get('/alerts', async (req, res) => {
  try {
    res.json(alerts);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/', (req, res) => {
  res.json({ message: 'ReviveMotion Backend is running!' });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));