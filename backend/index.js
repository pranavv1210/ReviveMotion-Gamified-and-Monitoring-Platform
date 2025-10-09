require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');
const { loginUser, updateLoginStreak, registerUser } = require('./auth');
const { calculateComplianceScore } = require('./compliance');
const { setupRealtimeNotifications } = require('./realtime');
const app = express();
app.use(cors());
app.use(express.json());

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

// Initialize real-time notifications
setupRealtimeNotifications(async (data) => {
  console.log(`Red Alert: Patient ${data.patient_id}, Score: ${data.compliance_score}`);
  const { error } = await supabase.from('alerts').insert([
    { patient_id: data.patient_id, compliance_score: data.compliance_score }
  ]);
  if (error) {
    console.error(`Failed to store alert: ${error.message}`);
  }
});

// POST /register: Register a new user
app.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const normalizedRole = role.toLowerCase();
    if (!name || !email || !password || !normalizedRole) {
      throw new Error('Name, email, password, and role are required');
    }
    if (!['patient', 'therapist', 'admin'].includes(normalizedRole)) {
      throw new Error('Invalid role');
    }
    const { user } = await registerUser(email, password, normalizedRole, name);
    res.json({ success: true, user_id: user.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /login: Authenticate and update streak
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const { user } = await loginUser(email, password);
    console.log('Login user ID:', user.id); // Debug
    // Fetch user role from users table
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single();
    if (userError || !userData) {
      throw new Error('User role not found');
    }
    const { login_streak, login_bonus } = await updateLoginStreak(user.id);
    res.json({ success: true, user_id: user.id, role: userData.role, login_streak, login_bonus });
  } catch (error) {
    console.error('Login error:', error.message); // Debug
    res.status(500).json({ error: error.message });
  }
});

// POST /session: Store session data, calculate Compliance Score
app.post('/session', async (req, res) => {
  try {
    const { patient_id, reps, form_accuracy, game_accuracy, login_bonus } = req.body;
    // if (reps < 8 || form_accuracy < 70 || game_accuracy < 70) {
    //   return res.status(400).json({ error: 'Incomplete session: ensure 8+ reps, 70%+ form, 70%+ game accuracy' });
    // }
    const { compliance_score, alert } = calculateComplianceScore(reps, form_accuracy, game_accuracy, login_bonus);
    const { data, error } = await supabase.from('sessions').insert([
      { patient_id, reps, form_accuracy, game_accuracy, login_bonus, compliance_score, alert }
    ]);
    if (error) throw new Error(error.message);
    res.json({ success: true, compliance_score });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /scores/:patient_id: Fetch scores and session history
app.get('/scores/:patient_id', async (req, res) => {
  try {
    const { patient_id } = req.params;
    const { data, error } = await supabase.from('sessions').select('*').eq('patient_id', patient_id);
    if (error) throw new Error(error.message);
    res.json({ patient_id, compliance_score: data[data.length - 1]?.compliance_score, sessions: data });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH /user/:id: Update tutorial completion
app.patch('/user/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase.from('users').update({ tutorial_completed: true }).eq('id', id);
    if (error) throw new Error(error.message);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH /assign/:patient_id: Assign quests
// GET /alerts: Fetch all compliance alerts for clinician dashboard
app.get('/alerts', async (req, res) => {
  try {
    const { data, error } = await supabase.from('alerts').select('*').order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    res.json({ alerts: data });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
app.patch('/assign/:patient_id', async (req, res) => {
  try {
    const { patient_id } = req.params;
    const { exercises, games } = req.body;
    const assigned_quests = [...exercises, ...games];
    const { data, error } = await supabase.from('users').update({ assigned_quests }).eq('id', patient_id);
    if (error) throw new Error(error.message);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /notes/:patient_id: Add clinician notes
app.post('/notes/:patient_id', async (req, res) => {
  try {
    const { patient_id } = req.params;
    const { notes } = req.body;
    const { data, error } = await supabase.from('sessions').insert([
      { patient_id, notes }
    ]);
    if (error) throw new Error(error.message);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /user/:id: Fetch user data for patient dashboard
app.get('/user/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase.from('users').select('name, email, assigned_quests, login_streak, badges, last_login').eq('id', id).single();
    if (error || !data) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ success: true, user: data });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /patients: Fetch all patients for clinician
app.get('/patients', async (req, res) => {
  try {
    const { data, error } = await supabase.from('users').select('id, email, login_streak, badges').eq('role', 'patient');
    if (error) throw new Error(error.message);
    if (!data) {
      return res.json({ success: true, patients: [] });
    }
    const patients = await Promise.all(data.map(async (patient) => {
      const { data: session } = await supabase.from('sessions').select('compliance_score, alert').eq('patient_id', patient.id).order('created_at', { ascending: false }).limit(1);
      return {
        ...patient,
        compliance_score: session && session.length > 0 ? session[0].compliance_score : null,
        alert: session && session.length > 0 ? session[0].alert : false
      };
    }));
    res.json({ success: true, patients });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/change-password: Change user password
app.post('/api/change-password', async (req, res) => {
  try {
    const { user_id, password } = req.body;
    if (!user_id || !password) {
      return res.status(400).json({ error: 'User ID and new password are required.' });
    }
    // Use Supabase Admin API to update password
    const { error } = await supabase.auth.admin.updateUserById(user_id, { password });
    if (error) throw new Error(error.message);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(3001, () => console.log('Server running on port 3001'));