"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, ArrowRight, Check, CheckCircle2, FileBadge2, FileCheck,
  FileClock, FilePlus2, FileQuestion, FileText, FileUp, FileX2,
  Landmark, Loader2, PenLine, ShieldCheck, X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { DOC_CHECKLISTS, type DocSlotDef } from "@/lib/application-types";

export type AppType = "INSURANCE" | "BENEFICIARY_CLAIM" | "ESTATE_CLAIM";

type QuoteInfo = {
  id: string;
  reference: string;
  product: { name: string; category: { name: string } };
  annualPremium: string;
  monthlyPremium: string;
};

export type UploadedDoc = { id: string; fileName: string; kind: string; url: string; status: DocStatus };
type DocStatus = "IN_REVIEW" | "VERIFIED" | "NOT_VERIFIED";

export type ApplyResume = { id: string; step?: number; form: Record<string, string>; docs: UploadedDoc[] };

type FieldDef = {
  key: string;
  label: string;
  required?: boolean;
  type?: "text" | "date" | "tel" | "email" | "number" | "select" | "textarea" | "signature";
  options?: { value: string; label: string }[];
  full?: boolean;
  placeholder?: string;
  hint?: string;
  showIf?: { key: string; equals: string };
  // Optional format check — return an error message or null when valid.
  validate?: (value: string, form: Record<string, string>) => string | null;
};

type DocSlot = DocSlotDef;

type TypeConfig = {
  label: string;
  introTitle: string;
  introText: string;
  fieldSteps: { title: string; description: string; fields: FieldDef[] }[];
  docs: DocSlot[];
  docsRequired: boolean;
};

const inputCls =
  "w-full rounded-md border border-neutral-300 bg-white px-3 py-2.5 text-sm outline-none transition-colors focus:border-brand";
const labelCls = "mb-1.5 block text-xs font-medium text-foreground";

const claimantTypeOptions = [
  { value: "individual", label: "Individual" },
  { value: "trust", label: "Trust" },
  { value: "estate", label: "Estate" },
  { value: "representative", label: "Legal representative" },
];

const relationshipOptions = [
  { value: "spouse", label: "Spouse" },
  { value: "child", label: "Child" },
  { value: "parent", label: "Parent" },
  { value: "sibling", label: "Sibling" },
  { value: "partner", label: "Registered partner" },
  { value: "estate", label: "The estate" },
  { value: "trust", label: "A trust" },
  { value: "other", label: "Other" },
];

// ISO 3166-1 alpha-2 codes → flag emoji + English country name for select fields.
const countryCodes =
  "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW".split(" ");
const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
const countryFlag = (cc: string) =>
  String.fromCodePoint(...[...cc].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
const countryOptions = [
  { value: "", label: "Select a country" },
  ...countryCodes.map((cc) => {
    const name = regionNames.of(cc) ?? cc;
    return { value: name, label: `${countryFlag(cc)} ${name}` };
  }),
];

const TYPE_CONFIGS: Record<AppType, TypeConfig> = {
  INSURANCE: {
    label: "Insurance application",
    introTitle: "Your coverage",
    introText: "Confirm the quote you're applying for.",
    fieldSteps: [
      {
        title: "Personal details",
        description: "Applicant information — all fields marked * are required.",
        fields: [
          { key: "firstName", label: "First name", required: true },
          { key: "lastName", label: "Last name", required: true },
          { key: "dateOfBirth", label: "Date of birth", required: true, type: "date" },
          { key: "phone", label: "Phone", type: "tel", placeholder: "+41 …" },
          { key: "email", label: "Email", type: "email", full: true },
          { key: "street", label: "Street & no.", required: true, full: true },
          { key: "zip", label: "ZIP", required: true, placeholder: "8000" },
          { key: "city", label: "City", required: true },
          { key: "nationality", label: "Nationality", type: "select", options: countryOptions },
          {
            key: "maritalStatus", label: "Marital status", type: "select",
            options: [
              { value: "single", label: "Single" },
              { value: "married", label: "Married" },
              { value: "partnership", label: "Registered partnership" },
              { value: "divorced", label: "Divorced" },
              { value: "widowed", label: "Widowed" },
            ],
          },
        ],
      },
      {
        title: "Insurance details",
        description: "Coverage start, insured values and previous insurance.",
        fields: [
          { key: "startDate", label: "Coverage start date", required: true, type: "date" },
          { key: "insuredPersons", label: "Persons to insure", type: "number", placeholder: "1" },
          { key: "insuredValue", label: "Insured value (CHF)", type: "number", placeholder: "e.g. 100000" },
          {
            key: "billingFrequency", label: "Billing frequency", type: "select",
            options: [
              { value: "ANNUAL", label: "Annually" },
              { value: "SEMI_ANNUAL", label: "Semi-annually" },
              { value: "QUARTERLY", label: "Quarterly" },
              { value: "MONTHLY", label: "Monthly" },
            ],
          },
          { key: "previousInsurer", label: "Previous insurer" },
          { key: "previousPolicyNumber", label: "Previous policy no." },
          {
            key: "priorClaims", label: "Claims in the last 5 years?", type: "select",
            options: [
              { value: "no", label: "No" },
              { value: "yes", label: "Yes" },
            ],
          },
          { key: "priorClaimsDetails", label: "Claim details", showIf: { key: "priorClaims", equals: "yes" } },
          { key: "accountNumber", label: "Account number for refunds" },
          { key: "routingNumber", label: "Routing number", placeholder: "9 digits" },
          { key: "notes", label: "Notes for the reviewer", type: "textarea", full: true },
        ],
      },
    ],
    docs: DOC_CHECKLISTS.INSURANCE,
    docsRequired: false,
  },
  BENEFICIARY_CLAIM: {
    label: "Beneficiary claim",
    introTitle: "Life insurance beneficiary claim",
    introText:
      "Claim the benefit of a life insurance policy as the named beneficiary. You'll need the insured person's details, the policy number and the supporting documents listed below.",
    fieldSteps: [
      {
        title: "Insured & policy",
        description: "Details about the insured person and the policy being claimed.",
        fields: [
          { key: "policyNumber", label: "Policy number", required: true, placeholder: "e.g. 123456789" },
          { key: "insuredFirstName", label: "Insured's first name", required: true },
          { key: "insuredMiddleName", label: "Insured's middle name (if available)" },
          { key: "insuredLastName", label: "Insured's last name", required: true },
          { key: "insuredDob", label: "Insured's date of birth", required: true, type: "date" },
          { key: "dateOfDeath", label: "Date of death", type: "date" },
          { key: "stateOfResidence", label: "State / canton of residence", required: true, full: true },
        ],
      },
      {
        title: "Beneficiary details",
        description: "Who receives the benefit and who is filing this claim.",
        fields: [
          { key: "beneficiaryFirstName", label: "Beneficiary's first name", required: true },
          { key: "beneficiaryMiddleName", label: "Beneficiary's middle name (if available)" },
          { key: "beneficiaryLastName", label: "Beneficiary's last name", required: true },
          { key: "beneficiaryDob", label: "Date of birth", required: true, type: "date" },
          { key: "beneficiaryNationality", label: "Nationality", required: true, type: "select", options: countryOptions },
          {
            key: "beneficiaryMaritalStatus", label: "Marital status", type: "select",
            options: [
              { value: "single", label: "Single" },
              { value: "married", label: "Married" },
              { value: "partnership", label: "Registered partnership" },
              { value: "divorced", label: "Divorced" },
              { value: "widowed", label: "Widowed" },
            ],
          },
          { key: "beneficiaryOccupation", label: "Occupation" },
          { key: "relationshipToInsured", label: "Relationship to insured", required: true, type: "select", options: relationshipOptions },
          { key: "claimantType", label: "Claimant type", required: true, type: "select", options: claimantTypeOptions },
          { key: "representativeName", label: "Representative's full name", required: true, full: true, showIf: { key: "claimantType", equals: "representative" } },
        ],
      },
      {
        title: "Identity & tax declaration",
        description: "Identity document details and the tax declarations required for payout.",
        fields: [
          {
            key: "beneficiaryIdType", label: "ID document type", required: true, type: "select",
            options: [
              { value: "id_card", label: "ID card" },
              { value: "passport", label: "Passport" },
              { value: "residence_permit", label: "Residence permit" },
            ],
          },
          {
            key: "beneficiaryIdNumber", label: "ID / passport number", required: true,
            hint: "US passports are exactly 9 digits.",
            validate: (v, f) =>
              f.beneficiaryIdType === "passport"
                ? /^[0-9]{9}$/.test(v)
                  ? null
                  : "Passport numbers must be 9 digits"
                : /^[A-Za-z0-9]{5,15}$/.test(v)
                  ? null
                  : "ID number must be 5–15 letters/digits",
          },
          { key: "beneficiaryIdExpiry", label: "Expiry date", required: true, type: "date" },
          { key: "ssnOrTin", label: "SSN / TIN", hint: "Only if your insurer requests tax identification." },
          { key: "taxResidenceCountry", label: "Country of tax residence", required: true, type: "select", options: countryOptions },
          {
            key: "usPerson", label: "US person? (FATCA)", required: true, type: "select",
            options: [
              { value: "no", label: "No" },
              { value: "yes", label: "Yes" },
            ],
            hint: "US citizen, green-card holder or US tax resident.",
          },
          {
            key: "pepStatus", label: "Politically exposed person?", required: true, type: "select",
            options: [
              { value: "no", label: "No" },
              { value: "yes", label: "Yes" },
            ],
            hint: "You or a close relative holding a prominent public office.",
          },
        ],
      },
      {
        title: "Contact details",
        description: "Where the claimant can be reached — must match your proof of address.",
        fields: [
          { key: "claimantStreet", label: "Street & no.", required: true, full: true },
          { key: "claimantZip", label: "ZIP", required: true },
          { key: "claimantCity", label: "City", required: true },
          { key: "claimantCountry", label: "Country of residence", required: true, type: "select", options: countryOptions },
          { key: "claimantPhone", label: "Phone", required: true, type: "tel" },
          { key: "claimantEmail", label: "Email", required: true, type: "email" },
        ],
      },
      {
        title: "Payment & signature",
        description: "How the benefit should be paid, plus your certification.",
        fields: [
          {
            key: "paymentPreference", label: "Payment preference", required: true, type: "select",
            options: [
              { value: "bank_account", label: "Bank account" },
              { value: "mobile_transfer", label: "Mobile transfer" },
              { value: "ach", label: "ACH transfer" },
              { value: "cheque", label: "Cheque" },
            ],
          },
          {
            key: "accountNumber", label: "Account number / routing number", required: true,
            placeholder: "e.g. 123456789 / 021000021",
          },
          { key: "signatureName", label: "Signature — type your full legal name", required: true, type: "signature", full: true },
          { key: "signatureDate", label: "Date of signature", required: true, type: "date" },
          { key: "notes", label: "Additional notes", type: "textarea", full: true },
        ],
      },
    ],
    docs: DOC_CHECKLISTS.BENEFICIARY_CLAIM,
    docsRequired: true,
  },
  ESTATE_CLAIM: {
    label: "Estate / inheritance claim",
    introTitle: "Estate / inheritance claim",
    introText:
      "Claim or administer estate assets. You'll need the deceased person's details, information about the estate and the executor, plus the supporting documents listed below.",
    fieldSteps: [
      {
        title: "Deceased information",
        description: "Details about the person whose estate is being claimed.",
        fields: [
          { key: "deceasedFullName", label: "Deceased person's legal name", required: true },
          { key: "deceasedDob", label: "Date of birth", required: true, type: "date" },
          { key: "dateOfDeath", label: "Date of death", type: "date" },
          { key: "stateCountyOfDeath", label: "State & county of death / residence", required: true },
          { key: "lastKnownAddress", label: "Last known address", required: true, full: true },
        ],
      },
      {
        title: "Estate & executor",
        description: "Whether a Will exists, probate status and who is filing.",
        fields: [
          {
            key: "hasWill", label: "Did the person leave a Will?", required: true, type: "select",
            options: [
              { value: "yes", label: "Yes" },
              { value: "no", label: "No" },
              { value: "unknown", label: "Unknown" },
            ],
          },
          {
            key: "probateOpened", label: "Probate opened?", required: true, type: "select",
            options: [
              { value: "yes", label: "Yes" },
              { value: "no", label: "No" },
            ],
          },
          { key: "estateCaseNumber", label: "Estate case number", showIf: { key: "probateOpened", equals: "yes" }, required: true },
          { key: "executorFullName", label: "Executor / administrator full name" },
          { key: "executorContact", label: "Executor contact (phone / email)", full: true },
          { key: "applicantFullName", label: "Your full name", required: true },
          { key: "relationshipToDeceased", label: "Your relationship to the deceased", required: true, type: "select", options: relationshipOptions },
          {
            key: "claimantLegalCapacity", label: "Your legal capacity", required: true, type: "select",
            options: [
              { value: "heir", label: "Heir" },
              { value: "executor", label: "Executor (under a Will)" },
              { value: "administrator", label: "Administrator" },
              { value: "beneficiary", label: "Beneficiary under a Will" },
              { value: "representative", label: "Legal representative" },
            ],
          },
          { key: "applicantPhone", label: "Your phone", required: true, type: "tel" },
          { key: "applicantEmail", label: "Your email", required: true, type: "email" },
        ],
      },
      {
        title: "Heirs & assets",
        description: "What is being claimed and who else is entitled.",
        fields: [
          {
            key: "assetType", label: "Asset type", required: true, type: "select",
            options: [
              { value: "life_insurance", label: "Life insurance policy" },
              { value: "bank_account", label: "Bank account" },
              { value: "real_estate", label: "Real estate" },
              { value: "securities", label: "Securities / investments" },
              { value: "vehicle", label: "Vehicle" },
              { value: "other", label: "Other" },
            ],
          },
          { key: "estimatedValue", label: "Estimated value (CHF)", type: "number", placeholder: "e.g. 50000" },
          { key: "institutionHoldingAsset", label: "Institution holding the asset", full: true },
          { key: "heirInfo", label: "Beneficiary / heir information", type: "textarea", full: true, hint: "Names and relationships of all known heirs or beneficiaries." },
          { key: "taxId", label: "Tax identification info (if required)" },
          { key: "signatureName", label: "Signature — type your full legal name", required: true, type: "signature", full: true },
          { key: "signatureDate", label: "Date of signature", required: true, type: "date" },
        ],
      },
    ],
    docs: DOC_CHECKLISTS.ESTATE_CLAIM,
    docsRequired: true,
  },
};

const TYPE_ICONS: Record<AppType, typeof ShieldCheck> = {
  INSURANCE: ShieldCheck,
  BENEFICIARY_CLAIM: FileText,
  ESTATE_CLAIM: Landmark,
};

const STATUS_OPTS: { value: DocStatus; label: string; icon: typeof FileClock; badge: string; pill: string }[] = [
  { value: "IN_REVIEW", label: "In review", icon: FileClock, badge: "bg-amber-50 text-amber-700", pill: "border-amber-300 bg-amber-50 text-amber-700" },
  { value: "VERIFIED", label: "Verified", icon: FileCheck, badge: "bg-green-50 text-green-700", pill: "border-green-300 bg-green-50 text-green-700" },
  { value: "NOT_VERIFIED", label: "Not verified", icon: FileX2, badge: "bg-red-50 text-red-700", pill: "border-red-300 bg-red-50 text-red-700" },
];

const DOC_RING_C = 2 * Math.PI * 26;

export function ApplyWizard({ quoteId, appType, resume }: { quoteId?: string; appType: AppType; resume?: ApplyResume }) {
  const router = useRouter();
  const config = TYPE_CONFIGS[appType];
  const TypeIcon = TYPE_ICONS[appType];

  const [step, setStep] = useState(resume?.step ?? 0);
  const [busy, setBusy] = useState(false);
  const [quote, setQuote] = useState<QuoteInfo | null>(null);
  const [applicationId, setApplicationId] = useState<string | null>(resume?.id ?? null);
  const [docs, setDocs] = useState<UploadedDoc[]>(resume?.docs ?? []);
  const [uploadingKind, setUploadingKind] = useState<string | null>(null);
  const [certified, setCertified] = useState(false);
  const fileInputs = useRef<Record<string, HTMLInputElement | null>>({});

  const [form, setForm] = useState<Record<string, string>>({
    insuredPersons: "1",
    billingFrequency: "ANNUAL",
    priorClaims: "no",
    maritalStatus: "single",
    claimantType: "individual",
    relationshipToInsured: "spouse",
    relationshipToDeceased: "spouse",
    claimantLegalCapacity: "heir",
    hasWill: "yes",
    probateOpened: "no",
    assetType: "life_insurance",
    paymentPreference: "bank_account",
    beneficiaryIdType: "id_card",
    usPerson: "no",
    pepStatus: "no",
    signatureDate: new Date().toISOString().slice(0, 10),
    // Resumed drafts restore every previously saved field value.
    ...(resume?.form ?? {}),
  });

  const steps = useMemo(() => {
    const labels = [appType === "INSURANCE" ? "Coverage" : "Overview"];
    for (const s of config.fieldSteps) labels.push(s.title.split(" ")[0]);
    labels.push("Documents", "Review");
    return labels;
  }, [appType, config.fieldSteps]);

  const docsStepIndex = 1 + config.fieldSteps.length;
  const reviewStepIndex = docsStepIndex + 1;

  // Load quote summary for insurance applications.
  useEffect(() => {
    if (!quoteId) return;
    fetch(`/api/v1/quotes/${quoteId}`)
      .then((r) => r.json())
      .then((j) => {
        if (j.success) {
          setQuote(j.data);
          if (j.data.billingFrequency) {
            setForm((f) => ({ ...f, billingFrequency: j.data.billingFrequency }));
          }
        }
      })
      .catch(() => {});
  }, [quoteId]);

  // Prefill personal/contact fields from the session.
  useEffect(() => {
    fetch("/api/v1/auth/me")
      .then((r) => r.json())
      .then((j) => {
        if (!j.success) return;
        const u = j.data;
        const fullName = `${u.firstName ?? ""} ${u.lastName ?? ""}`.trim();
        const dob = u.dateOfBirth ? new Date(u.dateOfBirth).toISOString().slice(0, 10) : "";
        setForm((f) => ({
          ...f,
          firstName: f.firstName || u.firstName || "",
          lastName: f.lastName || u.lastName || "",
          dateOfBirth: f.dateOfBirth || dob,
          email: f.email || u.email || "",
          phone: f.phone || u.phone || "",
          street: f.street || u.addressLine1 || "",
          zip: f.zip || u.postalCode || "",
          city: f.city || u.city || "",
          applicantFullName: f.applicantFullName || fullName,
          applicantEmail: f.applicantEmail || u.email || "",
          applicantPhone: f.applicantPhone || u.phone || "",
          beneficiaryFirstName: f.beneficiaryFirstName || u.firstName || "",
          beneficiaryLastName: f.beneficiaryLastName || u.lastName || "",
          beneficiaryDob: f.beneficiaryDob || dob,
          beneficiaryNationality: f.beneficiaryNationality || u.nationality || "",
          beneficiaryMaritalStatus: f.beneficiaryMaritalStatus || u.maritalStatus || "",
          beneficiaryOccupation: f.beneficiaryOccupation || u.occupation || "",
          taxResidenceCountry: f.taxResidenceCountry || u.country || "Switzerland",
          claimantStreet: f.claimantStreet || u.addressLine1 || "",
          claimantZip: f.claimantZip || u.postalCode || "",
          claimantCity: f.claimantCity || u.city || "",
          claimantCountry: f.claimantCountry || u.country || "Switzerland",
          claimantEmail: f.claimantEmail || u.email || "",
          claimantPhone: f.claimantPhone || u.phone || "",
          signatureName: f.signatureName || fullName,
        }));
      })
      .catch(() => {});
  }, []);

  const setF = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  function visibleFields(s: (typeof config.fieldSteps)[number]) {
    return s.fields.filter((f) => !f.showIf || form[f.showIf.key] === f.showIf.equals);
  }

  // Returns the first failing field's error message, or null when the step is valid.
  function stepError(stepIndex: number): string | null {
    if (stepIndex === 0) return appType === "INSURANCE" && !quote ? "Please load a quote first" : null;
    const fieldStep = config.fieldSteps[stepIndex - 1];
    if (!fieldStep) return null;
    for (const f of visibleFields(fieldStep)) {
      const v = (form[f.key] ?? "").trim();
      if (f.required && v === "") return `Please complete: ${f.label}`;
      if (v !== "" && f.validate) {
        const msg = f.validate(v, form);
        if (msg) return msg;
      }
    }
    return null;
  }

  const missingRequiredDocs = config.docs.filter(
    (d) => d.required && !docs.some((u) => u.kind === d.kind)
  );

  const uploadedSlotCount = config.docs.filter((s) => docs.some((d) => d.kind === s.kind)).length;
  const pct = config.docs.length ? Math.round((uploadedSlotCount / config.docs.length) * 100) : 0;

  async function ensureApplication(): Promise<string | null> {
    if (applicationId) return applicationId;
    const body = quoteId ? { quoteId } : { type: appType };
    const res = await fetch("/api/v1/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = await res.json();
    if (res.status === 401) {
      toast.error("Sign in to continue your application");
      router.push("/login");
      return null;
    }
    if (!res.ok || !json.success) {
      toast.error(json.message ?? "Could not start application");
      return null;
    }
    setApplicationId(json.data.id);
    return json.data.id;
  }

  async function patchApplication(patch: Record<string, unknown>) {
    if (!applicationId) return false;
    const res = await fetch(`/api/v1/applications/${applicationId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      toast.error(json.message ?? "Could not save your data");
      return false;
    }
    return true;
  }

  async function next() {
    setBusy(true);
    try {
      if (step === 0) {
        const appId = await ensureApplication();
        if (!appId) return;
        await patchApplication({ lastStep: 1 });
      } else if (step < docsStepIndex) {
        const fieldErr = stepError(step);
        if (fieldErr) {
          toast.error(fieldErr);
          return;
        }
        // Split name inputs are concatenated and sent as the single full-name fields.
        const insuredFullName = [form.insuredFirstName, form.insuredMiddleName, form.insuredLastName]
          .filter((s) => (s ?? "").trim() !== "")
          .join(" ");
        const beneficiaryFullName = [form.beneficiaryFirstName, form.beneficiaryMiddleName, form.beneficiaryLastName]
          .filter((s) => (s ?? "").trim() !== "")
          .join(" ");
        const formPayload = {
          ...form,
          ...(insuredFullName ? { insuredFullName } : {}),
          ...(beneficiaryFullName ? { beneficiaryFullName } : {}),
        };
        if (!(await patchApplication({ form: formPayload, lastStep: step + 1 }))) return;
      } else if (step === docsStepIndex) {
        if (config.docsRequired && missingRequiredDocs.length > 0) {
          toast.error(`Required: ${missingRequiredDocs.map((d) => d.label).join(", ")}`);
          return;
        }
        if (!(await patchApplication({ documentsComplete: true, lastStep: step + 1 }))) return;
      }
      setStep((s) => s + 1);
    } finally {
      setBusy(false);
    }
  }

  async function uploadFiles(kind: string, files: FileList | null, multi = false) {
    if (!files?.length) return;
    const appId = await ensureApplication();
    if (!appId) return;
    setUploadingKind(kind);
    try {
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("entityType", "APPLICATION");
        fd.append("entityId", appId);
        fd.append("kind", kind);
        const res = await fetch("/api/v1/uploads", { method: "POST", body: fd });
        const json = await res.json();
        if (!res.ok || !json.success) {
          toast.error(json.message ?? `Could not upload ${file.name}`);
          continue;
        }
        setDocs((d) => [...d.filter((x) => multi || x.kind !== kind), { id: json.data.id, fileName: file.name, kind, url: json.data.url, status: (json.data.status as DocStatus) ?? "IN_REVIEW" }]);
        toast.success(`${file.name} uploaded`);
      }
    } finally {
      setUploadingKind(null);
      const input = fileInputs.current[kind];
      if (input) input.value = "";
    }
  }

  async function removeDoc(id: string) {
    const res = await fetch(`/api/v1/uploads?id=${id}`, { method: "DELETE" });
    const json = await res.json();
    if (!res.ok || !json.success) {
      toast.error(json.message ?? "Could not remove document");
      return;
    }
    setDocs((d) => d.filter((x) => x.id !== id));
  }

  async function submit() {
    setBusy(true);
    try {
      const res = await fetch(`/api/v1/applications/${applicationId}/submit`, { method: "POST" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.message ?? "Could not submit application");
        return;
      }
      toast.success("Application submitted for review");
      router.push("/dashboard/applications");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  function fieldLabel(key: string) {
    for (const s of config.fieldSteps) {
      const f = s.fields.find((x) => x.key === key);
      if (f) return f.label;
    }
    return key;
  }

  function optionLabel(f: FieldDef, v: string) {
    return f.options?.find((o) => o.value === v)?.label ?? v;
  }

  const isClaim = appType !== "INSURANCE";
  const canSubmit = !busy && (!isClaim || certified);

  return (
    <div className="mx-auto max-w-3xl">
      {/* Stepper */}
      <ol className="flex items-center gap-2">
        {steps.map((label, i) => (
          <li key={label} className="flex flex-1 items-center gap-2">
            <span
              className={cn(
                "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                i < step ? "bg-brand text-white" : i === step ? "bg-brand/10 text-brand ring-1 ring-brand" : "bg-muted text-muted-foreground"
              )}
            >
              {i < step ? <Check className="h-3.5 w-3.5" /> : i + 1}
            </span>
            <span className={cn("hidden text-xs sm:block", i === step ? "font-medium text-foreground" : "text-muted-foreground")}>
              {label}
            </span>
            {i < steps.length - 1 && <span className="h-px flex-1 bg-border" />}
          </li>
        ))}
      </ol>

      <Card className="mt-6">
        <CardContent className="py-8">
          {/* Intro step */}
          {step === 0 && (
            <div>
              {appType === "INSURANCE" ? (
                <>
                  <h2 className="text-xl font-semibold">{config.introTitle}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{config.introText}</p>
                  {quote ? (
                    <div className="mt-6 rounded-lg border p-5">
                      <div>
                        <p className="font-semibold">{quote.product.name}</p>
                        <p className="text-sm text-muted-foreground">{quote.product.category.name} · {quote.reference}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin" /> Loading quote…
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="flex items-start gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
                      <TypeIcon className="h-6 w-6" />
                    </span>
                    <div>
                      <h2 className="text-xl font-semibold">{config.introTitle}</h2>
                      <p className="mt-1 text-sm text-muted-foreground">{config.introText}</p>
                    </div>
                  </div>
                  <div className="mt-6 rounded-lg border bg-muted/30 p-5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Have these ready</p>
                    <ul className="mt-3 space-y-2 text-sm">
                      {config.docs.map((d) => (
                        <li key={d.kind} className="flex items-start gap-2">
                          <CheckCircle2 className={cn("mt-0.5 h-4 w-4 shrink-0", d.required ? "text-brand" : "text-muted-foreground")} />
                          <span>
                            {d.label}
                            {d.required && <span className="ml-1 text-xs font-medium text-brand">required</span>}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Field steps */}
          {config.fieldSteps.map((s, si) =>
            step === si + 1 ? (
              <div key={s.title}>
                <h2 className="text-xl font-semibold">{s.title}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{s.description}</p>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {visibleFields(s).map((f) => (
                    <div key={f.key} className={cn(f.full && "sm:col-span-2")}>
                      <label className={labelCls}>{f.label}{f.required ? " *" : ""}</label>
                      {f.type === "select" ? (
                        <select className={inputCls} value={form[f.key] ?? ""} onChange={setF(f.key)}>
                          {!f.required && <option value="">—</option>}
                          {f.options?.map((o) => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                          ))}
                        </select>
                      ) : f.type === "textarea" ? (
                        <textarea rows={3} className={inputCls} value={form[f.key] ?? ""} onChange={setF(f.key)} placeholder={f.placeholder} />
                      ) : f.type === "signature" ? (
                        <div className="relative">
                          <PenLine className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                          <input
                            className={cn(inputCls, "pr-9 italic")}
                            value={form[f.key] ?? ""}
                            onChange={setF(f.key)}
                            placeholder="Type your full legal name"
                          />
                        </div>
                      ) : (
                        <input
                          type={f.type ?? "text"}
                          className={inputCls}
                          value={form[f.key] ?? ""}
                          onChange={setF(f.key)}
                          placeholder={f.placeholder}
                        />
                      )}
                      {f.hint && <p className="mt-1 text-xs text-muted-foreground">{f.hint}</p>}
                    </div>
                  ))}
                </div>
                {isClaim && si === config.fieldSteps.length - 1 && (
                  <label className="mt-6 flex cursor-pointer items-start gap-3 rounded-lg border border-brand/30 bg-brand/5 p-4 text-sm">
                    <input
                      type="checkbox"
                      checked={certified}
                      onChange={(e) => setCertified(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-brand"
                    />
                    <span>
                      <span className="font-medium">Certification:</span> I certify that the information provided is true and complete to the best of my knowledge, and that I am authorized to file this claim.
                    </span>
                  </label>
                )}
              </div>
            ) : null
          )}

          {/* Documents step */}
          {step === docsStepIndex && (
            <div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold">Documents</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {config.docsRequired
                      ? "Upload each required document (PDF or image, max 10 MB). Items marked required must be attached before continuing."
                      : "Upload supporting documents (PDF or image, max 10 MB each). Optional but recommended."}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-center">
                  <div className="relative h-16 w-16">
                    <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90">
                      <circle cx="32" cy="32" r="26" fill="none" strokeWidth="6" className="stroke-muted" />
                      <circle
                        cx="32" cy="32" r="26" fill="none" strokeWidth="6" strokeLinecap="round"
                        className={cn("transition-all duration-700 ease-out", pct === 100 ? "stroke-green-600" : "stroke-brand")}
                        strokeDasharray={DOC_RING_C}
                        strokeDashoffset={DOC_RING_C * (1 - pct / 100)}
                      />
                    </svg>
                    <span className={cn("absolute inset-0 flex items-center justify-center text-sm font-bold tabular-nums transition-colors duration-500", pct === 100 && "text-green-600")}>
                      {pct}%
                    </span>
                  </div>
                  <span className="mt-1 text-[11px] font-medium text-muted-foreground">checklist complete</span>
                </div>
              </div>
              <ul className="mt-6 space-y-3">
                {config.docs.map((slot, i) => {
                  const uploaded = docs.filter((d) => d.kind === slot.kind);
                  const uploading = uploadingKind === slot.kind;
                  return (
                    <li
                      key={slot.kind}
                      className={cn(
                        "doc-item rounded-xl border p-4 transition-all duration-300",
                        uploaded.length > 0 ? "border-green-200 bg-green-50/40 shadow-sm" : "border-neutral-200 bg-white"
                      )}
                      style={{ animationDelay: `${i * 55}ms` }}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-start gap-3">
                          <span className={cn(
                            "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors duration-300",
                            uploaded.length > 0 ? "bg-green-100 text-green-700" : slot.required ? "bg-brand/10 text-brand" : "bg-neutral-100 text-muted-foreground"
                          )}>
                            {uploading ? (
                              <Loader2 className="h-4.5 w-4.5 animate-spin" />
                            ) : uploaded.length > 0 ? (
                              <FileBadge2 className="h-4.5 w-4.5" />
                            ) : slot.required ? (
                              <FileQuestion className="h-4.5 w-4.5" />
                            ) : (
                              <FilePlus2 className="h-4.5 w-4.5" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-medium">
                              {slot.label}
                              {slot.required && <Badge className="ml-2 border-0 bg-brand/10 text-brand">required</Badge>}
                            </p>
                            {uploaded.map((d) => {
                              const meta = STATUS_OPTS.find((o) => o.value === d.status)!;
                              return (
                                <div key={d.id} className="doc-item mt-2.5 rounded-lg bg-white/80 p-2.5 shadow-xs ring-1 ring-neutral-100">
                                  <div className="flex items-center justify-between gap-2">
                                    <p className="flex min-w-0 items-center gap-2 text-xs font-medium text-foreground">
                                      <FileText className="h-3.5 w-3.5 shrink-0 text-brand" />
                                      <span className="truncate">{d.fileName}</span>
                                    </p>
                                    <div className="flex shrink-0 items-center gap-2">
                                      <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold transition-all duration-300", meta.badge)}>
                                        <meta.icon className="h-3 w-3" />
                                        {meta.label}
                                      </span>
                                      <button type="button" onClick={() => removeDoc(d.id)} className="text-muted-foreground transition-colors hover:text-destructive" aria-label="Remove">
                                        <X className="h-3.5 w-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant={uploaded.length > 0 ? "outline" : "default"}
                          size="sm"
                          disabled={uploading}
                          onClick={() => fileInputs.current[slot.kind]?.click()}
                          className={cn("shrink-0 transition-all duration-200", uploaded.length === 0 && "bg-brand hover:bg-brand/90")}
                        >
                          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileUp className="mr-1 h-4 w-4" />}
                          {uploaded.length > 0 ? "Add another" : "Upload"}
                        </Button>
                        <input
                          ref={(el) => { fileInputs.current[slot.kind] = el; }}
                          type="file"
                          multiple={slot.multi}
                          accept=".pdf,image/*"
                          className="hidden"
                          onChange={(e) => uploadFiles(slot.kind, e.target.files, !!slot.multi)}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {/* Review step */}
          {step === reviewStepIndex && (
            <div>
              <h2 className="text-xl font-semibold">Review & submit</h2>
              <p className="mt-1 text-sm text-muted-foreground">Check your details before sending the application for review.</p>
              <dl className="mt-6 space-y-4 text-sm">
                <div className="rounded-lg border p-4">
                  <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Application type</dt>
                  <dd className="mt-1 font-medium">{config.label}</dd>
                  {quote && (
                    <dd className="text-muted-foreground">
                      {quote.product.name} · {quote.reference}
                    </dd>
                  )}
                </div>
                {config.fieldSteps.map((s) => (
                  <div key={s.title} className="rounded-lg border p-4">
                    <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{s.title}</dt>
                    <dd className="mt-2 grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
                      {visibleFields(s)
                        .filter((f) => (form[f.key] ?? "") !== "")
                        .map((f) => (
                          <div key={f.key} className={cn(f.full && "sm:col-span-2")}>
                            <span className="text-muted-foreground">{f.label.replace(" *", "")}: </span>
                            <span className="font-medium">{f.type === "select" ? optionLabel(f, form[f.key]) : form[f.key]}</span>
                          </div>
                        ))}
                    </dd>
                  </div>
                ))}
                <div className="rounded-lg border p-4">
                  <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Documents ({docs.length})</dt>
                  <dd className="mt-1 text-muted-foreground">
                    {docs.length
                      ? docs.map((d) => `${config.docs.find((s) => s.kind === d.kind)?.label ?? d.kind} — ${d.fileName}`).join("; ")
                      : "No documents uploaded"}
                  </dd>
                </div>
              </dl>
              {isClaim && !certified && (
                <p className="mt-4 rounded-md bg-amber-50 px-3 py-2 text-xs font-medium text-amber-700">
                  Please go back and tick the certification checkbox to submit.
                </p>
              )}
              <p className="mt-4 text-xs text-muted-foreground">
                By submitting you confirm that the information provided is accurate.
              </p>
            </div>
          )}

          {/* Nav */}
          <div className="mt-8 flex items-center justify-between border-t pt-6">
            <Button variant="ghost" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0 || busy}>
              <ArrowLeft className="mr-1 h-4 w-4" /> Back
            </Button>
            {step < reviewStepIndex ? (
              <Button className="bg-brand hover:bg-brand/90" onClick={next} disabled={busy || (step === 0 && appType === "INSURANCE" && !quote)}>
                {busy ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : null}
                Continue <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            ) : (
              <Button className="bg-brand hover:bg-brand/90" onClick={submit} disabled={!canSubmit}>
                {busy ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Check className="mr-1 h-4 w-4" />}
                Submit {isClaim ? "claim" : "application"}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
