const userService = require('../services/userService');

const register = async (req, res, next) => {
  try {
    await userService.register(req.body);
    res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await userService.login(email, password);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

const getUser = async (req, res, next) => {
  try {
    const user = await userService.getUserById(req.params.id, req.user);
    res.json(user);
  } catch (error) {
    next(error);
  }
};

const getAllUsers = async (req, res, next) => {
  try {
    const users = await userService.getAllUsers();
    res.json(users);
  } catch (error) {
    next(error);
  }
};

const blockUser = async (req, res, next) => {
  try {
    const user = await userService.blockUser(req.params.id, req.user);
    res.json({ message: 'User blocked successfully', user });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getUser, getAllUsers, blockUser };