const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

/** Western digits -> Bangla digits. */
export function toBn(value: number | string): string {
  return String(value).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}
