export interface DailyLog {
  dayIndex: number; // 0 to 179 for 180 days
  dateString: string; // YYYY-MM-DD
  earlyWake: boolean;
  exercise: boolean;
  noDeviance: boolean; // Turn off attention seeking, no social media / parties
  deepWork: boolean;   // Work on the hard skill / business
  customVowStatus: { [vowName: string]: boolean };
  reflectionText: string;
  disciplineScore: number; // 0 to 100 calculated instantly
  aiCoachRating?: number; // 0 to 100 given by Gemini
  aiCoachFeedback?: string; // Grit-focused review
}

export interface MonkBlueprint {
  focusAreas: string[];
  eliminatedDistractions: string[];
  sixMonthVision: string;
  phases: {
    phaseNumber: number;
    title: string;
    focus: string;
    description: string;
    dailyMilestone: string;
    actionSteps: string[];
  }[];
  generatedAt: string;
}

export interface MonkProfile {
  startDate: string; // YYYY-MM-DD
  customVows: string[];
  isStarted: boolean;
  dailyFocusSkill: string;
}
