export type JobPostingLite = {
  _id: string;
  title: string;
  company: string;
  description: string;
  url: string;
  location: string;
  remote: boolean;
  salaryRange: string;
};

export type MatchInfo = {
  score: number;
  matchedSkills: string[];
  missingSkills: string[];
  summary: string;
};

export type ApplicationStatus = "wishlist" | "applied" | "interview" | "offer" | "rejected";

export type ApplicationWithPosting = {
  _id: string;
  status: ApplicationStatus;
  notes: string;
  match?: MatchInfo;
  coverLetterDraft?: string;
  reminderDate?: string;
  jobPosting: JobPostingLite;
  timeline: { status: ApplicationStatus; date: string; note?: string }[];
  createdAt: string;
  updatedAt: string;
};
