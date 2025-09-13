// app/players/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Search, 
  Plus, 
  User,
  Filter,
  ChevronRight
} from 'lucide-react';
import { playerService } from '@/lib/api';
import { Player, PlayerTag, Stake } from '@/types';

export default function PlayersListPage() {
  const router = useRouter();
  const [players, setPlayers] = useState<Player[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTag, setFilterTag] = useState<PlayerTag | 'ALL'>('ALL');
  const [filterStake, setFilterStake] = useState<Stake | 'ALL'>('ALL');
  const [totalPlayers, setTotalPlayers] = useState(0);

  useEffect(() => {
    loadPlayers();
  }, [filterTag, filterStake]);

  const loadPlayers = async () => {
    try {
      setIsLoading(true);
      const params: any = { limit: 50 };
      
      if (searchTerm) {
        params.search = searchTerm;
      }
      if (filterTag !== 'ALL') {
        params.tag = filterTag;
      }
      if (filterStake !== 'ALL') {
        params.stake = filterStake;
      }

      const response = await playerService.getAll(params);
      setPlayers(response.players || []);
      setTotalPlayers(response.pagination?.total || 0);
    } catch (error) {
      console.error('Error loading players:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadPlayers();
  };

  const getTagColor = (tag: string) => {
    const colors: Record<string, string> = {
      FISH: 'bg-green-500/20 text-green-400',
      REG: 'bg-yellow-500/20 text-yellow-400',
      SHARK: 'bg-red-500/20 text-red-400',
      NIT: 'bg-purple-500/20 text-purple-400',
      LAG: 'bg-orange-500/20 text-orange-400',
      TAG: 'bg-blue-500/20 text-blue-400',
      MANIAC: 'bg-pink-500/20 text-pink-400',
      STATION: 'bg-cyan-500/20 text-cyan-400',
      UNKNOWN: 'bg-gray-500/20 text-gray-400'
    };
    return colors[tag] || colors.UNKNOWN;
  };

  const playerTags: Array<PlayerTag | 'ALL'> = [
    'ALL', 'FISH', 'REG', 'SHARK', 'NIT', 'LAG', 'TAG', 'MANIAC', 'STATION', 'UNKNOWN'
  ];

  const stakes: Array<Stake | 'ALL'> = [
    'ALL', 'NL2', 'NL5', 'NL10', 'NL25', 'NL50', 'NL100', 'NL200', 'NL500', 'NL1000'
  ];

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <button
                onClick={() => router.push('/dashboard')}
                className="text-gray-400 hover:text-white transition-colors mr-4"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <h1 className="text-xl font-bold text-white">Jugadores</h1>
              <span className="ml-3 text-sm text-gray-400">
                ({totalPlayers} total)
              </span>
            </div>
            
            <button
              onClick={() => router.push('/players/new')}
              className="flex items-center bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md transition-colors"
            >
              <Plus className="h-4 w-4 mr-2" />
              Nuevo Jugador
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Búsqueda y filtros */}
        <div className="bg-gray-800 rounded-lg border border-gray-700 p-6 mb-8">
          {/* Barra de búsqueda */}
          <form onSubmit={handleSearch} className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar por nick..."
                className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500/50 text-white placeholder-gray-400"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 transform -translate-y-1/2 px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-sm transition-colors"
              >
                Buscar
              </button>
            </div>
          </form>

          {/* Filtros */}
          <div className="space-y-4">
            {/* Filtro por Tag */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                <Filter className="inline h-4 w-4 mr-1" />
                Filtrar por tipo
              </label>
              <div className="flex flex-wrap gap-2">
                {playerTags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setFilterTag(tag)}
                    className={`px-3 py-1 rounded-md text-sm font-medium transition-all ${
                      filterTag === tag
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    {tag === 'ALL' ? 'Todos' : tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Filtro por Stake */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Filtrar por stake
              </label>
              <div className="flex flex-wrap gap-2">
                {stakes.map((stake) => (
                  <button
                    key={stake}
                    onClick={() => setFilterStake(stake)}
                    className={`px-3 py-1 rounded-md text-sm font-medium transition-all ${
                      filterStake === stake
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    {stake === 'ALL' ? 'Todos' : stake}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Lista de jugadores */}
        <div className="bg-gray-800 rounded-lg border border-gray-700">
          <div className="p-6">
            {isLoading ? (
              <div className="text-center py-12">
                <div className="text-gray-400">Cargando jugadores...</div>
              </div>
            ) : players.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {players.map((player) => (
                  <div
                    key={player.id}
                    onClick={() => router.push(`/players/${player.id}`)}
                    className="bg-gray-700/50 rounded-lg p-4 hover:bg-gray-700 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-gray-600 rounded-full flex items-center justify-center mr-3">
                          <User className="h-6 w-6 text-gray-400" />
                        </div>
                        <div>
                          <h3 className="text-white font-medium group-hover:text-green-400 transition-colors">
                            {player.nick}
                          </h3>
                          <p className="text-sm text-gray-400">
                            {player._count?.notes || 0} notas
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="h-5 w-5 text-gray-500 group-hover:text-gray-300 transition-colors" />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTagColor(player.primaryTag)}`}>
                        {player.primaryTag}
                      </span>
                      
                      {player.stakes && player.stakes.length > 0 && (
                        <div className="flex gap-1">
                          {player.stakes.slice(0, 3).map((stake) => (
                            <span key={stake} className="text-xs text-gray-500">
                              {stake}
                            </span>
                          ))}
                          {player.stakes.length > 3 && (
                            <span className="text-xs text-gray-500">
                              +{player.stakes.length - 3}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <User className="h-12 w-12 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400 mb-4">
                  {searchTerm || filterTag !== 'ALL' || filterStake !== 'ALL'
                    ? 'No se encontraron jugadores con estos filtros'
                    : 'No hay jugadores aún'}
                </p>
                <button
                  onClick={() => router.push('/players/new')}
                  className="text-green-500 hover:text-green-400"
                >
                  Agregar primer jugador
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}