import { Router, type Request, type Response } from 'express';
import { getDb } from '../db/index.js';
import { authMiddleware, roleMiddleware } from '../middleware/auth.js';

const router = Router();
const adminHrAuth = [authMiddleware, roleMiddleware(['admin', 'hr'])];

router.get('/', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { job_id = '', application_id = '' } = req.query;
    const db = await getDb();
    let sql = `
      SELECT i.*, a.applicant_name, j.title as job_title
      FROM interviews i
      LEFT JOIN applications a ON i.application_id = a.id
      LEFT JOIN jobs j ON i.job_id = j.id
      WHERE 1=1
    `;
    const params: string[] = [];
    if (job_id) {
      sql += ' AND i.job_id = ?';
      params.push(job_id as string);
    }
    if (application_id) {
      sql += ' AND i.application_id = ?';
      params.push(application_id as string);
    }
    sql += ' ORDER BY i.scheduled_at DESC';
    const interviews = await db.all(sql, params);
    await db.close();
    res.json({ success: true, interviews });
  } catch (error) {
    console.error('Get interviews error:', error);
    res.status(500).json({ success: false, error: '服务器错误' });
  }
});

router.post('/', adminHrAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const { application_id, job_id, interviewer, interview_type, scheduled_at, location, notes, rating, result } = req.body;
    if (!application_id || !job_id || !scheduled_at) {
      res.status(400).json({ success: false, error: '申请ID、职位ID和面试时间为必填项' });
      return;
    }
    const db = await getDb();
    const result2 = await db.run(
      'INSERT INTO interviews (application_id, job_id, interviewer, interview_type, scheduled_at, location, notes, rating, result) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [application_id, job_id, interviewer || '', interview_type || '现场面试', scheduled_at, location || '', notes || '', rating || 0, result || 'pending']
    );
    await db.close();
    res.status(201).json({ success: true, message: '面试安排成功', interviewId: result2.lastID });
  } catch (error) {
    console.error('Create interview error:', error);
    res.status(500).json({ success: false, error: '服务器错误' });
  }
});

router.put('/:id', adminHrAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { interviewer, interview_type, scheduled_at, location, notes, rating, result } = req.body;
    const db = await getDb();
    const existing = await db.get('SELECT * FROM interviews WHERE id = ?', [id]);
    if (!existing) {
      res.status(404).json({ success: false, error: '面试记录不存在' });
      await db.close();
      return;
    }
    await db.run(
      'UPDATE interviews SET interviewer = ?, interview_type = ?, scheduled_at = ?, location = ?, notes = ?, rating = ?, result = ? WHERE id = ?',
      [
        interviewer !== undefined ? interviewer : existing.interviewer,
        interview_type !== undefined ? interview_type : existing.interview_type,
        scheduled_at !== undefined ? scheduled_at : existing.scheduled_at,
        location !== undefined ? location : existing.location,
        notes !== undefined ? notes : existing.notes,
        rating !== undefined ? rating : existing.rating,
        result !== undefined ? result : existing.result,
        id
      ]
    );
    await db.close();
    res.json({ success: true, message: '面试记录更新成功' });
  } catch (error) {
    console.error('Update interview error:', error);
    res.status(500).json({ success: false, error: '服务器错误' });
  }
});

router.delete('/:id', adminHrAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const db = await getDb();
    await db.run('DELETE FROM interviews WHERE id = ?', [id]);
    await db.close();
    res.json({ success: true, message: '面试记录已删除' });
  } catch (error) {
    console.error('Delete interview error:', error);
    res.status(500).json({ success: false, error: '服务器错误' });
  }
});

export default router;
