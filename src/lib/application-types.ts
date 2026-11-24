// Shared application-type + document checklist definitions.
// Used by the apply wizard (client) and dashboard pages (server).

export type AppType = "INSURANCE" | "BENEFICIARY_CLAIM" | "ESTATE_CLAIM";

export type DocSlotDef = { kind: string; label: string; required?: boolean; multi?: boolean };

export const APP_TYPE_LABELS: Record<AppType, string> = {
  INSURANCE: "Insurance application",
  BENEFICIARY_CLAIM: "Beneficiary claim",
  ESTATE_CLAIM: "Estate / inheritance claim",
};

export const DOC_CHECKLISTS: Record<AppType, DocSlotDef[]> = {
  INSURANCE: [
    { kind: "id-front", label: "ID card — front" },
    { kind: "id-back", label: "ID card — back" },
    { kind: "birth-certificate", label: "Birth certificate" },
    { kind: "passport-photo", label: "Passport photograph" },
    { kind: "property-documents", label: "Property documents", multi: true },
    { kind: "licence", label: "Driving licence" },
    { kind: "previous-policy", label: "Previous insurance policy" },
    { kind: "other", label: "Other supporting document", multi: true },
  ],
  BENEFICIARY_CLAIM: [
    { kind: "id-front", label: "ID card — front", required: true },
    { kind: "id-back", label: "ID card — back", required: true },
    { kind: "passport", label: "Passport (bio page)", required: true },
    { kind: "passport-photo", label: "Passport photograph", required: true },
    { kind: "proof-of-address", label: "Proof of address (e.g. residence confirmation, utility bill)", required: true },
    { kind: "death-certificate", label: "Certified death certificate", required: true },
    { kind: "proof-of-relationship", label: "Proof of relationship (e.g. marriage / birth certificate, beneficiary designation)", required: true },
    { kind: "birth-certificate", label: "Birth certificate" },
    { kind: "claimant-statement", label: "Completed beneficiary / claimant statement", required: true },
    { kind: "policy-document", label: "Policy document (if available)" },
    { kind: "property-documents", label: "Property documents", multi: true },
    { kind: "medical-evidence", label: "Additional medical / accident evidence (if requested)" },
    { kind: "estate-papers", label: "Estate appointment papers (if the estate is the beneficiary)" },
    { kind: "trust-documents", label: "Trust documents (if a trust is the beneficiary)" },
    { kind: "other", label: "Other document", multi: true },
  ],
  ESTATE_CLAIM: [
    { kind: "id-front", label: "ID card — front", required: true },
    { kind: "id-back", label: "ID card — back", required: true },
    { kind: "passport-photo", label: "Passport photograph", required: true },
    { kind: "death-certificate", label: "Certified death certificate", required: true },
    { kind: "birth-certificate", label: "Birth certificate", required: true },
    { kind: "property-documents", label: "Property documents", multi: true },
    { kind: "will", label: "Last Will and Testament (if one exists)" },
    { kind: "letters-testamentary", label: "Letters Testamentary (executor under a Will)" },
    { kind: "letters-administration", label: "Letters of Administration" },
    { kind: "court-appointment", label: "Court appointment documents" },
    { kind: "heirship", label: "Heirship documentation" },
    { kind: "small-estate-affidavit", label: "Small Estate Affidavit" },
    { kind: "trust-documents", label: "Trust documentation" },
    { kind: "asset-records", label: "Asset ownership records" },
    { kind: "other", label: "Other document", multi: true },
  ],
};

export const DOC_KIND_LABELS: Record<string, string> = {
  ...Object.fromEntries(Object.values(DOC_CHECKLISTS).flat().map((d) => [d.kind, d.label])),
  // Legacy kinds uploaded before the rename:
  identity: "Government-issued ID / passport",
  "claimant-id": "Government-issued identification",
};

export type DocStatus = "IN_REVIEW" | "VERIFIED" | "NOT_VERIFIED";

export const DOC_STATUS_META: Record<DocStatus, { label: string; badge: string }> = {
  IN_REVIEW: { label: "In review", badge: "bg-amber-50 text-amber-700" },
  VERIFIED: { label: "Verified", badge: "bg-green-50 text-green-700" },
  NOT_VERIFIED: { label: "Not verified", badge: "bg-red-50 text-red-700" },
};

// Derive the checklist type for an application row (data.type or insurance default).
export function applicationTypeOf(data: unknown): AppType {
  const t = (data as { type?: string } | null)?.type;
  return t === "BENEFICIARY_CLAIM" || t === "ESTATE_CLAIM" ? t : "INSURANCE";
}
