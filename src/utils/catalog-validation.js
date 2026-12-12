export class CatalogError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function readCatalogName(value, label) {
  const name = typeof value === 'string' ? value.trim() : '';
  if (!name || Array.from(name).length > 255) {
    throw new CatalogError(400, `Nhập ${label} tối đa 255 ký tự.`);
  }
  return name;
}
