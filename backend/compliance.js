// backend/compliance.js
function calculateComplianceScore(reps, form_accuracy, game_accuracy, login_bonus) {
  // Calculate reps completion (target: 10 reps per exercise)
  const reps_score = (reps / 10) * 100;
  
  // Compliance Score: 50% form + 30% reps + 10% game + 10% login
  const compliance_score = 
    (0.5 * form_accuracy) + 
    (0.3 * reps_score) + 
    (0.1 * game_accuracy) + 
    (0.1 * login_bonus);
  
  // Red Alert if score < 70
  const alert = compliance_score < 70;

  return { compliance_score, alert };
}

module.exports = { calculateComplianceScore };