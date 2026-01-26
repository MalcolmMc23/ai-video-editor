type DeveloperMetadata = Record<string, unknown> | null | undefined;

type DeveloperEmailAddress = {
  id?: string | null;
  emailAddress?: string | null;
};

type DeveloperUser = {
  primaryEmailAddressId?: string | null;
  emailAddresses?: DeveloperEmailAddress[] | null;
  publicMetadata?: DeveloperMetadata;
  privateMetadata?: DeveloperMetadata;
  unsafeMetadata?: DeveloperMetadata;
};

const normalizeValue = (value: string) => value.trim().toLowerCase();

const parseList = (value?: string | null): string[] => {
  if (!value) {
    return [];
  }
  return value
    .split(",")
    .map(normalizeValue)
    .filter(Boolean);
};

const developerEmails = parseList(
  process.env.DEVELOPER_EMAILS ?? process.env.NEXT_PUBLIC_DEVELOPER_EMAILS
);

const developerDomains = parseList(
  process.env.DEVELOPER_EMAIL_DOMAINS ??
    process.env.NEXT_PUBLIC_DEVELOPER_EMAIL_DOMAINS
);

const hasDeveloperRole = (metadata: DeveloperMetadata): boolean => {
  if (!metadata) {
    return false;
  }

  const role = metadata["role"];
  if (typeof role === "string" && normalizeValue(role) === "developer") {
    return true;
  }

  const isDeveloper = metadata["isDeveloper"];
  if (typeof isDeveloper === "boolean") {
    return isDeveloper;
  }

  const roles = metadata["roles"];
  if (Array.isArray(roles)) {
    return roles.some(
      (entry) => typeof entry === "string" && normalizeValue(entry) === "developer"
    );
  }

  return false;
};

const getPrimaryEmail = (user: DeveloperUser | null | undefined): string | null => {
  if (!user?.emailAddresses?.length) {
    return null;
  }

  const primaryId = user.primaryEmailAddressId ?? null;
  const primaryEmail = user.emailAddresses.find((address) => address.id === primaryId);
  return primaryEmail?.emailAddress ?? user.emailAddresses[0]?.emailAddress ?? null;
};

const isDeveloperEmail = (email?: string | null): boolean => {
  if (!email) {
    return false;
  }

  const normalizedEmail = normalizeValue(email);
  if (developerEmails.includes(normalizedEmail)) {
    return true;
  }

  if (developerDomains.length > 0) {
    const domain = normalizedEmail.split("@")[1] ?? "";
    return developerDomains.includes(domain);
  }

  return false;
};

export const isDeveloperUser = (user: DeveloperUser | null | undefined): boolean => {
  if (!user) {
    return false;
  }

  if (
    hasDeveloperRole(user.publicMetadata) ||
    hasDeveloperRole(user.privateMetadata) ||
    hasDeveloperRole(user.unsafeMetadata)
  ) {
    return true;
  }

  return isDeveloperEmail(getPrimaryEmail(user));
};
