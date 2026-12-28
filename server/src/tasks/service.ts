import {Injectable,NotFoundException,InternalServerErrorException,HttpException} from '@nestjs/common';
import {TaskRepository} from './repository';
import {completionDate,validate,Input} from './model';
@Injectable()
export class TaskService {
  constructor(private readonly repo:TaskRepository){}
  private safe<T>(operation:string,fn:()=>T):T{
    try{if(process.env.DEMO_FAILURE==='1')throw new Error('demo');return fn();}
    catch(e){if(e instanceof HttpException)throw e;throw new InternalServerErrorException('Не удалось '+operation+' задачу.');}
  }
  list(){return this.safe('загрузить',()=>this.repo.list());}
  get(id:number){return this.safe('найти',()=>{const t=this.repo.get(id);if(!t)throw new NotFoundException('Задача не найдена.');return t;});}
  create(body:unknown){const v=validate(body) as Input;return this.safe('создать',()=>this.repo.insert(v,completionDate(undefined,v.status)));}
  change(id:number,body:unknown,partial=true){
    const patch=validate(body,partial);
    return this.safe('обновить',()=>{
      const prev=this.get(id);
      const data:Input={title:prev.title,description:prev.description,status:prev.status,priority:prev.priority,...patch};
      return this.repo.update(id,data,completionDate(prev,data.status));
    });
  }
  complete(id:number){return this.change(id,{status:'done'});}
  remove(id:number){return this.safe('удалить',()=>{this.get(id);this.repo.remove(id);});}
}
