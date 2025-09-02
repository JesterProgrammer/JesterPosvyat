import { QRCode } from '../models/index.js';
import QRCodeGenerator from 'qrcode';

export class QRCodeService {
  
  // Найти QR-код по коду активации
  static async findByActivationCode(activationCode) {
    try {
      return await QRCode.findOne({
        where: { activationCode }
      });
    } catch (error) {
      console.error('❌ Ошибка поиска QR-кода:', error);
      throw error;
    }
  }
  
  // Активировать QR-код
  static async activateQRCode(activationCode) {
    try {
      const qrCode = await QRCode.findOne({
        where: { activationCode }
      });
      
      if (!qrCode) {
        throw new Error('QR-код не найден');
      }
      
      await qrCode.update({
        status: 'activated',
        activatedAt: new Date()
      });
      
      return qrCode;
    } catch (error) {
      console.error('❌ Ошибка активации QR-кода:', error);
      throw error;
    }
  }
  
  // Создать новый QR-код
  static async createQRCode(participantId, eventId = 'default', type = 'checkin') {
    try {
      const activationCode = this.generateActivationCode();
      
      const qrData = {
        participantId,
        eventId,
        activationCode,
        timestamp: Date.now()
      };
      
      const qrDataUrl = await QRCodeGenerator.toDataURL(JSON.stringify(qrData));
      
      const qrCode = await QRCode.create({
        participantId,
        eventId,
        type,
        activationCode,
        qrDataUrl,
        status: 'generated',
        generatedAt: new Date()
      });
      
      return qrCode;
    } catch (error) {
      console.error('❌ Ошибка создания QR-кода:', error);
      throw error;
    }
  }
  
  // Сканировать QR-код
  static async scanQRCode(activationCode, scannedBy) {
    try {
      const qrCode = await QRCode.findOne({
        where: { activationCode }
      });
      
      if (!qrCode) {
        throw new Error('QR-код не найден');
      }
      
      if (qrCode.status !== 'generated') {
        throw new Error('QR-код уже был отсканирован');
      }
      
      await qrCode.update({
        status: 'scanned',
        scannedAt: new Date(),
        scannedBy
      });
      
      return qrCode;
    } catch (error) {
      console.error('❌ Ошибка сканирования QR-кода:', error);
      throw error;
    }
  }
  
  // Генерировать код активации
  static generateActivationCode() {
    return Math.random().toString(36).substring(2, 15) + 
           Math.random().toString(36).substring(2, 15);
  }
  
  // Получить все QR-коды
  static async getAllQRCodes() {
    try {
      return await QRCode.findAll({
        order: [['createdAt', 'DESC']]
      });
    } catch (error) {
      console.error('❌ Ошибка получения QR-кодов:', error);
      throw error;
    }
  }
  
  // Получить QR-коды по статусу
  static async getQRCodesByStatus(status) {
    try {
      return await QRCode.findAll({
        where: { status },
        order: [['createdAt', 'DESC']]
      });
    } catch (error) {
      console.error('❌ Ошибка получения QR-кодов по статусу:', error);
      throw error;
    }
  }
}