export type ProjectType = 'website' | 'ecommerce' | 'webapp' | 'mobile' | 'uiux' | 'other';

export const projectTypes: ProjectType[] = ['website', 'ecommerce', 'webapp', 'mobile', 'uiux', 'other'];

export interface ContactFormData {
  fullName: string;
  businessEmail: string;
  phoneNumber: string;
  projectType: ProjectType;
  projectOverview: string;
  /** Honeypot field. Real users never fill it in. */
  company?: string;
}

export type ContactErrorCode = 'missing_fields' | 'invalid_email' | 'too_long' | 'server_error';

export interface ApiResponse {
  success: boolean;
  code?: ContactErrorCode;
}
