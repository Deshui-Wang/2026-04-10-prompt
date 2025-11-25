// 学习与训练类型定义

// export interface TaskChain {
//   id: string;
//   name: string;
//   description: string;
//   difficulty;
//   category: string;
//   totalLevels: number;
//   completedLevels: number;
//   levels: TaskLevel[];
//   rewards: Reward[];
//   estimatedTime: string;
//   coverImage;
// }

// export interface TaskLevel {
//   id: string;
//   levelNumber: number;
//   name: string;
//   description: string;
//   objective: string;
//   isLocked: boolean;
//   isCompleted: boolean;
//   isPerfect: boolean;
//   stars: number;
//   requirements[];
//   hints: string[];
//   templatePrompt;
//   expectedOutput;
//   testCases: TestCase[];
//   timeLimit;
//   nextLevel;
// }

// export interface TestCase {
//   id: string;
//   input: string;
//   expectedKeywords[];
//   expectedFormat;
//   minLength;
//   maxLength;
// }

// export interface Reward {
//   type;
//   name: string;
//   description: string;
//   icon: string;
// }

// export interface ScenarioTraining {
//   id: string;
//   name: string;
//   description: string;
//   category: string;
//   difficulty;
//   scenario: string;
//   role: string;
//   constraints: string[];
//   successCriteria: SuccessCriteria;
//   examples: Example[];
//   estimatedTime: string;
//   attempts: number;
//   bestScore;
// }

// export interface SuccessCriteria {
//   keywords: string[];
//   minScore: number;
//   format;
//   tone;
//   length?: { min: number; max: number };
// }

// export interface Example {
//   title: string;
//   prompt: string;
//   output: string;
//   score: number;
//   feedback: string;
// }

// export interface TrainingProgress {
//   userId: string;
//   completedChains: string[];
//   completedLevels: string[];
//   totalStars: number;
//   totalPoints: number;
//   badges: string[];
//   currentChain;
//   currentLevel;
// }
