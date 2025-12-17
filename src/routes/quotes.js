import express from 'express';
import { supabase } from '../config/supabase.js';
import { runExportJob } from '../jobs/scheduledExport.js';

const router = express.Router();

// Submit a new quote request
router.post('/submit', async (req, res) => {
  try {
    const { name, mobile_number, service_type } = req.body;

    // Validation
    if (!name || !mobile_number || !service_type) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }

    // Mobile number validation (10 digits)
    const mobileRegex = /^[6-9]\d{9}$/;
    if (!mobileRegex.test(mobile_number)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid mobile number. Must be 10 digits starting with 6-9'
      });
    }

    // Insert into Supabase
    const { data, error } = await supabase
      .from('quotes')
      .insert([
        {
          name: name.trim(),
          mobile_number: mobile_number.trim(),
          service_type: service_type.trim()
        }
      ])
      .select();

    if (error) {
      console.error('Supabase error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to submit quote request'
      });
    }

    res.status(201).json({
      success: true,
      message: 'Quote request submitted successfully',
      data: data[0]
    });
  } catch (error) {
    console.error('Error submitting quote:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get all quotes (optional - for testing)
router.get('/all', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('quotes')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({
      success: true,
      count: data.length,
      data
    });
  } catch (error) {
    console.error('Error fetching quotes:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch quotes'
    });
  }
});

// Manually trigger export (useful for testing)
router.post('/export-now', async (req, res) => {
  try {
    await runExportJob();
    res.json({
      success: true,
      message: 'Export job triggered successfully'
    });
  } catch (error) {
    console.error('Error triggering export:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to trigger export'
    });
  }
});

export default router;