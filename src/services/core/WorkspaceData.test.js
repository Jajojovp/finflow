import {describe,it,expect} from 'vitest';
import {validateMonthly,parseMonthlyCSV,monthlyCSV,continuous} from './WorkspaceData';
import {KPICalculator} from '../financial/KPICalculator';
import {ForecastingService} from '../financial/ForecastingService';
const row={month:'2026-12',revenue:0,expenses:25000,cash:75000};
describe('real business import',()=>{
 it('accepts zero revenue and computes three months of runway',()=>{expect(validateMonthly([row])).toEqual([row]);expect(KPICalculator.fromMonthly([row]).runwayMonths).toBe(3);expect(KPICalculator.fromMonthly([row]).netMargin).toBeNull();});
 it('preserves data through CSV round trip',()=>expect(parseMonthlyCSV(monthlyCSV([row]))).toEqual([row]));
 it('rejects missing/negative/invalid/duplicate data',()=>{for(const r of [{...row,month:'2026-13'},{...row,revenue:Infinity},{...row,revenue:null},{...row,revenue:-1},{...row,expenses:undefined}])expect(()=>validateMonthly([r])).toThrow();expect(()=>validateMonthly([row,row])).toThrow();});
 it('sorts by month and identifies missing periods',()=>{const rows=validateMonthly([row,{...row,month:'2026-10'}]);expect(rows[0].month).toBe('2026-10');expect(continuous(rows)).toBe(false);});
 it('does not forecast a series with missing months',()=>{const rows=Array.from({length:5},(_,i)=>({...row,month:'2026-0'+(1+i*2)}));expect(ForecastingService.forecast(rows).points).toEqual([]);});
 it('allows overdraft and no artificial runway when profitable',()=>{expect(KPICalculator.fromMonthly([{...row,cash:-100}]).runwayMonths).toBe(0);expect(KPICalculator.fromMonthly([{...row,revenue:50000}]).runwayMonths).toBe(Infinity);});
});
