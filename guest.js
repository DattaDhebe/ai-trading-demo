'use strict';

// These fixed, fictional examples never read an owner API or contact a broker.
const GUEST_LISTINGS = Object.freeze([
  {id:'aster',symbol:'ASTER-EQ',name:'Aster Industries',exchange:'NSE',close:253.75,sma50:242.2,sma200:221.8,atr14:7.6,bars:350,quoteReady:false,
    reason:'The daily trend meets the baseline, but a fresh eligible execution quote is still required. The system waits instead of assuming a fill.'},
  {id:'northstar',symbol:'NORTHSTAR-EQ',name:'Northstar Technology',exchange:'NSE',close:406,sma50:403.2,sma200:388.9,atr14:12.4,bars:350,quoteReady:true,
    reason:'The example trend, history and stop-distance checks pass. This is a candidate for a separate portfolio review, not an entry approval or a submitted order.'},
  {id:'orbit',symbol:'ORBIT-EQ',name:'Orbit Engineering',exchange:'NSE',close:192,sma50:195,sma200:181,atr14:4.2,bars:350,quoteReady:true,
    reason:'The close is below the 50-session moving average. The baseline requires close > SMA50 > SMA200, so no trade is proposed.'},
  {id:'cedar',symbol:'CEDAR',name:'Cedar Healthcare',exchange:'BSE',close:680,sma50:630,sma200:570,atr14:29,bars:350,quoteReady:true,
    reason:'A trend is present, but the three-ATR protective stop is 12.79% below the close. That exceeds this example’s 10% stop-distance limit.'},
  {id:'meridian',symbol:'MERIDIAN',name:'Meridian Energy',exchange:'BSE',close:81.5,sma50:null,sma200:null,atr14:null,bars:63,quoteReady:false,
    reason:'Only 63 daily observations are available in this example. The 200-session average cannot be verified, so missing features are not filled in or guessed.'},
  {id:'riverstone',symbol:'RIVERSTONE-EQ',name:'Riverstone Consumer',exchange:'NSE',close:134,sma50:136,sma200:140,atr14:5.1,bars:350,quoteReady:true,
    reason:'The moving averages do not meet the required trend order. The stock stays out of the paper-entry path even though its history is available.'}
].map(Object.freeze));

const GUEST_POSITIONS = Object.freeze([
  Object.freeze({symbol:'WILLOW-EQ',name:'Willow Manufacturing',quantity:40,entryPaise:24850,markPaise:25375,feePaise:2400}),
  Object.freeze({symbol:'HARBOR-EQ',name:'Harbor Digital',quantity:15,entryPaise:41200,markPaise:40600,feePaise:1800})
]);
const GUEST_CLOSED = Object.freeze({symbol:'ORBIT-EQ',quantity:20,entryPaise:18000,exitPaise:19200,feePaise:3200});
const guestEscape = value => String(value ?? '').replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
const guestMoney = (paise, digits=0) => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:digits,maximumFractionDigits:digits}).format(paise/100);
const guestPrice = value => value == null ? 'Not available' : guestMoney(Math.round(value*100),2);
const guestOutcomeLabels = {WATCH:'Watch',REVIEW:'Paper review',NO_TRADE:'No trade',BLOCKED:'Blocked'};

function guestTrend(row) {
  return row.bars >= 220 && Number.isFinite(row.sma50) && Number.isFinite(row.sma200) && row.close > row.sma50 && row.sma50 > row.sma200;
}
function guestStopPercent(row) {
  return Number.isFinite(row.atr14) && row.close > 0 ? 300*row.atr14/row.close : null;
}
function guestOutcome(row) {
  if (row.bars < 220 || guestStopPercent(row) === null) return 'BLOCKED';
  if (!guestTrend(row)) return 'NO_TRADE';
  if (guestStopPercent(row) > 10) return 'BLOCKED';
  return row.quoteReady ? 'REVIEW' : 'WATCH';
}
function guestFilteredRows({query='',exchange='all',outcome='all'}={}) {
  const needle = String(query).trim().toLowerCase();
  return GUEST_LISTINGS.filter(row => (exchange === 'all' || row.exchange === exchange) &&
    (outcome === 'all' || guestOutcome(row) === outcome) &&
    `${row.symbol} ${row.name} ${row.exchange}`.toLowerCase().includes(needle));
}
function guestAccount() {
  // Integer paise keep the displayed balance and cash reconciliation exact.
  const initial=10000000;
  const invested=GUEST_POSITIONS.reduce((sum,row)=>sum+row.quantity*row.entryPaise,0);
  const marked=GUEST_POSITIONS.reduce((sum,row)=>sum+row.quantity*row.markPaise,0);
  const entryFees=GUEST_POSITIONS.reduce((sum,row)=>sum+row.feePaise,0);
  const realized=(GUEST_CLOSED.exitPaise-GUEST_CLOSED.entryPaise)*GUEST_CLOSED.quantity-GUEST_CLOSED.feePaise;
  const cash=initial-invested-entryFees+realized;
  return {initial,invested,marked,entryFees,realized,cash,equity:cash+marked,
    net:cash+marked-initial,unrealized:marked-invested,totalFees:entryFees+GUEST_CLOSED.feePaise};
}
function guestPill(outcome) {
  const color={REVIEW:'green',WATCH:'amber',NO_TRADE:'muted',BLOCKED:'red'}[outcome] || 'muted';
  return `<span class="pill pill-${color}">${guestEscape(guestOutcomeLabels[outcome] || outcome)}</span>`;
}
function guestEvidenceButton(row) {
  return `<button class="evidence-button" type="button" data-evidence="${guestEscape(row.id)}" aria-label="Explain the sample decision for ${guestEscape(row.name)}">Open evidence ↗</button>`;
}
function guestTable(headings, rows, caption) {
  return `<div class="guest-table-wrap"><table class="guest-table"><caption class="sr-only">${guestEscape(caption)}</caption><thead><tr>${headings.map(heading=>`<th scope="col">${guestEscape(heading)}</th>`).join('')}</tr></thead><tbody>${rows.join('') || `<tr><td colspan="${headings.length}" class="guest-empty">No example listings match. Try clearing your search or choosing All outcomes.</td></tr>`}</tbody></table></div>`;
}
function guestListingRow(row, journal=false) {
  return `<tr><td><strong>${guestEscape(row.symbol)}</strong><small>${guestEscape(row.name)} · ${row.exchange}</small></td>${journal ?
    `<td>${guestPill(guestOutcome(row))}</td><td>${guestEscape(row.reason)}</td>` :
    `<td>${guestPrice(row.close)}<small>Fictional close</small></td><td>${row.bars} sessions<small>${row.bars>=220?'Example history available':'Insufficient history'}</small></td><td>${row.bars<220?'Unavailable':guestTrend(row)?'Trend observed':'Trend absent'}</td><td>${guestPill(guestOutcome(row))}</td>`}<td>${guestEvidenceButton(row)}</td></tr>`;
}
function guestMetric(label,value,detail) {
  return `<article class="guest-metric"><span>${guestEscape(label)}</span><strong>${guestEscape(value)}</strong><small>${guestEscape(detail)}</small></article>`;
}
function guestPriceChart() {
  const prices=[219,223,221,230,227,235,231,239,244,237,241,236,243,240,245,249,244,251,247,253.75];
  const points=prices.map((price,index)=>`${(index*600/(prices.length-1)).toFixed(1)},${(155-(price-215)*3.4).toFixed(1)}`).join(' ');
  return `<svg class="guest-price-chart" viewBox="0 0 600 180" role="img" aria-label="Fixed fictional Aster daily prices, not investment returns"><path class="chart-grid" d="M0 25h600M0 70h600M0 115h600M0 160h600"/><polygon points="0,180 ${points} 600,180" fill="#e8f0e7"/><polyline points="${points}" fill="none" stroke="#487957" stroke-width="2.4" stroke-linejoin="round"/><path d="M0 165 100 149 200 127 300 112 400 94 500 76 600 58" fill="none" stroke="#a4b4a4" stroke-width="1.5" stroke-dasharray="5 5"/></svg>`;
}
function guestOverview() {
  const account=guestAccount();
  return `<div class="guest-metrics">${guestMetric('Illustrative paper equity',guestMoney(account.equity),'A fictional account, not actual performance')}${guestMetric('Net simulated result',guestMoney(account.net),'Includes all sample fees recorded below')}${guestMetric('Example listings','6','4 NSE · 2 BSE · Fixed sample universe')}${guestMetric('Open paper positions','2','Fictional positions · No real orders')}</div>
    <div class="guest-two-col"><article class="guest-panel"><div class="guest-panel-heading"><div><h2>See the underlying observations.</h2><p>Aster Industries · Fictional daily price series</p></div><span class="pill pill-green">SAMPLE EVIDENCE</span></div><div class="guest-chart-summary"><div><b>${guestPrice(GUEST_LISTINGS[0].close)}</b><small>Last fictional close</small></div><span class="pill pill-amber">WATCH · QUOTE NEEDED</span></div>${guestPriceChart()}<div class="guest-chart-labels"><span>Earlier sample observations</span><span>Final sample observation</span></div><p class="guest-inline-note">An observed trend is only the first check. Open the evidence to see why this example remains on watch. ${guestEvidenceButton(GUEST_LISTINGS[0])}</p></article>
    <article class="guest-panel"><div class="guest-panel-heading"><div><h2>A decision, step by step.</h2><p>Follow the path from screening to evaluation.</p></div></div><ol class="guest-process"><li><span>01</span><div><b>Screen a broader universe</b><small>Observe trends without treating a rank as an entry.</small><a href="#scanner">Browse the scanner ↗</a></div></li><li><span>02</span><div><b>Make the evidence visible</b><small>Keep missing history and failed risk checks visible.</small><a href="#journal">Read the decision journal ↗</a></div></li><li><span>03</span><div><b>Practise, record and evaluate</b><small>Reconcile cash, positions and estimated costs.</small><a href="#portfolio">Inspect the paper portfolio ↗</a></div></li></ol></article></div>
    <article class="guest-panel"><div class="guest-panel-heading"><div><h2>Different evidence. Different outcomes.</h2><p>The system should be able to explain taking no trade, too.</p></div><a class="quiet-link" href="#journal">All sample decisions ↗</a></div>${guestTable(['Listing','Outcome','Recorded reason','Evidence'],GUEST_LISTINGS.slice(0,4).map(row=>guestListingRow(row,true)),'Fictional decision examples')}</article>
    <div class="guest-callout"><div><b>The process is the product.</b><p>This demo is a guided look at the workflow. The owner's research, balances, positions and controls remain private.</p></div><a class="button button-outline" href="./#approach">Our approach ↗</a></div>`;
}
function guestResearch(journal=false) {
  return `<article class="guest-panel"><div class="guest-panel-heading"><div><h2>${journal?'Every outcome has a reason.':'Explore the example universe.'}</h2><p>${journal?'Inspect a trend, a missing input or a risk rejection.':'Search fictional companies and compare screening with paper eligibility.'}</p></div><span class="pill pill-outline">6 FICTIONAL LISTINGS</span></div><div class="guest-filters"><label for="guest-search">Find a company or symbol<input id="guest-search" type="search" maxlength="80" placeholder="Try Aster, Cedar or ORBIT" autocomplete="off"></label><label for="guest-exchange">Exchange<select id="guest-exchange"><option value="all">NSE + BSE</option value="NSE">NSE</option><option value="BSE">BSE</option></select></label><label for="guest-outcome">Outcome<select id="guest-outcome"><option value="all">All outcomes</option><option value="WATCH">Watch</option><option value="REVIEW">Paper review</option><option value="NO_TRADE">No trade</option><option value="BLOCKED">Blocked</option></select></label></div><p id="guest-result-count" class="guest-result-count" role="status" aria-live="polite">6 matching example listings</p><div id="guest-listing-results"></div><p class="guest-inline-note">These are fixed examples of daily trend research. Every company and observation is fictional. “Paper review” is a separate review stage and does not mean approved, filled or submitted. Sample reference checks do not verify any real listing.</p></article>`;
}
function guestPortfolio() {
  const account=guestAccount();
  const positionRows=GUEST_POSITIONS.map(row=>`<tr><td><strong>${row.symbol}</strong><small>${row.name} · Fictional</small></td><td>${row.quantity}</td><td>${guestMoney(row.entryPaise,2)}</td><td>${guestMoney(row.markPaise,2)}</td><td>${guestMoney(row.quantity*row.markPaise)}</td><td>${guestMoney(row.quantity*(row.markPaise-row.entryPaise))}<small>Before entry fees</small></td></tr>`);
  const facts=[['Starting paper capital',account.initial],['Net realised result',account.realized],['Open entry fees',-account.entryFees],['Open position cost',-account.invested],['Available paper cash',account.cash],['Positions at sample marks',account.marked],['Total paper equity',account.equity],['Net result vs starting capital',account.net]];
  return `<div class="guest-metrics">${guestMetric('Illustrative paper equity',guestMoney(account.equity),'Cash plus positions at sample marks')}${guestMetric('Available paper cash',guestMoney(account.cash),'Starting cash reconciled with fees and trades')}${guestMetric('Net realised result',guestMoney(account.realized),'One completed example, after its fees')}${guestMetric('Total recorded sample fees',guestMoney(account.totalFees),'Illustrative assumptions, not broker charges')}</div>
    <article class="guest-panel"><div class="guest-panel-heading"><div><h2>Open example positions</h2><p>Fixed marks, not real-time prices. No buy or sell controls.</p></div><span class="pill pill-green">SIMULATED</span></div>${guestTable(['Position','Quantity','Entry','Sample mark','Market value','Price P&L'],positionRows,'Fictional open paper positions')}</article>
    <article class="guest-panel guest-section-gap"><div class="guest-panel-heading"><div><h2>One completed example</h2><p>A visible cost assumption makes the result easier to inspect.</p></div></div>${guestTable(['Listing','Quantity','Entry','Exit','Gross result','Fees','Net result'],[`<tr><td><strong>${GUEST_CLOSED.symbol}</strong><small>Fictional earlier trade</small></td><td>${GUEST_CLOSED.quantity}</td><td>${guestMoney(GUEST_CLOSED.entryPaise,2)}</td><td>${guestMoney(GUEST_CLOSED.exitPaise,2)}</td><td>${guestMoney(account.realized+GUEST_CLOSED.feePaise)}</td><td>${guestMoney(GUEST_CLOSED.feePaise)}</td><td>${guestMoney(account.realized)}</td></tr>`],'Fictional completed trade and costs')}</article>
    <article class="guest-panel guest-section-gap"><div class="guest-panel-heading"><div><h2>Follow the accounting.</h2><p>Cash and marked positions reconcile to the displayed equity.</p></div></div><dl class="guest-account-facts">${facts.map(([label,value])=>`<div><dt>${guestEscape(label)}</dt><dd>${guestMoney(value)}</dd></div>`).join('')}</dl><p class="guest-inline-note">These amounts are illustrative, not actual account results, a verified broker tariff or a realistic fill guarantee. One completed example provides no evidence of prediction accuracy or future profitability.</p></article>`;
}
function guestEvidence(row) {
  const stop=guestStopPercent(row);
  const checks=[['Enough completed daily observations',row.bars>=220],['Close > SMA50 > SMA200',guestTrend(row)],['Three-ATR stop within 10%',stop!==null&&stop<=10],['Eligible quote supplied in example',row.quoteReady]];
  const facts=[['Sample exchange',row.exchange],['Fictional close',guestPrice(row.close)],['SMA50',guestPrice(row.sma50)],['SMA200',guestPrice(row.sma200)],['ATR14',guestPrice(row.atr14)],['Recorded daily observations',String(row.bars)],['Illustrative protective stop',stop===null?'Not available':guestPrice(row.close-3*row.atr14)],['Stop distance',stop===null?'Not available':stop.toFixed(2)+'%'],['Example definition','Demo daily trend · v1']];
  return `<div class="evidence-reason"><span class="small-label">${guestEscape(guestOutcomeLabels[guestOutcome(row)])} · WHY THIS OUTCOME</span><p>${guestEscape(row.reason)}</p></div><h3>Supplied numerical evidence</h3><dl class="guest-evidence-facts">${facts.map(([label,value])=>`<div><dt>${guestEscape(label)}</dt><dd>${guestEscape(value)}</dd></div>`).join('')}</dl><h3>Checks in this example</h3><ul class="guest-check-list">${checks.map(([label,pass])=>`<li><span class="${pass?'':'failed'}" aria-hidden="true">${pass?'✓':'○'}</span><span>${guestEscape(label)} — ${pass?'passes in example':'not satisfied'}</span></li>`).join('')}</ul><p class="guest-dialog-note">This explanation is generated from fixed sample evidence and deterministic rules. Listing references, historical sessions and corporate-action verification here are illustrative; no real stock has been verified. Portfolio exposure, sizing and execution checks remain separate. No order is created by opening this explanation.</p>`;
}

document.addEventListener('DOMContentLoaded', () => {
  const get=id=>document.getElementById(id);
  const viewDefinitions={overview:['Overview','Research with the full picture.','Explore how screening, evidence and risk checks come together before a paper trade.'],scanner:['Market scanner','A broader view. A closer look.','Search the fictional sample universe. Screening identifies candidates; entry checks remain separate.'],journal:['Decision journal','Understand the decision.','Explore watch, review, no-trade and blocked outcomes—and open the evidence behind each one.'],portfolio:['Paper portfolio','Practise. Record. Reconcile.','See a fictional paper account with visible positions, costs and cash accounting.']};
  viewDefinitions.news=['Benchmarks','Explore the results.','Use the historical comparisons below. The guest trading examples remain fictional.'];
  let current='overview';
  function filterRows() {
    const rows=guestFilteredRows({query:get('guest-search').value,exchange:get('guest-exchange').value,outcome:get('guest-outcome').value});
    get('guest-result-count').textContent=`${rows.length} matching example ${rows.length===1?'listing':'listings'}`;
    get('guest-listing-results').innerHTML=guestTable(current==='journal'?['Listing','Outcome','Recorded reason','Evidence']:['Listing','Fictional close','Daily evidence','Observed trend','Outcome','Evidence'],rows.map(row=>guestListingRow(row,current==='journal')),'Filtered fictional '+(current==='journal'?'decisions':'listings'));
  }
  function render(focus=false) {
    if(focus&&get('public-news-dialog').open)get('public-news-dialog').close();
    const requested=location.hash.slice(1);
    current=Object.hasOwn(viewDefinitions,requested)?requested:'overview';
    const [label,title,description]=viewDefinitions[current];
    get('guest-breadcrumb').textContent=label;
    get('guest-title').textContent=title;
    get('guest-description').textContent=description;
    for(const link of document.querySelectorAll('[data-guest-view]')) {
      if(link.dataset.guestView===current)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
    }
    get('guest-view-content').innerHTML=current==='news'?'':current==='overview'?guestOverview():current==='portfolio'?guestPortfolio():guestResearch(current==='journal');
    const news=get('guest-stock-news');news.classList.toggle('hidden',!['overview','news'].includes(current));news.dataset.newsMode=current==='news'?'full':'preview';
    window.DhebePublicNews?.mount();window.DhebePublicNews?.render();
    if(current==='scanner'||current==='journal')filterRows();
    if(focus)get('guest-title').focus({preventScroll:true});
  }
  get('guest-skip-navigation').addEventListener('click',event=>{
    event.preventDefault();
    get('guest-main').focus();
  });
  window.addEventListener('hashchange',()=>render(true));
  get('guest-view-content').addEventListener('input',event=>{if(event.target.id==='guest-search')filterRows();});
  get('guest-view-content').addEventListener('change',event=>{if(['guest-exchange','guest-outcome'].includes(event.target.id))filterRows();});
  get('guest-view-content').addEventListener('click',event=>{
    const button=event.target.closest('[data-evidence]');
    if(!button)return;
    const row=GUEST_LISTINGS.find(item=>item.id===button.dataset.evidence);
    if(!row)return;
    get('guest-evidence-title').textContent=row.name+' · '+row.symbol;
    get('guest-evidence-content').innerHTML=guestEvidence(row);
    get('guest-evidence-dialog').showModal();
  });
  get('guest-evidence-close').addEventListener('click',()=>get('guest-evidence-dialog').close());
  render();
});
