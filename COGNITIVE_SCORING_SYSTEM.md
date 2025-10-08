# 🧠 Cognitive Games Scoring System for Compliance Score

## Overview
The cognitive games contribute **20% to the total patient compliance score**. Each game generates a score out of 100, which is then weighted appropriately for the final compliance calculation.

## 🎮 Simon Says Scoring (Out of 100)

### Formula:
```javascript
levelsCompleted = level - 1
baseScore = levelsCompleted × 8
bonusScore = levelsCompleted >= 10 ? 4 : 0
finalScore = Math.min(100, baseScore + bonusScore)
```

### Examples:
- **Level 1** (0 completed): 0/100 
- **Level 5** (4 completed): 32/100
- **Level 8** (7 completed): 56/100
- **Level 10** (9 completed): 72/100
- **Level 13** (12 completed): 96 + 4 = **100/100** ⭐

### Rationale:
- Rewards progressive difficulty mastery
- Achievable perfect score motivates continued play
- Tests memory, attention, and sequential processing

## 🎯 Stroop Test Scoring (Out of 100)

### Formula:
```javascript
accuracyScore = (correctAnswers / 10) × 70
speedScore = based on average response time:
  - < 1000ms: 30 points
  - 1000-1500ms: 25 points  
  - 1500-2000ms: 20 points
  - 2000-3000ms: 15 points
  - > 3000ms: 10 points
finalScore = accuracyScore + speedScore
```

### Examples:
- **8/10 correct, 800ms avg**: (0.8 × 70) + 30 = **86/100**
- **7/10 correct, 1200ms avg**: (0.7 × 70) + 25 = **74/100**
- **9/10 correct, 2500ms avg**: (0.9 × 70) + 15 = **78/100**
- **10/10 correct, 900ms avg**: (1.0 × 70) + 30 = **100/100** ⭐

### Rationale:
- Accuracy (70%) - Primary measure of attention control
- Speed (30%) - Rewards efficient processing under cognitive load
- Tests selective attention and cognitive flexibility

## 📊 Integration with Compliance Score

### Data Structure Sent to API:
```json
{
  "game": "simon-says", // or "stroop-test"
  "score": 85,
  "maxPossibleScore": 100,
  "gameType": "cognitive",
  "patientId": "12345",
  "timestamp": 1696723200000,
  // Game-specific metrics...
}
```

### Compliance Score Calculation:
```javascript
cognitiveContribution = (simonScore + stroopScore) / 2 × 0.20
// Example: (85 + 74) / 2 × 0.20 = 15.9% toward compliance
```

## 🎯 Benefits for Cancer Survivors

### Simon Says:
- **Working Memory**: Strengthens chemo-brain affected memory
- **Attention**: Improves sustained focus
- **Executive Function**: Enhances planning and sequencing

### Stroop Test:
- **Selective Attention**: Reduces distractibility 
- **Cognitive Flexibility**: Improves mental switching
- **Processing Speed**: Counters cognitive slowdown

## 🚀 Motivation & Engagement

### Scoring Features:
- **Real-time feedback** with progress tracking
- **Performance badges** (Beginner → Expert)
- **Clear improvement paths** with point milestones
- **Educational game-over states** showing correct answers

### Clinical Relevance:
- **Standardized scores** allow progress comparison
- **Evidence-based** cognitive assessment metrics
- **Gamified rehabilitation** increases adherence
- **Objective data** for healthcare provider review

---

*This scoring system balances clinical validity with patient engagement, providing meaningful data for the 20% cognitive component of the compliance score.*