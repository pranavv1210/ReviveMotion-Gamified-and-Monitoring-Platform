const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

function subscribeToAlerts(callback) {
  supabase
    .channel('sessions')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'sessions', filter: 'compliance_score=lt.0.7' }, (payload) => {
      callback(payload.new);
    })
    .subscribe();
}

module.exports = { subscribeToAlerts };