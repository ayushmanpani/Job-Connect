const express = require('express');
const router = express.Router();
const { authMiddleware, authorizeRoles } = require('../middleware/auth')

router.get('/protected',authMiddleware, authorizeRoles('jobseeker','admin'),(req,res) => {
    res.json({message : `Hello user ${req.user.id}, role:${req.user.role}` });
});
router.get('/recruiter', authMiddleware, authorizeRoles('recruiter','admin'), (req,res)=>{
    res.json({message : `Hello recruiter ${req.user.id}`});
});
router.get('/admin', authMiddleware, authorizeRoles('admin'), (req,res)=>{
    res.json({message : `Hello admin ${req.user.id}`});
});

module.exports = router;
