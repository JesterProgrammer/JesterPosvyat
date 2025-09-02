import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminStore } from '@/store/admin-store';
import { QRScanner } from '@/components/QRScanner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, QrCode, Users, CheckCircle, Clock, User, Home, Star } from 'lucide-react';

interface CheckInResult {
  participant_id: string;
  student_name: string;
  room_number: string;
  will_participate: string;
  will_drink: string;
}

export function CheckInPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { 
    isAdminAuthenticated, 
    scanForCheckIn, 
    checkedInParticipants,
    loadCheckedInStudents,
    loadParticipants,
    participants
  } = useAdminStore();

  const [isScanning, setIsScanning] = useState(false);
  const [lastCheckIn, setLastCheckIn] = useState<CheckInResult | null>(null);
  const [stats, setStats] = useState({
    total: 0,
    checkedIn: 0,
    participating: 0,
    drinking: 0
  });

  useEffect(() => {
    if (!isAdminAuthenticated) {
      navigate('/admin/login');
      return;
    }
    
    loadData();
  }, [isAdminAuthenticated, navigate]);

  useEffect(() => {
    calculateStats();
  }, [participants, checkedInParticipants]);

  const loadData = async () => {
    try {
      await Promise.all([
        loadParticipants(),
        loadCheckedInStudents()
      ]);
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  };

  const calculateStats = () => {
    const checkedInStudents = participants.filter(p => 
      checkedInParticipants.includes(p.participant_id) || p.checked_in === 'yes'
    );
    
    setStats({
      total: participants.length,
      checkedIn: checkedInStudents.length,
      participating: checkedInStudents.filter(p => p.will_participate === 'yes').length,
      drinking: checkedInStudents.filter(p => p.will_drink === 'yes').length
    });
  };

  const handleQRScan = async (data: string) => {
    try {
      const result = await scanForCheckIn(data);
      
      if (result.success && result.data) {
        setLastCheckIn(result.data);
        toast({
          title: "Успешно отмечен!",
          description: result.message,
          duration: 3000,
        });
        
        // Reload data to update stats
        await loadData();
      } else {
        toast({
          title: "Ошибка отметки",
          description: result.message,
          variant: "destructive",
          duration: 4000,
        });
      }
    } catch (error) {
      console.error('Check-in error:', error);
      toast({
        title: "Ошибка",
        description: "Не удалось обработать QR-код",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button
              onClick={() => navigate('/admin/dashboard')}
              variant="outline"
              size="sm"
              className="border-cyan-400 text-cyan-400 hover:bg-cyan-400/10"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Назад
            </Button>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
              Отметка участников
            </h1>
          </div>
          
          <Badge variant="outline" className="border-cyan-400 text-cyan-400 text-lg px-4 py-2">
            <CheckCircle className="w-5 h-5 mr-2" />
            {stats.checkedIn} / {stats.total}
          </Badge>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-slate-900/50 border-cyan-400/30 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-cyan-400 text-sm font-medium flex items-center">
                <Users className="w-4 h-4 mr-2" />
                Всего студентов
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stats.total}</div>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/50 border-green-400/30 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-green-400 text-sm font-medium flex items-center">
                <CheckCircle className="w-4 h-4 mr-2" />
                Отмечено
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stats.checkedIn}</div>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/50 border-purple-400/30 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-purple-400 text-sm font-medium flex items-center">
                <User className="w-4 h-4 mr-2" />
                Посвят
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stats.participating}</div>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/50 border-amber-400/30 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-amber-400 text-sm font-medium flex items-center">
                <Star className="w-4 h-4 mr-2" />
                Алкоголь
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stats.drinking}</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* QR Scanner Section */}
          <Card className="bg-slate-900/50 border-cyan-400/30 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-cyan-400 flex items-center">
                <QrCode className="w-6 h-6 mr-2" />
                Сканирование QR-кода
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {!isScanning ? (
                <div className="text-center space-y-4">
                  <p className="text-slate-300">
                    Нажмите кнопку ниже, чтобы начать сканирование QR-кода студента
                  </p>
                  <QRScanner
                    onScan={handleQRScan}
                    isScanning={isScanning}
                    setIsScanning={setIsScanning}
                  />
                </div>
              ) : (
                <div className="space-y-4">
                  <QRScanner
                    onScan={handleQRScan}
                    isScanning={isScanning}
                    setIsScanning={setIsScanning}
                  />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Last Check-in Result */}
          <Card className="bg-slate-900/50 border-green-400/30 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-green-400 flex items-center">
                <CheckCircle className="w-6 h-6 mr-2" />
                Последняя отметка
              </CardTitle>
            </CardHeader>
            <CardContent>
              {lastCheckIn ? (
                <div className="space-y-4">
                  <div className="bg-green-950/30 border border-green-400/30 rounded-lg p-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-green-400 font-semibold text-lg">
                          {lastCheckIn.student_name}
                        </span>
                        <Badge className="bg-green-500/20 text-green-400 border-green-400/30">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Отмечен
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="flex items-center text-slate-300">
                          <Home className="w-4 h-4 mr-2 text-cyan-400" />
                          Комната: {lastCheckIn.room_number}
                        </div>
                        <div className="flex items-center text-slate-300">
                          <Clock className="w-4 h-4 mr-2 text-cyan-400" />
                          {new Date().toLocaleTimeString('ru-RU')}
                        </div>
                      </div>

                      <div className="flex gap-2 pt-2">
                        {lastCheckIn.will_participate === 'yes' && (
                          <Badge className="bg-purple-500/20 text-purple-400 border-purple-400/30">
                            <User className="w-3 h-3 mr-1" />
                            Посвят
                          </Badge>
                        )}
                        {lastCheckIn.will_drink === 'yes' && (
                          <Badge className="bg-amber-500/20 text-amber-400 border-amber-400/30">
                            <Star className="w-3 h-3 mr-1" />
                            Алкоголь
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center text-slate-400 py-8">
                  <CheckCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>Здесь будет отображена информация о последней отметке</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Instructions */}
        <Card className="bg-slate-900/50 border-slate-600/30 backdrop-blur-sm mt-8">
          <CardHeader>
            <CardTitle className="text-slate-300">Инструкция по использованию</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-slate-400">
              <div className="flex flex-col items-center text-center space-y-2">
                <div className="w-10 h-10 bg-cyan-500/20 rounded-full flex items-center justify-center">
                  <span className="text-cyan-400 font-bold">1</span>
                </div>
                <p>Нажмите "Начать сканирование" для активации камеры</p>
              </div>
              <div className="flex flex-col items-center text-center space-y-2">
                <div className="w-10 h-10 bg-cyan-500/20 rounded-full flex items-center justify-center">
                  <span className="text-cyan-400 font-bold">2</span>
                </div>
                <p>Направьте камеру на QR-код студента</p>
              </div>
              <div className="flex flex-col items-center text-center space-y-2">
                <div className="w-10 h-10 bg-cyan-500/20 rounded-full flex items-center justify-center">
                  <span className="text-cyan-400 font-bold">3</span>
                </div>
                <p>Система автоматически отметит участника</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}