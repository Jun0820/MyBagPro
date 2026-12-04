import fs from 'node:fs';
import path from 'node:path';

// Profiles must be read live from the privacy-filtered view. Static copies cannot
// honor later privacy changes and must not be published, even during an outage.
fs.writeFileSync(path.join(process.cwd(), 'public', 'golf-id-profiles-fallback.json'), '[]\n');
console.log('Static user profile export disabled for privacy.');
