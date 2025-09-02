import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useAdminStore } from '@/store/admin-store';
import { Shield, UserCheck, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export const AdminLogin: React.FC = () => {
  const { toast } = useToast();
  const { isAdminAuthenticated, loginAdmin } = useAdminStore();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Redirect if already authenticated
  if (isAdminAuthenticated) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email.trim()) {
      toast({
        title: "Ошибка",
        description: "Введите email администратора",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsLoading(true);
      const success = await loginAdmin(email);
      
      if (success) {
        toast({
          title: "Вход выполнен",
          description: "Добро пожаловать в панель администратора",
        });
      } else {
        toast({
          title: "Ошибка входа",
          description: "Неверные данные администратора",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Ошибка",
        description: "Не удалось войти в систему",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 flex items-center justify-center p-4">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICAgIDxnIGZpbGw9Im5vbmUiIGZpbGwtcnVsZT0iZXZlbm9kZCI+CiAgICAgICAgPGcgZmlsbD0iIzAwRjVGRiIgZmlsbC1vcGFjaXR5PSIwLjEiPgogICAgICAgICAgICA8Y2lyY2xlIGN4PSIzMCIgY3k9IjMwIiByPSIyIi8+CiAgICAgICAgPC9nPgogICAgPC9nPgo8L3N2Zz4=')] bg-repeat"></div>
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Back to Home */}
        <div className="mb-6">
          <Link 
            to="/" 
            className="inline-flex items-center text-cyan-300 hover:text-cyan-200 transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            На главную
          </Link>
        </div>

        <Card className="bg-slate-900/80 backdrop-blur-sm border-cyan-800/30 shadow-2xl shadow-cyan-500/10">
          <CardHeader className="text-center space-y-4">
            <div className="flex justify-center">
              <div className="p-3 bg-cyan-900/30 rounded-full border border-cyan-800/50">
                <Shield className="h-8 w-8 text-cyan-400" />
              </div>
            </div>
            <div>
              <CardTitle className="text-2xl font-bold text-cyan-300">
                Панель администратора
              </CardTitle>
              <CardDescription className="text-slate-400 mt-2">
                Войдите для управления системой учёта студентов
              </CardDescription>
            </div>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-cyan-300 font-medium">
                  Email администратора
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@event.com"
                  className="bg-slate-800/50 border-cyan-800/30 text-white placeholder-slate-500 focus:border-cyan-500 focus:ring-cyan-500/20"
                  disabled={isLoading}
                />
              </div>

              <Button 
                type="submit" 
                className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white font-medium shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/30 transition-all"
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                    Вход...
                  </div>
                ) : (
                  <div className="flex items-center">
                    <UserCheck className="h-4 w-4 mr-2" />
                    Войти в систему
                  </div>
                )}
              </Button>
            </form>

            {/* Demo Credentials */}
            <div className="mt-6 p-4 bg-slate-800/30 rounded border border-cyan-800/20">
              <p className="text-xs text-slate-400 mb-2">Тестовые данные для входа:</p>
              <div className="space-y-1 text-xs">
                <div className="text-cyan-300 font-mono">admin@event.com</div>
                <div className="text-cyan-300 font-mono">organizer@event.com</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Features Preview */}
        <div className="mt-6 grid grid-cols-1 gap-3 text-center">
          <div className="flex items-center justify-center text-slate-400 text-sm">
            <div className="h-px bg-gradient-to-r from-transparent via-cyan-800/30 to-transparent flex-1"></div>
            <span className="px-3">Возможности системы</span>
            <div className="h-px bg-gradient-to-r from-transparent via-cyan-800/30 to-transparent flex-1"></div>
          </div>
          <div className="grid grid-cols-3 gap-4 text-xs text-slate-400">
            <div className="flex flex-col items-center">
              <div className="w-8 h-8 bg-cyan-900/20 rounded border border-cyan-800/30 flex items-center justify-center mb-2">
                <Shield className="h-4 w-4 text-cyan-400" />
              </div>
              <span>QR коды</span>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-8 h-8 bg-cyan-900/20 rounded border border-cyan-800/30 flex items-center justify-center mb-2">
                <UserCheck className="h-4 w-4 text-cyan-400" />
              </div>
              <span>Сканирование</span>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-8 h-8 bg-cyan-900/20 rounded border border-cyan-800/30 flex items-center justify-center mb-2">
                <Shield className="h-4 w-4 text-cyan-400" />
              </div>
              <span>Управление</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};