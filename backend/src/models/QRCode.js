import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const QRCode = sequelize.define('QRCode', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  participantId: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'participant_id',
  },
  eventId: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'event_id',
  },
  type: {
    type: DataTypes.STRING(50),
    allowNull: false,
    defaultValue: 'student_registration',
  },
  qrDataUrl: {
    type: DataTypes.TEXT,
    allowNull: false,
    field: 'qr_data_url',
  },
  activationCode: {
    type: DataTypes.STRING(4),
    allowNull: true,
    field: 'activation_code',
    validate: {
      len: [4, 4],
    },
  },
  status: {
    type: DataTypes.ENUM('generated', 'scanned', 'activated'),
    allowNull: false,
    defaultValue: 'generated',
  },
  generatedAt: {
    type: DataTypes.DATE,
    allowNull: false,
    field: 'generated_at',
    defaultValue: DataTypes.NOW,
  },
  scannedAt: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'scanned_at',
  },
  activatedAt: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'activated_at',
  },
}, {
  tableName: 'qr_codes',
  indexes: [
    {
      fields: ['participant_id'],
    },
    {
      fields: ['event_id'],
    },
    {
      fields: ['activation_code'],
    },
    {
      fields: ['status'],
    },
  ],
});

export default QRCode;
