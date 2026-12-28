export type Status='todo'|'doing'|'done';
export interface Task {id:number;title:string;description:string;status:Status;priority:number;completedAt:string|null}
export type TaskInput=Omit<Task,'id'|'completedAt'>;
export type Filter='all'|Status;
export const statusLabels:Record<Status,string>={todo:'К выполнению',doing:'В работе',done:'Выполнено'};
export type TaskSummary=Pick<Task,'id'|'title'|'status'>;
export function isTask(v:unknown):v is Task {
  if(typeof v!=='object'||v===null)return false;
  const t:Record<string,unknown>=Object.fromEntries(Object.entries(v));
  return typeof t.id==='number'&&typeof t.title==='string'&&typeof t.description==='string'&&(t.status==='todo'||t.status==='doing'||t.status==='done')&&typeof t.priority==='number'&&(typeof t.completedAt==='string'||t.completedAt===null);
}
export function parseArray<T>(value:unknown,guard:(v:unknown)=>v is T):T[]{
  if(!Array.isArray(value)||!value.every(guard))throw new Error('Некорректный ответ API.');
  return value;
}
export function filterTasks(tasks:Task[],search:string,status:Filter){
  const q=search.trim().toLowerCase();
  return tasks.filter(t=>(status==='all'||t.status===status)&&(t.title+' '+t.description).toLowerCase().includes(q));
}
export function validateInput(input:TaskInput):string|null{
  if(!input.title.trim()||input.title.trim().length>100)return 'Название: от 1 до 100 символов.';
  if(input.description.length>500)return 'Описание: до 500 символов.';
  if(!Number.isInteger(input.priority)||input.priority<1||input.priority>3)return 'Приоритет: от 1 до 3.';
  return null;
}
