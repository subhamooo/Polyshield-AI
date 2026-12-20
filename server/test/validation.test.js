import {test} from 'node:test';
import assert from 'node:assert/strict';
import { credentials, caseFields, filters } from '../src/validation.js';
import { hashPassword, checkPassword, issueToken, auth } from '../src/security.js';

test('normalizes credentials, preserves password, rejects operator objects and unknown fields',()=>{
  assert.deepEqual(credentials({name:' Analyst ',email:' A@EXAMPLE.COM ',password:' secret123 '},true),{name:'Analyst',email:'a@example.com',password:' secret123 '});
  assert.throws(()=>credentials({email:{$ne:null},password:'secret123'}),{status:400});
  assert.throws(()=>credentials({email:'a@example.com',password:'short'}),{status:400});
  assert.throws(()=>credentials({email:'a@example.com',password:'secret123',role:'admin'}),{status:400});
});
test('validates case creation, partial field updates and rejects ownership injection',()=>{
  assert.deepEqual(caseFields({title:'  Sample review '}),{title:'Sample review',description:'',status:'open',severity:'medium',scanReference:''});
  assert.deepEqual(caseFields({status:'resolved'},true),{status:'resolved'});
  for(const body of [{title:''},{severity:'extreme'},{status:{$ne:null}},{ownerId:'someone'},{description:'x'.repeat(2001)},{scanReference:['x']},{}]) assert.throws(()=>caseFields(body,true),{status:400});
});
test('validates pagination, search and filters',()=>{
  assert.deepEqual(filters({q:'a+b',status:'open',page:'2'}),{q:'a+b',status:'open',page:2});
  for(const query of [{page:'0'},{page:'1.5'},{status:['open','resolved']},{q:{x:1}},{unknown:'x'}]) assert.throws(()=>filters(query),{status:400});
});
test('password hashes are salted and verify exact passwords',async()=>{
  const first=await hashPassword('example password');
  const second=await hashPassword('example password');
  assert.notEqual(first,second);
  assert.equal(await checkPassword('example password',first),true);
  assert.equal(await checkPassword('wrong password',first),false);
});
test('signed session authenticates and modified token fails',()=>{
  const secret='a'.repeat(48), userId='a'.repeat(24);
  const token=issueToken(userId,secret);
  const middleware=auth(secret);
  const req={headers:{authorization:'Bearer '+token}};
  middleware(req,{},err=>assert.equal(err,undefined));
  assert.equal(req.userId,userId);
  middleware({headers:{authorization:'Bearer '+token.slice(0,-4)+'xxxx'}},{},err=>assert.equal(err.status,401));
});
