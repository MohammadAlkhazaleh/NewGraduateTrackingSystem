// Services.js/exportService.js
import { poolPromise } from '../db.js';
import archiver from 'archiver';
import { Readable } from 'stream';
import fs from 'fs';
import dotenv from 'dotenv';
dotenv.config();

/**
 * تصدير بيانات الخريجين مباشرة إلى ZIP للمستخدم (باستخدام res)
 * @param {Object} filters - لتصفية البيانات (مثل السنة)
 * @param {Object} res - كائن الاستجابة من Express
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

  const pool = await poolPromise;
  const request = pool.request();

  let sqlQuery = `
    SELECT u.firstName, u.lastName, u.nationalId, u.phoneNumber,
           g.major, g.batchNumber, g.institute, g.birthDate, g.region, g.status,
           g.graduationDate, g.socialSecurityNumber
    FROM Graduates g
    JOIN [Users] u ON g.userId = u.id
    WHERE g.deletedAt IS NULL
  `;

  if (filters.year) {
    sqlQuery += ' AND YEAR(g.graduationDate) = @year';
    request.input('year', filters.year);
  }

  sqlQuery += ' ORDER BY g.graduationDate';

  if (filters.limit) {
    sqlQuery += ` OFFSET 0 ROWS FETCH NEXT ${parseInt(filters.limit, 10)} ROWS ONLY`;
  }

  const result = await request.query(sqlQuery);

  const csvStream = new Readable({
    read() {
      this.push('\uFEFFfirstName,lastName,nationalId,phoneNumber,major,batchNumber,institute,birthDate,region,status,socialSecurityNumber,graduationDate\n');
      result.recordset.forEach(row => {
        const graduationDate = row.graduationDate ? row.graduationDate.toISOString().split('T')[0] : '';
        const birthDate = row.birthDate ? row.birthDate.toISOString().split('T')[0] : '';
        this.push(`${row.firstName},${row.lastName},${row.nationalId},${row.phoneNumber},${row.major},${row.batchNumber},${row.institute},${birthDate},${row.region},${row.status},${row.socialSecurityNumber},${graduationDate}\n`);
      });
      this.push(null);
    }
  });

  archive.append(csvStream, { name: 'graduates.csv' });
  await archive.finalize();
}

/**
 * تصدير بيانات الخريجين كملف ZIP على السيرفر
 * @param {Object} filters - لتصفية البيانات
 * @returns {string} مسار الملف الناتج
 */
export async function exportGraduatesToFile(filters = {}) {
  const exportDir = process.env.EXPORTS_DIR || './exports';
  if (!fs.existsSync(exportDir)) fs.mkdirSync(exportDir, { recursive: true });

  const filePath = `${exportDir}/graduates_${Date.now()}.zip`;
  const output = fs.createWriteStream(filePath);
  const archive = archiver('zip', { zlib: { level: 9 } });
  archive.on('error', err => { throw err; });
  archive.pipe(output);

  const pool = await poolPromise;
  const request = pool.request();

  let sqlQuery = `
    SELECT u.firstName, u.lastName, u.nationalId, u.phoneNumber,
           g.major, g.batchNumber, g.institute, g.birthDate, g.region, g.status,
           g.graduationDate, g.socialSecurityNumber
    FROM Graduates g
    JOIN [Users] u ON g.userId = u.id
    WHERE g.deletedAt IS NULL
    ORDER BY g.graduationDate
  `;

  if (filters.year) {
    sqlQuery += ' AND YEAR(g.graduationDate) = @year';
    request.input('year', filters.year);
  }

  const result = await request.query(sqlQuery);

  const csvStream = new Readable({
    read() {
      this.push('\uFEFFfirstName,lastName,nationalId,phoneNumber,major,batchNumber,institute,birthDate,region,status,socialSecurityNumber,graduationDate\n');
      result.recordset.forEach(row => {
        const graduationDate = row.graduationDate ? row.graduationDate.toISOString().split('T')[0] : '';
        const birthDate = row.birthDate ? row.birthDate.toISOString().split('T')[0] : '';
        this.push(`${row.firstName},${row.lastName},${row.nationalId},${row.phoneNumber},${row.major},${row.batchNumber},${row.institute},${birthDate},${row.region},${row.status},${row.socialSecurityNumber},${graduationDate}\n`);
      });
      this.push(null);
    }
  });

  archive.append(csvStream, { name: 'graduates.csv' });
  await archive.finalize();
  return filePath;
}
