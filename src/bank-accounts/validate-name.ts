export const MAX_NAME_LENGTH = 100;

export function validateBankAccountName(name: string) {
  if (name.trim() === "") return "Enter a name";
  if (name.length > MAX_NAME_LENGTH) return `Use ${MAX_NAME_LENGTH} characters or fewer`;
  return undefined;
}
