import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const User = sequelize.define('User', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  projectId: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'project_id',
  },
  uid: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true,
    },
  },
  createdTime: {
    type: DataTypes.BIGINT,
    allowNull: false,
    field: 'created_time',
  },
  lastLoginTime: {
    type: DataTypes.BIGINT,
    allowNull: false,
    field: 'last_login_time',
  },
}, {
  tableName: 'users',
  indexes: [
    {
      unique: true,
      fields: ['uid'],
    },
    {
      unique: true,
      fields: ['email'],
    },
    {
      fields: ['project_id'],
    },
  ],
});

export default User;
