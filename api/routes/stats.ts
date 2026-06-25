import { Router, type Request, type Response } from 'express';
import { getDb } from '../db/index.js';
import { authMiddleware, roleMiddleware } from '../middleware/auth.js';

const router = Router();

const adminHrAuth = [authMiddleware, roleMiddleware(['admin', 'hr'])];

router.get('/', adminHrAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const db = await getDb();

    const totalJobs = await db.get('SELECT COUNT(*) as count FROM jobs');
    const totalApplications = await db.get('SELECT COUNT(*) as count FROM applications');
    const totalInterviews = await db.get('SELECT COUNT(*) as count FROM interviews');
    const totalHired = await db.get("SELECT COUNT(*) as count FROM applications WHERE status = 'hired'");

    const statusStats = await db.all('SELECT status, COUNT(*) as count FROM applications GROUP BY status');
    const departmentStats = await db.all(`
      SELECT j.department as name, COUNT(DISTINCT j.id) as jobs, COUNT(a.id) as applications
      FROM jobs j
      LEFT JOIN applications a ON j.id = a.job_id
      WHERE j.department IS NOT NULL AND j.department != ''
      GROUP BY j.department
    `);
    const locationStats = await db.all(`
      SELECT j.location as name, COUNT(*) as count
      FROM jobs j
      WHERE j.location IS NOT NULL AND j.location != ''
      GROUP BY j.location
    `);
    const jobStats = await db.all(`
      SELECT j.id, j.title, COUNT(a.id) as application_count
      FROM jobs j
      LEFT JOIN applications a ON j.id = a.job_id
      GROUP BY j.id, j.title
      ORDER BY application_count DESC
      LIMIT 10
    `);

    const dailyStats = await db.all(`
      SELECT DATE(created_at) as date, COUNT(*) as count
      FROM applications
      WHERE created_at >= DATE('now', '-30 days')
      GROUP BY DATE(created_at)
      ORDER BY date
    `);

    await db.close();

    res.json({
      success: true,
      stats: {
        totalJobs: totalJobs.count,
        totalApplications: totalApplications.count,
        totalInterviews: totalInterviews.count,
        totalHired: totalHired.count,
      },
      statusStats,
      departmentStats,
      locationStats,
      jobStats,
      dailyStats,
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ success: false, error: '服务器错误' });
  }
});

router.get('/dashboard', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const db = await getDb();
    const totalJobs = await db.get("SELECT COUNT(*) as count FROM jobs WHERE status = 'published'");
    const totalApplications = await db.get('SELECT COUNT(*) as count FROM applications');
    const pendingApplications = await db.get("SELECT COUNT(*) as count FROM applications WHERE status = 'pending'");
    const totalInterviews = await db.get('SELECT COUNT(*) as count FROM interviews');

    const recentJobs = await db.all('SELECT id, title, department, location, salary_range, created_at FROM jobs ORDER BY created_at DESC LIMIT 5');
    const recentApplications = await db.all(`
      SELECT a.id, a.applicant_name, a.status, a.created_at, j.title as job_title
      FROM applications a
      LEFT JOIN jobs j ON a.job_id = j.id
      ORDER BY a.created_at DESC
      LIMIT 5
    `);
    const upcomingInterviews = await db.all(`
      SELECT i.*, a.applicant_name, j.title as job_title
      FROM interviews i
      LEFT JOIN applications a ON i.application_id = a.id
      LEFT JOIN jobs j ON i.job_id = j.id
      WHERE i.scheduled_at >= DATETIME('now')
      ORDER BY i.scheduled_at ASC
      LIMIT 5
    `);

    await db.close();

    res.json({
      success: true,
      summary: {
        publishedJobs: totalJobs.count,
        totalApplications: totalApplications.count,
        pendingApplications: pendingApplications.count,
        totalInterviews: totalInterviews.count,
      },
      recentJobs,
      recentApplications,
      upcomingInterviews,
    });
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ success: false, error: '服务器错误' });
  }
});

export default router;
