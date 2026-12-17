export type User = {
  id: number;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  image: string;
};

export function getUser(value: unknown): User | null {
  if (typeof value !== 'object' || value === null) {
    return null;
  }
  const user = value as Partial<User>;
  if (
    typeof user.id !== 'number' ||
    !Number.isSafeInteger(user.id) ||
    user.id <= 0 ||
    typeof user.username !== 'string' ||
    !user.username.trim() ||
    typeof user.firstName !== 'string' ||
    typeof user.lastName !== 'string' ||
    typeof user.email !== 'string' ||
    typeof user.image !== 'string'
  ) {
    return null;
  }
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    username: user.username,
    email: user.email,
    image: user.image,
  };
}
