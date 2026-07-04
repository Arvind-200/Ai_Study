const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getStudyPlans,
  getStudyPlan,
  generateStudyPlan,
  updateGoal,
  deleteStudyPlan
} = require('../controllers/studyPlanController');

router.use(protect);

router.route('/')
  .get(getStudyPlans);

router.post('/generate', generateStudyPlan);

router.route('/:id')
  .get(getStudyPlan)
  .delete(deleteStudyPlan);

router.put('/:planId/goals/:goalId', updateGoal);

module.exports = router;
