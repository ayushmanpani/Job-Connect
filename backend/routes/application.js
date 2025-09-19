const express = require('express');
const { authMiddleware, authorizeRoles } = require('../middleware/auth');
const Application = require('../models/Application');
const Job = require('../models/Job');

const router = express.Router();

const multer = require('multer');
const path = require('path');

// Configure multer storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/resume/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

// Apply for a job (Jobseeker only)
router.post('/:jobId', authMiddleware, authorizeRoles('jobseeker'), upload.single('resume'), async (req, res) => {
  try {
    const { jobId } = req.params;

    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    const exists = await Application.findOne({ job: jobId, jobseeker: req.user.id });
    if (exists) return res.status(400).json({ message: 'Already applied to this job' });

    const application = await Application.create({
      job: jobId,
      jobseeker: req.user.id,
      coverLetter: req.body.coverLetter || '',
      resume: req.file.path
    });

    res.status(201).json(application);
  } catch (error) {
    res.status(500).json({ message: 'Error applying for job', error: error.message });
  }
});


// Get all applications by logged-in jobseeker
router.get('/my-applications', authMiddleware, authorizeRoles('jobseeker'), async (req, res) => {
  try {
    const applications = await Application.find({ jobseeker: req.user.id })
      .populate('job', 'title company location')
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching applications', error: error.message });
  }
});

// Withdraw an application (Jobseeker only)
router.delete('/:applicationId/withdraw', authMiddleware, authorizeRoles('jobseeker'), async (req, res) => {
  try {
    const { applicationId } = req.params;

    const application = await Application.findById(applicationId);
    if (!application) return res.status(404).json({ message: 'Application not found' });

    if (application.jobseeker.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to withdraw this application' });
    }

    // Option 1: Hard delete
    // await application.deleteOne();

    // Option 2: Mark as withdrawn (better for audit/logs)
    application.status = 'withdrawn';
    await application.save();

    res.json({ message: 'Application withdrawn successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error withdrawing application', error: error.message });
  }
});

// Get all applicants for a job (Recruiter only)
router.get('/:jobId', authMiddleware, authorizeRoles('recruiter'), async (req, res) => {
  try {
    const { jobId } = req.params;
    console.log(jobId);
    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    if (job.recruiter.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const page = parseInt(req.query.page || '1', 10);
    const limit = parseInt(req.query.limit || '10', 10);
    const skip = (page - 1) * limit;

    const [applications, total] = await Promise.all([
      Application.find({ job: jobId })
        .populate('jobseeker', 'name email role')
        .populate('job', 'title company location')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Application.countDocuments({ job: jobId })
    ]);
    console.log("Fetched apps with populate:", applications);


    res.json({
      total,
      page,
      pageCount: Math.ceil(total / limit),
      applications
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching applicants', error: error.message });
  }
});

// Update application status (Recruiter only)
router.patch('/:applicationId/status', authMiddleware, authorizeRoles('recruiter'), async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { status } = req.body;

    const allowed = ['pending', 'reviewed', 'accepted', 'rejected', 'withdrawn'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: `Invalid status. Allowed: ${allowed.join(', ')}` });
    }

    const application = await Application.findById(applicationId).populate('job', 'recruiter');
    if (!application) return res.status(404).json({ message: 'Application not found' });

    if (application.job.recruiter.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    application.status = status;
    await application.save();

    res.json(application);
  } catch (error) {
    res.status(500).json({ message: 'Error updating status', error: error.message });
  }
});

module.exports = router;
