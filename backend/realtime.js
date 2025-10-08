const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

// Subscribe to new sessions with alerts
function setupRealtimeNotifications(callback) {
  const channel = supabase
    .channel('sessions-channel')
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'sessions', filter: 'alert=eq.true' },
      payload => {
        callback({
          patient_id: payload.new.patient_id,
          compliance_score: payload.new.compliance_score,
          alert: true
        });
      }
    )
    .subscribe();

  return channel;
}

module.exports = { setupRealtimeNotifications };