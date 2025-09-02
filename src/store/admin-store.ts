import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import QRCode from 'qrcode';
import { auth, table } from '@devvai/devv-code-backend';

interface QRCodeData {
  participant_id: string;
  event_id: string;
  generated_at: string;
  qr_data_url: string;
  activation_code?: string;
  status: 'generated' | 'scanned' | 'activated';
}

interface AdminState {
  // Admin authentication
  isAdminAuthenticated: boolean;
  adminEmail: string | null;
  
  // QR Code management
  generatedQRCodes: QRCodeData[];
  currentEventId: string;
  
  // Participant management
  participants: any[];
  scannedParticipants: string[];
  checkedInParticipants: string[];
  
  // Actions
  loginAdmin: (email: string) => Promise<boolean>;
  logoutAdmin: () => void;
  generateQRCode: (participantId?: string) => Promise<QRCodeData>;
  generateBulkQRCodes: (count: number) => Promise<QRCodeData[]>;
  scanQRCode: (qrData: string) => Promise<{ success: boolean; data?: any; message: string }>;
  createActivationCode: (participantId: string) => Promise<string>;
  loadParticipants: () => Promise<void>;
  updateParticipantStatus: (participantId: string, status: string) => Promise<void>;
  
  // Check-in functionality
  scanForCheckIn: (qrData: string) => Promise<{ success: boolean; data?: any; message: string }>;
  checkInStudent: (participantId: string) => Promise<{ success: boolean; message: string }>;
  loadCheckedInStudents: () => Promise<void>;
}

const generateParticipantId = (): string => {
  return 'PART' + Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
};

const generateActivationCode = (): string => {
  return Math.floor(1000 + Math.random() * 9000).toString();
};

export const useAdminStore = create<AdminState>()(
  persist(
    (set, get) => ({
      isAdminAuthenticated: false,
      adminEmail: null,
      generatedQRCodes: [],
      currentEventId: 'EVENT_2025',
      participants: [],
      scannedParticipants: [],
      checkedInParticipants: [],

      loginAdmin: async (email: string) => {
        try {
          // For MVP, we'll use a simple admin check
          // In production, this would integrate with proper admin authentication
          const adminEmails = ['admin@event.com', 'organizer@event.com'];
          
          if (adminEmails.includes(email.toLowerCase())) {
            set({ isAdminAuthenticated: true, adminEmail: email });
            return true;
          }
          return false;
        } catch (error) {
          console.error('Admin login error:', error);
          return false;
        }
      },

      logoutAdmin: () => {
        set({ 
          isAdminAuthenticated: false, 
          adminEmail: null,
          generatedQRCodes: [],
          participants: [],
          scannedParticipants: [],
          checkedInParticipants: []
        });
      },

      generateQRCode: async (participantId?: string) => {
        try {
          const { currentEventId } = get();
          const newParticipantId = participantId || generateParticipantId();
          
          const qrData = {
            participant_id: newParticipantId,
            event_id: currentEventId,
            type: 'student_registration',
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

          const newQRCode: QRCodeData = {
            participant_id: newParticipantId,
            event_id: currentEventId,
            generated_at: new Date().toISOString(),
            qr_data_url: qrDataUrl,
            status: 'generated'
          };

          set(state => ({
            generatedQRCodes: [...state.generatedQRCodes, newQRCode]
          }));

          return newQRCode;
        } catch (error) {
          console.error('QR code generation error:', error);
          throw error;
        }
      },

      generateBulkQRCodes: async (count: number) => {
        try {
          const qrCodes: QRCodeData[] = [];
          
          for (let i = 0; i < count; i++) {
            const qrCode = await get().generateQRCode();
            qrCodes.push(qrCode);
          }
          
          return qrCodes;
        } catch (error) {
          console.error('Bulk QR generation error:', error);
          throw error;
        }
      },

      scanQRCode: async (qrData: string) => {
        try {
          const parsedData = JSON.parse(qrData);
          
          if (parsedData.type !== 'student_registration') {
            return { success: false, message: 'Invalid QR code type' };
          }

          const { participant_id, event_id } = parsedData;
          const { currentEventId, scannedParticipants } = get();

          if (event_id !== currentEventId) {
            return { success: false, message: 'QR code is for a different event' };
          }

          if (scannedParticipants.includes(participant_id)) {
            return { success: false, message: 'This QR code has already been scanned' };
          }

          // Generate activation code
          const activationCode = generateActivationCode();

          // Update QR code status
          set(state => ({
            generatedQRCodes: state.generatedQRCodes.map(qr => 
              qr.participant_id === participant_id 
                ? { ...qr, status: 'scanned', activation_code: activationCode }
                : qr
            ),
            scannedParticipants: [...state.scannedParticipants, participant_id]
          }));

          return {
            success: true,
            data: {
              participant_id,
              activation_code: activationCode,
              event_id
            },
            message: `Activation code generated: ${activationCode}`
          };
        } catch (error) {
          console.error('QR scan error:', error);
          return { success: false, message: 'Invalid QR code format' };
        }
      },

      createActivationCode: async (participantId: string) => {
        try {
          const activationCode = generateActivationCode();
          
          // Update the QR code with activation code
          set(state => ({
            generatedQRCodes: state.generatedQRCodes.map(qr => 
              qr.participant_id === participantId 
                ? { ...qr, activation_code: activationCode, status: 'scanned' }
                : qr
            )
          }));

          return activationCode;
        } catch (error) {
          console.error('Activation code creation error:', error);
          throw error;
        }
      },

      loadParticipants: async () => {
        try {
          // Load participants from the students table
          const response = await table.getItems('ewvdsaxg9jpc');
          set({ participants: response.items || [] });
        } catch (error) {
          console.error('Load participants error:', error);
        }
      },

      updateParticipantStatus: async (participantId: string, status: string) => {
        try {
          // This would update participant status in the database
          // For now, we'll update local state
          set(state => ({
            participants: state.participants.map(p => 
              p.participant_id === participantId 
                ? { ...p, status }
                : p
            )
          }));
        } catch (error) {
          console.error('Update participant status error:', error);
          throw error;
        }
      },

      scanForCheckIn: async (qrData: string) => {
        try {
          const parsedData = JSON.parse(qrData);
          const { adminEmail } = get();
          
          if (parsedData.type !== 'student_registration') {
            return { success: false, message: 'Invalid QR code type' };
          }

          const { participant_id, event_id } = parsedData;
          const { currentEventId, checkedInParticipants } = get();

          if (event_id !== currentEventId) {
            return { success: false, message: 'QR code is for a different event' };
          }

          if (checkedInParticipants.includes(participant_id)) {
            return { success: false, message: 'Student already checked in' };
          }

          // Find the student in the database
          const response = await table.getItems('ewvdsaxg9jpc');
          const student = response.items?.find((item: any) => item.participant_id === participant_id);
          
          if (!student) {
            return { success: false, message: 'Student not found in database' };
          }

          if (student.status !== 'completed') {
            return { success: false, message: 'Student has not completed registration' };
          }

          // Perform check-in
          const checkInResult = await get().checkInStudent(participant_id);
          
          if (checkInResult.success) {
            return {
              success: true,
              data: {
                participant_id,
                student_name: student.full_name,
                room_number: student.room_number,
                will_participate: student.will_participate,
                will_drink: student.will_drink
              },
              message: `${student.full_name} successfully checked in!`
            };
          } else {
            return checkInResult;
          }
        } catch (error) {
          console.error('Check-in scan error:', error);
          return { success: false, message: 'Invalid QR code format' };
        }
      },

      checkInStudent: async (participantId: string) => {
        try {
          const { adminEmail } = get();
          const checkInTime = new Date().toISOString();
          
          // Update student record in database
          const response = await table.getItems('ewvdsaxg9jpc');
          const student = response.items?.find((item: any) => item.participant_id === participantId);
          
          if (!student) {
            return { success: false, message: 'Student not found' };
          }

          // Update student with check-in information
          await table.updateItem('ewvdsaxg9jpc', {
            _uid: student._uid,
            _id: student._id,
            checked_in: 'yes',
            check_in_time: checkInTime,
            checked_in_by: adminEmail || 'admin'
          });

          // Update local state
          set(state => ({
            checkedInParticipants: [...state.checkedInParticipants, participantId],
            participants: state.participants.map(p => 
              p.participant_id === participantId 
                ? { 
                    ...p, 
                    checked_in: 'yes', 
                    check_in_time: checkInTime,
                    checked_in_by: adminEmail 
                  }
                : p
            )
          }));

          return { success: true, message: 'Student checked in successfully' };
        } catch (error) {
          console.error('Check-in error:', error);
          return { success: false, message: 'Failed to check in student' };
        }
      },

      loadCheckedInStudents: async () => {
        try {
          const response = await table.getItems('ewvdsaxg9jpc');
          const checkedInStudents = response.items?.filter((item: any) => item.checked_in === 'yes') || [];
          const checkedInIds = checkedInStudents.map((student: any) => student.participant_id);
          
          set({ checkedInParticipants: checkedInIds });
        } catch (error) {
          console.error('Load checked-in students error:', error);
        }
      }
    }),
    {
      name: 'admin-storage',
      partialize: (state) => ({
        isAdminAuthenticated: state.isAdminAuthenticated,
        adminEmail: state.adminEmail,
        generatedQRCodes: state.generatedQRCodes,
        currentEventId: state.currentEventId,
        scannedParticipants: state.scannedParticipants,
        checkedInParticipants: state.checkedInParticipants
      })
    }
  )
);