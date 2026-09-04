let companionLocalOnly = false;

/** When true, mom SQLite must not be written — companion edits stay on the companion snapshot. */
export function setCompanionLocalOnly(value: boolean): void {
  companionLocalOnly = value;
}

export function isCompanionLocalOnly(): boolean {
  return companionLocalOnly;
}
