// Explicit test double; not used by the production application.
import {ObjectId} from 'mongodb';
import {HttpError} from '../src/validation.js';
export function memoryRepository() {
  const users = new Map(), records = new Map();
  const owned=(ownerId,id)=>records.get(id)?.ownerId===ownerId?records.get(id):null;
  function publicCase(record) {
    if (!record) return null;
    const {ownerId,...rest}=record; return rest;
  }
  return {
    async health(){},
    async createUser(user){if(users.has(user.email)) throw new HttpError(409,'Email is already registered.');const result={...user,id:new ObjectId().toString()};users.set(user.email,result);return result;},
    async findUser(email){return users.get(email)||null;},
    async createCase(ownerId,data){const doc={...data,ownerId,id:new ObjectId().toString(),createdAt:new Date(),updatedAt:new Date()};records.set(doc.id,doc);return publicCase(doc);},
    async listCases(ownerId,filter){
      const all=[...records.values()].filter(r=>r.ownerId===ownerId), stats={open:0,investigating:0,resolved:0};
      for(const item of all) stats[item.status]++;
      const matching=all.filter(r=>(!filter.status||r.status===filter.status)&&(!filter.severity||r.severity===filter.severity)&&(!filter.q||[r.title,r.description,r.scanReference].some(x=>x.toLowerCase().includes(filter.q.toLowerCase()))));
      return {items:matching.slice((filter.page-1)*20,filter.page*20).map(publicCase),total:matching.length,page:filter.page,pages:Math.max(1,Math.ceil(matching.length/20)),stats};
    },
    async getCase(ownerId,id){return publicCase(owned(ownerId,id));},
    async updateCase(ownerId,id,data){const existing=owned(ownerId,id);if(!existing)return null;Object.assign(existing,data,{updatedAt:new Date()});return publicCase(existing);},
    async deleteCase(ownerId,id){return !!owned(ownerId,id)&&records.delete(id);}
  };
}
