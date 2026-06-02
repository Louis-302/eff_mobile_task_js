const User = require('../models/User');
const jwt = require('jsonwebtoken');

class UserService {
  // 1. Регистрация
  async register(userData) {
    const existingUser = await User.findOne({ where: { email: userData.email } });
    if (existingUser) {
      const error = new Error('Email already exists');
      error.status = 400;
      throw error;
    }
    return await User.create(userData);
  }

  // 2. Авторизация
  async login(email, password) {
    const user = await User.findOne({ where: { email } });
    if (!user) {
      const error = new Error('Invalid credentials');
      error.status = 401;
      throw error;
    }

    const isMatch = await user.validatePassword(password);
    if (!isMatch) {
      const error = new Error('Invalid credentials');
      error.status = 401;
      throw error;
    }

    if (!user.isActive) {
      const error = new Error('User is blocked');
      error.status = 403;
      throw error;
    }

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: '1h',
    });

    // Возвращаем токен и публичные данные пользователя
    return { 
      token, 
      user: { id: user.id, email: user.email, role: user.role, fullName: user.fullName } 
    };
  }

  // 3. Получение пользователя по ID
  async getUserById(id, currentUser) {
    // Админ видит всех, обычный юзер только себя
    if (currentUser.role === 'admin' || currentUser.id === parseInt(id)) {
      const user = await User.findByPk(id, { attributes: { exclude: ['password'] } });
      if (!user) {
        const error = new Error('User not found');
        error.status = 404;
        throw error;
      }
      return user;
    }
    const error = new Error('Access denied');
    error.status = 403;
    throw error;
  }

  // 4. Список пользователей (Только админ)
  async getAllUsers() {
    return await User.findAll({ attributes: { exclude: ['password'] } });
  }

  // 5. Блокировка пользователя
  async blockUser(targetId, currentUser) {
    // Админ может блокировать кого угодно, юзер только себя
    if (currentUser.role !== 'admin' && currentUser.id !== parseInt(targetId)) {
      const error = new Error('Access denied');
      error.status = 403;
      throw error;
    }

    const user = await User.findByPk(targetId);
    if (!user) {
      const error = new Error('User not found');
      error.status = 404;
      throw error;
    }

    user.isActive = false;
    await user.save();
    return user;
  }
}

module.exports = new UserService();