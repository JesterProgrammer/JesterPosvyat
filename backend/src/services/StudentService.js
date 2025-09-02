import { Student } from '../models/index.js';
import { Op } from 'sequelize';

export class StudentService {
  
  // Найти студента по UID
  static async findByUid(uid) {
    try {
      return await Student.findOne({
        where: { uid }
      });
    } catch (error) {
      console.error('❌ Ошибка поиска студента по UID:', error);
      throw error;
    }
  }
  
  // Найти студента по participant ID
  static async findByParticipantId(participantId) {
    try {
      return await Student.findOne({
        where: { participantId }
      });
    } catch (error) {
      console.error('❌ Ошибка поиска студента по participant ID:', error);
      throw error;
    }
  }
  
  // Обновить профиль студента
  static async updateProfile(uid, profileData) {
    try {
      const student = await Student.findOne({
        where: { uid }
      });
      
      if (!student) {
        throw new Error('Студент не найден');
      }
      
      // Фильтруем только разрешенные поля
      const allowedFields = ['fullName', 'roomNumber', 'age', 'willParticipate', 'willDrink', 'photoUrl'];
      const updateData = {};
      
      for (const field of allowedFields) {
        if (profileData[field] !== undefined) {
          updateData[field] = profileData[field];
        }
      }
      
      await student.update(updateData);
      return student;
    } catch (error) {
      console.error('❌ Ошибка обновления профиля:', error);
      throw error;
    }
  }
  
  // Получить всех студентов
  static async getAllStudents(limit = 100, offset = 0) {
    try {
      return await Student.findAll({
        limit,
        offset,
        order: [['createdAt', 'DESC']]
      });
    } catch (error) {
      console.error('❌ Ошибка получения студентов:', error);
      throw error;
    }
  }
  
  // Получить студентов по статусу
  static async getStudentsByStatus(status) {
    try {
      return await Student.findAll({
        where: { status },
        order: [['createdAt', 'DESC']]
      });
    } catch (error) {
      console.error('❌ Ошибка получения студентов по статусу:', error);
      throw error;
    }
  }
  
  // Поиск студентов
  static async searchStudents(searchTerm) {
    try {
      return await Student.findAll({
        where: {
          [Op.or]: [
            { fullName: { [Op.like]: `%${searchTerm}%` } },
            { email: { [Op.like]: `%${searchTerm}%` } },
            { participantId: { [Op.like]: `%${searchTerm}%` } },
            { roomNumber: { [Op.like]: `%${searchTerm}%` } }
          ]
        },
        order: [['createdAt', 'DESC']]
      });
    } catch (error) {
      console.error('❌ Ошибка поиска студентов:', error);
      throw error;
    }
  }
  
  // Отметить студента (check-in)
  static async checkInStudent(participantId, checkedInBy) {
    try {
      const student = await Student.findOne({
        where: { participantId }
      });
      
      if (!student) {
        throw new Error('Студент не найден');
      }
      
      if (student.checkedIn) {
        throw new Error('Студент уже отмечен');
      }
      
      await student.update({
        checkedIn: true,
        checkInTime: new Date(),
        checkedInBy
      });
      
      return student;
    } catch (error) {
      console.error('❌ Ошибка отметки студента:', error);
      throw error;
    }
  }
  
  // Отменить отметку студента
  static async checkOutStudent(participantId) {
    try {
      const student = await Student.findOne({
        where: { participantId }
      });
      
      if (!student) {
        throw new Error('Студент не найден');
      }
      
      await student.update({
        checkedIn: false,
        checkInTime: null,
        checkedInBy: null
      });
      
      return student;
    } catch (error) {
      console.error('❌ Ошибка отмены отметки студента:', error);
      throw error;
    }
  }
  
  // Получить статистику
  static async getStats() {
    try {
      const totalStudents = await Student.count();
      const checkedInStudents = await Student.count({
        where: { checkedIn: true }
      });
      const activeStudents = await Student.count({
        where: { status: 'active' }
      });
      const completedStudents = await Student.count({
        where: { status: 'completed' }
      });
      
      return {
        total: totalStudents,
        checkedIn: checkedInStudents,
        active: activeStudents,
        completed: completedStudents
      };
    } catch (error) {
      console.error('❌ Ошибка получения статистики:', error);
      throw error;
    }
  }
}