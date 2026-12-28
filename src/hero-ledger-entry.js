const host=document.getElementById('cps-hero-ledger');
if(host) import('./hero-ledger.js').then(({makeHeroLedger})=>makeHeroLedger(host)).catch(()=>{});
