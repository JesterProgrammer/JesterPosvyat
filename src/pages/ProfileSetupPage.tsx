import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuthStore } from '@/store/auth-store';
import { useToast } from '@/hooks/use-toast';
import ProfileEditForm from '@/components/ProfileEditForm';
import { UserCheck, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ProfileSetupPage() {
  const { student, user, loadStudentProfile } = useAuthStore();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [showSetupForm, setShowSetupForm] = useState(false);

  useEffect(() => {
    if (user && !student) {
      loadStudentProfile()
        .catch(() => {
          // If no profile exists, we'll need to create one
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [user, student, loadStudentProfile]);

  // Redirect if user is not authenticated
  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  // Redirect if profile is already complete
  if (student?.status === 'completed') {
    return <Navigate to="/dashboard" replace />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-card/30 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Загрузка профиля...</p>
        </div>
      </div>
    );
  }

  const handleProfileCompleted = () => {
    setShowSetupForm(false);
    toast({
      title: "Профиль настроен!",
      description: "Добро пожаловать в систему"
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-card/30 p-4">
      <div className="container mx-auto max-w-md space-y-6">
        {/* Welcome Card */}
        <Card className="cyber-border bg-card/90 backdrop-blur-sm text-center">
          <CardHeader>
            <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <UserCheck className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="text-2xl glow-text">Завершите регистрацию</CardTitle>
            <CardDescription>
              Заполните профиль для активации учётной записи
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-4">
            <div className="text-left space-y-3">
              <p className="text-sm text-muted-foreground">
                Для завершения регистрации необходимо указать:
              </p>
              <ul className="text-sm space-y-2">
                <li className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full" />
                  Полное имя (ФИО)
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full" />
                  Номер комнаты
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full" />
                  Возраст
                </li>
                <li className="flex items-center gap-2 text-muted-foreground">
                  <div className="w-2 h-2 bg-muted rounded-full" />
                  Фото (опционально)
                </li>
              </ul>
            </div>

            <Button 
              className="w-full"
              onClick={() => setShowSetupForm(true)}
            >
              Заполнить профиль
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </CardContent>
        </Card>

        {/* Student Info Card (if exists) */}
        {student && (
          <Card className="cyber-border bg-card/90 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-lg">Информация об активации</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Код активации:</span>
                  <p className="font-mono text-lg">{student.activation_code}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">ID участника:</span>
                  <p className="font-mono text-xs">{student.participant_id}</p>
                </div>
              </div>
              
              <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                <p className="text-sm text-yellow-700 dark:text-yellow-300">
                  После заполнения профиля ваша учётная запись будет активирована
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Profile Setup Modal */}
        {showSetupForm && (
          <ProfileEditForm 
            onClose={() => setShowSetupForm(false)}
            onSave={handleProfileCompleted}
          />
        )}
      </div>
    </div>
  );
}