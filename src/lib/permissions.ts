import { RoleName } from "@prisma/client";

// Permission catalog per PRD §6.
export const PERMISSIONS = [
  "dashboard.read",
  "customers.read", "customers.create", "customers.update", "customers.suspend", "customers.activate", "customers.assign",
  "products.read", "products.create", "products.update", "products.publish", "products.archive", "products.delete",
  "pricing.read", "pricing.create", "pricing.update", "pricing.publish",
  "quotes.read", "quotes.update", "quotes.cancel", "quotes.convert",
  "applications.read", "applications.assign", "applications.review", "applications.request_information", "applications.approve", "applications.reject",
  "policies.read", "policies.create", "policies.update", "policies.cancel", "policies.renew", "policies.change",
  "claims.read", "claims.assign", "claims.review", "claims.request_information", "claims.approve", "claims.reject", "claims.settle", "claims.close",
  "payments.read", "payments.simulate", "payments.cancel", "payments.refund",
  "communications.read", "communications.reply", "communications.assign", "communications.resolve",
  "support.read", "support.create", "support.assign", "support.reply", "support.update", "support.resolve", "support.close",
  "documents.read", "documents.upload", "documents.download", "documents.delete",
  "staff.read", "staff.create", "staff.update", "staff.disable",
  "roles.read", "roles.create", "roles.update", "roles.assign",
  "reports.read", "reports.export",
  "cms.read", "cms.create", "cms.update", "cms.publish", "cms.archive",
  "audit.read",
  "settings.read", "settings.update", "settings.security.update",
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number];

const ALL = [...PERMISSIONS];

const CUSTOMER_PERMS: PermissionKey[] = [
  "dashboard.read",
  "quotes.read", "quotes.update", "quotes.cancel",
  "applications.read",
  "policies.read",
  "claims.read",
  "payments.read", "payments.simulate",
  "communications.read", "communications.reply",
  "support.read", "support.create", "support.reply",
  "documents.read", "documents.upload", "documents.download",
  "cms.read",
];

// Customer self-service actions (create quote/application/claim) are implicit
// and enforced via ownership in services, not via permission keys.

const SUPPORT_PERMS: PermissionKey[] = [
  "dashboard.read",
  "customers.read",
  "communications.read", "communications.reply", "communications.assign", "communications.resolve",
  "support.read", "support.create", "support.assign", "support.reply", "support.update", "support.resolve", "support.close",
  "documents.read", "documents.upload", "documents.download",
  "cms.read",
];

const CLAIMS_PERMS: PermissionKey[] = [
  "dashboard.read",
  "customers.read",
  "claims.read", "claims.assign", "claims.review", "claims.request_information", "claims.approve", "claims.reject", "claims.settle", "claims.close",
  "policies.read",
  "payments.read", "payments.refund",
  "documents.read", "documents.upload", "documents.download",
  "communications.read", "communications.reply",
  "cms.read",
];

const AGENT_PERMS: PermissionKey[] = [
  "dashboard.read",
  "customers.read", "customers.update", "customers.assign",
  "quotes.read", "quotes.update", "quotes.convert",
  "applications.read", "applications.assign", "applications.review", "applications.request_information",
  "policies.read", "policies.create", "policies.update", "policies.renew", "policies.change",
  "claims.read",
  "payments.read",
  "communications.read", "communications.reply", "communications.assign",
  "support.read", "support.reply",
  "documents.read", "documents.upload", "documents.download",
  "cms.read",
];

const ADMIN_PERMS: PermissionKey[] = [
  ...AGENT_PERMS,
  "customers.create", "customers.suspend", "customers.activate",
  "products.read", "products.create", "products.update", "products.publish", "products.archive",
  "pricing.read", "pricing.create", "pricing.update", "pricing.publish",
  "applications.approve", "applications.reject",
  "policies.cancel",
  "claims.approve", "claims.reject", "claims.settle", "claims.close",
  "payments.simulate", "payments.cancel", "payments.refund",
  "communications.resolve",
  "support.create", "support.assign", "support.update", "support.resolve", "support.close",
  "documents.delete",
  "staff.read", "staff.create", "staff.update",
  "reports.read", "reports.export",
  "cms.create", "cms.update", "cms.publish", "cms.archive",
  "audit.read",
  "settings.read", "settings.update",
];

export const ROLE_PRESETS: Record<RoleName, PermissionKey[]> = {
  [RoleName.CUSTOMER]: CUSTOMER_PERMS,
  [RoleName.AGENT]: AGENT_PERMS,
  [RoleName.SUPPORT_OFFICER]: SUPPORT_PERMS,
  [RoleName.CLAIMS_OFFICER]: CLAIMS_PERMS,
  [RoleName.ADMIN]: ADMIN_PERMS,
  [RoleName.SUPER_ADMIN]: ALL,
};
