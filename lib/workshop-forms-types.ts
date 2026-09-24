export type FormStatus = 'draft' | 'active' | 'closed';
export type QuestionType = 'short_text' | 'long_text' | 'single_choice' | 'multiple_choice' | 'yes_no' | 'dropdown' | 'info_text';

export interface WorkshopForm {
  id: string;
  title: string;
  description: string;
  slug: string;
  status: FormStatus;
  closing_date: string | null;
  thank_you_text: string;
  closed_text: string;
  allow_anonymous: boolean;
  created_at: string;
  updated_at: string;
}

export interface WorkshopFormQuestion {
  id: string;
  form_id: string;
  question_text: string;
  help_text: string | null;
  question_type: QuestionType;
  required: boolean;
  sort_order: number;
  has_other: boolean;
  created_at: string;
}

export interface WorkshopFormOption {
  id: string;
  question_id: string;
  option_text: string;
  sort_order: number;
}

export interface WorkshopFormSubmission {
  id: string;
  form_id: string;
  created_at: string;
}

export interface WorkshopFormAnswer {
  id: string;
  submission_id: string;
  question_id: string;
  answer_text: string | null;
  selected_options: string[] | null;
  other_text: string | null;
}

export interface FormWithMeta extends WorkshopForm {
  submission_count: number;
}

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  short_text: 'Korte tekst',
  long_text: 'Lange tekst',
  single_choice: 'Eén antwoord',
  multiple_choice: 'Meerdere antwoorden',
  yes_no: 'Ja of nee',
  dropdown: 'Keuzelijst',
  info_text: 'Informatietekst',
};
