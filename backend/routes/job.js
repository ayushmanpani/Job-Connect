const express = require('express');
const router = express.Router();
const Job = require('../models/Job');
const Application = require('../models/Application');
const { authMiddleware, authorizeRoles } = require('../middleware/auth'); 
const mongoose = require('mongoose');

// Create a new job (Recruiter only)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const job = new Job({
      ...req.body,
      recruiter: req.user._id // recruiter is the logged in user
    });
    await job.save();
    res.status(201).json(job);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Get all jobs with optional search filters
router.get('/', async (req, res) => {
  try {
    const { keyword, location, tag } = req.query;
    let filter = {};

    if (keyword) {
      filter.$or = [
        { title: { $regex: keyword, $options: 'i' } },
        { description: { $regex: keyword, $options: 'i' } },
        { company: { $regex: keyword, $options: 'i' } }
      ];
    }

    if (location) filter.location = { $regex: location, $options: 'i' };
    if (tag) filter.tags = { $in: [tag] };

    const jobs = await Job.find(filter).populate('recruiter', 'name email');
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all jobs posted by the logged-in recruiter
router.get("/recruiter", authMiddleware, authorizeRoles("recruiter"),async (req, res) => {

    console.log("req.user:", req.user);
    try {
      const jobs = await Job.find({ recruiter: req.user.id }).populate('recruiter','name email');
      res.json(jobs);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

// Get job by ID
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('recruiter', 'name email');
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json(job);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update job (Recruiter only)
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    if (job.recruiter.toString() !== req.user.id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    Object.assign(job, req.body);
    await job.save();
    res.json(job);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete job (Recruiter only)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    if (job.recruiter.toString() !== req.user.id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await job.deleteOne();
    res.json({ message: 'Job deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Recruiter: Get all applicants for a job they posted
// router.get('/:id/applicants', authMiddleware, async (req, res) => {
//   try {
//     const job = await Job.findById(req.params.id);
//     if (!job) return res.status(404).json({ message: 'Job not found' });

//     if (job.recruiter.toString() !== req.user.id.toString()) {
//       return res.status(403).json({ message: 'Not authorized' });
//     }

//     const applications = await Application.find({ job: job.id })
//       .populate('applicant', 'name email resume profileDetails');

//     res.json(applications);
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// });



module.exports = router;
