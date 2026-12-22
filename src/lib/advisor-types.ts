// Shapes returned by the AI advisor endpoints (shared by server and pages).

export type ViewerRole = "student" | "alumni" | "faculty" | "investor";
export type CandidateKind = "person" | "job" | "event" | "startup";

export interface AdvisorItem {
  kind: CandidateKind | "advice";
  title: string;
  description: string;
  why: string;
  tags: string[];
  urgent?: boolean;
  /** Profile id for people (used by Connect / Draft introduction). */
  targetId?: string;
  targetRole?: string;
  /** Where to see a job, event or startup. */
  href?: string;
  hrefLabel?: string;
}

export interface AdvisorCategory {
  label: string;
  emoji: string;
  items: AdvisorItem[];
}

export interface AdvisorResult {
  version: 2;
  insight: string;
  categories: AdvisorCategory[];
  candidateCount: number;
  generatedAt: string;
  isAIGenerated: true;
}

