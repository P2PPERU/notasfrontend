// app/players/new/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { playerService } from '@/lib/api';
import toast from 'react-hot-toast';

export default function NewPlayerPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    nick: '',
    primaryTag: 'UNKNOWN',
    stakes: [],
    initialNote: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const response = await playerService.create(formData);
      toast.success('Jugador creado exitosamente');
      router.push(`/players/${response.player.id}`);
    } catch (error) {
      toast.error('Error al crear jugador');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold text-white mb-6">Agregar Nuevo Jugador</h1>
        
        <form onSubmit={handleSubmit} className="bg-gray-800 p-6 rounded-lg">
          <div className="mb-4">
            <label className="block text-white mb-2">Nick del Jugador</label>
            <input
              type="text"
              value={formData.nick}
              onChange={(e) => setFormData({...formData, nick: e.target.value})}
              className="w-full p-2 bg-gray-700 text-white rounded"
              required
            />
          </div>
          
          <div className="mb-4">
            <label className="block text-white mb-2">Tipo</label>
            <select
              value={formData.primaryTag}
              onChange={(e) => setFormData({...formData, primaryTag: e.target.value as any})}
              className="w-full p-2 bg-gray-700 text-white rounded"
            >
              <option value="UNKNOWN">Desconocido</option>
              <option value="FISH">Fish</option>
              <option value="REG">Regular</option>
              <option value="SHARK">Shark</option>
              <option value="NIT">Nit</option>
              <option value="STATION">Station</option>
            </select>
          </div>
          
          <div className="mb-4">
            <label className="block text-white mb-2">Nota Inicial (Opcional)</label>
            <textarea
              value={formData.initialNote}
              onChange={(e) => setFormData({...formData, initialNote: e.target.value})}
              className="w-full p-2 bg-gray-700 text-white rounded"
              rows={3}
            />
          </div>
          
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => router.push('/dashboard')}
              className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-500"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
            >
              {isLoading ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}