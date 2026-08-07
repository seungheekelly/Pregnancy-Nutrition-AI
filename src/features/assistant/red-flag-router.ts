const RED_FLAG_PATTERNS = [
  /\bblood(y|ing)?\b/i,
  /\bbleed(ing)?\b/i,
  /\bsevere pain\b/i,
  /\bsharp pain\b/i,
  /\bcan't feel (the )?baby\b/i,
  /\bdecreased fetal movement\b/i,
  /\bless movement\b/i,
  /\bno movement\b/i,
  /\bpreeclampsia\b/i,
  /\bvision changes\b/i,
  /\bswelling.*(face|hands)\b/i,
  /\bheadache.*(severe|worst|sudden)\b/i,
  /\bfever\b/i,
  /\bcontractions?\b.*(regular|painful|every)\b/i,
  /\bwater broke\b/i,
  /\bfluid leaking\b/i,
];

export function checkRedFlags(message: string): boolean {
  return RED_FLAG_PATTERNS.some((pattern) => pattern.test(message));
}

export function getRedFlagResponse(): string {
  return 'Please contact your OB/GYN or emergency services immediately. What you described may need urgent medical attention.';
}
