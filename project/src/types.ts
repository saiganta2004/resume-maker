export interface PersonalInfo {
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
}

export interface WorkExperience {
  id: string;
  jobTitle: string;
  company: string;
  startDate: string;
  endDate: string;
  description: string;
  skills: string[];
  isCurrentJob: boolean;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy?: string;
  graduationYear?: string;
  certifications?: string[];
}

export interface ResumeData {
  personalInfo: PersonalInfo;
  workExperience: WorkExperience[];
  skills: string[];
  education: Education[];
  languages: string[];
}

export interface Message {
  id: string;
  type: 'user' | 'bot';
  content: string;
  timestamp: Date;
}

export interface QuestionFlow {
  step: number;
  category: string;
  question: string;
  followUps: string[];
  validation?: (input: string) => boolean;
}

export interface AIResponse {
  message?: string;
  nextQuestion?: string;
  updatedData?: ResumeData;
  stepComplete: boolean;
  isComplete: boolean;
  suggestions?: string[];
}