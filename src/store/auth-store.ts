import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { auth, table } from '@devvai/devv-code-backend';
import QRCode from 'qrcode';

export interface User {
  projectId: string;
  uid: string;
  name: string;
  email: string;
  createdTime: number;
  lastLoginTime: number;
}

export interface Student {
  _id: string;
  _uid: string;
  activation_code: string;
  email?: string;
  full_name?: string;
  room_number?: string;
  age?: number;
  photo_url?: string;
  will_participate?: string;
  will_drink?: string;
  status: 'pending' | 'active' | 'completed';
  event_id: string;
  participant_id: string;
  password_hash?: string;
  registered_at: string;
  last_login?: string;
}

interface AuthState {
  // System auth state
  user: User | null;
  isAuthenticated: boolean;
  
  // Student profile state
  student: Student | null;
  isStudentRegistered: boolean;
  studentQRCode: string | null;
  
  // Actions
  login: (email: string, code: string) => Promise<User>;
  logout: () => Promise<void>;
  setStudent: (student: Student) => void;
  clearStudent: () => void;
  updateStudentProfile: (profileData: {
    full_name: string;
    room_number: string;
    age: number;
    photo_url?: string;
    will_participate?: string;
    will_drink?: string;
  }) => Promise<void>;
  loadStudentProfile: () => Promise<void>;
  generateStudentQRCode: () => Promise<string>;
  refreshStudentQRCode: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      student: null,
      isStudentRegistered: false,
      studentQRCode: null,
      
      login: async (email: string, code: string) => {
        try {
          const response = await auth.verifyOTP(email, code);
          set({ 
            user: response.user, 
            isAuthenticated: true 
          });
          return response.user;
        } catch (error) {
          console.error('Login failed:', error);
          throw error;
        }
      },
      
      logout: async () => {
        try {
          await auth.logout();
          set({ 
            user: null, 
            isAuthenticated: false,
            student: null,
            isStudentRegistered: false
          });
        } catch (error) {
          console.error('Logout failed:', error);
          throw error;
        }
      },
      
      setStudent: (student: Student) => {
        set({ 
          student, 
          isStudentRegistered: student.status === 'completed'
        });
      },
      
      clearStudent: () => {
        set({ 
          student: null, 
          isStudentRegistered: false 
        });
      },

      updateStudentProfile: async (profileData) => {
        const { student, user } = get();
        if (!student || !user) {
          throw new Error('Нет активного студента или пользователя');
        }

        try {
          const updatedData = {
            _uid: student._uid,
            _id: student._id,
            ...profileData,
            status: 'completed' as const, // Mark as completed after profile completion
            last_login: new Date().toISOString()
          };

          await table.updateItem('ewvdsaxg9jpc', updatedData);
          
          // Update local state
          const updatedStudent = {
            ...student,
            ...profileData,
            status: 'completed' as const
          };
          
          set({ 
            student: updatedStudent,
            isStudentRegistered: true
          });
        } catch (error) {
          console.error('Failed to update profile:', error);
          throw error;
        }
      },

      loadStudentProfile: async () => {
        const { user } = get();
        if (!user) {
          throw new Error('Пользователь не авторизован');
        }

        try {
          const response = await table.getItems('ewvdsaxg9jpc', {
            query: { _uid: user.uid },
            limit: 1
          });

          if (response.items && response.items.length > 0) {
            const studentData = response.items[0] as Student;
            set({ 
              student: studentData,
              isStudentRegistered: studentData.status === 'completed'
            });
          }
        } catch (error) {
          console.error('Failed to load student profile:', error);
          throw error;
        }
      },

      generateStudentQRCode: async () => {
        const { student } = get();
        
        if (!student || student.status !== 'completed') {
          throw new Error('Student profile is not completed');
        }

        try {
          const qrData = {
            participant_id: student.participant_id,
            event_id: student.event_id,
            type: 'student_registration',
            student_id: student._id,
            generated_at: new Date().toISOString()
          };

          const qrString = JSON.stringify(qrData);
          const qrDataUrl = await QRCode.toDataURL(qrString, {
            width: 256,
            margin: 2,
            color: {
              dark: '#00F5FF', // Cyan color to match theme
              light: '#0A0A0A'
            }
          });

          set({ studentQRCode: qrDataUrl });
          return qrDataUrl;
        } catch (error) {
          console.error('QR code generation error:', error);
          throw error;
        }
      },

      refreshStudentQRCode: async () => {
        try {
          await get().generateStudentQRCode();
        } catch (error) {
          console.error('Failed to refresh QR code:', error);
          throw error;
        }
      }
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        student: state.student,
        isStudentRegistered: state.isStudentRegistered,
        studentQRCode: state.studentQRCode
      })
    }
  )
);