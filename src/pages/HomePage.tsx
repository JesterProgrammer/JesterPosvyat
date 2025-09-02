import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth-store';
import { useAdminStore } from '@/store/admin-store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Users, QrCode, Zap, Settings } from 'lucide-react';
import { useEffect } from 'react';

function HomePage() {
  const navigate = useNavigate();
  const { isAuthenticated, isStudentRegistered } = useAuthStore();
  const { isAdminAuthenticated } = useAdminStore();

  useEffect(() => {
    if (isAuthenticated && isStudentRegistered) {
      navigate('/dashboard');
    } else if (isAdminAuthenticated) {
      navigate('/admin/dashboard');
    }
  }, [isAuthenticated, isStudentRegistered, isAdminAuthenticated, navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-card/30">
      {/* Hero Section */}
      <div className="container mx-auto px-4 pt-16 pb-8">
        <div className="text-center space-y-6 max-w-4xl mx-auto">
          <div className="flex justify-center">
            <div className="p-4 rounded-full bg-primary/10 glow-effect">
              <Shield className="w-16 h-16 text-primary" />
            </div>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold glow-text bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent">
            Student Tracker
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
            Футуристическая система учёта студентов для мероприятий с QR-кодами и современным интерфейсом
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              className="glow-effect text-lg px-8"
              onClick={() => navigate('/auth')}
            >
              <Zap className="w-5 h-5 mr-2" />
              Войти в систему
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="text-lg px-8 cyber-border"
              onClick={() => navigate('/admin/login')}
            >
              <Settings className="w-5 h-5 mr-2" />
              Панель администратора
            </Button>
          </div>
          
          <div className="flex justify-center mt-4">
            <Button 
              size="sm" 
              variant="ghost" 
              className="text-purple-400 hover:text-purple-300 border border-purple-400/30 hover:border-purple-400/60"
              onClick={() => navigate('/live')}
            >
              <Users className="w-4 h-4 mr-2" />
              Live Регистрация
            </Button>
          </div>
          
          <div className="flex justify-center mt-4">
            <Button 
              size="sm" 
              variant="ghost" 
              className="text-muted-foreground hover:text-primary"
              onClick={() => {
                const element = document.getElementById('features');
                element?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              Узнать больше
            </Button>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div id="features" className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 glow-text">
            Ключевые возможности
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Современное решение для управления участниками мероприятий
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
          <Card className="cyber-border bg-card/90 backdrop-blur-sm hover:glow-effect transition-all duration-300">
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <QrCode className="w-6 h-6 text-primary" />
              </div>
              <CardTitle>QR-коды</CardTitle>
              <CardDescription>
                Генерация и сканирование QR-кодов для быстрой регистрации участников
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>• Уникальные коды для каждого участника</li>
                <li>• Мгновенное сканирование</li>
                <li>• Безопасная аутентификация</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="cyber-border bg-card/90 backdrop-blur-sm hover:glow-effect transition-all duration-300">
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-secondary/10 flex items-center justify-center mb-4">
                <Shield className="w-6 h-6 text-secondary" />
              </div>
              <CardTitle>4-значная активация</CardTitle>
              <CardDescription>
                Простая и безопасная система активации профилей студентов
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>• Коды активации от организаторов</li>
                <li>• Первичная регистрация</li>
                <li>• Последующий вход по паролю</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="cyber-border bg-card/90 backdrop-blur-sm hover:glow-effect transition-all duration-300">
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-accent" />
              </div>
              <CardTitle>Управление профилями</CardTitle>
              <CardDescription>
                Полная система управления данными студентов и их профилями
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>• ФИО, возраст, номер комнаты</li>
                <li>• Загрузка фотографий</li>
                <li>• Отслеживание статуса</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* CTA Section */}
      <div className="container mx-auto px-4 py-16">
        <Card className="cyber-border bg-card/90 backdrop-blur-sm max-w-2xl mx-auto">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Готовы начать?</CardTitle>
            <CardDescription>
              Войдите в систему с помощью кода активации от организатора
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button 
              size="lg" 
              className="glow-effect"
              onClick={() => navigate('/auth')}
            >
              Активировать профиль
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default HomePage 