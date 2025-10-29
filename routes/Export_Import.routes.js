import { exportGraduates } from '../services/exportService.js';
import { Router } from "express";
import { authenticateToken, authorizeRoles } from "../middleware/auth.js";

const router = Router();

router.get(
    '/',
    authenticateToken,
    authorizeRoles(1)
    , async (req, res) => {
  console.log('Export is running');

  try {
    
    const filters = {
      year: req.query.year,
      limit: req.query.limit,
      region: req.query.region,
      status: req.query.status,
      batchNumber : req.query.batchNumber,
      major : req.query.major,
      institute : req.query.institute
    };

    console.log('Applied filters:', filters);

  
    await exportGraduates(filters, res);
  } catch (err) {
    console.error('❌ Error during export:', err);
    res.status(500).send('❌ حدث خطأ أثناء التصدير');
  }
});
export default router;