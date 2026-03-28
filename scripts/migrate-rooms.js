const fs = require('fs');
const file = './data/rooms.json';
const rooms = JSON.parse(fs.readFileSync(file, 'utf8'));
let changed = false;
for (const r of rooms) {
  if (r.approved === undefined) { r.approved = true; changed = true; }
  if (r.reports === undefined) { r.reports = 0; changed = true; }
}
if (changed) {
  fs.writeFileSync(file, JSON.stringify(rooms, null, 2));
}
console.log('updated', changed);
