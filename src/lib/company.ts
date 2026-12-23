export interface CompanySettings {
  legalName: string;
  tradingName: string;
  registrationNumber: string;
  directors: string;
  informationOfficer: string; // POPIA/PAIA: the head of the business unless someone else is appointed
  vatNumber: string;
  address: string;
  email: string;
  phone: string;
  adminNotifyEmail: string; // where "a quote/booking/payment happened" alerts go
  bankName: string;
  bankAccountName: string;
  bankAccountNumber: string;
  bankBranchCode: string;
}

export const MAIN_EMAIL = "admin@catertrailers.co.za";

// Seeds the settings table and backstops any missing key. The admin fills
// in the real values from Admin > Settings > Business details.
export const DEFAULT_COMPANY: CompanySettings = {
  legalName: "MOSSANNAH",
  tradingName: "Mobile Catering Trailers",
  registrationNumber: "",
  directors: "",
  informationOfficer: "",
  vatNumber: "",
  address: "1054 Block H, Soshanguve, Gauteng",
  email: MAIN_EMAIL,
  phone: "",
  adminNotifyEmail: "",
  bankName: "",
  bankAccountName: "",
  bankAccountNumber: "",
  bankBranchCode: "",
};

export const COMPANY_SETTINGS_KEYS: Record<keyof CompanySettings, string> = {
  legalName: "company_legal_name",
  tradingName: "company_trading_name",
  registrationNumber: "company_registration_number",
  directors: "company_directors",
  informationOfficer: "company_information_officer",
  vatNumber: "company_vat_number",
  address: "company_address",
  email: "company_email",
  phone: "company_phone",
  adminNotifyEmail: "company_admin_notify_email",
  bankName: "bank_name",
  bankAccountName: "bank_account_name",
  bankAccountNumber: "bank_account_number",
  bankBranchCode: "bank_branch_code",
};

// The number the site shipped with. It is not real, so it must be replaced before launch.
export const PLACEHOLDER_PHONE = "+27 (0)11 555 0123";

/** What a customer needs to pay by EFT and send proof of payment. */
export function bankDetails(c: CompanySettings) {
  return {
    bankName: c.bankName, bankAccountName: c.bankAccountName, bankAccountNumber: c.bankAccountNumber,
    bankBranchCode: c.bankBranchCode, popEmail: c.email.trim() || MAIN_EMAIL,
  };
}

// What the ECT Act (s43), POPIA (s18) and PAIA (s51) require a site like this to publish.
export function missingLegalDetails(c: CompanySettings): string[] {
  const missing: string[] = [];
  if (!c.registrationNumber.trim()) missing.push("Company registration number");
  if (!c.directors.trim()) missing.push("Director names");
  if (!c.informationOfficer.trim()) missing.push("Information Officer");
  if (!c.email.trim()) missing.push("Company email");
  if (!c.phone.trim() || c.phone.trim() === PLACEHOLDER_PHONE) missing.push("A real phone number (the current one is a placeholder)");
  if (!c.address.trim()) missing.push("Physical address");
  if (!c.bankAccountNumber.trim()) missing.push("Bank details, so customers can pay by EFT");
  return missing;
}
