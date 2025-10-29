// services/exportService.js
import archiver from 'archiver';
import { Readable } from 'stream';
import fs from 'fs';
import dotenv from 'dotenv';
import sequelize from '../db.js';
dotenv.config();

/**
 * تصدير بيانات الخريجين مباشرة إلى ZIP للمستخدم (باستخدام res)
 */
export async function exportGraduates(filters = {}, res) {
  if (!res) throw new Error('Res object is required for exporting directly to user');

  const exportDir = process.env.EXPORTS_DIR || './exports';
  if (!fs.existsSync(exportDir)) fs.mkdirSync(exportDir, { recursive: true });

  const fileName = `graduates_${Date.now()}.zip`;
  res.setHeader('Content-Disposition', `attachment; filename=${fileName}`);
  res.setHeader('Content-Type', 'application/zip');

  const archive = archiver('zip', { zlib: { level: 9 } });
  archive.on('error', err => { throw err; });
  archive.pipe(res);

  // 🧠 بناء الاستعلام الأساسي
  let sqlQuery = `
    SELECT u.firstName, u.lastName, u.nationalId, u.phoneNumber,
           g.major, g.batchNumber, g.institute, g.birthDate, g.region, g.status,
           g.graduationDate, g.socialSecurityNumber
    FROM Graduates g
    JOIN [Users] u ON g.userId = u.id
    WHERE g.deletedAt IS NULL
  `;

  // 🧩 كائن لتجميع المتغيرات الديناميكية
  const replacements = {};

  // تطبيق الفلاتر ديناميكيًا
  if (filters.year) {
    sqlQuery += ' AND YEAR(g.graduationDate) = :year';
    replacements.year = filters.year;
  }
  if (filters.region) {
    sqlQuery += ' AND g.region = :region';
    replacements.region = filters.region;
  }
  if (filters.status) {
    sqlQuery += ' AND g.status = :status';
    replacements.status = filters.status;
  }
  if (filters.batchNumber) {
    sqlQuery += ' AND g.batchNumber = :batchNumber';
    replacements.batchNumber = filters.batchNumber;
  }
  if (filters.major) {
    sqlQuery += ' AND g.major = :major';
    replacements.major = filters.major;
  }
  if (filters.institute) {
    sqlQuery += ' AND g.institute = :institute';
    replacements.institute = filters.institute;
  }

  sqlQuery += ' ORDER BY g.graduationDate';

  if (filters.limit) {
    sqlQuery += ` OFFSET 0 ROWS FETCH NEXT ${parseInt(filters.limit, 10)} ROWS ONLY`;
  }

  // 🧾 تنفيذ الاستعلام
  const [rows] = await sequelize.query(sqlQuery, { replacements });

  // 🔄 إنشاء ملف CSV
  const csvStream = new Readable({
    read() {
      this.push('\uFEFFfirstName,lastName,nationalId,phoneNumber,major,batchNumber,institute,birthDate,region,status,socialSecurityNumber,graduationDate\n');
      rows.forEach(row => {
        const graduationDate = row.graduationDate ? new Date(row.graduationDate).toISOString().split('T')[0] : '';
        const birthDate = row.birthDate ? new Date(row.birthDate).toISOString().split('T')[0] : '';
        this.push(`${row.firstName},${row.lastName},${row.nationalId},${row.phoneNumber},${row.major},${row.batchNumber},${row.institute},${birthDate},${row.region},${row.status},${row.socialSecurityNumber},${graduationDate}\n`);
      });
      this.push(null);
    }
  });

  archive.append(csvStream, { name: 'graduates.csv' });
  await archive.finalize();
}
