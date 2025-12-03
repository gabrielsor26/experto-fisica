export interface SolutionState {
  isLoading: boolean;
  error: string | null;
  data: string | null;
}

export interface ProblemInput {
  text: string;
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  theme: string;
  preview: string; // A short snippet of the question
  fullSolution: string;
  originalInput: string;
}

export interface HistoryGroup {
  theme: string;
  items: HistoryItem[];
}