import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { useToast } from '@/hooks/use-toast';
import { useAuthStore } from '@/store/auth-store';
import { Loader2, Shield, Zap, Mail } from 'lucide-react';

type AuthStep = 'activation' | 'email' | 'otp';

export default function AuthPage() {
  const [step, setStep] = useState<AuthStep>('activation');
  const [loading, setLoading] = useState(false);
  const [activationCode, setActivationCode] = useState('');
  const [email, setEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const { toast } = useToast();
  const { login, isAuthenticated, isStudentRegistered } = useAuthStore();

  // Redirect if already authenticated
  if (isAuthenticated) {
    if (isStudentRegistered) {
      return <Navigate to="/dashboard" replace />;
    } else {
      return <Navigate to="/profile-setup" replace />;
    }
  }

  const handleActivationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (activationCode.length !== 4) {
      toast({
        title: "Ошибка",
        description: "Введите 4-значный код активации",
        variant: "destructive"
      });
      return;
    }
    
    setLoading(true);
    try {
      // Verify the activation code with admin store
      const { useAdminStore } = await import('@/store/admin-store');
      const adminStore = useAdminStore.getState();
      
      // Find QR code with matching activation code
      const matchingQR = adminStore.generatedQRCodes.find(
        qr => qr.activation_code === activationCode && qr.status === 'scanned'
      );
      
      if (!matchingQR) {
        throw new Error('Неверный код активации или код не был отсканирован организатором');
      }
      
      // Store participant info for later use
      setStep('email');
      toast({
        title: "Код активации подтверждён",
        description: "Теперь введите email для входа в систему"
      });
    } catch (error) {
      toast({
        title: "Ошибка активации",
        description: error instanceof Error ? error.message : "Неверный код активации",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast({
        title: "Ошибка",
        description: "Введите email",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      // Send OTP to email
      const { auth } = await import('@devvai/devv-code-backend');
      await auth.sendOTP(email);
      setStep('otp');
      toast({
        title: "Код отправлен",
        description: "Проверьте почту и введите код подтверждения"
      });
    } catch (error) {
      toast({
        title: "Ошибка",
        description: "Не удалось отправить код подтверждения",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.length !== 6) {
      toast({
        title: "Ошибка", 
        description: "Введите 6-значный код подтверждения",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);    
    try {
      await login(email, otpCode);
      toast({
        title: "Успешно",
        description: "Добро пожаловать в систему!"
      });
      // Redirect will be handled by useEffect
    } catch (error) {
      toast({
        title: "Ошибка",
        description: "Неверный код подтверждения",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 'activation':
        return (
          <div key="activation" className="space-y-6">
            <div className="text-center space-y-2">
              <Shield className="w-12 h-12 mx-auto text-primary glow-effect" />
              <h2 className="text-2xl font-bold glow-text">Активация профиля</h2>
              <p className="text-muted-foreground">
                Введите 4-значный код, полученный от организатора
              </p>
            </div>
            
            <form onSubmit={handleActivationSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="activation-code">Код активации</Label>
                <InputOTP
                  value={activationCode}
                  onChange={setActivationCode}
                  maxLength={4}
                  className="justify-center"
                >
                  <InputOTPGroup>
                    <InputOTPSlot index={0} className="cyber-border" />
                    <InputOTPSlot index={1} className="cyber-border" />
                    <InputOTPSlot index={2} className="cyber-border" />
                    <InputOTPSlot index={3} className="cyber-border" />
                  </InputOTPGroup>
                </InputOTP>
              </div>
              
              <Button 
                type="submit" 
                className="w-full glow-effect" 
                disabled={loading || activationCode.length !== 4}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Проверка...
                  </>
                ) : (
                  'Активировать'
                )}
              </Button>
            </form>
          </div>
        );
        
      case 'email':
        return (
          <div key="email" className="space-y-6">
            <div className="text-center space-y-2">
              <Mail className="w-12 h-12 mx-auto text-secondary glow-effect" />
              <h2 className="text-2xl font-bold glow-text">Вход в систему</h2>
              <p className="text-muted-foreground">
                Укажите email для получения кода подтверждения
              </p>
            </div>
            
            <form onSubmit={handleEmailSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="cyber-border"
                  placeholder="student@example.com"
                  required
                />
              </div>
              
              <Button 
                type="submit" 
                className="w-full glow-effect"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Отправка...
                  </>
                ) : (
                  'Отправить код'
                )}
              </Button>
            </form>
            
            <Button 
              variant="ghost" 
              onClick={() => setStep('activation')}
              className="w-full"
            >
              Назад к активации
            </Button>
          </div>
        );

      case 'otp':
        return (
          <div key="otp" className="space-y-6">
            <div className="text-center space-y-2">
              <Shield className="w-12 h-12 mx-auto text-primary glow-effect" />
              <h2 className="text-2xl font-bold glow-text">Подтверждение</h2>
              <p className="text-muted-foreground">
                Введите 6-значный код, отправленный на {email}
              </p>
            </div>
            
            <form onSubmit={handleOtpSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="otp-code">Код подтверждения</Label>
                <Input
                  id="otp-code"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="123456"
                  maxLength={6}
                  className="cyber-border text-center font-mono text-lg tracking-widest"
                />
              </div>
              
              <Button 
                type="submit" 
                className="w-full glow-effect"
                disabled={loading || otpCode.length !== 6}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Проверка...
                  </>
                ) : (
                  'Войти'
                )}
              </Button>
            </form>
            
            <div className="flex gap-2">
              <Button 
                variant="ghost" 
                onClick={() => setStep('email')}
                className="flex-1"
              >
                Назад
              </Button>
              <Button 
                variant="outline" 
                onClick={handleEmailSubmit}
                disabled={loading}
                className="flex-1"
              >
                Отправить повторно
              </Button>
            </div>
          </div>
        );
        
      default:
        return (
          <div className="text-center space-y-4">
            <h2 className="text-xl font-semibold">Функция в разработке</h2>
            <p className="text-muted-foreground">
              Этот функционал будет доступен в следующей фазе
            </p>
            <Button onClick={() => setStep('activation')} variant="outline">
              Вернуться к активации
            </Button>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-background via-background to-card/50">
      <div className="w-full max-w-md">
        <Card className="cyber-border bg-card/90 backdrop-blur-sm">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Student Tracker
            </CardTitle>
            <CardDescription>
              Система учёта студентов мероприятия
            </CardDescription>
          </CardHeader>
          <CardContent>
            {renderStep()}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}