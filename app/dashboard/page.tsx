// app/dashboard/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import useAuthStore from '@/store/authStore';
import { playerService, noteService } from '@/lib/api';
import { Player, Note } from '@/types';
import { 
  LogOut, 
  Plus, 
  Search, 
  Users, 
  FileText, 
  TrendingUp,
  Clock,
  User
} from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [players, setPlayers] = useState<Player[]>([]);
  const [recentNotes, setRecentNotes] = useState<Note[]>([]);
  const [stats, setStats] = useState({
    totalPlayers: 0,
    totalNotes: 0,
    totalGroups: 0
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    loadDashboardData();
  }, [isAuthenticated, router]);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      
      // Cargar jugadores recientes
      const playersData = await playerService.getAll({ limit: 5 });
      setPlayers(playersData.players || []);
      setStats(prev => ({ ...prev, totalPlayers: playersData.pagination?.total || 0 }));

      // Cargar notas recientes
      const notesData = await noteService.getRecent(5);
      setRecentNotes(notesData.notes || []);
      
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const getTagColor = (tag: string) => {
    const colors: Record<string, string> = {
      FISH: 'bg-green-500/20 text-green-400',
      REG: 'bg-yellow-500/20 text-yellow-400',
      SHARK: 'bg-red-500/20 text-red-400',
      NIT: 'bg-purple-500/20 text-purple-400',
      STATION: 'bg-blue-500/20 text-blue-400',
      UNKNOWN: 'bg-gray-500/20 text-gray-400'
    };
    return colors[tag] || colors.UNKNOWN;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white">Cargando...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <span className="text-2xl mr-3">🎰</span>
              <h1 className="text-xl font-bold text-white">WPT Notes</h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-300">
                <span className="text-gray-500">Hola,</span> {user?.username}
              </div>
              <button
                onClick={handleLogout}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Jugadores</p>
                <p className="text-2xl font-bold text-white mt-1">{stats.totalPlayers}</p>
              </div>
              <Users className="h-8 w-8 text-green-500" />
            </div>
          </div>
          
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Notas</p>
                <p className="text-2xl font-bold text-white mt-1">{recentNotes.length}</p>
              </div>
              <FileText className="h-8 w-8 text-blue-500" />
            </div>
          </div>
          
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Plan</p>
                <p className="text-2xl font-bold text-white mt-1">{user?.plan}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-500" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Jugadores Recientes */}
          <div className="bg-gray-800 rounded-lg border border-gray-700">
            <div className="p-6 border-b border-gray-700">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-white">Jugadores Recientes</h2>
                <button
                  onClick={() => router.push('/players/new')}
                  className="flex items-center text-sm bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-md transition-colors"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Nuevo
                </button>
              </div>
            </div>
            <div className="p-6">
              {players.length > 0 ? (
                <div className="space-y-3">
                  {players.map((player) => (
                    <div
                      key={player.id}
                      className="flex items-center justify-between p-3 bg-gray-700/50 rounded-lg hover:bg-gray-700 transition-colors cursor-pointer"
                      onClick={() => router.push(`/players/${player.id}`)}
                    >
                      <div className="flex items-center space-x-3">
                        <User className="h-8 w-8 text-gray-400" />
                        <div>
                          <p className="text-white font-medium">{player.nick}</p>
                          <p className="text-sm text-gray-400">
                            {player._count?.notes || 0} notas
                          </p>
                        </div>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTagColor(player.primaryTag)}`}>
                        {player.primaryTag}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Users className="h-12 w-12 text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400">No hay jugadores aún</p>
                  <button
                    onClick={() => router.push('/players/new')}
                    className="mt-4 text-green-500 hover:text-green-400"
                  >
                    Agregar primer jugador
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Notas Recientes */}
          <div className="bg-gray-800 rounded-lg border border-gray-700">
            <div className="p-6 border-b border-gray-700">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-white">Notas Recientes</h2>
                <button
                  onClick={() => router.push('/notes')}
                  className="text-sm text-gray-400 hover:text-white transition-colors"
                >
                  Ver todas
                </button>
              </div>
            </div>
            <div className="p-6">
              {recentNotes.length > 0 ? (
                <div className="space-y-3">
                  {recentNotes.map((note) => (
                    <div key={note.id} className="bg-gray-700/50 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-2">
                        <p className="text-sm font-medium text-green-400">
                          {note.player?.nick || 'Jugador'}
                        </p>
                        <span className="text-xs text-gray-500">
                          <Clock className="h-3 w-3 inline mr-1" />
                          {new Date(note.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-gray-300 text-sm line-clamp-2">
                        {note.content}
                      </p>
                      <div className="flex items-center mt-2 space-x-2">
                        <span className="text-xs text-gray-500">
                          Confianza: {note.confidence}/5
                        </span>
                        {note.stake && (
                          <span className="text-xs text-gray-500">
                            • {note.stake}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400">No hay notas aún</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 bg-gray-800 rounded-lg border border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Acciones Rápidas</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button
              onClick={() => router.push('/players/new')}
              className="flex flex-col items-center p-4 bg-gray-700/50 rounded-lg hover:bg-gray-700 transition-colors"
            >
              <Plus className="h-8 w-8 text-green-500 mb-2" />
              <span className="text-sm text-gray-300">Nuevo Jugador</span>
            </button>
            
            <button
              onClick={() => router.push('/players')}
              className="flex flex-col items-center p-4 bg-gray-700/50 rounded-lg hover:bg-gray-700 transition-colors"
            >
              <Search className="h-8 w-8 text-blue-500 mb-2" />
              <span className="text-sm text-gray-300">Buscar Jugador</span>
            </button>
            
            <button
              onClick={() => router.push('/tables')}
              className="flex flex-col items-center p-4 bg-gray-700/50 rounded-lg hover:bg-gray-700 transition-colors"
            >
              <span className="text-2xl mb-2">🎰</span>
              <span className="text-sm text-gray-300">Mis Mesas</span>
            </button>
            
            <button
              onClick={() => router.push('/groups')}
              className="flex flex-col items-center p-4 bg-gray-700/50 rounded-lg hover:bg-gray-700 transition-colors"
            >
              <Users className="h-8 w-8 text-purple-500 mb-2" />
              <span className="text-sm text-gray-300">Grupos</span>
            </button>

            <button
                onClick={() => router.push('/ocr')}
                className="flex flex-col items-center p-4 bg-gray-700/50 rounded-lg hover:bg-gray-700 transition-colors"
              >
                <span className="text-2xl mb-2">📸</span>
                <span className="text-sm text-gray-300">OCR Screenshot</span>
              </button>
          </div>
        </div>
      </main>
    </div>
  );
}