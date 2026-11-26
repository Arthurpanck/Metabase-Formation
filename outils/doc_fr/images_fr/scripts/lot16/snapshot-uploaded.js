require('./_migration.js')('docs/latest/cloud/images/snapshot-uploaded.png', 'done', false, 790)
  .catch(e => { console.error(e); process.exit(1); });
