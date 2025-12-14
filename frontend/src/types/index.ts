export interface User {
  id: string;
  email: string;
  full_name: string;
  specialty: string;
  years_of_experience: number;
  institution: string;
  country: string;
  created_at: string;
}

export interface SignupData {
  email: string;
  full_name: string;
  specialty: string;
  years_of_experience: number;
  institution: string;
  country: string;
  license_number?: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface Conversation {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
  message_count: number;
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
  date_of_publishing?: string;
  pub_date?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  context_summary?: string;
  pmid_list?: string[];
  references?: Reference[];
  timing?: {
    gemini_query?: number;
    link_extraction?: number;
    metadata_fetch?: number;
    deepseek_summary?: number;
    total?: number;
  };
  created_at: string;
}

export interface QueryResponse {
  user_message_id: string;
  assistant_message_id: string;
  answer: string;
  references: Reference[];
  pmid_list: string[];
  context_summary: string;
  timing: {
    gemini_query?: number;
    link_extraction?: number;
    metadata_fetch?: number;
    deepseek_summary?: number;
    total?: number;
  };
}
