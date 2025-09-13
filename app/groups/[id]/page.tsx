// app/groups/[id]/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Users, 
  FileText, 
  Copy, 
  LogOut,
  Star,
  Clock,
  User,
  Crown,
  Shield,
  Plus
} from 'lucide-react';
import { groupService, noteService, playerService } from '@/lib/api';
import toast from 'react-hot-toast';

interface GroupDetail {
  group: {
    id: string;
    name: string;
    description?: string;
    isPrivate: boolean;
    inviteCode: string;
    maxMembers: number;
    owner: {
      id: string;
      username: string;
    };
    members: Array<{
      id: string;
      role: string;
      joinedAt: string;
      user: {
        id: string;
        username: string;
        reputation?: {
          level: number;
          notesCreated: number;
        };
      };
    }>;
    notes: Array<{
      id: string;
      content: string;
      confidence: number;
      stake?: string;
      createdAt: string;
      player: {
        id: string;
        nick: string;
        primaryTag: string;
      };
      author: {
        id: string;
        username: string;
      };
    }>;
    _count: {
      members: number;
      notes: number;
    };
  };
  myRole: string;
}

export default function GroupDetailPage() {
  const params = useParams();
  const router = useRouter();
  const groupId = params.id as string;
  
  const [groupData, setGroupData] = useState<GroupDetail | null>(null);
  const [groupNotes, setGroupNotes] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddNote, setShowAddNote] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState('');
  const [players, setPlayers] = useState<any[]>([]);
  const [newNote, setNewNote] = useState({
    content: '',
    confidence: 3,
    stake: '',
    playerId: ''
  });

  useEffect(() => {
    if (groupId) {
      loadGroupData();
      loadGroupNotes();
      loadPlayers();
    }
  }, [groupId]);

  const loadGroupData = async () => {
    try {
      setIsLoading(true);
      const response = await groupService.getById(groupId);
      setGroupData(response);
    } catch (error) {
      console.error('Error loading group:', error);
      toast.error('Error al cargar el grupo');
      router.push('/groups');
    } finally {
      setIsLoading(false);
    }
  };

  const loadGroupNotes = async () => {
    try {
      const response = await groupService.getGroupNotes(groupId);
      setGroupNotes(response.notes || []);
    } catch (error) {
      console.error('Error loading notes:', error);
    }
  };

  const loadPlayers = async () => {
    try {
      const response = await playerService.getAll({ limit: 100 });
      setPlayers(response.players || []);
    } catch (error) {
      console.error('Error loading players:', error);
    }
  };

  const handleAddNote = async () => {
    if (!newNote.playerId) {
      toast.error('Selecciona un jugador');
      return;
    }
    if (!newNote.content.trim()) {
      toast.error('La nota no puede estar vacía');
      return;
    }

    try {
      await noteService.create({
        playerId: newNote.playerId,
        content: newNote.content,
        confidence: newNote.confidence,
        stake: newNote.stake || undefined,
        visibility: 'GROUP',
        groupId: groupId
      });
      
      toast.success('Nota compartida con el grupo');
      setNewNote({ content: '', confidence: 3, stake: '', playerId: '' });
      setShowAddNote(false);
      loadGroupNotes();
    } catch (error) {
      console.error('Error adding note:', error);
      toast.error('Error al agregar nota');
    }
  };

  const handleCopyCode = () => {
    if (groupData?.group.inviteCode) {
      navigator.clipboard.writeText(groupData.group.inviteCode);
      toast.success('Código copiado al portapapeles');
    }
  };

  const handleLeaveGroup = async () => {
    if (!window.confirm('¿Estás seguro de que quieres salir del grupo?')) {
      return;
    }

    try {
      await groupService.leave(groupId);
      toast.success('Has salido del grupo');
      router.push('/groups');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Error al salir del grupo');
    }
  };

  const getRoleBadge = (role: string) => {
    switch(role) {
      case 'OWNER':
        return <Crown className="h-4 w-4 text-yellow-500" />;
      case 'ADMIN':
        return <Shield className="h-4 w-4 text-blue-500" />;
      default:
        return null;
    }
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

  if (isLoading || !groupData) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white">Cargando grupo...</div>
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
              <button
                onClick={() => router.push('/groups')}
                className="text-gray-400 hover:text-white transition-colors mr-4"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <h1 className="text-xl font-bold text-white">{groupData.group.name}</h1>
            </div>
            
            <button
              onClick={handleLeaveGroup}
              className="flex items-center text-red-400 hover:text-red-300 transition-colors"
            >
              <LogOut className="h-5 w-5 mr-1" />
              Salir del grupo
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Info del grupo y miembros */}
          <div className="lg:col-span-1 space-y-6">
            {/* Info del grupo */}
            <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Información</h2>
              
              {groupData.group.description && (
                <p className="text-gray-400 mb-4">{groupData.group.description}</p>
              )}
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Código:</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-green-400">
                      {groupData.group.inviteCode}
                    </span>
                    <button
                      onClick={handleCopyCode}
                      className="text-gray-400 hover:text-white"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Miembros:</span>
                  <span className="text-white">
                    {groupData.group._count.members}/{groupData.group.maxMembers}
                  </span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Notas compartidas:</span>
                  <span className="text-white">{groupData.group._count.notes}</span>
                </div>
              </div>
            </div>

            {/* Lista de miembros */}
            <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Miembros</h2>
              
              <div className="space-y-3">
                {groupData.group.members.map((member) => (
                  <div key={member.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <User className="h-5 w-5 text-gray-400" />
                      <span className="text-white">{member.user.username}</span>
                      {getRoleBadge(member.role)}
                    </div>
                    {member.user.reputation && (
                      <span className="text-xs text-gray-500">
                        {member.user.reputation.notesCreated} notas
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Notas del grupo */}
          <div className="lg:col-span-2">
            <div className="bg-gray-800 rounded-lg border border-gray-700">
              <div className="p-6 border-b border-gray-700">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-white">Notas Compartidas</h2>
                  <button
                    onClick={() => setShowAddNote(!showAddNote)}
                    className="flex items-center text-sm bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-md transition-colors"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Compartir Nota
                  </button>
                </div>
              </div>

              <div className="p-6">
                {/* Formulario para nueva nota */}
                {showAddNote && (
                  <div className="mb-6 p-4 bg-gray-700/50 rounded-lg">
                    <div className="mb-3">
                      <label className="block text-sm text-gray-400 mb-1">Jugador</label>
                      <select
                        value={newNote.playerId}
                        onChange={(e) => setNewNote({...newNote, playerId: e.target.value})}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
                      >
                        <option value="">Selecciona un jugador</option>
                        {players.map(player => (
                          <option key={player.id} value={player.id}>
                            {player.nick} - {player.primaryTag}
                          </option>
                        ))}
                      </select>
                    </div>

                    <textarea
                      value={newNote.content}
                      onChange={(e) => setNewNote({...newNote, content: e.target.value})}
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 mb-3"
                      rows={3}
                      placeholder="Escribe tu nota aquí..."
                    />
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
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
                          Compartir
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Lista de notas */}
                {groupNotes.length > 0 ? (
                  <div className="space-y-4">
                    {groupNotes.map((note) => (
                      <div key={note.id} className="bg-gray-700/50 rounded-lg p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <span 
                              className={`inline-block px-2 py-1 rounded text-xs font-medium ${getTagColor(note.player.primaryTag)} cursor-pointer hover:opacity-80`}
                              onClick={() => router.push(`/players/${note.player.id}`)}
                            >
                              {note.player.nick}
                            </span>
                            <span className="text-sm text-gray-400 ml-2">
                              por {note.author.username}
                            </span>
                            {note.stake && (
                              <span className="text-xs text-gray-500 ml-2">
                                {note.stake}
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-gray-500">
                            <Clock className="h-3 w-3 inline mr-1" />
                            {new Date(note.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        
                        <p className="text-gray-300 mb-2">{note.content}</p>
                        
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
                          {note.author.reputation && (
                            <span className="text-xs text-gray-500 ml-4">
                              Autor nivel {note.author.reputation.level}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <FileText className="h-12 w-12 text-gray-600 mx-auto mb-3" />
                    <p className="text-gray-400 mb-4">No hay notas compartidas aún</p>
                    <button
                      onClick={() => setShowAddNote(true)}
                      className="text-green-500 hover:text-green-400"
                    >
                      Compartir la primera nota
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