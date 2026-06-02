const express = require('express');
const router = express.Router();
const controller = require('../controllers/userController');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

// Публичные роуты
router.post('/register', controller.register);
router.post('/login', controller.login);

// Защищенные роуты
// 3. Получить пользователя (Админ или сам пользователь)
router.get('/:id', authenticateToken, controller.getUser);

// 4. Список пользователей (Только Админ)
router.get('/', authenticateToken, authorizeRole('admin'), controller.getAllUsers);

// 5. Блокировка (Админ или сам пользователь)
// Логика "сам себя" проверяется внутри сервиса, но роут защищен токеном
router.patch('/:id/block', authenticateToken, controller.blockUser);

module.exports = router;