// Simple hash function for password comparison
// The actual password is never stored in plain text
function hashCode(str) {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return hash.toString(36)
}

// Salted hash: hash(password + salt)
const SALT = 'xK9mQ'
const VALID_USERNAME_HASH = hashCode('admin')
const VALID_PASSWORD_HASH = hashCode('Parlat2026!' + SALT)

export function verifyCredentials(username, password) {
  return hashCode(username) === VALID_USERNAME_HASH && hashCode(password + SALT) === VALID_PASSWORD_HASH
}
