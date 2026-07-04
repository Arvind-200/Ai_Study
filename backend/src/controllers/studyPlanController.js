const StudyPlan = require('../models/StudyPlan');
const { generateContent } = require('../config/gemini');

/**
 * @desc    Get all study plans for logged-in user
 * @route   GET /api/study-plans
 */
const getStudyPlans = async (req, res, next) => {
  try {
    const plans = await StudyPlan.find({ userId: req.user._id })
      .sort({ createdAt: -1 });
    res.json(plans);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single study plan
 * @route   GET /api/study-plans/:id
 */
const getStudyPlan = async (req, res, next) => {
  try {
    const plan = await StudyPlan.findOne({ _id: req.params.id, userId: req.user._id });
    if (!plan) {
      res.status(404);
      throw new Error('Study plan not found');
    }
    res.json(plan);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Generate a study plan using AI
 * @route   POST /api/study-plans/generate
 */
const generateStudyPlan = async (req, res, next) => {
  try {
    const { subject, duration, topics } = req.body;

    if (!subject || !duration) {
      res.status(400);
      throw new Error('Subject and duration are required');
    }

    const topicsList = topics || 'general topics';
    const prompt = `Create a detailed ${duration}-day study plan for the subject "${subject}".
    Topics to cover: ${topicsList}
    
    Return ONLY a valid JSON array (no markdown, no code blocks) with this exact structure:
    [
      {
        "day": 1,
        "title": "Day title",
        "description": "What to study on this day",
        "topics": ["Topic 1", "Topic 2"],
        "duration": 60
      }
    ]
    Each day should have 1-3 topics. Duration is in minutes. Create exactly ${duration} days.`;

    const response = await generateContent(prompt);
    let goals;

    try {
      const cleanedResponse = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      goals = JSON.parse(cleanedResponse);
    } catch (parseError) {
      const jsonMatch = response.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        goals = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Failed to parse study plan from AI response');
      }
    }

    if (!Array.isArray(goals) || goals.length === 0) {
      throw new Error('Invalid study plan data generated');
    }

    // Add dates to goals
    const startDate = new Date();
    goals.forEach((goal, index) => {
      const date = new Date(startDate);
      date.setDate(date.getDate() + index);
      goal.date = date;
      goal.isCompleted = false;
    });

    // Calculate weekly progress
    const totalWeeks = Math.ceil(duration / 7);
    const weeklyProgress = [];
    for (let week = 1; week <= totalWeeks; week++) {
      weeklyProgress.push({
        week,
        completedGoals: 0,
        totalGoals: goals.filter(g => {
          const goalWeek = Math.ceil(g.day / 7);
          return goalWeek === week;
        }).length
      });
    }

    const plan = await StudyPlan.create({
      userId: req.user._id,
      title: `${subject} Study Plan`,
      subject,
      duration: Number(duration),
      goals,
      weeklyProgress
    });

    res.status(201).json(plan);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Mark a daily goal as completed
 * @route   PUT /api/study-plans/:planId/goals/:goalId
 */
const updateGoal = async (req, res, next) => {
  try {
    const { isCompleted } = req.body;
    const plan = await StudyPlan.findOne({ _id: req.params.planId, userId: req.user._id });

    if (!plan) {
      res.status(404);
      throw new Error('Study plan not found');
    }

    const goal = plan.goals.id(req.params.goalId);
    if (!goal) {
      res.status(404);
      throw new Error('Goal not found');
    }

    goal.isCompleted = isCompleted !== undefined ? isCompleted : !goal.isCompleted;

    // Recalculate weekly progress
    plan.weeklyProgress.forEach(week => {
      const weekGoals = plan.goals.filter(g => Math.ceil(g.day / 7) === week.week);
      week.completedGoals = weekGoals.filter(g => g.isCompleted).length;
      week.totalGoals = weekGoals.length;
    });

    await plan.save();
    res.json(plan);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a study plan
 * @route   DELETE /api/study-plans/:id
 */
const deleteStudyPlan = async (req, res, next) => {
  try {
    const plan = await StudyPlan.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!plan) {
      res.status(404);
      throw new Error('Study plan not found');
    }
    res.json({ message: 'Study plan deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStudyPlans,
  getStudyPlan,
  generateStudyPlan,
  updateGoal,
  deleteStudyPlan
};
