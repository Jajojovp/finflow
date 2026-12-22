export const WORKSPACES = {
  demo: { name: 'Demo FinFlow', industry: 'Sample SaaS', currency: 'USD', reportingFrequency: 'Monthly' },
  sysora: { name: 'Sysora', industry: 'Consultoría y automatización', currency: 'CLP', reportingFrequency: 'Monthly' },
  terrennova: { name: 'Terrennova Earth', industry: 'Restauración e inteligencia ambiental', currency: 'CLP', reportingFrequency: 'Monthly' },
};
export const FINANCIAL_FIELDS = ['revenue','expenses','cash','budget','cogs','opex','daa','interest','tax','ar','inventory','ap','shortDebt','longDebt','equity','fixedAssets','capacityUsed','adSpend','overdue'];
const required = ['revenue','expenses','cash'];
export function validateMonthly(rows) {
  if (!Array.isArray(rows) || !rows.length || rows.length > 600) throw new Error('Se requiere entre 1 y 600 meses.');
  const seen = new Set();
  return rows.map((row, i) => {
    const fail = (message) => { throw new Error('Registro '+(i+1)+': '+message); };
    if (!row || typeof row !== 'object' || Array.isArray(row)) fail('objeto inválido');
    if (typeof row.month !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(row.month)) fail('mes inválido (AAAA-MM)');
    if (seen.has(row.month)) fail('mes duplicado');
    seen.add(row.month);
    const output = {month: row.month};
    for (const field of FINANCIAL_FIELDS) {
      const value = row[field];
      if (value === undefined || value === null || value === '') {
        if (required.includes(field)) fail('falta '+field);
        continue;
      }
      if (typeof value !== 'number' || !Number.isFinite(value) || Math.abs(value)>1e15 || (field !== 'cash' && field !== 'equity' && value < 0)) fail(field+' inválido');
      if(field==='capacityUsed'&&value>100)fail('capacityUsed debe estar entre 0 y 100');
      output[field] = value;
    }
    return output;
  }).sort((a,b)=>a.month.localeCompare(b.month));
}
export function parseMonthlyCSV(input) {
  const text = String(input).replace(/^\uFEFF/, '').trim();
  if (!text || text.length > 1024*1024) throw new Error('CSV vacío o demasiado grande.');
  const lines = text.split(/\r?\n/).filter(line=>line.trim());
  const fields = lines[0].split(',').map(s=>s.trim().replace(/^"|"$/g,''));
  const names = new Map(['month', ...FINANCIAL_FIELDS].map(s=>[s.toLowerCase(),s]));
  const headers=fields.map(s=>names.get(s.toLowerCase()));
  if(headers.some(x=>!x) || new Set(headers).size!==headers.length || !['month',...required].every(k=>headers.includes(k))) throw new Error('Encabezados inválidos: month,revenue,expenses,cash (budget opcional).');
  const rows=lines.slice(1).map((line,i)=>{
    const cells=line.split(',').map(s=>s.trim().replace(/^"|"$/g,''));
    if(cells.length!==headers.length) throw new Error('Número de columnas inválido en fila '+(i+2));
    return Object.fromEntries(headers.map((key,n)=>[key,key==='month'?cells[n]:cells[n]===''?null:Number(cells[n])]));
  });
  return validateMonthly(rows);
}
export function monthlyCSV(rows) {
  const fields=['month',...FINANCIAL_FIELDS.filter(k=>rows.some(r=>r[k]!=null))];
  return [fields.join(','),...rows.map(r=>fields.map(k=>r[k]??'').join(','))].join('\n');
}
export function continuous(rows){
  return rows.every((r,i)=>!i || (Number(r.month.slice(0,4))*12+Number(r.month.slice(5))) - (Number(rows[i-1].month.slice(0,4))*12+Number(rows[i-1].month.slice(5)))===1);
}
