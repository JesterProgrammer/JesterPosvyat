import express from 'express';
import { QRCodeService } from '../services/QRCodeService.js';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Создать новый QR-код (только админы)
router.post('/generate', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { participantId, eventId, type } = req.body;

    if (!participantId) {
      return res.status(400).json({
        error: 'ID участника обязателен'
      });
    }

    const qrCode = await QRCodeService.createQRCode(
      participantId,
      eventId || 'default',
      type || 'checkin'
    );

    res.status(201).json({
      message: 'QR-код успешно создан',
      qrCode: {
        id: qrCode.id,
        participantId: qrCode.participantId,
        eventId: qrCode.eventId,
        activationCode: qrCode.activationCode,
        qrDataUrl: qrCode.qrDataUrl,
        status: qrCode.status,
        generatedAt: qrCode.generatedAt
      }
    });

  } catch (error) {
    console.error('❌ Ошибка создания QR-кода:', error);
    res.status(500).json({
      error: 'Ошибка сервера при создании QR-кода'
    });
  }
});

// Сканировать QR-код (только админы)
router.post('/scan', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { activationCode } = req.body;
    const { uid } = req.user;

    if (!activationCode) {
      return res.status(400).json({
        error: 'Код активации обязателен'
      });
    }

    const qrCode = await QRCodeService.scanQRCode(activationCode, uid);

    res.json({
      message: 'QR-код успешно отсканирован',
      qrCode: {
        id: qrCode.id,
        participantId: qrCode.participantId,
        eventId: qrCode.eventId,
        status: qrCode.status,
        scannedAt: qrCode.scannedAt
      }
    });

  } catch (error) {
    console.error('❌ Ошибка сканирования QR-кода:', error);
    res.status(400).json({
      error: error.message || 'Ошибка сканирования QR-кода'
    });
  }
});

// Получить все QR-коды (только админы)
router.get('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { status } = req.query;

    let qrCodes;
    if (status) {
      qrCodes = await QRCodeService.getQRCodesByStatus(status);
    } else {
      qrCodes = await QRCodeService.getAllQRCodes();
    }

    res.json({
      qrCodes: qrCodes.map(qr => ({
        id: qr.id,
        participantId: qr.participantId,
        eventId: qr.eventId,
        activationCode: qr.activationCode,
        status: qr.status,
        generatedAt: qr.generatedAt,
        scannedAt: qr.scannedAt,
        activatedAt: qr.activatedAt
      })),
      total: qrCodes.length
    });

  } catch (error) {
    console.error('❌ Ошибка получения QR-кодов:', error);
    res.status(500).json({
      error: 'Ошибка сервера при получении QR-кодов'
    });
  }
});

// Получить QR-код по коду активации
router.get('/:activationCode', authMiddleware, async (req, res) => {
  try {
    const { activationCode } = req.params;

    const qrCode = await QRCodeService.findByActivationCode(activationCode);

    if (!qrCode) {
      return res.status(404).json({
        error: 'QR-код не найден'
      });
    }

    res.json({
      qrCode: {
        id: qrCode.id,
        participantId: qrCode.participantId,
        eventId: qrCode.eventId,
        status: qrCode.status,
        generatedAt: qrCode.generatedAt
      }
    });

  } catch (error) {
    console.error('❌ Ошибка получения QR-кода:', error);
    res.status(500).json({
      error: 'Ошибка сервера при получении QR-кода'
    });
  }
});

export default router;