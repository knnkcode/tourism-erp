import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { mockUsers, saveUsers } from '../data/mockData';
import type { User } from '../types';
import { logActivity } from '../data/activityLog';

export const getAllUsers = (req: Request, res: Response): void => {
  const users = mockUsers.map((u: User) => {
    const { password, ...userWithoutPassword } = u;
    return userWithoutPassword;
  });
  res.json({ success: true, data: users });
};

export const getUserById = (req: Request, res: Response): void => {
  const id = parseInt(req.params.id as string);
  const user = mockUsers.find((u: User) => u.id === id);
  if (!user) {
    res.status(404).json({ success: false, message: 'Kullanıcı bulunamadı.' });
    return;
  }
  const { password, ...userWithoutPassword } = user;
  res.json({ success: true, data: userWithoutPassword });
};

export const addUser = (req: Request, res: Response): void => {
  const { username, email, password, role, name } = req.body;

  if (!username || !email || !password || !name) {
    res.status(400).json({ success: false, message: 'Kullanıcı adı, e-posta, şifre ve ad gereklidir.' });
    return;
  }

  if (password.length < 6) {
    res.status(400).json({ success: false, message: 'Şifre en az 6 karakter olmalıdır.' });
    return;
  }

  const existingUsername = mockUsers.find((u: User) => u.username === username);
  if (existingUsername) {
    res.status(400).json({ success: false, message: 'Bu kullanıcı adı zaten kullanılıyor.' });
    return;
  }

  const existingEmail = mockUsers.find((u: User) => u.email === email);
  if (existingEmail) {
    res.status(400).json({ success: false, message: 'Bu e-posta adresi zaten kullanılıyor.' });
    return;
  }

  const maxId = mockUsers.length > 0 ? Math.max(...mockUsers.map((u: User) => u.id)) : 0;
  const salt = bcrypt.genSaltSync(10);
  const validRoles = ['SUPER_ADMIN', 'OPERATOR', 'DRIVER'];
  const userRole = validRoles.includes(role) ? role : 'OPERATOR';
  const newUser: User = {
    id: maxId + 1,
    username,
    email,
    password: bcrypt.hashSync(password, salt),
    phone: req.body.phone || '',
    role: userRole,
    name,
    active: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  mockUsers.push(newUser);
  saveUsers();

  const { password: _, ...userWithoutPassword } = newUser;
  logActivity(req, 'create', 'user', newUser.id, `${(req as any).user?.name || 'Bilinmeyen'} tarafından ${newUser.name} kullanıcısı eklendi`, { created: { name: newUser.name, username: newUser.username, email: newUser.email } });
  res.json({ success: true, data: userWithoutPassword, message: 'Kullanıcı başarıyla eklendi.' });
};

export const updateUser = (req: Request, res: Response): void => {
  const id = parseInt(req.params.id as string);
  const index = mockUsers.findIndex((u: User) => u.id === id);

  if (index === -1) {
    res.status(404).json({ success: false, message: 'Kullanıcı bulunamadı.' });
    return;
  }

  const oldState = {
    username: mockUsers[index].username,
    email: mockUsers[index].email,
    role: mockUsers[index].role,
    name: mockUsers[index].name,
    phone: mockUsers[index].phone,
    active: mockUsers[index].active
  };
  const { username, email, password, role, name, active } = req.body;

  if (username && username !== mockUsers[index].username) {
    const existing = mockUsers.find((u: User) => u.username === username && u.id !== id);
    if (existing) {
      res.status(400).json({ success: false, message: 'Bu kullanıcı adı zaten kullanılıyor.' });
      return;
    }
    mockUsers[index].username = username;
  }

  if (email && email !== mockUsers[index].email) {
    const existing = mockUsers.find((u: User) => u.email === email && u.id !== id);
    if (existing) {
      res.status(400).json({ success: false, message: 'Bu e-posta adresi zaten kullanılıyor.' });
      return;
    }
    mockUsers[index].email = email;
  }

  if (password) {
    if (password.length < 6) {
      res.status(400).json({ success: false, message: 'Şifre en az 6 karakter olmalıdır.' });
      return;
    }
    const salt = bcrypt.genSaltSync(10);
    mockUsers[index].password = bcrypt.hashSync(password, salt);
  }

  if (role !== undefined) {
    const validRoles = ['SUPER_ADMIN', 'OPERATOR', 'DRIVER'];
    mockUsers[index].role = validRoles.includes(role) ? role : 'OPERATOR';
  }
  if (req.body.phone !== undefined) {
    mockUsers[index].phone = req.body.phone;
  }
  if (name !== undefined) {
    mockUsers[index].name = name;
  }
  if (active !== undefined) {
    mockUsers[index].active = active;
  }

  mockUsers[index].updatedAt = new Date().toISOString();
  saveUsers();

  const updated = mockUsers[index];
  const changes: Record<string, { from: any; to: any }> = {};
  if (updated.username !== oldState.username) changes.username = { from: oldState.username, to: updated.username };
  if (updated.email !== oldState.email) changes.email = { from: oldState.email, to: updated.email };
  if (updated.role !== oldState.role) changes.role = { from: oldState.role, to: updated.role };
  if (updated.name !== oldState.name) changes.name = { from: oldState.name, to: updated.name };
  if (updated.phone !== oldState.phone) changes.phone = { from: oldState.phone, to: updated.phone };
  if (updated.active !== oldState.active) changes.active = { from: oldState.active, to: updated.active };
  const { password: _, ...userWithoutPassword } = updated;
  logActivity(req, 'update', 'user', id, `${(req as any).user?.name || 'Bilinmeyen'} tarafından ${updated.name} kullanıcısı güncellendi`, { changes });
  res.json({ success: true, data: userWithoutPassword, message: 'Kullanıcı başarıyla güncellendi.' });
};

export const deleteUser = (req: Request, res: Response): void => {
  const id = parseInt(req.params.id as string);
  const index = mockUsers.findIndex((u: User) => u.id === id);

  if (index === -1) {
    res.status(404).json({ success: false, message: 'Kullanıcı bulunamadı.' });
    return;
  }

  if (mockUsers.length <= 1) {
    res.status(400).json({ success: false, message: 'Son kullanıcı silinemez.' });
    return;
  }

  const deletedUser = mockUsers[index];
  mockUsers.splice(index, 1);
  saveUsers();
  logActivity(req, 'delete', 'user', id, `${(req as any).user?.name || 'Bilinmeyen'} tarafından ${deletedUser.name} kullanıcısı silindi`, { deleted: { name: deletedUser.name, username: deletedUser.username, email: deletedUser.email } });
  res.json({ success: true, message: 'Kullanıcı başarıyla silindi.' });
};
