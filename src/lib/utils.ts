export function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export const pad2 = (n: number) => String(n).padStart(2, "0");
