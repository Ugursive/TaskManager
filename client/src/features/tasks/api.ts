import {http} from '../../shared/http';
import {isTask,parseArray,Task,TaskInput} from './model';
function parseTask(value:unknown):Task{if(!isTask(value))throw new Error('Некорректная задача.');return value;}
export async function listTasks():Promise<Task[]>{return parseArray((await http.get<unknown>('/tasks')).data,isTask);}
export async function createTask(input:TaskInput):Promise<Task>{return parseTask((await http.post<unknown>('/tasks',input)).data);}
export async function updateTask(id:number,input:TaskInput):Promise<Task>{return parseTask((await http.put<unknown>('/tasks/'+id,input)).data);}
export async function completeTask(id:number):Promise<Task>{return parseTask((await http.patch<unknown>('/tasks/'+id+'/complete')).data);}
export async function removeTask(id:number):Promise<void>{await http.delete('/tasks/'+id);}
