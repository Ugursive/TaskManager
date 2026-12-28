import {useEffect,useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import {Button,Panel} from '@/shared/ui';
import {errorMessage,http} from '@/shared/http';
import {useDebounce} from '@/shared/useDebounce';
type Weather={name:string;main:{temp:number;feels_like:number;humidity:number;pressure:number};wind:{speed:number};weather:{description:string}[]};
type Forecast={list:{dt_txt:string;main:{temp:number};weather:{description:string}[]}[]};
function object(v:unknown):v is Record<string,unknown>{return typeof v==='object'&&v!==null;}
function main(v:unknown):v is Weather['main']{return object(v)&&['temp','feels_like','humidity','pressure'].every(k=>typeof v[k]==='number');}
function descriptions(v:unknown):v is Weather['weather']{return Array.isArray(v)&&v.every(w=>object(w)&&typeof w.description==='string');}
async function load(city:string){
  const {data}=await http.get<unknown>('/weather',{params:{city}});
  if(!object(data))throw new Error('Неверные данные погоды.');
  const w=data.current,f=data.forecast;
  if(!object(w)||typeof w.name!=='string'||!main(w.main)||!object(w.wind)||typeof w.wind.speed!=='number'||!descriptions(w.weather))throw new Error('Неверные данные погоды.');
  const result:Weather={name:w.name,main:w.main,wind:{speed:w.wind.speed},weather:w.weather};
  if(!object(f)||!Array.isArray(f.list))throw new Error('Неверный прогноз.');
  const days:Forecast['list']=[];
  for(const entry of f.list){if(object(entry)&&typeof entry.dt_txt==='string'&&object(entry.main)&&typeof entry.main.temp==='number'&&descriptions(entry.weather))days.push({dt_txt:entry.dt_txt,main:{temp:entry.main.temp},weather:entry.weather});}
  return {current:result,days:days.filter(d=>d.dt_txt.includes('12:00:00')).slice(0,5)};
}
function readHistory():string[]{try{const v:unknown=JSON.parse(localStorage.getItem('weather-history')||'[]');return Array.isArray(v)?v.filter((x):x is string=>typeof x==='string'):[];}catch{return [];}}
export function WeatherPage(){
  const [input,setInput]=useState(''),[city,setCity]=useState(''),[history,setHistory]=useState(readHistory),[stale,setStale]=useState(false);
  const q=useQuery({queryKey:['weather',city],queryFn:()=>load(city),enabled:!!city,staleTime:300000,retry:false});
  useEffect(()=>{if(!q.data)return;const name=q.data.current.name;setHistory(old=>{const next=[name,...old.filter(i=>i!==name)].slice(0,5);try{localStorage.setItem('weather-history',JSON.stringify(next));}catch{/* storage unavailable */}return next;});setStale(false);const timer=setTimeout(()=>setStale(true),Math.max(0,300000-(Date.now()-q.dataUpdatedAt)));return()=>clearTimeout(timer);},[q.data,q.dataUpdatedAt]);
  const w=q.data?.current;
  const historySearch=useDebounce(input.trim().toLowerCase());
  return <><h1>Погода</h1><Panel><p>Текущая погода и прогноз на пять дней. Укажите город.</p><form className="taskform" onSubmit={e=>{e.preventDefault();const next=input.trim();if(next===city&&next)void q.refetch();else setCity(next);}}><label>Город<input placeholder="Например, Новосибирск" value={input} onChange={e=>setInput(e.target.value)} required/></label><Button disabled={q.isFetching}>Получить погоду</Button></form><div className="tabs">{history.filter(h=>!historySearch||h.toLowerCase().includes(historySearch)).map(h=><Button className="secondary" key={h} onClick={()=>setInput(h)}>{h}</Button>)}</div>{q.isFetching&&<p>Загрузка…</p>}{q.isError&&<p role="alert">{errorMessage(q.error)}</p>}{w&&<><h2>{w.name}: {w.main.temp} °C</h2><p>{w.weather[0]?.description}; ощущается {w.main.feels_like} °C; влажность {w.main.humidity}%; давление {w.main.pressure} гПа; ветер {w.wind.speed} м/с.</p><div className="forecast">{q.data?.days.map(d=><div key={d.dt_txt}>{d.dt_txt.slice(0,10)}<br/>{d.main.temp} °C<br/>{d.weather[0]?.description}</div>)}</div>{stale&&<p>Прошло 5 минут, погода могла измениться.</p>}<Button disabled={q.isFetching} onClick={()=>void q.refetch()}>Обновить</Button></>}</Panel></>;
}
