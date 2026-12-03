// Internal synthetic ledger only. No gateway, customer data or payable invoices.
const invoiceRef=/^SSZA-I-TEST-[A-Z0-9-]{8,64}$/;
const eventRef=/^SSZA-P-TEST-[A-Z0-9-]{8,64}$/;
const quoteRef=/^SSZA-Q-TEST-[A-Z0-9-]{8,64}$/;
const amount=n=>{if(!Number.isSafeInteger(n)||n<1||n>100000000000)throw new TypeError('Invalid amount in cents');return n};
const iso=n=>new Date(n).toISOString();
export async function createSimulation(db,{reference,quoteReference,amountCents,now=new Date().toISOString()}){
 if(!invoiceRef.test(reference)||!quoteRef.test(quoteReference))throw new TypeError('Synthetic references required');
 const issued=iso(now),expires=new Date(Date.parse(issued)+7*86400000).toISOString();
 await db.prepare('INSERT INTO invoice_simulations(reference,quote_reference,amount_cents,issued_at,expires_at) VALUES(?,?,?,?,?)').bind(reference,quoteReference,amount(amountCents),issued,expires).run();
 return {reference,synthetic:true,payable:false};
}
export async function getSimulationBalance(db,reference){
 if(!invoiceRef.test(reference))throw new TypeError('Synthetic reference required');
 return await db.prepare('SELECT reference,amount_cents,simulated_paid_cents,simulated_balance_cents,simulated_status,expires_at FROM invoice_simulation_balances WHERE reference=?').bind(reference).first();
}
export async function recordSimulation(db,{reference,eventReference,amountCents,now=new Date().toISOString()}){
 if(!invoiceRef.test(reference)||!eventRef.test(eventReference))throw new TypeError('Synthetic references required');
 const cents=amount(amountCents),recorded=iso(now);
 // Avoid running the overpayment trigger for an exact duplicate. Database uniqueness still protects races.
 const existing=await db.prepare('SELECT invoice_reference,amount_cents FROM payment_simulations WHERE event_reference=?').bind(eventReference).first();
 const match=row=>row&&row.invoice_reference===reference&&row.amount_cents===cents;
 if(existing){if(!match(existing))throw new Error('Conflicting event reference');return {duplicate:true,balance:await getSimulationBalance(db,reference)}}
 try{
   await db.prepare('INSERT INTO payment_simulations(event_reference,invoice_reference,amount_cents,recorded_at) VALUES(?,?,?,?)').bind(eventReference,reference,cents,recorded).run();
 }catch(e){
   const raced=await db.prepare('SELECT invoice_reference,amount_cents FROM payment_simulations WHERE event_reference=?').bind(eventReference).first();
   if(!match(raced))throw e;
   return {duplicate:true,balance:await getSimulationBalance(db,reference)};
 }
 return {duplicate:false,balance:await getSimulationBalance(db,reference)};
}
export async function simulationSummary(db,now=new Date().toISOString()){
 const row=await db.prepare("SELECT COUNT(*) AS invoice_count,COALESCE(SUM(amount_cents),0) AS simulated_invoiced_cents,COALESCE(SUM(simulated_paid_cents),0) AS simulated_received_cents,COALESCE(SUM(simulated_balance_cents),0) AS simulated_outstanding_cents FROM invoice_simulation_balances WHERE expires_at>?").bind(iso(now)).first();
 return {...row,currency:'ZAR',synthetic:true};
}
