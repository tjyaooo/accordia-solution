import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api, messageFrom } from '../services/api';
import type { User } from '../types';

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const navigate = useNavigate();
  const { refresh } = useAuth();
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const isRegister = mode === 'register';
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get('name') ?? '').trim();
    const email = String(form.get('email') ?? '').trim();
    const password = String(form.get('password') ?? '');
    if ((isRegister && !name) || !email || !password || (isRegister && password.length < 8)) {
      setError(
        isRegister
          ? 'Provide a name, valid email, and password of at least 8 characters.'
          : 'Enter your email and password.',
      );
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await api.post<{ data: { user: User } }>(
        `/auth/${mode}`,
        isRegister ? { name, email, password } : { email, password },
      );
      await refresh();
      navigate('/tasks');
    } catch (err) {
      setError(messageFrom(err));
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <main className="auth-shell">
      <form className="card form" onSubmit={submit}>
        <h1>{isRegister ? 'Create account' : 'Welcome back'}</h1>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        {isRegister && (
          <label>
            Name
            <input name="name" autoComplete="name" maxLength={100} required />
          </label>
        )}
        <label>
          Email
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            minLength={isRegister ? 8 : undefined}
            required
          />
        </label>
        <button disabled={submitting}>
          {submitting ? 'Please wait…' : isRegister ? 'Register' : 'Login'}
        </button>
        <p>
          {isRegister ? 'Already registered?' : 'New here?'}{' '}
          <Link to={isRegister ? '/login' : '/register'}>
            {isRegister ? 'Login' : 'Create an account'}
          </Link>
        </p>
      </form>
    </main>
  );
}
