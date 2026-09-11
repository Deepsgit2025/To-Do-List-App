import {
  Exercise,
  MealTemplate,
  ScheduleTemplateItem,
} from '../types';

export const DEFAULT_SCHEDULE: ScheduleTemplateItem[] = [
  { id: 'wake', time: '06:00', label: 'Wake up', category: 'custom' },
  { id: 'workout-set1', time: '06:00', label: 'Workout Set 1 — Push + Core', category: 'workout' },
  { id: 'preworkout-snack', time: '06:30', label: 'Pre-workout snack (soaked chana/peanuts)', category: 'diet' },
  { id: 'breakfast', time: '07:00', label: 'Breakfast', category: 'diet' },
  { id: 'bus', time: '07:20', label: 'Leave for college', category: 'custom' },
  { id: 'college', time: '09:30', label: 'College (9:30–4:30)', category: 'custom' },
  { id: 'midmorning', time: '11:00', label: 'Mid-morning snack', category: 'diet' },
  { id: 'lunch', time: '13:00', label: 'Lunch', category: 'diet' },
  { id: 'home', time: '18:20', label: 'Reach home', category: 'custom' },
  { id: 'eveningsnack', time: '18:30', label: 'Evening snack (banana)', category: 'diet' },
  { id: 'workout-set2', time: '18:35', label: 'Workout Set 2 — Legs + Pull + Core', category: 'workout' },
  { id: 'dinner', time: '19:20', label: 'Dinner', category: 'diet' },
  { id: 'study-ai', time: '19:40', label: 'Study: AI Engineering (1 hr)', category: 'study' },
  { id: 'study-dsa', time: '20:40', label: 'Study: DSA video making (1 hr)', category: 'study' },
  { id: 'beforebed', time: '22:15', label: 'Warm milk / wind down', category: 'diet' },
  { id: 'sleep', time: '22:30', label: 'Sleep', category: 'sleep' },
];

export const WARMUP_EXERCISES: Exercise[] = [
  {
    id: 'warmup-jumping-jacks',
    sessionId: 'warmup',
    name: 'Jumping Jacks',
    sets: 1,
    reps: '45 sec',
    isTimeBased: true,
    timeSeconds: 45,
    instructions: [
      'Stand tall, feet together, arms by side.',
      'Jump feet apart while raising arms overhead.',
      'Jump back to start, repeat steadily.',
    ],
    completedToday: false,
  },
  {
    id: 'warmup-arm-circles',
    sessionId: 'warmup',
    name: 'Arm Circles',
    sets: 1,
    reps: '30 sec each direction',
    isTimeBased: true,
    timeSeconds: 30,
    instructions: [
      'Arms out to sides at shoulder height.',
      'Small circles, gradually bigger.',
      'Reverse direction halfway.',
    ],
    completedToday: false,
  },
  {
    id: 'warmup-high-knees',
    sessionId: 'warmup',
    name: 'High Knees on the Spot',
    sets: 1,
    reps: '30 sec',
    isTimeBased: true,
    timeSeconds: 30,
    instructions: ['Jog in place, drive knees toward chest.', 'Pump arms naturally.'],
    completedToday: false,
  },
];

export const SET1_EXERCISES: Exercise[] = [
  {
    id: 'set1-incline-pushups',
    sessionId: 'set1',
    name: 'Incline Push-Ups',
    sets: 3,
    reps: '12-15',
    instructions: [
      'Hands on stable elevated edge, body straight.',
      'Lower chest to ~45° elbow bend.',
      "Push back up, don't let hips sag.",
    ],
    completedToday: false,
  },
  {
    id: 'set1-brick-floor-press',
    sessionId: 'set1',
    name: 'Brick Floor Press',
    sets: 3,
    reps: '15',
    instructions: [
      'Lie on back, cloth-wrapped brick in each hand at chest.',
      'Press both bricks up until arms extended.',
      'Lower slowly, elbows touch floor, repeat.',
    ],
    completedToday: false,
    currentLoadNote: 'Cloth-wrapped bricks',
  },
  {
    id: 'set1-bottle-shoulder-press',
    sessionId: 'set1',
    name: 'Standing Bottle Shoulder Press',
    sets: 3,
    reps: '12',
    instructions: [
      'Hold filled bottle in each hand at shoulder height.',
      'Press overhead until arms nearly locked.',
      'Lower with control, keep core tight.',
    ],
    completedToday: false,
    currentLoadNote: '1L bottles',
  },
  {
    id: 'set1-plank',
    sessionId: 'set1',
    name: 'Forearm Plank',
    sets: 3,
    reps: '30-45 sec',
    isTimeBased: true,
    timeSeconds: 45,
    instructions: [
      'Forearms on mat, elbows under shoulders, straight line head-to-heels.',
      "Squeeze glutes/abs, don't sag or pike.",
      'Breathe steadily.',
    ],
    completedToday: false,
  },
  {
    id: 'set1-superman',
    sessionId: 'set1',
    name: 'Superman Hold',
    sets: 3,
    reps: '15 (2 sec hold)',
    instructions: [
      'Lie face down, arms out front, legs straight.',
      'Lift arms, chest, legs a few inches up.',
      'Hold 2 sec, lower slowly.',
    ],
    completedToday: false,
  },
];

export const SET2_EXERCISES: Exercise[] = [
  {
    id: 'set2-squats',
    sessionId: 'set2',
    name: 'Bodyweight/Loaded Squats',
    sets: 4,
    reps: '15',
    instructions: [
      'Feet shoulder-width, backpack loaded on back for resistance.',
      'Push hips back, bend knees, chest up.',
      'Drive through heels to stand.',
    ],
    completedToday: false,
    currentLoadNote: 'Backpack + 3 books',
  },
  {
    id: 'set2-bag-rows',
    sessionId: 'set2',
    name: 'Bent-Over Bag Rows',
    sets: 3,
    reps: '15',
    instructions: [
      'Hold loaded bag, hinge forward ~45°, back flat.',
      'Pull bag to lower chest, squeeze shoulder blades.',
      'Lower with control.',
    ],
    completedToday: false,
    currentLoadNote: 'Bag + 3 books',
  },
  {
    id: 'set2-step-ups',
    sessionId: 'set2',
    name: 'Step-Ups',
    sets: 3,
    reps: '12 each leg',
    instructions: [
      'Foot fully on stair/chair.',
      'Push through foot to stand on top.',
      'Step down with control, switch legs.',
    ],
    completedToday: false,
  },
  {
    id: 'set2-glute-bridge',
    sessionId: 'set2',
    name: 'Glute Bridge',
    sets: 3,
    reps: '15',
    instructions: [
      'Lie on back, knees bent, feet flat near hips.',
      'Push through heels, lift hips to straight line.',
      'Squeeze glutes at top, lower slowly.',
    ],
    completedToday: false,
  },
  {
    id: 'set2-wall-sit',
    sessionId: 'set2',
    name: 'Wall Sit',
    sets: 3,
    reps: '30-45 sec',
    isTimeBased: true,
    timeSeconds: 45,
    instructions: [
      'Back flat on wall, slide down to ~90° knee bend.',
      'Knees above ankles, hold, breathe.',
    ],
    completedToday: false,
  },
  {
    id: 'set2-calf-raises',
    sessionId: 'set2',
    name: 'Calf Raises',
    sets: 3,
    reps: '20',
    instructions: [
      'Stand on stair edge, heels hanging off.',
      'Rise onto toes fully.',
      'Lower heels below step level.',
    ],
    completedToday: false,
  },
];

export const ARMS_EXERCISES: Exercise[] = [
  {
    id: 'arms-bottle-bicep-curl',
    sessionId: 'arms',
    name: 'Bottle Bicep Curls',
    sets: 3,
    reps: '15',
    instructions: [
      'Stand tall, a filled bottle in each hand, palms facing forward.',
      'Keep elbows pinned to your sides, curl both bottles up to shoulder height.',
      'Squeeze the biceps at the top, then lower slowly with control.',
    ],
    completedToday: false,
    currentLoadNote: '1L bottles',
  },
  {
    id: 'arms-hammer-curl',
    sessionId: 'arms',
    name: 'Hammer Curls',
    sets: 3,
    reps: '12',
    instructions: [
      'Hold a bottle in each hand with a neutral grip, palms facing each other.',
      'Curl straight up without rotating your wrists.',
      'Lower slowly back to the starting position.',
    ],
    completedToday: false,
    currentLoadNote: '1L bottles',
  },
  {
    id: 'arms-concentration-curl',
    sessionId: 'arms',
    name: 'Seated Concentration Curl',
    sets: 3,
    reps: '12 each arm',
    instructions: [
      'Sit on a chair, brace the back of your upper arm against your inner thigh.',
      'Curl the bottle up toward your shoulder, squeezing the bicep.',
      'Lower with control, complete all reps, then switch arms.',
    ],
    completedToday: false,
    currentLoadNote: '1L bottle',
  },
  {
    id: 'arms-chair-dips',
    sessionId: 'arms',
    name: 'Chair Tricep Dips',
    sets: 3,
    reps: '12',
    instructions: [
      'Sit on the edge of a sturdy chair, hands gripping the edge beside your hips.',
      'Walk feet forward, straighten legs, and lower your body by bending the elbows.',
      'Push back up through your palms until arms are straight; keep elbows pointing back.',
    ],
    completedToday: false,
  },
  {
    id: 'arms-overhead-extension',
    sessionId: 'arms',
    name: 'Overhead Bottle Tricep Extension',
    sets: 3,
    reps: '15',
    instructions: [
      'Hold one bottle with both hands, arms extended straight overhead.',
      'Keeping elbows close to your head, lower the bottle behind your head.',
      'Extend back up to the start, squeezing the triceps at the top.',
    ],
    completedToday: false,
    currentLoadNote: '1.5L bottle',
  },
  {
    id: 'arms-close-grip-pushup',
    sessionId: 'arms',
    name: 'Close-Grip Push-Up',
    sets: 3,
    reps: '10-12',
    instructions: [
      'Get into a push-up position with hands close together under your chest.',
      'Lower your chest keeping elbows tucked in against your body.',
      'Push back up, focusing the effort through the triceps.',
    ],
    completedToday: false,
  },
];

export const ALL_EXERCISES: Exercise[] = [
  ...WARMUP_EXERCISES,
  ...SET1_EXERCISES,
  ...SET2_EXERCISES,
  ...ARMS_EXERCISES,
];

export const DEFAULT_MEALS: MealTemplate[] = [
  { id: 'preworkout', mealSlot: 'preworkout', time: '06:30', planned: 'Soaked peanuts + chana, few raisins', estCalories: 120, estProtein: 6 },
  { id: 'breakfast', mealSlot: 'breakfast', time: '07:00', planned: '2 roti/poha + 1 glass milk + turmeric', estCalories: 420, estProtein: 14 },
  { id: 'midmorning', mealSlot: 'midmorning', time: '11:00', planned: '1 banana + roasted chana/peanut chikki', estCalories: 220, estProtein: 7 },
  { id: 'lunch', mealSlot: 'lunch', time: '13:00', planned: 'Rice/roti + dal or soybean chunk curry + sabzi + ghee', estCalories: 650, estProtein: 20 },
  { id: 'eveningsnack', mealSlot: 'eveningsnack', time: '18:30', planned: '1 banana', estCalories: 100, estProtein: 1 },
  { id: 'dinner', mealSlot: 'dinner', time: '19:20', planned: 'Roti/rice + dal/chana curry + sabzi + curd', estCalories: 550, estProtein: 18 },
  { id: 'beforebed', mealSlot: 'beforebed', time: '22:15', planned: 'Warm milk + turmeric/jaggery', estCalories: 130, estProtein: 6 },
];

export const DAILY_CALORIE_TARGET = 2850;
export const DAILY_PROTEIN_TARGET = 72;
export const WATER_TARGET_GLASSES = 8;
