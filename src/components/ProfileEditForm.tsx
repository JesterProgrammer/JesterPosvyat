import React, { useState, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Checkbox } from '@/components/ui/checkbox';
import { useAuthStore } from '@/store/auth-store';
import { useToast } from '@/hooks/use-toast';
import { upload } from '@devvai/devv-code-backend';
import { Camera, Save, X, Loader2, Star, Users } from 'lucide-react';

interface ProfileEditFormProps {
  onClose: () => void;
  onSave: () => void;
}

export default function ProfileEditForm({ onClose, onSave }: ProfileEditFormProps) {
  const { student, updateStudentProfile } = useAuthStore();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    full_name: student?.full_name || '',
    room_number: student?.room_number || '',
    age: student?.age?.toString() || '',
    photo_url: student?.photo_url || '',
    will_participate: student?.will_participate === 'yes',
    will_drink: student?.will_drink === 'yes'
  });

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string>(student?.photo_url || '');

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Ошибка",
        description: "Пожалуйста, выберите изображение",
        variant: "destructive"
      });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Ошибка",
        description: "Размер файла не должен превышать 5MB",
        variant: "destructive"
      });
      return;
    }

    // Show preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);

    // Upload file
    setUploading(true);
    try {
      const result = await upload.uploadFile(file);
      
      if (upload.isErrorResponse(result)) {
        toast({
          title: "Ошибка загрузки",
          description: result.errMsg,
          variant: "destructive"
        });
        setPreviewUrl(student?.photo_url || '');
      } else {
        setFormData(prev => ({
          ...prev,
          photo_url: result.link || ''
        }));
        toast({
          title: "Успешно",
          description: "Фото загружено"
        });
      }
    } catch (error) {
      toast({
        title: "Ошибка",
        description: "Не удалось загрузить фото",
        variant: "destructive"
      });
      setPreviewUrl(student?.photo_url || '');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    // Validation
    if (!formData.full_name.trim()) {
      toast({
        title: "Ошибка",
        description: "ФИО обязательно для заполнения",
        variant: "destructive"
      });
      return;
    }

    if (!formData.room_number.trim()) {
      toast({
        title: "Ошибка",
        description: "Номер комнаты обязателен для заполнения",
        variant: "destructive"
      });
      return;
    }

    const age = parseInt(formData.age);
    if (!age || age < 16 || age > 100) {
      toast({
        title: "Ошибка",
        description: "Укажите корректный возраст (16-100 лет)",
        variant: "destructive"
      });
      return;
    }

    setSaving(true);
    try {
      await updateStudentProfile({
        full_name: formData.full_name.trim(),
        room_number: formData.room_number.trim(),
        age: age,
        photo_url: formData.photo_url,
        will_participate: formData.will_participate ? 'yes' : 'no',
        will_drink: formData.will_drink ? 'yes' : 'no'
      });

      toast({
        title: "Успешно",
        description: "Профиль обновлён"
      });
      
      onSave();
    } catch (error) {
      toast({
        title: "Ошибка",
        description: "Не удалось сохранить профиль",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md cyber-border bg-card/95 backdrop-blur-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-primary" />
                Редактировать профиль
              </CardTitle>
              <CardDescription>Обновите информацию о себе</CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {/* Photo Upload */}
          <div className="flex flex-col items-center space-y-2">
            <div className="relative">
              <Avatar className="w-20 h-20">
                <AvatarImage src={previewUrl} />
                <AvatarFallback className="bg-primary/10 text-primary text-lg">
                  {formData.full_name.split(' ').map(n => n[0]).join('') || 'UN'}
                </AvatarFallback>
              </Avatar>
              
              {uploading && (
                <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
                  <Loader2 className="w-6 h-6 animate-spin text-white" />
                </div>
              )}
            </div>
            
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
            >
              <Camera className="w-4 h-4 mr-2" />
              {uploading ? 'Загрузка...' : 'Изменить фото'}
            </Button>
            
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoSelect}
              className="hidden"
            />
          </div>

          {/* Form Fields */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">ФИО *</Label>
              <Input
                id="fullName"
                value={formData.full_name}
                onChange={(e) => handleInputChange('full_name', e.target.value)}
                placeholder="Иванов Иван Иванович"
                className="cyber-border"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="roomNumber">Номер комнаты *</Label>
              <Input
                id="roomNumber"
                value={formData.room_number}
                onChange={(e) => handleInputChange('room_number', e.target.value)}
                placeholder="101А"
                className="cyber-border"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="age">Возраст *</Label>
              <Input
                id="age"
                type="number"
                min="16"
                max="100"
                value={formData.age}
                onChange={(e) => handleInputChange('age', e.target.value)}
                placeholder="20"
                className="cyber-border"
              />
            </div>
          </div>

          {/* Participation Options */}
          <div className="space-y-4 p-4 rounded-lg bg-gradient-to-br from-slate-900/20 to-gray-900/20 border border-gray-400/20">
            <h3 className="text-sm font-medium text-gray-300 flex items-center gap-2">
              <Users className="w-4 h-4" />
              Участие в мероприятии
            </h3>
            
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <Checkbox
                  id="participation"
                  checked={formData.will_participate}
                  onCheckedChange={(checked) => handleInputChange('will_participate', checked as boolean)}
                  className="cyber-border"
                />
                <Label 
                  htmlFor="participation" 
                  className="text-sm text-gray-300 cursor-pointer flex items-center gap-2"
                >
                  <Users className="w-4 h-4 text-purple-400" />
                  Буду участвовать в посвяте
                </Label>
              </div>

              <div className="flex items-center space-x-3">
                <Checkbox
                  id="drinking"
                  checked={formData.will_drink}
                  onCheckedChange={(checked) => handleInputChange('will_drink', checked as boolean)}
                  className="cyber-border"
                />
                <Label 
                  htmlFor="drinking" 
                  className="text-sm text-gray-300 cursor-pointer flex items-center gap-2"
                >
                  <Star className="w-4 h-4 text-amber-400" />
                  Буду пить алкоголь
                </Label>
              </div>
            </div>

            <p className="text-xs text-gray-500 mt-2">
              Эта информация поможет организаторам лучше подготовиться к мероприятию
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button 
              variant="outline" 
              className="flex-1"
              onClick={onClose}
              disabled={saving}
            >
              Отмена
            </Button>
            <Button 
              className="flex-1"
              onClick={handleSave}
              disabled={saving || uploading}
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Сохранение...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Сохранить
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}