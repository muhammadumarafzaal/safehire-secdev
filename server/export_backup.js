/**
 * Exports all SafeHire SQLite schema and live data into server/safehire_backup.sql
 */
const fs = require('fs');
const path = require('path');
const { all } = require('./db');

function sqlEscape(val) {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'number') return String(val);
  return `'${String(val).replace(/'/g, "''")}'`;
}

async function exportBackup() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const outPath = path.join(__dirname, 'safehire_backup.sql');
  const schema = fs.readFileSync(schemaPath, 'utf8');

  const tables = ['users', 'opportunities', 'applications', 'verifications', 'company_vetting', 'audit_logs', 'revoked_tokens'];
  const chunks = [
    '-- SafeHire SQLite Database Backup',
    `-- Generated At: ${new Date().toISOString()}`,
    '-- Includes full relational schema and seeded records',
    '',
    schema,
    ''
  ];

  for (const table of tables) {
    const rows = await all(`SELECT * FROM ${table}`);
    if (rows.length > 0) {
      chunks.push(`-- Data for table: ${table} (${rows.length} rows)`);
      for (const row of rows) {
        const cols = Object.keys(row).join(', ');
        const vals = Object.values(row).map(sqlEscape).join(', ');
        chunks.push(`INSERT OR REPLACE INTO ${table} (${cols}) VALUES (${vals});`);
      }
      chunks.push('');
    }
  }

  fs.writeFileSync(outPath, chunks.join('\n'), 'utf8');
  console.log(`✓ Database SQL backup written to ${outPath}`);
}

exportBackup()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Backup export failed:', err);
    process.exit(1);
  });
