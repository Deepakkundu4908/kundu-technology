const Job = require('../models/Job');
const axios = require('axios');
const cron = require('node-cron');

// Mock API key - replace with real RapidAPI key from rapidapi.com/google-jobs-api
const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY || 'demo-key-no-real-fetch';
const RAPIDAPI_HOST = 'google-jobs-api1.p.rapidapi.com';

// Fetch Google jobs (edtech/education related)
exports.fetchGoogleJobs = async () => {
  try {
    const response = await axios.get('https://google-jobs-api1.p.rapidapi.com/api', {
      params: {
        query: 'education teacher developer remote',
        location: 'United States',
        page: 1,
        date_posted: 'week'
      },
      headers: {
        'X-RapidAPI-Key': RAPIDAPI_KEY,
        'X-RapidAPI-Host': RAPIDAPI_HOST
      }
    });

    const jobsData = response.data.jobs || [];
    const jobsToSave = jobsData.slice(0, 10).map(job => ({
      title: job.title || 'Education Job',
      company: job.company_name || 'Unknown Company',
      location: job.location || 'Remote',
      description: job.description?.substring(0, 200) || 'Great education opportunity.',
      salary: job.salary || '$50k-$100k/yr',
      type: job.job_type || 'full-time',
      applyLink: job.absolute_url || job.job_url || '#',
      source: 'Google Jobs'
    }));

    // Upsert jobs (avoid duplicates)
    for (const job of jobsToSave) {
      await Job.findOneAndUpdate(
        { title: job.title, company: job.company },
        job,
        { upsert: true, new: true }
      );
    }

    console.log(`✅ Fetched & saved ${jobsToSave.length} Google jobs`);
    return jobsToSave.length;
  } catch (error) {
    console.error('❌ Google Jobs API error:', error.response?.data || error.message);
    return 0;
  }
};

// Get jobs for display
exports.getJobs = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 12;
    const search = req.query.search || '';
    const location = req.query.location || '';

    const query = {};
    if (search) query.title = { $regex: search, $options: 'i' };
    if (location) query.location = { $regex: location, $options: 'i' };

    const jobs = await Job.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip((page - 1) * limit);

    const total = await Job.countDocuments(query);

    res.render('jobs/listings', {
      title: 'Job Portal - Kundu Technology',
      jobs,
      current: page,
      pages: Math.ceil(total / limit),
      search,
      location,
      user: req.user
    });
  } catch (error) {
    console.error(error);
    res.status(500).render('error', { message: 'Server error loading jobs' });
  }
};

// Apply to job
exports.applyJob = async (req, res) => {
  try {
    const { jobId, resumeUrl } = req.body;
    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ error: 'Job not found' });

    const applicant = {
      user: req.user._id,
      resumeUrl: resumeUrl || '',
      status: 'applied'
    };

    job.applicants.push(applicant);
    await job.save();

    res.json({ success: true, message: 'Application submitted!' });
  } catch (error) {
    res.status(500).json({ error: 'Application failed' });
  }
};

// Manual seed (dev only)
exports.seedJobs = async (req, res) => {
  const count = await exports.fetchGoogleJobs();
  res.json({ seeded: count });
};

// Cron job setup (called from server.js)
exports.scheduleJobsFetch = () => {
  // Every 6 hours
  cron.schedule('0 */6 * * *', async () => {
    console.log('🔄 Fetching latest Google jobs...');
    await exports.fetchGoogleJobs();
  });
  console.log('⏰ Job fetch cron scheduled (every 6h)');
};

// Export all named exports consistently
module.exports = exports;

