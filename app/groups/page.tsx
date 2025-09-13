// app/groups/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Users, 
  Plus, 
  Key,
  Crown,
  User,
  FileText
} from 'lucide-react';
import { groupService } from '@/lib/api';
import toast from 'react-hot-toast';

interface Group {
  id: string;
  name: string;
  description?: string;
  isPrivate: boolean;
  inviteCode: string;
  maxMembers: number;
  myRole: string;
  joinedAt: string;
  owner: {
    id: string;
    username: string;
  };
  _count: {
    members: number;
    notes: number;
  };
}

export default function GroupsPage() {
  const router = useRouter();
  const [groups, setGroups] = useState<Group[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [newGroup, setNewGroup] = useState({
    name: '',
    description: '',
    isPrivate: true,
    maxMembers: 10
  });

  useEffect(() => {
    loadGroups();
  }, []);

  const loadGroups = async () => {
    try {
      setIsLoading(true);
      const response = await groupService.getMyGroups();
      setGroups(response.groups || []);
    } catch (error) {
      console.error('Error loading groups:', error);
      toast.error('Error al cargar grupos');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateGroup = async () => {
    if (!newGroup.name.trim()) {
      toast.error('El nombre del grupo es requerido');
      return;
    }

    try {
      const response = await groupService.create(newGroup);
      toast.success('Grupo creado exitosamente');
      setShowCreateModal(false);
      setNewGroup({ name: '', description: '', isPrivate: true, maxMembers: 10 });
      loadGroups();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Error al crear grupo');
    }
  };

  const handleJoinGroup = async () => {
    if (!inviteCode.trim()) {
      toast.error('El código de invitación es requerido');
      return;
    }

    try {
      const response = await groupService.join(inviteCode);
      toast.success('Te has unido al grupo exitosamente');
      setShowJoinModal(false);
      setInviteCode('');
      loadGroups();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Error al unirse al grupo');
    }
  };

  const getRoleBadge = (role: string) => {
    switch(role) {
      case 'OWNER':
        return <Crown className="h-4 w-4 text-yellow-500" />;
      case 'ADMIN':
        return <User className="h-4 w-4 text-blue-500" />;
      default:
        return <User className="h-4 w-4 text-gray-500" />;
    }
  };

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
              <h1 className="text-xl font-bold text-white">Grupos</h1>
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={() => setShowJoinModal(true)}
                className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors"
              >
                <Key className="h-4 w-4 mr-2" />
                Unirse con código
              </button>
              <button
                onClick={() => setShowCreateModal(true)}
                className="flex items-center bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md transition-colors"
              >
                <Plus className="h-4 w-4 mr-2" />
                Crear grupo
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="text-center py-12">
            <div className="text-gray-400">Cargando grupos...</div>
          </div>
        ) : groups.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {groups.map((group) => (
              <div
                key={group.id}
                onClick={() => router.push(`/groups/${group.id}`)}
                className="bg-gray-800 rounded-lg border border-gray-700 p-6 hover:border-gray-600 transition-all cursor-pointer"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-1">
                      {group.name}
                    </h3>
                    {group.description && (
                      <p className="text-sm text-gray-400">
                        {group.description}
                      </p>
                    )}
                  </div>
                  {getRoleBadge(group.myRole)}
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Propietario:</span>
                    <span className="text-white">{group.owner.username}</span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Miembros:</span>
                    <span className="text-white">
                      {group._count.members}/{group.maxMembers}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Notas compartidas:</span>
                    <span className="text-white">{group._count.notes}</span>
                  </div>

                  <div className="pt-2 mt-2 border-t border-gray-700">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Código:</span>
                      <span className="font-mono text-green-400">
                        {group.inviteCode}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-gray-800 rounded-lg border border-gray-700">
            <Users className="h-12 w-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 mb-4">No estás en ningún grupo aún</p>
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => setShowJoinModal(true)}
                className="text-blue-500 hover:text-blue-400"
              >
                Unirse a un grupo existente
              </button>
              <span className="text-gray-600">o</span>
              <button
                onClick={() => setShowCreateModal(true)}
                className="text-green-500 hover:text-green-400"
              >
                Crear tu propio grupo
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Modal Crear Grupo */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 rounded-lg p-6 max-w-md w-full">
            <h2 className="text-xl font-bold text-white mb-4">Crear Nuevo Grupo</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Nombre del grupo
                </label>
                <input
                  type="text"
                  value={newGroup.name}
                  onChange={(e) => setNewGroup({...newGroup, name: e.target.value})}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
                  placeholder="Ej: NL50 Sharks"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Descripción (opcional)
                </label>
                <textarea
                  value={newGroup.description}
                  onChange={(e) => setNewGroup({...newGroup, description: e.target.value})}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
                  rows={3}
                  placeholder="Describe el propósito del grupo..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Máximo de miembros
                </label>
                <input
                  type="number"
                  value={newGroup.maxMembers}
                  onChange={(e) => setNewGroup({...newGroup, maxMembers: parseInt(e.target.value)})}
                  min="2"
                  max="50"
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={newGroup.isPrivate}
                  onChange={(e) => setNewGroup({...newGroup, isPrivate: e.target.checked})}
                  className="mr-2"
                />
                <label className="text-sm text-gray-300">
                  Grupo privado (solo con invitación)
                </label>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowCreateModal(false)}
                className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-md"
              >
                Cancelar
              </button>
              <button
                onClick={handleCreateGroup}
                className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md"
              >
                Crear Grupo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Unirse a Grupo */}
      {showJoinModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 rounded-lg p-6 max-w-md w-full">
            <h2 className="text-xl font-bold text-white mb-4">Unirse a un Grupo</h2>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Código de invitación
              </label>
              <input
                type="text"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white font-mono text-center text-lg"
                placeholder="ABCD1234"
                maxLength={8}
              />
              <p className="text-xs text-gray-400 mt-1">
                Solicita el código al administrador del grupo
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowJoinModal(false)}
                className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-md"
              >
                Cancelar
              </button>
              <button
                onClick={handleJoinGroup}
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md"
              >
                Unirse
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}