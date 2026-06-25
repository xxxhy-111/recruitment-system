import { Router, type Request, type Response } from 'express';
import bcrypt from 'bcryptjs';
import { getDb } from '../db/index.js';
import { signToken, authMiddleware } from '../middleware/auth.js';

const router = Router();

router.post('/register', async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, email, password, name, phone, role = 'applicant' } = req.body;
    if (!username || !email || !password) {
      res.status(400).json({ success: false, error: '用户名、邮箱和密码为必填项' });
      return;
    }
    const db = await getDb();
    const existing = await db.get('SELECT id FROM users WHERE username = ? OR email = ?', [username, email]);
    if (existing) {
      res.status(400).json({ success: false, error: '用户名或邮箱已存在' });
      await db.close();
      return;
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await db.run(
      'INSERT INTO users (username, email, password, role, name, phone) VALUES (?, ?, ?, ?, ?, ?)',
      [username, email, hashedPassword, role, name || username, phone || ''],
    );
    await db.close();
    res.status(201).json({ success: true, message: '注册成功', userId: result.lastID });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, error: '服务器错误' });
  }
});

router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      res.status(400).json({ success: false, error: '用户名和密码为必填项' });
      return;
    }
    const db = await getDb();
    const user = await db.get('SELECT * FROM users WHERE username = ? OR email = ?', [username, username]);
    if (!user) {
      res.status(401).json({ success: false, error: '用户名或密码错误' });
      await db.close();
      return;
    }
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      res.status(401).json({ success: false, error: '用户名或密码错误' });
      await db.close();
      return;
    }
    const token = signToken({
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      name: user.name,
    });
    await db.close();
    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        name: user.name,
        phone: user.phone,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, error: '服务器错误' });
  }
});

router.post('/logout', (req: Request, res: Response): void => {
  res.json({ success: true, message: '已退出登录' });
});

router.get('/me', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const db = await getDb();
    const user = await db.get('SELECT id, username, email, role, name, phone, created_at FROM users WHERE id = ?', [req.user!.id]);
    await db.close();
    res.json({ success: true, user });
  } catch (error) {
    console.error('Me error:', error);
    res.status(500).json({ success: false, error: '服务器错误' });
  }
});

export default router;
