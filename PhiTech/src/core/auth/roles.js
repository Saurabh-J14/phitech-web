// Role codes returned by the login API (userRole). Unknown codes are shown as-is.
const ROLE_NAMES = {
  A: 'Admin',
};

export function roleName(code) {
  if (!code) return '';
  return ROLE_NAMES[String(code).trim().toUpperCase()] ?? code;
}
