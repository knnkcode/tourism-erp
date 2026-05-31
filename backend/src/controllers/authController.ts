import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { mockUsers, saveUsers } from '../data/mockData';
import { generateToken, AuthRequest } from '../middleware/auth';
import type { User } from '../types';

export const login = (req: Request, res: Response): void => {
  const { username, email, password } = req.body;
  const identifier = username || email;

  if (!identifier || !password) {
    res.status(400).json({ success: false, message: 'E-posta / kullanıcı adı ve şifre gereklidir.' });
    return;
  }

  const user = mockUsers.find((u: User) => (u.username === identifier || u.email === identifier) && u.active);
  if (!user) {
    res.status(401).json({ success: false, message: 'E-posta / kullanıcı adı veya şifre hatalı.' });
    return;
  }

  const isPasswordValid = bcrypt.compareSync(password, user.password);
  if (!isPasswordValid) {
    res.status(401).json({ success: false, message: 'Kullanıcı adı veya şifre hatalı.' });
    return;
  }

  const token = generateToken(user);
  res.json({
    success: true,
    data: {
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        name: user.name
      }
    }
  });
};

export const getProfile = (req: AuthRequest, res: Response): void => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Oturum bulunamadı.' });
    return;
  }
  res.json({ success: true, data: req.user });
};

export const changePassword = (req: AuthRequest, res: Response): void => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Oturum bulunamadı.' });
    return;
  }

  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    res.status(400).json({ success: false, message: 'Mevcut ve yeni şifre gereklidir.' });
    return;
  }

  if (newPassword.length < 6) {
    res.status(400).json({ success: false, message: 'Yeni şifre en az 6 karakter olmalıdır.' });
    return;
  }

  const userIndex = mockUsers.findIndex((u: User) => u.id === req.user!.id);
  if (userIndex === -1) {
    res.status(404).json({ success: false, message: 'Kullanıcı bulunamadı.' });
    return;
  }

  const user = mockUsers[userIndex];
  const isPasswordValid = bcrypt.compareSync(currentPassword, user.password);
  if (!isPasswordValid) {
    res.status(400).json({ success: false, message: 'Mevcut şifre hatalı.' });
    return;
  }

  const salt = bcrypt.genSaltSync(10);
  mockUsers[userIndex].password = bcrypt.hashSync(newPassword, salt);
  mockUsers[userIndex].updatedAt = new Date().toISOString();
  saveUsers();

  res.json({ success: true, message: 'Şifre başarıyla değiştirildi.' });
};
