import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Star, Users, Clock } from 'lucide-react';
import { table } from '@devvai/devv-code-backend';

interface Student {
  _id: string;
  _uid: string;
  full_name: string;
  room_number: string;
  age: number;
  photo_url?: string;
  will_participate: string;
  will_drink: string;
  registered_at: string;
  status: string;
}

export default function LiveRegistrationPage() {
  const navigate = useNavigate();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [newStudentAnimation, setNewStudentAnimation] = useState<string | null>(null);

  const fetchStudents = async () => {
    try {
      // Получаем всех завершивших регистрацию студентов, отсортированных по времени
      const response = await table.getItems('ewvdsaxg9jpc', {
        query: {
          status: 'completed'
        },
        sort: '_id',
        order: 'desc' // Новые студенты первыми
      });

      const currentStudents = (response.items || []) as Student[];
      
      // Проверяем есть ли новые студенты
      if (students.length > 0 && currentStudents.length > students.length) {
        const newStudent = currentStudents.find(student => 
          !students.some(existing => existing._id === student._id)
        );
        if (newStudent) {
          setNewStudentAnimation(newStudent._id);
          setTimeout(() => setNewStudentAnimation(null), 1000);
        }
      }
      
      setStudents(currentStudents);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching students:', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
    
    // Обновляем данные каждые 2 секунды для real-time эффекта
    const interval = setInterval(fetchStudents, 2000);
    
    return () => clearInterval(interval);
  }, [students.length]);

  const getStudentCardClass = (student: Student) => {
    const baseClass = "relative p-6 rounded-2xl backdrop-blur-sm border transition-all duration-500 transform";
    const animationClass = newStudentAnimation === student._id ? "animate-in slide-in-from-top-5 fade-in duration-1000" : "";
    
    if (student.will_participate === 'yes') {
      return `${baseClass} ${animationClass} bg-gradient-to-br from-purple-900/20 to-pink-900/20 border-purple-400/30 shadow-lg shadow-purple-500/10`;
    }
    
    return `${baseClass} ${animationClass} bg-gradient-to-br from-slate-900/20 to-gray-900/20 border-gray-400/30 shadow-lg shadow-gray-500/10`;
  };

  const participationStats = {
    total: students.length,
    participating: students.filter(s => s.will_participate === 'yes').length,
    drinking: students.filter(s => s.will_drink === 'yes').length
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-900 to-black p-4">
      {/* Header */}
      <div className="container mx-auto max-w-6xl">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/')}
              className="text-gray-400 hover:text-white border border-gray-600 hover:border-gray-400"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Назад
            </Button>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Live Регистрация
              </h1>
              <p className="text-gray-400 text-sm mt-1">
                Отслеживание регистрации студентов в реальном времени
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="flex gap-6 text-center">
            <div className="bg-gradient-to-br from-blue-900/20 to-cyan-900/20 border border-blue-400/30 rounded-xl p-4">
              <Users className="w-6 h-6 text-blue-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-white">{participationStats.total}</div>
              <div className="text-xs text-gray-400">Всего</div>
            </div>
            <div className="bg-gradient-to-br from-purple-900/20 to-pink-900/20 border border-purple-400/30 rounded-xl p-4">
              <Users className="w-6 h-6 text-purple-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-white">{participationStats.participating}</div>
              <div className="text-xs text-gray-400">Посвят</div>
            </div>
            <div className="bg-gradient-to-br from-amber-900/20 to-orange-900/20 border border-amber-400/30 rounded-xl p-4">
              <Star className="w-6 h-6 text-amber-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-white">{participationStats.drinking}</div>
              <div className="text-xs text-gray-400">Пьющие</div>
            </div>
          </div>
        </div>

        {/* Live indicator */}
        <div className="flex items-center justify-center mb-8">
          <div className="flex items-center gap-3 bg-gradient-to-r from-red-900/20 to-pink-900/20 border border-red-400/30 rounded-full px-6 py-3">
            <div className="w-3 h-3 bg-red-400 rounded-full animate-pulse"></div>
            <span className="text-red-400 font-medium">LIVE</span>
            <Clock className="w-4 h-4 text-red-400" />
          </div>
        </div>

        {/* Students Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400"></div>
          </div>
        ) : students.length === 0 ? (
          <div className="text-center py-20">
            <Users className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 text-lg">Пока нет зарегистрированных студентов</p>
            <p className="text-gray-600 text-sm mt-2">Студенты будут появляться здесь после завершения регистрации</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 max-w-2xl mx-auto">
            {students.map((student, index) => (
              <div
                key={student._id}
                className={getStudentCardClass(student)}
                style={{
                  animationDelay: `${index * 100}ms`,
                  width: '100%',
                  maxWidth: '500px'
                }}
              >
                {/* Drinking star indicator */}
                {student.will_drink === 'yes' && (
                  <div className="absolute -top-2 -right-2">
                    <div className="bg-gradient-to-r from-amber-400 to-orange-400 rounded-full p-2 shadow-lg shadow-amber-500/20">
                      <Star className="w-4 h-4 text-white fill-current" />
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-4">
                  {/* Avatar */}
                  <div className="relative">
                    {student.photo_url ? (
                      <img
                        src={student.photo_url}
                        alt={student.full_name}
                        className="w-16 h-16 rounded-full object-cover border-2 border-gray-400/30"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gray-700 to-gray-800 border-2 border-gray-400/30 flex items-center justify-center">
                        <Users className="w-8 h-8 text-gray-400" />
                      </div>
                    )}
                    
                    {/* Participation indicator */}
                    {student.will_participate === 'yes' && (
                      <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full border-2 border-gray-900 flex items-center justify-center">
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                      </div>
                    )}
                  </div>

                  {/* Student Info */}
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-white mb-1">
                      {student.full_name}
                    </h3>
                    <div className="flex items-center gap-4 text-sm text-gray-400">
                      <span>Комната: {student.room_number}</span>
                      <span>Возраст: {student.age}</span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-gray-500 mt-2">
                      <span>
                        Регистрация: {new Date(student.registered_at).toLocaleString('ru-RU')}
                      </span>
                    </div>
                  </div>

                  {/* Status indicators */}
                  <div className="flex flex-col gap-2">
                    {student.will_participate === 'yes' && (
                      <div className="bg-gradient-to-r from-purple-400/20 to-pink-400/20 border border-purple-400/30 rounded-full px-3 py-1">
                        <span className="text-purple-300 text-xs font-medium">Посвят</span>
                      </div>
                    )}
                    {student.will_drink === 'yes' && (
                      <div className="bg-gradient-to-r from-amber-400/20 to-orange-400/20 border border-amber-400/30 rounded-full px-3 py-1">
                        <span className="text-amber-300 text-xs font-medium">Алкоголь</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}