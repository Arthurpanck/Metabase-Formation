require('./picker.js').picker('auto-bin', 2, 'Subtotal', false).catch(e => { console.error(e); process.exit(1); });
