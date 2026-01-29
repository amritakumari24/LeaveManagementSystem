// Migration script to add retry columns to test_results table
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../database/leave_management.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  // Add retry_count column
  db.run(`
    ALTER TABLE test_results 
    ADD COLUMN retry_count INTEGER DEFAULT 0;
  `, (err) => {
    if (err && !err.message.includes('duplicate column')) {
      console.error('❌ Error adding retry_count:', err.message);
    } else {
      console.log('✅ retry_count column added/exists');
    }
  });

  // Add last_attempt_at column
  db.run(`
    ALTER TABLE test_results 
    ADD COLUMN last_attempt_at DATETIME;
  `, (err) => {
    if (err && !err.message.includes('duplicate column')) {
      console.error('❌ Error adding last_attempt_at:', err.message);
    } else {
      console.log('✅ last_attempt_at column added/exists');
    }
  });

  // Update existing rows
  db.run(`
    UPDATE test_results 
    SET retry_count = 0, last_attempt_at = completed_at 
    WHERE retry_count IS NULL;
  `, (err) => {
    if (err) {
      console.error('❌ Error updating existing rows:', err.message);
    } else {
      console.log('✅ Existing rows updated');
    }
    
    db.close(() => {
      console.log('\n✅ Migration complete! Database closed.');
      process.exit(0);
    });
  });
});
