type PublicUserSource = { _id: unknown; name: string; email: string; role: string };
export function publicUser(user: PublicUserSource): {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
} {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role as 'user' | 'admin',
  };
}
