import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {MongoClient} from 'mongodb';
import {createApp} from '../src/app.js';
import {mongoRepository} from '../src/repository.js';
import {runWorkflows} from '../test/workflows.js';

test('real MongoDB HTTP workflows, unique indexes and persisted record',async()=>{
  const client=new MongoClient(process.env.TEST_MONGODB_URI||'mongodb://127.0.0.1:27017',{serverSelectionTimeoutMS:5000});
  const dbName='polyshield_test_'+randomUUID().replaceAll('-','');
  let connected=false;
  try {
    await client.connect();
    connected=true;
    const db=client.db(dbName);
    const repo=await mongoRepository(db);
    await runWorkflows(createApp({repo,secret:'mongo-integration-test-secret-'.repeat(2)}));
    const user=await repo.findUser('a@example.test');
    const record=await repo.createCase(user.id,{title:'Persistence test',description:'Safe metadata',severity:'low',status:'open',scanReference:''});
    const newClient=new MongoClient(process.env.TEST_MONGODB_URI||'mongodb://127.0.0.1:27017');
    try{
      await newClient.connect();
      const reopened=await mongoRepository(newClient.db(dbName));
      assert.equal((await reopened.getCase(user.id,record.id)).title,'Persistence test');
      assert.equal((await reopened.findUser(user.email)).id,user.id);
    } finally{await newClient.close();}
  } finally {
    try{if(connected)await client.db(dbName).dropDatabase();}finally{await client.close();}
  }
});
