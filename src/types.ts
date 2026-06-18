export type Personality = "friendly" | "professional" | "teacher" | "interview" | "coding_mentor" | "travel" | "fitness" | "business" | "tutor";

export type AssistantState = "idle" | "listening" | "thinking" | "speaking";

export interface Message {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  speechText?: string;
  timestamp: string;
  isPending?: boolean;
  suggestedQuestions?: string[];
  action?: {
    type: string;
    payload?: string;
  };
}

export interface VoiceSettings {
  speed: number;
  voiceURI: string;
  selectedPersonality: Personality;
  wakeWordEnabled: boolean;
  selectedLanguage: string;
}

export interface TaskNote {
  id: string;
  content: string;
  timestamp: string;
}

export interface Reminder {
  id: string;
  content: string;
  time: string;
  timestamp: string;
  completed: boolean;
}

export interface WeatherInfo {
  location: string;
  temp: number;
  condition: string;
  humidity: number;
  windSpeed: number;
}
