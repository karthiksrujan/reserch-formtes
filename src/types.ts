export type FormatTemplate = "IEEE" | "APA" | "MLA" | "ACM" | "LNCS" | "Harvard";

export interface PaperAuthor {
  name: string;
  affiliation: string;
  email: string;
  memberStatus?: string; // e.g. "Member, IEEE" or "Department of Computer Science"
}

export interface PaperSection {
  id: string;
  title: string;
  content: string; // Markdown/LaTeX text
  order: number;
  wordCount: number;
}

export interface Citation {
  id: string;
  citeKey: string;
  title: string;
  authors: string;
  journalOrBook: string;
  year: string;
  volumeIssue?: string;
  pages?: string;
  doi?: string;
  url?: string;
  bibtex: string;
}

export interface Collaborator {
  id: string;
  name: string;
  avatar: string;
  role: "Lead Author" | "Co-Author" | "Peer Reviewer" | "Advisor";
  color: string;
  activeSectionId?: string;
  isOnline: boolean;
  lastActive: string;
}

export interface PeerComment {
  id: string;
  sectionId: string;
  authorName: string;
  authorAvatar: string;
  content: string;
  timestamp: string;
  resolved: boolean;
  highlightText?: string;
}

export interface VersionSnapshot {
  id: string;
  timestamp: string;
  versionName: string;
  author: string;
  summaryNote: string;
  paperState: any;
}

export interface PlagiarismResult {
  originalityScore: number;
  missingCitations: string[];
  structuralUniqueness: string;
  potentialMatches: Array<{
    snippet: string;
    similarity: number;
    reason: string;
    suggestion: string;
  }>;
  summary: string;
}

export interface TaskReminder {
  id: string;
  title: string;
  dueDate: string;
  priority: "high" | "medium" | "low";
  completed: boolean;
  category: "Citation" | "Proofread" | "Peer Review" | "Submission";
}

export interface PaperMetadata {
  id: string;
  title: string;
  subtitle?: string;
  abstract: string;
  keywords: string[];
  template: FormatTemplate;
  authors: PaperAuthor[];
  publicationVenue?: string;
  isEncrypted: boolean;
  encryptionPassphrase?: string;
  lastSyncedAt?: string;
}

export interface ResearchPaper {
  metadata: PaperMetadata;
  sections: PaperSection[];
  citations: Citation[];
  comments: PeerComment[];
  reminders: TaskReminder[];
}
