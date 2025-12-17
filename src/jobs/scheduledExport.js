import cron from 'node-cron';
import { supabase } from '../config/supabase.js';
import { generateExcel, getExportFilename } from '../services/excelExport.js';
import { sendEmailWithExcel } from '../services/emailService.js';
import dotenv from 'dotenv';

dotenv.config();

export async function runExportJob() {
  console.log('🚀 Starting quote export job...');
  
  try {
    // Fetch all quotes from Supabase
    const { data: quotes, error } = await supabase
      .from('quotes')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Supabase error: ${error.message}`);
    }

    if (!quotes || quotes.length === 0) {
      console.log('ℹ️ No quotes found. Skipping export.');
      return;
    }

    console.log(`📊 Found ${quotes.length} quote(s)`);

    // Generate Excel file
    console.log('📝 Generating Excel file...');
    const excelBuffer = await generateExcel(quotes);
    const filename = getExportFilename();

    // Send email with attachment
    console.log('📧 Sending email...');
    await sendEmailWithExcel(excelBuffer, filename, quotes.length);

    console.log('✅ Export job completed successfully!');
  } catch (error) {
    console.error('❌ Export job failed:', error);
  }
}

// Schedule the job based on environment variable
export function scheduleExportJob() {
  const schedule = process.env.EXPORT_SCHEDULE || '0 9 * * *'; // Default: Daily at 9 AM
  
  console.log(`⏰ Scheduling export job with cron: ${schedule}`);
  
  // Validate cron expression
  if (!cron.validate(schedule)) {
    console.error('❌ Invalid cron expression:', schedule);
    return;
  }

  // Schedule the job
  cron.schedule(schedule, () => {
    console.log(`\n⏰ Cron job triggered at ${new Date().toLocaleString('en-IN')}`);
    runExportJob();
  }, {
    timezone: process.env.TZ || 'Asia/Kolkata'
  });

  console.log(`✅ Export job scheduled successfully!`);
  console.log(`   Next run: Based on cron schedule "${schedule}"`);
  console.log(`   Timezone: ${process.env.TZ || 'Asia/Kolkata'}`);
}