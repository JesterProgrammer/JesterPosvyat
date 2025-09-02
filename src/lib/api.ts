// API клиент для взаимодействия с бэкендом
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  // Получение токена из localStorage
  private getToken(): string | null {
    return localStorage.getItem('authToken');
  }

  // Базовые заголовки для запросов
  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    const token = this.getToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    return headers;
  }

  // Базовый метод для HTTP запросов
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    const config: RequestInit = {
      headers: this.getHeaders(),
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // GET запрос
  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  // POST запрос
  async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  // PUT запрос
  async put<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  // DELETE запрос
  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }

  // Загрузка файла
  async uploadFile<T>(endpoint: string, file: File): Promise<T> {
    const formData = new FormData();
    formData.append('file', file);

    const url = `${this.baseURL}${endpoint}`;
    const token = this.getToken();
    
    const config: RequestInit = {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('File upload failed:', error);
      throw error;
    }
  }
}

// Создаем экземпляр API клиента
export const apiClient = new ApiClient(API_BASE_URL);

// Типы для API ответов
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface Student {
  uid: string;
  participantId: string;
  fullName: string;
  email: string;
  roomNumber: string;
  age: number;
  photoUrl?: string;
  willParticipate?: 'yes' | 'no' | 'maybe';
  willDrink?: 'yes' | 'no' | 'maybe';
  status: 'pending' | 'active' | 'completed';
  checkedIn: boolean;
  checkInTime?: string;
  registeredAt: string;
}

export interface QRCode {
  id: string;
  participantId: string;
  eventId: string;
  type: string;
  qrDataUrl: string;
  activationCode?: string;
  status: 'generated' | 'scanned' | 'activated';
  generatedAt: string;
  scannedAt?: string;
  activatedAt?: string;
}

export interface AuthResponse {
  message: string;
  student: Student;
  token: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  activationCode: string;
  email: string;
  fullName: string;
  roomNumber: string;
  age: number;
  willParticipate?: 'yes' | 'no' | 'maybe';
  willDrink?: 'yes' | 'no' | 'maybe';
}

export interface ProfileUpdateRequest {
  fullName?: string;
  roomNumber?: string;
  age?: number;
  willParticipate?: 'yes' | 'no' | 'maybe';
  willDrink?: 'yes' | 'no' | 'maybe';
}

