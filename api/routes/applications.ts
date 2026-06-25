import { Router, type Request, type Response } from 'express';
import { getDb } from '../db/index.js';
import { authMiddleware, roleMiddleware } from '../middleware/auth.js';

const adminHrAuth = [authMiddleware, roleMiddleware(['admin', 'hr'])];

const router = Router();

router.get('/', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { status = '', job_id = '', search = '' } = req.query;
    const db = await getDb();
    let sql = `
      SELECT a.*, j.title as job_title, j.department as job_department, j.location as job_location
      FROM applications a
      LEFT JOIN jobs j ON a.job_id = j.id
      WHERE 1=1
    `;
    const params: string[] = [];
    if (status) {
      sql += ' AND a.status = ?';
      params.push(status as string);
    }
    if (job_id) {
      sql += ' AND a.job_id = ?';
      params.push(job_id as string);
    }
    if (search) {
      sql += ' AND (a.applicant_name LIKE ? OR a.skills LIKE ? OR j.title LIKE ?)';
      const like = `%${search}%`;
      params.push(like, like, like);
    }
    sql += ' ORDER BY a.created_at DESC';
    const applications = await db.all(sql, params);
    await db.close();
    res.json({ success: true, applications });
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({ success: false, error: '服务器错误' });
  }
});

router.get('/:id', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const db = await getDb();
    const application = await db.get(`
      SELECT a.*, j.title as job_title, j.department as job_department, j.location as job_location,
             j.salary_range as job_salary, j.job_type as job_type
      FROM applications a
      LEFT JOIN jobs j ON a.job_id = j.id
      WHERE a.id = ?
    `, [id]);
    const interviews = await db.all('SELECT * FROM interviews WHERE application_id = ? ORDER BY created_at DESC', [id]);
    await db.close();
    if (!application) {
      res.status(404).json({ success: false, error: '申请记录不存在' });
      return;
    }
    res.json({ success: true, application, interviews });
  } catch (error) {
    console.error('Get application error:', error);
    res.status(500).json({ success: false, error: '服务器错误' });
  }
});

router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { job_id, applicant_name, applicant_email, applicant_phone, skills, experience, education, cover_letter } = req.body;
    if (!job_id || !applicant_name || !applicant_email) {
      res.status(400).json({ success: false, error: '职位、姓名和邮箱为必填项' });
      return;
    }
    const db = await getDb();
    const job = await db.get('SELECT * FROM jobs WHERE id = ? AND status = ?', [job_id, 'published']);
    if (!job) {
      res.status(404).json({ success: false, error: '职位不存在或已关闭' });
      await db.close();
      return;
    }
    const result = await db.run(
      'INSERT INTO applications (job_id, applicant_id, applicant_name, applicant_email, applicant_phone, skills, experience, education, cover_letter, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [job_id, 0, applicant_name, applicant_email, applicant_phone || '', skills || '', experience || '', education || '', cover_letter || '', 'pending']
    );
    await db.close();
    res.status(201).json({ success: true, message: '投递成功，HR 会尽快查看您的简历', applicationId: result.lastID });
  } catch (error) {
    console.error('Create application error:', error);
    res.status(500).json({ success: false, error: '服务器错误' });
  }
});

router.put('/:id', adminHrAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status, skills, experience, education, cover_letter } = req.body;
    const db = await getDb();
    const existing = await db.get('SELECT * FROM applications WHERE id = ?', [id]);
    if (!existing) {
      res.status(404).json({ success: false, error: '申请记录不存在' });
      await db.close();
      return;
    }
    await db.run(
      'UPDATE applications SET status = ?, skills = ?, experience = ?, education = ?, cover_letter = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [
        status !== undefined ? status : existing.status,
        skills !== undefined ? skills : existing.skills,
        experience !== undefined ? experience : existing.experience,
        education !== undefined ? education : existing.education,
        cover_letter !== undefined ? cover_letter : existing.cover_letter,
        id
      ]
    );
    await db.close();
    res.json({ success: true, message: '申请信息更新成功' });
  } catch (error) {
    console.error('Update application error:', error);
    res.status(500).json({ success: false, error: '服务器错误' });
  }
});

router.delete('/:id', adminHrAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const db = await getDb();
    await db.run('DELETE FROM interviews WHERE application_id = ?', [id]);
    await db.run('DELETE FROM applications WHERE id = ?', [id]);
    await db.close();
    res.json({ success: true, message: '申请记录已删除' });
  } catch (error) {
    console.error('Delete application error:', error);
    res.status(500).json({ success: false, error: '服务器错误' });
  }
});

export default router;
