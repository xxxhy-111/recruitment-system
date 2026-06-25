import { open } from 'sqlite';
import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = path.join(__dirname, '..', '..', 'data.db');

export const getDb = async () => {
  const db = await open({
    filename: DB_PATH,
    driver: sqlite3.Database,
  });
  return db;
};

export const initDb = async () => {
  const db = await getDb();

  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'applicant',
      name TEXT,
      phone TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      department TEXT,
      location TEXT,
      salary_range TEXT,
      job_type TEXT,
      description TEXT,
      requirements TEXT,
      status TEXT DEFAULT 'published',
      creator_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      job_id INTEGER NOT NULL,
      applicant_id INTEGER NOT NULL,
      applicant_name TEXT,
      applicant_email TEXT,
      applicant_phone TEXT,
      resume_filename TEXT,
      skills TEXT,
      experience TEXT,
      education TEXT,
      cover_letter TEXT,
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS interviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      application_id INTEGER NOT NULL,
      job_id INTEGER NOT NULL,
      interviewer TEXT,
      interview_type TEXT,
      scheduled_at DATETIME,
      location TEXT,
      notes TEXT,
      rating INTEGER,
      result TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      token TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  const userCount = await db.get('SELECT COUNT(*) as count FROM users');
  if (userCount.count === 0) {
    const hashedAdmin = await bcrypt.hash('admin123', 10);
    const hashedHr = await bcrypt.hash('hr12345', 10);
    const hashedUser = await bcrypt.hash('user123', 10);

    await db.run(
      'INSERT INTO users (username, email, password, role, name, phone) VALUES (?, ?, ?, ?, ?, ?)',
      ['admin', 'admin@example.com', hashedAdmin, 'admin', '系统管理员', '13800138000'],
    );
    await db.run(
      'INSERT INTO users (username, email, password, role, name, phone) VALUES (?, ?, ?, ?, ?, ?)',
      ['hr_manager', 'hr@example.com', hashedHr, 'hr', '李HR', '13900139000'],
    );
    await db.run(
      'INSERT INTO users (username, email, password, role, name, phone) VALUES (?, ?, ?, ?, ?, ?)',
      ['applicant', 'user@example.com', hashedUser, 'applicant', '张同学', '13700137000'],
    );

    const jobs = [
      {
        title: '前端开发工程师',
        department: '技术部',
        location: '深圳',
        salary_range: '15-25K',
        job_type: '全职',
        description: '负责公司核心产品的前端开发工作，包括 Web 应用的设计、开发和维护。',
        requirements: '1. 本科及以上学历，计算机相关专业\n2. 熟悉 Vue/React 等主流框架\n3. 了解 TypeScript、Node.js\n4. 有良好的代码风格和团队协作精神',
        status: 'published',
        creator_id: 2,
      },
      {
        title: '后端开发工程师',
        department: '技术部',
        location: '西安',
        salary_range: '18-30K',
        job_type: '全职',
        description: '负责公司后端服务的设计与开发，保障系统的高性能、高可用。',
        requirements: '1. 本科及以上学历，计算机相关专业\n2. 熟悉 Java/Node.js/Python 至少一种\n3. 了解 MySQL、Redis、消息队列\n4. 有微服务架构经验优先',
        status: 'published',
        creator_id: 2,
      },
      {
        title: '算法工程师',
        department: 'AI实验室',
        location: '深圳',
        salary_range: '20-35K',
        job_type: '全职',
        description: '负责大模型相关的算法研究与应用落地，包括 RAG、Agent 等方向。',
        requirements: '1. 硕士及以上学历，计算机/数学相关专业\n2. 熟悉 Python、PyTorch 等深度学习框架\n3. 了解 Transformer、LLM 相关技术\n4. 有 Kaggle 或顶会论文经验优先',
        status: 'published',
        creator_id: 2,
      },
      {
        title: '产品实习生',
        department: '产品部',
        location: '长沙',
        salary_range: '200-300/天',
        job_type: '实习',
        description: '参与产品需求分析、竞品调研、产品文档撰写等工作。',
        requirements: '1. 本科及以上学历，专业不限\n2. 对互联网产品有热情\n3. 有良好的沟通能力和文档能力\n4. 熟练使用 Axure、Figma 等工具优先',
        status: 'published',
        creator_id: 2,
      },
      {
        title: '人力资源助理',
        department: '人力资源部',
        location: '深圳',
        salary_range: '8-12K',
        job_type: '全职',
        description: '负责招聘、培训、员工关系等人力资源日常工作。',
        requirements: '1. 本科及以上学历，人力资源管理相关专业\n2. 熟悉人力资源六大模块\n3. 有良好的沟通协调能力\n4. 熟练使用办公软件',
        status: 'archived',
        creator_id: 2,
      },
    ];

    for (const job of jobs) {
      await db.run(
        'INSERT INTO jobs (title, department, location, salary_range, job_type, description, requirements, status, creator_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [job.title, job.department, job.location, job.salary_range, job.job_type, job.description, job.requirements, job.status, job.creator_id],
      );
    }

    const applications = [
      {
        job_id: 1,
        applicant_id: 3,
        applicant_name: '张同学',
        applicant_email: 'zhang@example.com',
        applicant_phone: '13700137001',
        skills: 'Vue3, TypeScript, JavaScript, HTML5, CSS3',
        experience: '1年前端开发实习经验',
        education: '本科 - 计算机科学与技术',
        cover_letter: '我对前端开发充满热情，希望能加入贵公司贡献力量。',
        status: 'reviewing',
      },
      {
        job_id: 1,
        applicant_id: 0,
        applicant_name: '王小明',
        applicant_email: 'wang@example.com',
        applicant_phone: '13600136000',
        skills: 'React, Next.js, TypeScript, Node.js',
        experience: '2年前端开发经验',
        education: '本科 - 软件工程',
        cover_letter: '有完整的项目经验，期待加入团队。',
        status: 'interview',
      },
      {
        job_id: 2,
        applicant_id: 0,
        applicant_name: '李开发',
        applicant_email: 'li@example.com',
        applicant_phone: '13500135000',
        skills: 'Java, Spring Boot, MySQL, Redis, Kafka',
        experience: '3年后端开发经验',
        education: '硕士 - 计算机科学与技术',
        cover_letter: '有高并发系统经验，熟悉分布式架构。',
        status: 'pending',
      },
      {
        job_id: 3,
        applicant_id: 0,
        applicant_name: '赵算法',
        applicant_email: 'zhao@example.com',
        applicant_phone: '13400134000',
        skills: 'Python, PyTorch, TensorFlow, Transformer, LLM',
        experience: '1年算法研究经验',
        education: '硕士 - 人工智能',
        cover_letter: '熟悉大模型相关技术，有论文发表经验。',
        status: 'hired',
      },
      {
        job_id: 2,
        applicant_id: 0,
        applicant_name: '周后端',
        applicant_email: 'zhou@example.com',
        applicant_phone: '13300133000',
        skills: 'Node.js, Express, MongoDB, PostgreSQL',
        experience: '1.5年后端开发经验',
        education: '本科 - 计算机科学与技术',
        cover_letter: '熟悉全栈开发，希望能有进一步发展。',
        status: 'rejected',
      },
      {
        job_id: 4,
        applicant_id: 0,
        applicant_name: '孙产品',
        applicant_email: 'sun@example.com',
        applicant_phone: '13200132000',
        skills: 'Axure, Figma, 竞品分析, 需求文档',
        experience: '1年产品实习经验',
        education: '本科 - 信息管理',
        cover_letter: '对互联网产品有深刻理解，擅长用户调研。',
        status: 'reviewing',
      },
    ];

    for (const app of applications) {
      await db.run(
        'INSERT INTO applications (job_id, applicant_id, applicant_name, applicant_email, applicant_phone, skills, experience, education, cover_letter, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [app.job_id, app.applicant_id, app.applicant_name, app.applicant_email, app.applicant_phone, app.skills, app.experience, app.education, app.cover_letter, app.status],
      );
    }

    const interviews = [
      {
        application_id: 2,
        job_id: 1,
        interviewer: '李HR',
        interview_type: '电话面试',
        scheduled_at: '2025-06-25 14:00:00',
        location: '线上会议',
        notes: '初步沟通良好，技术基础扎实',
        rating: 4,
        result: 'pass',
      },
      {
        application_id: 4,
        job_id: 3,
        interviewer: '张总监',
        interview_type: '终面',
        scheduled_at: '2025-06-26 10:00:00',
        location: '深圳总部会议室A',
        notes: '专业能力强，沟通顺畅，推荐录用',
        rating: 5,
        result: 'pass',
      },
    ];

    for (const iv of interviews) {
      await db.run(
        'INSERT INTO interviews (application_id, job_id, interviewer, interview_type, scheduled_at, location, notes, rating, result) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [iv.application_id, iv.job_id, iv.interviewer, iv.interview_type, iv.scheduled_at, iv.location, iv.notes, iv.rating, iv.result],
      );
    }
  }

  await db.close();
  console.log('Database initialized successfully');
};
