import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const Student = sequelize.define('Student', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  uid: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
  },
  activationCode: {
    type: DataTypes.STRING(4),
    allowNull: false,
    field: 'activation_code',
    validate: {
      len: [4, 4],
    },
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: true,
    validate: {
      isEmail: true,
    },
  },
  fullName: {
    type: DataTypes.STRING(255),
    allowNull: true,
    field: 'full_name',
  },
  roomNumber: {
    type: DataTypes.STRING(50),
    allowNull: true,
    field: 'room_number',
  },
  age: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: 16,
      max: 100,
    },
  },
  photoUrl: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'photo_url',
  },
  willParticipate: {
    type: DataTypes.ENUM('yes', 'no', 'maybe'),
    allowNull: true,
    field: 'will_participate',
  },
  willDrink: {
    type: DataTypes.ENUM('yes', 'no', 'maybe'),
    allowNull: true,
    field: 'will_drink',
  },
  status: {
    type: DataTypes.ENUM('pending', 'active', 'completed'),
    allowNull: false,
    defaultValue: 'pending',
  },
  eventId: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'event_id',
  },
  participantId: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
    field: 'participant_id',
  },
  passwordHash: {
    type: DataTypes.STRING(255),
    allowNull: true,
    field: 'password_hash',
  },
  registeredAt: {
    type: DataTypes.DATE,
    allowNull: false,
    field: 'registered_at',
    defaultValue: DataTypes.NOW,
  },
  lastLogin: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'last_login',
  },
  checkedIn: {
    type: DataTypes.BOOLEAN,
    allowNull: true,
    field: 'checked_in',
    defaultValue: false,
  },
  checkInTime: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'check_in_time',
  },
  checkedInBy: {
    type: DataTypes.STRING(255),
    allowNull: true,
    field: 'checked_in_by',
  },
}, {
  tableName: 'students',
  indexes: [
    {
      unique: true,
      fields: ['uid'],
    },
    {
      unique: true,
      fields: ['participant_id'],
    },
    {
      fields: ['activation_code'],
    },
    {
      fields: ['event_id'],
    },
    {
      fields: ['status'],
    },
    {
      fields: ['checked_in'],
    },
  ],
});

export default Student;
