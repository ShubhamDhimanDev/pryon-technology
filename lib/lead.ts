/* Shared shape of an enquiry and the statuses a lead moves through. */

export type LeadInput = {
  name: string;
  company: string;
  phone: string;
  email: string;
  services: string[];
  budget: string;
  notes: string;
  source: string;
};

export const LEAD_STATUSES = ["new", "contacted", "qualified", "won", "lost", "spam"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];
