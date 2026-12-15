export interface ContactChannel {
  id: "email" | "linkedin" | "github";
  label: string;
  handle: string;
  href: string;
  external?: boolean;
}
