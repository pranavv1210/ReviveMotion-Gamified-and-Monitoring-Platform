// backend/compliance.js
function calculateComplianceScore(reps, form_accuracy, game_accuracy, login_bonus) {
  // Calculate reps completion (target: 10 reps per exercise)
 const reps_capped = Math.min(reps, 10);
const form_capped = Math.min(form_accuracy, 100);
const game_capped = Math.min(game_accuracy, 100);
const login_capped = Math.min(login_bonus, 100);

// Each component is out of 100, except reps (out of 10)
const reps_score = (reps_capped / 10) * 100;

const compliance_score =
  (0.5 * form_capped) +
  (0.3 * reps_score) +
  (0.1 * game_capped) +
  (0.1 * login_capped);

const capped_score = Math.min(compliance_score, 100);

  // Red Alert if score < 70
  const alert = capped_score < 75;

  return { compliance_score: capped_score, alert };
}

module.exports = { calculateComplianceScore };