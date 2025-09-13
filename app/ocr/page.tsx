// app/ocr/page.tsx
'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Upload, 
  Camera,
  CheckCircle,
  XCircle,
  Loader2,
  User,
  Plus,
  Eye
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { playerService } from '@/lib/api';

interface DetectedPlayer {
  nick: string;
  nickNormalized?: string;
  isNew?: boolean;
  suggested?: boolean;
  id?: string;
  _count?: { notes: number };
}

export default function OCRPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [detectedPlayers, setDetectedPlayers] = useState<DetectedPlayer[]>([]);
  const [confidence, setConfidence] = useState<number>(0);
  const [selectedStake, setSelectedStake] = useState('NL10');
  const [showResults, setShowResults] = useState(false);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast.error('La imagen no puede superar 10MB');
        return;
      }
      
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      const input = fileInputRef.current;
      if (input) {
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(file);
        input.files = dataTransfer.files;
        handleFileSelect({ target: { files: [file] } } as any);
      }
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  // Función handlePaste para manejar el pegado de imágenes
  const handlePaste = (e: React.ClipboardEvent | ClipboardEvent) => {
    e.preventDefault();
    const items = (e as React.ClipboardEvent).clipboardData?.items || (e as ClipboardEvent).clipboardData?.items;
    
    if (!items) return;

    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        const blob = items[i].getAsFile();
        if (blob) {
          const file = new File([blob], 'screenshot.png', { type: blob.type });
          
          if (file.size > 10 * 1024 * 1024) {
            toast.error('La imagen no puede superar 10MB');
            return;
          }
          
          setSelectedFile(file);
          const reader = new FileReader();
          reader.onloadend = () => {
            setPreview(reader.result as string);
          };
          reader.readAsDataURL(file);
          
          toast.success('Imagen pegada desde el portapapeles');
          break;
        }
      }
    }
  };

  // useEffect para escuchar el evento paste globalmente
  useEffect(() => {
    const handleGlobalPaste = (e: ClipboardEvent) => {
      const activeElement = document.activeElement as HTMLElement;
      // Solo procesar el paste si no estamos en un input o textarea
      if (activeElement.tagName !== 'INPUT' && activeElement.tagName !== 'TEXTAREA') {
        handlePaste(e);
      }
    };

    document.addEventListener('paste', handleGlobalPaste);
    return () => document.removeEventListener('paste', handleGlobalPaste);
  }, []);

  const processImage = async () => {
    if (!selectedFile) {
      toast.error('Por favor selecciona una imagen');
      return;
    }

    setIsProcessing(true);
    setShowResults(false);

    try {
      const formData = new FormData();
      formData.append('screenshot', selectedFile);
      formData.append('stake', selectedStake);

      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/ocr/process`,
        formData,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      setDetectedPlayers(response.data.players || []);
      setConfidence(response.data.confidence || 0);
      setShowResults(true);
      
      toast.success(`Se detectaron ${response.data.detectedNicks?.length || 0} jugadores`);
    } catch (error: any) {
      console.error('Error processing image:', error);
      toast.error(error.response?.data?.error || 'Error al procesar imagen');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCreatePlayer = async (player: DetectedPlayer) => {
    try {
      const response = await playerService.create({
        nick: player.nick,
        primaryTag: 'UNKNOWN',
        stakes: [selectedStake],
        initialNote: 'Jugador detectado por OCR'
      });
      
      toast.success(`Jugador ${player.nick} creado`);
      
      // Actualizar lista
      setDetectedPlayers(prev => 
        prev.map(p => p.nick === player.nick 
          ? { ...response.player, isNew: false } 
          : p
        )
      );
    } catch (error) {
      toast.error('Error al crear jugador');
    }
  };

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
              <h1 className="text-xl font-bold text-white">Detectar Jugadores con OCR</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Upload Section */}
          <div>
            <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
              <h2 className="text-lg font-semibold text-white mb-4">
                <Camera className="inline h-5 w-5 mr-2" />
                Subir Screenshot
              </h2>

              {/* Stake selector */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Stake de la mesa
                </label>
                <select
                  value={selectedStake}
                  onChange={(e) => setSelectedStake(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
                >
                  <option value="NL2">NL2</option>
                  <option value="NL5">NL5</option>
                  <option value="NL10">NL10</option>
                  <option value="NL25">NL25</option>
                  <option value="NL50">NL50</option>
                  <option value="NL100">NL100</option>
                </select>
              </div>

              {/* Drop zone */}
              <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onPaste={handlePaste as any}
                className="border-2 border-dashed border-gray-600 rounded-lg p-8 text-center hover:border-gray-500 transition-colors"
              >
                {preview ? (
                  <div className="relative">
                    <img 
                      src={preview} 
                      alt="Preview" 
                      className="max-w-full h-auto rounded-lg mx-auto"
                    />
                    <button
                      onClick={() => {
                        setPreview('');
                        setSelectedFile(null);
                        setShowResults(false);
                        setDetectedPlayers([]);
                      }}
                      className="absolute top-2 right-2 p-1 bg-red-600 rounded-full hover:bg-red-700"
                    >
                      <XCircle className="h-5 w-5 text-white" />
                    </button>
                  </div>
                ) : (
                  <>
                    <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-400 mb-2">
                      <span className="font-bold">Ctrl+V para pegar</span> o arrastra una imagen aquí
                    </p>
                    <p className="text-sm text-gray-500">
                      PNG, JPG hasta 10MB
                    </p>
                    <div className="mt-4 p-3 bg-blue-600/20 rounded-lg">
                      <p className="text-sm text-blue-400">
                        💡 Tip: Usa Alt+Print Screen para capturar solo la ventana activa
                      </p>
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-4 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-md transition-colors"
                    >
                      Seleccionar archivo
                    </button>
                  </>
                )}
              </div>

              {/* Process button */}
              {selectedFile && (
                <button
                  onClick={processImage}
                  disabled={isProcessing}
                  className="w-full mt-4 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white rounded-md transition-colors flex items-center justify-center"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="animate-spin h-5 w-5 mr-2" />
                      Procesando...
                    </>
                  ) : (
                    <>
                      <Camera className="h-5 w-5 mr-2" />
                      Detectar Jugadores
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Instructions */}
            <div className="mt-6 bg-gray-800 rounded-lg border border-gray-700 p-6">
              <h3 className="text-white font-medium mb-3">Consejos para mejor detección:</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li className="flex items-start">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  Captura la mesa completa con todos los jugadores visibles
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  Asegúrate de que los nicks sean legibles
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  Evita capturas borrosas o con baja resolución
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  Preferiblemente usa capturas en modo ventana completa
                </li>
              </ul>
            </div>
          </div>

          {/* Results Section */}
          <div>
            <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
              <h2 className="text-lg font-semibold text-white mb-4">
                Jugadores Detectados
              </h2>

              {showResults ? (
                <>
                  {confidence > 0 && (
                    <div className="mb-4 p-3 bg-gray-700/50 rounded-lg">
                      <p className="text-sm text-gray-400">
                        Confianza de detección: 
                        <span className={`ml-2 font-medium ${
                          confidence > 80 ? 'text-green-400' : 
                          confidence > 50 ? 'text-yellow-400' : 'text-red-400'
                        }`}>
                          {confidence.toFixed(0)}%
                        </span>
                      </p>
                    </div>
                  )}

                  {detectedPlayers.length > 0 ? (
                    <div className="space-y-3">
                      {detectedPlayers.map((player, index) => (
                        <div 
                          key={index}
                          className="flex items-center justify-between p-3 bg-gray-700/50 rounded-lg"
                        >
                          <div className="flex items-center">
                            <User className="h-5 w-5 text-gray-400 mr-3" />
                            <div>
                              <p className="text-white font-medium">{player.nick}</p>
                              {!player.isNew && player._count && (
                                <p className="text-xs text-gray-400">
                                  {player._count.notes} notas existentes
                                </p>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            {player.isNew ? (
                              <button
                                onClick={() => handleCreatePlayer(player)}
                                className="flex items-center px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-sm transition-colors"
                              >
                                <Plus className="h-4 w-4 mr-1" />
                                Crear
                              </button>
                            ) : (
                              <button
                                onClick={() => router.push(`/players/${player.id}`)}
                                className="flex items-center px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm transition-colors"
                              >
                                <Eye className="h-4 w-4 mr-1" />
                                Ver
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <User className="h-12 w-12 text-gray-600 mx-auto mb-3" />
                      <p className="text-gray-400">
                        No se detectaron jugadores
                      </p>
                      <p className="text-sm text-gray-500 mt-2">
                        Intenta con una imagen más clara
                      </p>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-12">
                  <Camera className="h-12 w-12 text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400">
                    Sube una captura de pantalla para detectar jugadores
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}