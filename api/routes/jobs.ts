import { Router, type Request, type Response } from 'express';
import { getDb } from '../db/index.js';
import { authMiddleware, roleMiddleware } from '../middleware/auth.js';

const router = Router();

const adminHrAuth = [authMiddleware, roleMiddleware(['admin', 'hr'])];

router.get('/', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { search = '', status = '', department = '', location = '' } = req.query;
    const db = await getDb();
    let sql = 'SELECT * FROM jobs WHERE 1=1';
    const params: string[] = [];
    if (search) {
      sql += ' AND (title LIKE ? OR department LIKE ? OR description LIKE ?)';
      const like = '%' + search + '%';
      params.push(like, like, like);
    }
    if (status) {
      sql += ' AND status = ?';
      params.push(status as string);
    }
    if (department) {
      sql += ' AND department = ?';
      params.push(department as string);
    }
    if (location) {
      sql += ' AND location = ?';
      params.push(location as string);
    }
    sql += ' ORDER BY created_at DESC';
    const jobs = await db.all(sql, params);
    await db.close();
    res.json({ success: true, jobs });
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({ success: false, error: '服务器错误' });
  }
});

router.get('/public', async (req: Request, res: Response): Promise<void> => {
  try {
    const { search = '', department = '', location = '' } = req.query;
    const db = await getDb();
    let sql = 'SELECT id, title, department, location, salary_range, job_type, description, requirements, created_at FROM jobs WHERE status = ?';
    const params: string[] = ['published'];
    if (search) {
      sql += ' AND (title LIKE ? OR department LIKE ? OR description LIKE ?)';
      const like = '%' + search + '%';
      params.push(like, like, like);
    }
    if (department && department !== 'undefined') {
      sql += ' AND department = ?';
      params.push(department as string);
    }
    if (location && location !== 'undefined') {
      sql += ' AND location = ?';
      params.push(location as string);
    }
    sql += ' ORDER BY created_at DESC';
    const jobs = await db.all(sql, params);
    await db.close();
    res.json({ success: true, jobs });
  } catch (error) {
    console.error('Get public jobs error:', error);
    res.status(500).json({ success: false, error: '服务器错误' });
  }
});

router.get('/:id', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const db = await getDb();
    const job = await db.get('SELECT * FROM jobs WHERE id = ?', [id]);
    await db.close();
    if (!job) {
      res.status(404).json({ success: false, error: '职位不存在' });
      return;
    }
    res.json({ success: true, job });
  } catch (error) {
    console.error('Get job error:', error);
    res.status(500).json({ success: false, error: '服务器错误' });
  }
});

router.post('/', adminHrAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const { title, department, location, salary_range, job_type, description, requirements, status = 'published' } = req.body;
    if (!title) {
      res.status(400).json({ success: false, error: '职位名称为必填项' });
      return;
    }
    const db = await getDb();
    const result = await db.run(
      'INSERT INTO jobs (title, department, location, salary_range, job_type, description, requirements, status, creator_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [title, department || '', location || '', salary_range || '', job_type || '', description || '', requirements || '', status, req.user!.id]
    );
    await db.close();
    res.status(201).json({ success: true, message: '职位创建成功', jobId: result.lastID });
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({ success: false, error: '服务器错误' });
  }
});

router.put('/:id', adminHrAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { title, department, location, salary_range, job_type, description, requirements, status } = req.body;
    const db = await getDb();
    const existing = await db.get('SELECT * FROM jobs WHERE id = ?', [id]);
    if (!existing) {
      res.status(404).json({ success: false, error: '职位不存在' });
      await db.close();
      return;
    }
    await db.run(
      'UPDATE jobs SET title = ?, department = ?, location = ?, salary_range = ?, job_type = ?, description = ?, requirements = ?, status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [
        title || existing.title,
        department !== undefined ? department : existing.department,
        location !== undefined ? location : existing.location,
        salary_range !== undefined ? salary_range : existing.salary_range,
        job_type !== undefined ? job_type : existing.job_type,
        description !== undefined ? description : existing.description,
        requirements !== undefined ? requirements : existing.requirements,
        status !== undefined ? status : existing.status,
        id
      ]
    );
    await db.close();
    res.json({ success: true, message: '职位更新成功' });
  } catch (error) {
    console.error('Update job error:', error);
    res.status(500).json({ success: false, error: '服务器错误' });
  }
});

router.delete('/:id', adminHrAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const db = await getDb();
    await db.run('DELETE FROM jobs WHERE id = ?', [id]);
    await db.close();
    res.json({ success: true, message: '职位已删除' });
  } catch (error) {
    console.error('Delete job error:', error);
    res.status(500).json({ success: false, error: '服务器错误' });
  }
});

router.get('/filters/departments', async (req: Request, res: Response): Promise<void> => {
  try {
    const db = await getDb();
    const departments = await db.all('SELECT DISTINCT department FROM jobs WHERE department IS NOT NULL AND department != "" ORDER BY department');
    const locations = await db.all('SELECT DISTINCT location FROM jobs WHERE location IS NOT NULL AND location != "" ORDER BY location');
    await db.close();
    res.json({ success: true, departments: departments.map((d: any) => d.department), locations: locations.map((l: any) => l.location) });
  } catch (error) {
    console.error('Get filters error:', error);
    res.status(500).json({ success: false, error: '服务器错误' });
  }
});

export default router;
