import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuthStore } from '@/store/auth-store';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User, Settings, LogOut, Calendar, RefreshCw, QrCode, Download } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import ProfileEditForm from '@/components/ProfileEditForm';

export default function StudentDashboard() {
  const { student, user, logout, loadStudentProfile, studentQRCode, generateStudentQRCode, refreshStudentQRCode } = useAuthStore();
  const { toast } = useToast();
  const [showEditForm, setShowEditForm] = useState(false);
  const [loading, setLoading] = useState(false);

  // Load student profile on component mount
  useEffect(() => {
    if (user && !student) {
      handleRefreshProfile();
    }
  }, [user, student]);

  // Generate QR code when profile is completed
  useEffect(() => {
    if (student && student.status === 'completed' && !studentQRCode) {
      handleGenerateQRCode();
    }
  }, [student, studentQRCode]);

  const handleLogout = async () => {
    try {
      await logout();
      toast({
        title: "Выход выполнен",
        description: "До свидания!"
      });
    } catch (error) {
      toast({
        title: "Ошибка",
        description: "Не удалось выйти из системы",
        variant: "destructive"
      });
    }
  };

  const handleRefreshProfile = async () => {
    setLoading(true);
    try {
      await loadStudentProfile();
    } catch (error) {
      toast({
        title: "Ошибка",
        description: "Не удалось загрузить профиль",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEditProfile = () => {
    setShowEditForm(true);
  };

  const handleProfileSaved = () => {
    setShowEditForm(false);
    toast({
      title: "Профиль обновлён",
      description: "Ваши данные успешно сохранены"
    });
    // Generate QR code after profile update
    if (student?.status === 'completed') {
      handleGenerateQRCode();
    }
  };

  const handleGenerateQRCode = async () => {
    try {
      await generateStudentQRCode();
    } catch (error) {
      console.error('Failed to generate QR code:', error);
    }
  };

  const handleRefreshQRCode = async () => {
    try {
      await refreshStudentQRCode();
      toast({
        title: "QR-код обновлён",
        description: "Ваш QR-код для регистрации обновлён"
      });
    } catch (error) {
      toast({
        title: "Ошибка",
        description: "Не удалось обновить QR-код",
        variant: "destructive"
      });
    }
  };

  const handleDownloadQRCode = () => {
    if (studentQRCode) {
      const link = document.createElement('a');
      link.download = `qr-code-${student?.full_name || 'student'}.png`;
      link.href = studentQRCode;
      link.click();
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary">Ожидает</Badge>;
      case 'active':
        return <Badge variant="default" className="bg-primary">Активен</Badge>;
      case 'completed':
        return <Badge variant="outline" className="border-secondary">Завершён</Badge>;
      default:
        return <Badge variant="secondary">Неизвестно</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-card/30 p-4">
      <div className="container mx-auto max-w-4xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold glow-text">Панель студента</h1>
            <p className="text-muted-foreground">Добро пожаловать в систему учёта</p>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              onClick={handleRefreshProfile} 
              variant="ghost" 
              size="sm"
              disabled={loading}
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Обновить
            </Button>
            <Button onClick={handleLogout} variant="outline" size="sm">
              <LogOut className="w-4 h-4 mr-2" />
              Выйти
            </Button>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Profile Card */}
          <Card className="cyber-border bg-card/90 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5 text-primary" />
                Профиль
              </CardTitle>
              <CardDescription>Информация о студенте</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <Avatar className="w-16 h-16">
                  <AvatarImage src={student?.photo_url} />
                  <AvatarFallback className="bg-primary/10 text-primary">
                    {student?.full_name?.split(' ').map(n => n[0]).join('') || 'UN'}
                  </AvatarFallback>
                </Avatar>
                <div className="space-y-1">
                  <p className="font-semibold">
                    {student?.full_name || 'Не указано'}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {user?.email || 'Не указан'}
                  </p>
                  {student && getStatusBadge(student.status)}
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Комната:</span>
                  <p className="font-mono">{student?.room_number || 'Не указана'}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Возраст:</span>
                  <p className="font-mono">{student?.age || 'Не указан'}</p>
                </div>
              </div>
              
              <Button 
                variant="outline" 
                className="w-full"
                onClick={handleEditProfile}
              >
                <Settings className="w-4 h-4 mr-2" />
                Редактировать профиль
              </Button>
            </CardContent>
          </Card>

          {/* Event Status Card */}
          <Card className="cyber-border bg-card/90 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-secondary" />
                Статус мероприятия
              </CardTitle>
              <CardDescription>Информация об участии</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">ID участника:</span>
                  <code className="text-xs bg-muted px-2 py-1 rounded">
                    {student?.participant_id || 'Не назначен'}
                  </code>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">ID мероприятия:</span>
                  <code className="text-xs bg-muted px-2 py-1 rounded">
                    {student?.event_id || 'Не назначено'}
                  </code>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Регистрация:</span>
                  <span className="text-xs">
                    {student?.registered_at 
                      ? new Date(student.registered_at).toLocaleDateString('ru-RU')
                      : 'Не указана'
                    }
                  </span>
                </div>
              </div>
              
              <div className="p-4 bg-muted/50 rounded-lg">
                <p className="text-sm text-center text-muted-foreground">
                  {student?.status === 'active' 
                    ? 'Вы успешно зарегистрированы на мероприятие'
                    : 'Завершите регистрацию для активации профиля'
                  }
                </p>
              </div>
            </CardContent>
          </Card>

          {/* QR Code Card */}
          <Card className="cyber-border bg-card/90 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <QrCode className="w-5 h-5 text-cyan-400" />
                QR-код для отметки
              </CardTitle>
              <CardDescription>Покажите этот код организатору</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {student?.status === 'completed' ? (
                <>
                  {studentQRCode ? (
                    <div className="flex flex-col items-center space-y-4">
                      <div className="p-4 bg-slate-900 rounded-lg border-2 border-cyan-400/30 shadow-lg shadow-cyan-400/20">
                        <img 
                          src={studentQRCode} 
                          alt="Student QR Code" 
                          className="w-32 h-32"
                        />
                      </div>
                      <div className="flex gap-2 w-full">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={handleRefreshQRCode}
                          className="flex-1 border-cyan-400/30 text-cyan-400 hover:bg-cyan-400/10"
                        >
                          <RefreshCw className="w-4 h-4 mr-2" />
                          Обновить
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={handleDownloadQRCode}
                          className="flex-1 border-cyan-400/30 text-cyan-400 hover:bg-cyan-400/10"
                        >
                          <Download className="w-4 h-4 mr-2" />
                          Скачать
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center space-y-4 py-8">
                      <div className="w-32 h-32 border-2 border-dashed border-muted rounded-lg flex items-center justify-center">
                        <QrCode className="w-12 h-12 text-muted-foreground" />
                      </div>
                      <Button 
                        onClick={handleGenerateQRCode}
                        className="bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600"
                      >
                        Сгенерировать QR-код
                      </Button>
                    </div>
                  )}
                </>
              ) : (
                <div className="flex flex-col items-center space-y-4 py-8 text-center">
                  <div className="w-32 h-32 border-2 border-dashed border-muted-foreground/30 rounded-lg flex items-center justify-center">
                    <QrCode className="w-12 h-12 text-muted-foreground/50" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">
                      QR-код будет доступен после
                    </p>
                    <p className="text-sm text-muted-foreground">
                      завершения регистрации
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="cyber-border bg-card/90 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Быстрые действия</CardTitle>
            <CardDescription>Доступные функции системы</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Button 
                variant="outline" 
                className="justify-start"
                onClick={() => toast({
                  title: "Функция в разработке",
                  description: "Эта функция будет доступна в следующей фазе"
                })}
              >
                Просмотр расписания
              </Button>
              <Button 
                variant="outline" 
                className="justify-start"
                onClick={() => toast({
                  title: "Функция в разработке", 
                  description: "Эта функция будет доступна в следующей фазе"
                })}
              >
                Чек-ин на событие
              </Button>
              <Button 
                variant="outline" 
                className="justify-start"
                onClick={() => toast({
                  title: "Функция в разработке",
                  description: "Эта функция будет доступна в следующей фазе"
                })}
              >
                Уведомления
              </Button>
              <Button 
                variant="outline" 
                className="justify-start"
                onClick={() => toast({
                  title: "Функция в разработке",
                  description: "Эта функция будет доступна в следующей фазе"
                })}
              >
                Поддержка
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Profile Edit Modal */}
      {showEditForm && (
        <ProfileEditForm 
          onClose={() => setShowEditForm(false)}
          onSave={handleProfileSaved}
        />
      )}
    </div>
  );
}