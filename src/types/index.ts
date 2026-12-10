export type ProjectType = 'website' | 'ecommerce' | 'webapp' | 'mobile' | 'uiux' | 'print3d' | 'other';

export const projectTypes: ProjectType[] = ['website', 'ecommerce', 'webapp', 'mobile', 'uiux', 'print3d', 'other'];

/** Only for 3D printing requests. Everything is optional. */
export interface PrintDetails {
  /** Link to the 3D file (Google Drive, WeTransfer, Dropbox...). */
  fileLink: string;
  quantity: string;
  /** Free text, for example "12 x 8 x 5 cm". */
  size: string;
}

export interface ContactFormData {
  fullName: string;
  businessEmail: string;
  phoneNumber: string;
  projectType: ProjectType;
  projectOverview: string;
  /** Came in through the 24-hour website offer. */
  offer24?: boolean;
  print?: Partial<PrintDetails>;
  locale?: 'en' | 'ar';
  /** Honeypot field. Named so that no browser or password manager fills it in for a real person. */
  bf_check?: string;
}

export type ContactErrorCode =
  | 'missing_fields'
  | 'invalid_email'
  | 'invalid_phone'
  | 'too_long'
  | 'rate_limited'
  | 'server_error';

export interface ApiResponse {
  success: boolean;
  code?: ContactErrorCode;
}
