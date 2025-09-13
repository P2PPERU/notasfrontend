// app/players/[id]/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Edit, 
  Trash2, 
  Plus, 
  Star, 
  Clock,
  DollarSign,
  ThumbsUp
} from 'lucide-react';
import { playerService, noteService } from '@/lib/api';
import { Player, Note } from '@/types';
import toast from 'react-hot-toast';

export default function PlayerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const playerId = params.id as string;
  
  const [player, setPlayer] = useState<Player | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddNote, setShowAddNote] = useState(false);
  const [newNote, setNewNote] = useState({
    content: '',
    confidence: 3,
    stake: ''
  });

  useEffect(() => {
    if (playerId) {
      loadPlayerData();
    }
  }, [playerId]);

  const loadPlayerData = async () => {
    try {
      setIsLoading(true);
      
      // Cargar datos del jugador
      const playerData = await playerService.getById(playerId);
      setPlayer(playerData);
      
      // Cargar notas del jugador
      const notesData = await noteService.getByPlayer(playerId);
      setNotes(notesData.notes || []);
      
    } catch (error) {
      console.error('Error loading player:', error);
      toast.error('Error al cargar el jugador');
      router.push('/dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddNote = async () => {
    if (!newNote.content.trim()) {
      toast.error('La nota no puede estar vacía');
      return;
    }

    try {
      const response = await noteService.create({
        playerId,
        content: newNote.content,
        confidence: newNote.confidence,
        stake: newNote.stake || undefined,
        visibility: 'PRIVATE'
      });
      
      toast.success('Nota agregada');
      setNewNote({ content: '', confidence: 3, stake: '' });
      setShowAddNote(false);
      loadPlayerData(); // Recargar notas
    } catch (error) {
      console.error('Error adding note:', error);
      toast.error('Error al agregar nota');
    }
  };

  const handleDeletePlayer = async () => {
    if (!window.confirm(`¿Estás seguro de eliminar a ${player?.nick}?`)) {
      return;
    }

    try {
      await playerService.delete(playerId);
      toast.success('Jugador eliminado');
      router.push('/dashboard');
    } catch (error) {
      console.error('Error deleting player:', error);
      toast.error('Error al eliminar jugador');
    }
  };

  const getTagColor = (tag: string) => {
    const colors: Record<string, string> = {
      FISH: 'bg-green-500/20 text-green-400 border-green-500',
      REG: 'bg-yellow-500/20 text-yellow-400 border-yellow-500',
      SHARK: 'bg-red-500/20 text-red-400 border-red-500',
      NIT: 'bg-purple-500/20 text-purple-400 border-purple-500',
      LAG: 'bg-orange-500/20 text-orange-400 border-orange-500',
      TAG: 'bg-blue-500/20 text-blue-400 border-blue-500',
      MANIAC: 'bg-pink-500/20 text-pink-400 border-pink-500',
      STATION: 'bg-cyan-500/20 text-cyan-400 border-cyan-500',
      UNKNOWN: 'bg-gray-500/20 text-gray-400 border-gray-500'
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

  if (!player) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <button
                onClick={() => router.push('/dashboard')}
                className="text-gray-400 hover:text-white transition-colors mr-4"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <h1 className="text-xl font-bold text-white">{player.nick}</h1>
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={() => router.push(`/players/${playerId}/edit`)}
                className="p-2 text-gray-400 hover:text-white transition-colors"
              >
                <Edit className="h-5 w-5" />
              </button>
              <button
                onClick={handleDeletePlayer}
                className="p-2 text-gray-400 hover:text-red-400 transition-colors"
              >
                <Trash2 className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Info del jugador */}
          <div className="lg:col-span-1">
            <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-24 h-24 bg-gray-700 rounded-full mb-4">
                  <span className="text-4xl">👤</span>
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">{player.nick}</h2>
                <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium border ${getTagColor(player.primaryTag)}`}>
                  {player.primaryTag}
                </span>
              </div>

              <div className="space-y-4">
                {/* Stakes */}
                {player.stakes && player.stakes.length > 0 && (
                  <div>
                    <p className="text-sm text-gray-400 mb-2">
                      <DollarSign className="inline h-4 w-4 mr-1" />
                      Stakes
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {player.stakes.map((stake) => (
                        <span
                          key={stake}
                          className="px-2 py-1 bg-gray-700 text-gray-300 rounded text-sm"
                        >
                          {stake}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Última vez visto */}
                <div>
                  <p className="text-sm text-gray-400 mb-1">
                    <Clock className="inline h-4 w-4 mr-1" />
                    Última vez visto
                  </p>
                  <p className="text-white">
                    {new Date(player.lastSeenAt).toLocaleDateString()}
                  </p>
                </div>

                {/* Total de notas */}
                <div>
                  <p className="text-sm text-gray-400 mb-1">
                    Total de notas
                  </p>
                  <p className="text-2xl font-bold text-white">
                    {notes.length}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Notas */}
          <div className="lg:col-span-2">
            <div className="bg-gray-800 rounded-lg border border-gray-700">
              <div className="p-6 border-b border-gray-700">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-white">Notas</h2>
                  <button
                    onClick={() => setShowAddNote(!showAddNote)}
                    className="flex items-center text-sm bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-md transition-colors"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Nueva Nota
                  </button>
                </div>
              </div>

              <div className="p-6">
                {/* Formulario para nueva nota */}
                {showAddNote && (
                  <div className="mb-6 p-4 bg-gray-700/50 rounded-lg">
                    <textarea
                      value={newNote.content}
                      onChange={(e) => setNewNote({...newNote, content: e.target.value})}
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500/50 text-white placeholder-gray-400 mb-3"
                      rows={3}
                      placeholder="Escribe tu nota aquí..."
                    />
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        {/* Confianza */}
                        <div className="flex items-center">
                          <span className="text-sm text-gray-400 mr-2">Confianza:</span>
                          <div className="flex space-x-1">
                            {[1, 2, 3, 4, 5].map((level) => (
                              <button
                                key={level}
                                onClick={() => setNewNote({...newNote, confidence: level})}
                                className={`transition-colors ${
                                  level <= newNote.confidence
                                    ? 'text-yellow-400'
                                    : 'text-gray-600'
                                }`}
                              >
                                <Star className="h-4 w-4 fill-current" />
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Stake */}
                        <select
                          value={newNote.stake}
                          onChange={(e) => setNewNote({...newNote, stake: e.target.value})}
                          className="px-2 py-1 bg-gray-700 border border-gray-600 rounded text-sm text-white"
                        >
                          <option value="">Stake</option>
                          <option value="NL10">NL10</option>
                          <option value="NL25">NL25</option>
                          <option value="NL50">NL50</option>
                          <option value="NL100">NL100</option>
                        </select>
                      </div>

                      <div className="flex space-x-2">
                        <button
                          onClick={() => setShowAddNote(false)}
                          className="px-3 py-1 bg-gray-600 hover:bg-gray-500 text-white rounded text-sm"
                        >
                          Cancelar
                        </button>
                        <button
                          onClick={handleAddNote}
                          className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-sm"
                        >
                          Guardar
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Lista de notas */}
                {notes.length > 0 ? (
                  <div className="space-y-4">
                    {notes.map((note) => (
                      <div key={note.id} className="bg-gray-700/50 rounded-lg p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            <span className="text-sm text-gray-400">
                              Por {note.author?.username || 'Ti'}
                            </span>
                            {note.stake && (
                              <span className="px-2 py-0.5 bg-gray-700 text-gray-300 rounded text-xs">
                                {note.stake}
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-gray-500">
                            {new Date(note.createdAt).toLocaleString()}
                          </span>
                        </div>
                        
                        <p className="text-gray-300 mb-3">{note.content}</p>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            {/* Confianza */}
                            <div className="flex items-center">
                              <span className="text-xs text-gray-500 mr-1">Confianza:</span>
                              <div className="flex">
                                {[1, 2, 3, 4, 5].map((level) => (
                                  <Star
                                    key={level}
                                    className={`h-3 w-3 ${
                                      level <= note.confidence
                                        ? 'text-yellow-400 fill-current'
                                        : 'text-gray-600'
                                    }`}
                                  />
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-400 mb-4">No hay notas aún</p>
                    <button
                      onClick={() => setShowAddNote(true)}
                      className="text-green-500 hover:text-green-400"
                    >
                      Agregar primera nota
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}