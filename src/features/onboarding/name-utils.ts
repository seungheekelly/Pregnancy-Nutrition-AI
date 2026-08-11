export function splitDisplayName(full: string): { firstName: string; lastName: string } {
  const trimmed = full.trim();
  if (!trimmed) return { firstName: '', lastName: '' };

  const parts = trimmed.split(/\s+/);
  if (parts.length === 1) return { firstName: parts[0], lastName: '' };

  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(' '),
  };
}

export function combineName(firstName: string, lastName: string): string {
  return [firstName.trim(), lastName.trim()].filter(Boolean).join(' ');
}

export function hasPatientName(firstName: string, lastName: string): boolean {
  return firstName.trim().length > 0 && lastName.trim().length > 0;
}

function pickString(data: Record<string, unknown>, keys: string[]): string | undefined {
  for (const key of keys) {
    const value = data[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return undefined;
}

/** Normalize patient name fields from model JSON (supports common key aliases). */
export function resolvePatientNames(data: Record<string, unknown>): {
  firstName?: string;
  lastName?: string;
  displayName?: string;
} {
  const firstName = pickString(data, ['firstName', 'first_name', 'patientFirstName']);
  const lastName = pickString(data, ['lastName', 'last_name', 'patientLastName']);
  const displayName = pickString(data, [
    'displayName',
    'patientName',
    'patient_name',
    'fullName',
    'name',
  ]);

  if (firstName && lastName) {
    return { firstName, lastName, displayName: combineName(firstName, lastName) };
  }

  if (displayName) {
    const split = splitDisplayName(displayName);
    return {
      firstName: firstName ?? split.firstName,
      lastName: lastName ?? split.lastName,
      displayName,
    };
  }

  if (firstName) return { firstName, lastName: lastName ?? '', displayName: firstName };
  if (lastName) return { firstName: '', lastName, displayName: lastName };

  return {};
}
