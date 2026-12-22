import React, { createContext, useContext, useState, useMemo, useCallback } from 'react';
import { MONTHLY_FINANCIALS, COMPANY_PROFILE } from '../data/datasets';
import { WORKSPACES, validateMonthly } from '../services/core/WorkspaceData';
const DataContext = createContext(null);

export function DataProvider({children}) {
  const [workspace, setWorkspace] = useState('demo');
  const [records, setRecords] = useState({ demo: MONTHLY_FINANCIALS, sysora: [], terrennova: [] });
  const [profiles, setProfiles] = useState({...WORKSPACES, demo:COMPANY_PROFILE});
  const [error, setError] = useState('');
  const [token, updateToken] = useState('');
  const [connectedWorkspace, setConnectedWorkspace] = useState({});
  const setToken = useCallback((value)=>{updateToken(value);setRecords(old=>({...old,sysora:[],terrennova:[]}));setConnectedWorkspace({});},[]);
  const select = useCallback((id)=>{if(Object.hasOwn(WORKSPACES,id)){setWorkspace(id);setError('');}},[]);
  const loadData=useCallback((newData,id=workspace)=>{
    try {
      if(!Object.hasOwn(WORKSPACES,id)) throw new Error('Espacio inválido');
      const data=validateMonthly(newData);
      setRecords(prev=>({...prev,[id]:data}));setError('');return true;
    } catch (e){setError(e.message);return false;}
  },[workspace]);
  const setProfile=useCallback((update)=>setProfiles(old=>({...old,[workspace]:typeof update==='function'?update(old[workspace]):update})),[workspace]);
  const hydrate=useCallback((id,rows)=>{
    const data=rows.length?validateMonthly(rows):[];
    setRecords(old=>({...old,[id]:data}));
    setConnectedWorkspace(old=>({...old,[id]:true}));
  },[]);
  const data=records[workspace];const profile=profiles[workspace];
  const value=useMemo(()=>({workspace,selectWorkspace:select,data,profile,setProfile,setData:loadData,hasData:data.length>0,dataCount:data.length,error,token,setToken,hydrate,connected:!!connectedWorkspace[workspace]}),[workspace,select,data,profile,setProfile,loadData,error,token,setToken,hydrate,connectedWorkspace]);
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}
export function useData(){const ctx=useContext(DataContext);if(!ctx)throw new Error('useData must be used inside DataProvider');return ctx;}
