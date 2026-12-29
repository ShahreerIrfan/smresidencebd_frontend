export type User = {
  id: number;
  email: string;
  full_name: string;
  mobile: string | null;
  role: "ADMIN" | "CUSTOMER";
  avatar: string | null;
};
