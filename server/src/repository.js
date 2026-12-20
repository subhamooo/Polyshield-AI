import { ObjectId } from 'mongodb';
import { HttpError } from './validation.js';

export function id(value) {
  if (typeof value !== 'string' || !/^[0-9a-f]{24}$/.test(value)) throw new HttpError(400, 'Invalid investigation ID.');
  return new ObjectId(value);
}
const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export function publicCase(doc) {
  const {_id, ownerId, ...data} = doc;
  return { id: _id.toString(), ...data };
}
export async function mongoRepository(db) {
  const users = db.collection('users');
  const cases = db.collection('investigations');
  await users.createIndex({email:1}, {unique:true});
  await cases.createIndex({ownerId:1, updatedAt:-1, _id:-1});
  return {
    async health() { await db.command({ping:1}); },
    async createUser(data) {
      try {
        const result = await users.insertOne(data);
        return {...data,id:result.insertedId.toString()};
      } catch(err) {
        if (err.code === 11000) throw new HttpError(409,'Email is already registered.');
        throw err;
      }
    },
    async findUser(email) {
      const user = await users.findOne({email});
      return user ? {...user,id:user._id.toString()} : null;
    },
    async createCase(ownerId,data) {
      const doc = {ownerId:id(ownerId), ...data, createdAt:new Date(), updatedAt:new Date()};
      const result = await cases.insertOne(doc);
      return publicCase({...doc,_id:result.insertedId});
    },
    async listCases(ownerId,filter) {
      const owner = {ownerId:id(ownerId)};
      const query = {...owner};
      if (filter.status) query.status = filter.status;
      if (filter.severity) query.severity = filter.severity;
      if (filter.q) {
        const regex = new RegExp(escapeRegex(filter.q),'i');
        query.$or = [{title:regex},{description:regex},{scanReference:regex}];
      }
      const limit = 20;
      const [items,total,counts] = await Promise.all([
        cases.find(query).sort({updatedAt:-1,_id:-1}).skip((filter.page-1)*limit).limit(limit).toArray(),
        cases.countDocuments(query),
        cases.aggregate([{$match:owner},{$group:{_id:'$status',count:{$sum:1}}}]).toArray()
      ]);
      const stats = {open:0,investigating:0,resolved:0};
      for (const row of counts) stats[row._id] = row.count;
      return {items:items.map(publicCase),total,page:filter.page,pages:Math.max(1,Math.ceil(total/limit)),stats};
    },
    async getCase(ownerId, caseId) {
      const doc = await cases.findOne({_id:id(caseId),ownerId:id(ownerId)});
      return doc ? publicCase(doc) : null;
    },
    async updateCase(ownerId,caseId,data) {
      const doc = await cases.findOneAndUpdate({_id:id(caseId),ownerId:id(ownerId)},{$set:{...data,updatedAt:new Date()}},{returnDocument:'after'});
      return doc ? publicCase(doc) : null;
    },
    async deleteCase(ownerId,caseId) {
      return (await cases.deleteOne({_id:id(caseId),ownerId:id(ownerId)})).deletedCount === 1;
    }
  };
}
