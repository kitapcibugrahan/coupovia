export function isAvailable(value: string | undefined | null): boolean | null {
  if (!value) {
    return null;
  }

  const availability = value.toLowerCase();

  if (availability.includes("instock") || availability.includes("preorder")) {
    return true;
  }

  if (availability.includes("outofstock")) {
    return false;
  }

  return null;
}
