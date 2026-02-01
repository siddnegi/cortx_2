export interface User {
  id: string;
  email: string;
  full_name: string;
  specialty?: string;
  years_of_experience?: number;
  institution?: string;
  country?: string;
  created_at: string;
}

export interface Conversation {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
  message_count: number;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  references?: Reference[];
  pmid_list?: number[];
  context_summary?: string;
  timing?: {
    preprocessing?: number;
    retrieval?: number;
    analysis?: number;
  };
}

export interface Reference {
  id: string;
  title: string;
  authors: string;
  journal: string;
  citations: number;
  h_index?: number;
  quartile?: string;
  journal_type?: string;
  doi?: string;
  pub_date?: string;
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, otp: string) => Promise<void>;
  register: (email: string, fullName: string) => Promise<void>;
  sendOTP: (email: string) => Promise<void>;
  verifyOTP: (email: string, otp: string) => Promise<void>;
  logout: () => Promise<void>;
}
