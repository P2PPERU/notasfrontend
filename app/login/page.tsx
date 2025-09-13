// app/login/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { authService } from '@/lib/api';
import useAuthStore from '@/store/authStore';

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [formData, setFormData] = useState({
    emailOrUsername: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    
    try {
      const response = await authService.login(
        formData.emailOrUsername, 
        formData.password
      );
      setAuth(response.user, response.token);
      router.push('/dashboard');
    } catch (error: any) {
      console.error('Login error:', error);
      setError(error.response?.data?.error || 'Error al iniciar sesión');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 p-4">
      <div className="w-full max-w-md">
        {/* Logo y título */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-500/20 rounded-full mb-4">
            <span className="text-4xl">🎰</span>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">WPT Notes</h1>
          <p className="text-gray-400">
            Gestiona tus notas de poker profesionalmente
          </p>
        </div>

        {/* Formulario */}
        <div className="bg-gray-800 rounded-lg shadow-xl border border-gray-700 p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Error message */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-2 rounded">
                {error}
              </div>
            )}

            {/* Campo email/username */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Email o Usuario
              </label>
              <input
                type="text"
                value={formData.emailOrUsername}
                onChange={(e) => setFormData({...formData, emailOrUsername: e.target.value})}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500/50 text-white placeholder-gray-400"
                placeholder="usuario@ejemplo.com"
                disabled={isLoading}
                required
              />
            </div>

            {/* Campo contraseña */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Contraseña
              </label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500/50 text-white placeholder-gray-400"
                placeholder="••••••"
                disabled={isLoading}
                required
              />
            </div>

            {/* Botón submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-md transition-colors duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
            </button>
          </form>

          {/* Separador */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-gray-700" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-gray-800 px-2 text-gray-400">
                ¿Nuevo en WPT Notes?
              </span>
            </div>
          </div>

          {/* Link a registro */}
          <Link
            href="/register"
            className="block w-full text-center bg-gray-700 hover:bg-gray-600 text-white py-2 rounded-md transition-colors duration-200 font-medium"
          >
            Crear cuenta gratis
          </Link>

          {/* Features */}
          <div className="mt-6 pt-6 border-t border-gray-700">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl mb-1">📝</div>
                <p className="text-xs text-gray-400">Notas ilimitadas</p>
              </div>
              <div>
                <div className="text-2xl mb-1">👥</div>
                <p className="text-xs text-gray-400">Grupos colaborativos</p>
              </div>
              <div>
                <div className="text-2xl mb-1">📸</div>
                <p className="text-xs text-gray-400">OCR automático</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-gray-500 mt-6">
          Al iniciar sesión, aceptas nuestros{' '}
          <Link href="/terms" className="text-green-500 hover:underline">
            Términos de Servicio
          </Link>{' '}
          y{' '}
          <Link href="/privacy" className="text-green-500 hover:underline">
            Política de Privacidad
          </Link>
        </p>
      </div>
    </div>
  );
}