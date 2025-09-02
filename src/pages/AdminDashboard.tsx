import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { useAdminStore } from '@/store/admin-store';
import { QRScanner } from '@/components/QRScanner';
import { 
  QrCode, 
  Scan, 
  Users, 
  Download, 
  Plus, 
  Eye,
  LogOut,
  Printer,
  Copy,
  CheckCircle,
  AlertCircle,
  Clock,
  Camera,
  UserCheck
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const {
    adminEmail,
    generatedQRCodes,
    participants,
    scannedParticipants,
    logoutAdmin,
    generateQRCode,
    generateBulkQRCodes,
    scanQRCode,
    loadParticipants
  } = useAdminStore();

  const [bulkCount, setBulkCount] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [scanInput, setScanInput] = useState('');
  const [selectedQR, setSelectedQR] = useState<any>(null);
  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    loadParticipants();
  }, [loadParticipants]);

  const handleGenerateQR = async () => {
    try {
      setIsGenerating(true);
      await generateQRCode();
      toast({
        title: "QR код создан",
        description: "Новый QR код успешно сгенерирован",
      });
    } catch (error) {
      toast({
        title: "Ошибка",
        description: "Не удалось создать QR код",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleBulkGenerate = async () => {
    try {
      setIsGenerating(true);
      await generateBulkQRCodes(bulkCount);
      toast({
        title: "QR коды созданы",
        description: `Успешно создано ${bulkCount} QR кодов`,
      });
    } catch (error) {
      toast({
        title: "Ошибка",
        description: "Не удалось создать QR коды",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleScanQR = async (data?: string) => {
    const qrData = data || scanInput;
    if (!qrData.trim()) return;

    try {
      const result = await scanQRCode(qrData);
      
      if (result.success) {
        toast({
          title: "QR код отсканирован",
          description: result.message,
        });
        setScanInput('');
      } else {
        toast({
          title: "Ошибка сканирования",
          description: result.message,
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Ошибка",
        description: "Не удалось отсканировать QR код",
        variant: "destructive",
      });
    }
  };

  const handleCameraScan = (data: string) => {
    handleScanQR(data);
  };

  const downloadQR = (qrCode: any) => {
    const link = document.createElement('a');
    link.download = `qr-${qrCode.participant_id}.png`;
    link.href = qrCode.qr_data_url;
    link.click();
  };

  const copyActivationCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast({
      title: "Скопировано",
      description: "Код активации скопирован в буфер обмена",
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'generated':
        return <Clock className="h-4 w-4 text-amber-400" />;
      case 'scanned':
        return <Scan className="h-4 w-4 text-blue-400" />;
      case 'activated':
        return <CheckCircle className="h-4 w-4 text-green-400" />;
      default:
        return <AlertCircle className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'generated':
        return 'secondary';
      case 'scanned':
        return 'default';
      case 'activated':
        return 'default';
      default:
        return 'outline';
    }
  };

  const stats = {
    totalQRCodes: generatedQRCodes.length,
    scannedCodes: generatedQRCodes.filter(qr => qr.status === 'scanned').length,
    activatedCodes: generatedQRCodes.filter(qr => qr.status === 'activated').length,
    totalParticipants: participants.length
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950">
      {/* Header */}
      <div className="border-b border-cyan-900/30 bg-slate-950/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-cyan-300">Панель администратора</h1>
              <p className="text-slate-400">Управление QR кодами и участниками</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm text-slate-400">Вошли как</p>
                <p className="text-cyan-300 font-medium">{adminEmail}</p>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => navigate('/admin/checkin')}
                className="border-green-800 text-green-300 hover:bg-green-900/20"
              >
                <UserCheck className="h-4 w-4 mr-2" />
                Отметка участников
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={logoutAdmin}
                className="border-cyan-800 text-cyan-300 hover:bg-cyan-900/20"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Выйти
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-slate-900/50 border-cyan-800/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-cyan-300 text-sm font-medium">Всего QR кодов</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stats.totalQRCodes}</div>
            </CardContent>
          </Card>
          
          <Card className="bg-slate-900/50 border-cyan-800/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-cyan-300 text-sm font-medium">Отсканировано</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stats.scannedCodes}</div>
            </CardContent>
          </Card>
          
          <Card className="bg-slate-900/50 border-cyan-800/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-cyan-300 text-sm font-medium">Активировано</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stats.activatedCodes}</div>
            </CardContent>
          </Card>
          
          <Card className="bg-slate-900/50 border-cyan-800/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-cyan-300 text-sm font-medium">Участников</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stats.totalParticipants}</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="qr-codes" className="space-y-6">
          <TabsList className="bg-slate-900/50 border-cyan-800/30">
            <TabsTrigger value="qr-codes" className="data-[state=active]:bg-cyan-900/30 data-[state=active]:text-cyan-300">
              <QrCode className="h-4 w-4 mr-2" />
              QR Коды
            </TabsTrigger>
            <TabsTrigger value="scanner" className="data-[state=active]:bg-cyan-900/30 data-[state=active]:text-cyan-300">
              <Scan className="h-4 w-4 mr-2" />
              Сканер
            </TabsTrigger>
            <TabsTrigger value="participants" className="data-[state=active]:bg-cyan-900/30 data-[state=active]:text-cyan-300">
              <Users className="h-4 w-4 mr-2" />
              Участники
            </TabsTrigger>
          </TabsList>

          {/* QR Codes Tab */}
          <TabsContent value="qr-codes">
            <div className="space-y-6">
              {/* Generation Controls */}
              <Card className="bg-slate-900/50 border-cyan-800/30">
                <CardHeader>
                  <CardTitle className="text-cyan-300">Генерация QR кодов</CardTitle>
                  <CardDescription className="text-slate-400">
                    Создавайте QR коды для регистрации участников
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-4">
                    <Button 
                      onClick={handleGenerateQR}
                      disabled={isGenerating}
                      className="bg-cyan-600 hover:bg-cyan-700 text-white"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Создать один QR код
                    </Button>
                    
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        value={bulkCount}
                        onChange={(e) => setBulkCount(Math.max(1, parseInt(e.target.value) || 1))}
                        min="1"
                        max="100"
                        className="w-20 bg-slate-800/50 border-cyan-800/30 text-white"
                      />
                      <Button 
                        onClick={handleBulkGenerate}
                        disabled={isGenerating}
                        variant="outline"
                        className="border-cyan-800 text-cyan-300 hover:bg-cyan-900/20"
                      >
                        Создать несколько
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* QR Codes Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {generatedQRCodes.map((qrCode) => (
                  <Card key={qrCode.participant_id} className="bg-slate-900/50 border-cyan-800/30">
                    <CardHeader className="pb-4">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-cyan-300 text-sm">
                          {qrCode.participant_id}
                        </CardTitle>
                        <div className="flex items-center gap-2">
                          {getStatusIcon(qrCode.status)}
                          <Badge variant={getStatusBadgeVariant(qrCode.status)}>
                            {qrCode.status === 'generated' ? 'Создан' : 
                             qrCode.status === 'scanned' ? 'Отсканирован' : 'Активирован'}
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex justify-center">
                        <img 
                          src={qrCode.qr_data_url} 
                          alt="QR Code"
                          className="w-32 h-32 border border-cyan-800/30 rounded"
                        />
                      </div>
                      
                      {qrCode.activation_code && (
                        <div className="text-center p-3 bg-slate-800/50 rounded border border-cyan-800/30">
                          <p className="text-xs text-slate-400 mb-1">Код активации</p>
                          <div className="flex items-center justify-center gap-2">
                            <span className="text-xl font-mono text-cyan-300">{qrCode.activation_code}</span>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => copyActivationCode(qrCode.activation_code!)}
                              className="h-6 w-6 p-0 text-cyan-300 hover:bg-cyan-900/20"
                            >
                              <Copy className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      )}
                      
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => downloadQR(qrCode)}
                          className="flex-1 border-cyan-800 text-cyan-300 hover:bg-cyan-900/20"
                        >
                          <Download className="h-3 w-3 mr-1" />
                          Скачать
                        </Button>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setSelectedQR(qrCode)}
                              className="border-cyan-800 text-cyan-300 hover:bg-cyan-900/20"
                            >
                              <Eye className="h-3 w-3" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="bg-slate-900 border-cyan-800/30">
                            <DialogHeader>
                              <DialogTitle className="text-cyan-300">QR Код: {qrCode.participant_id}</DialogTitle>
                            </DialogHeader>
                            <div className="flex justify-center py-4">
                              <img 
                                src={qrCode.qr_data_url} 
                                alt="QR Code"
                                className="w-64 h-64 border border-cyan-800/30 rounded"
                              />
                            </div>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* Scanner Tab */}
          <TabsContent value="scanner">
            <div className="space-y-6">
              {/* Camera Scanner */}
              <QRScanner 
                onScan={handleCameraScan}
                isScanning={isScanning}
                setIsScanning={setIsScanning}
              />

              {/* Manual Input */}
              <Card className="bg-slate-900/50 border-cyan-800/30">
                <CardHeader>
                  <CardTitle className="text-cyan-300">Ручной ввод</CardTitle>
                  <CardDescription className="text-slate-400">
                    Или вставьте данные QR кода вручную
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="scan-input" className="text-cyan-300">Данные QR кода</Label>
                    <Input
                      id="scan-input"
                      value={scanInput}
                      onChange={(e) => setScanInput(e.target.value)}
                      placeholder="Вставьте данные QR кода..."
                      className="bg-slate-800/50 border-cyan-800/30 text-white placeholder-slate-500"
                    />
                  </div>
                  <Button 
                    onClick={() => handleScanQR()}
                    disabled={!scanInput.trim()}
                    className="bg-cyan-600 hover:bg-cyan-700 text-white"
                  >
                    <Scan className="h-4 w-4 mr-2" />
                    Сканировать QR код
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Participants Tab */}
          <TabsContent value="participants">
            <Card className="bg-slate-900/50 border-cyan-800/30">
              <CardHeader>
                <CardTitle className="text-cyan-300">Участники мероприятия</CardTitle>
                <CardDescription className="text-slate-400">
                  Список зарегистрированных участников
                </CardDescription>
              </CardHeader>
              <CardContent>
                {participants.length === 0 ? (
                  <div className="text-center py-8 text-slate-400">
                    <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Пока нет зарегистрированных участников</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {participants.map((participant) => (
                      <div key={participant._id} className="p-4 border border-cyan-800/30 rounded bg-slate-800/30">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="text-cyan-300 font-medium">{participant.full_name || 'Имя не указано'}</h3>
                            <p className="text-slate-400 text-sm">Комната: {participant.room_number || 'Не указана'}</p>
                            <p className="text-slate-400 text-sm">Email: {participant.email}</p>
                          </div>
                          <Badge variant={participant.status === 'active' ? 'default' : 'secondary'}>
                            {participant.status || 'pending'}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};