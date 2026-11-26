require('./_migration.js')('docs/latest/cloud/images/read-only-banner.png', 'dump', true, 830)
  .catch(e => { console.error(e); process.exit(1); });
