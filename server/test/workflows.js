import assert from 'node:assert/strict';
export async function runWorkflows(app) {
  const server = app.listen(0,'127.0.0.1');
  try {
    await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});
    const base='http://127.0.0.1:'+server.address().port+'/api/mern';
    async function call(path,{method='GET',token,body,raw}={}) {
      const response=await fetch(base+path,{method,headers:{...(token?{Authorization:'Bearer '+token}:{}),...(body!==undefined||raw!==undefined?{'Content-Type':'application/json'}:{})},body:raw??(body===undefined?undefined:JSON.stringify(body))});
      return {status:response.status,data:response.status===204?null:await response.json()};
    }
    assert.equal((await call('/health')).status,200);
    assert.equal((await call('/ai-health')).data.status,'not configured');
    assert.equal((await call('/investigations')).status,401);
    assert.equal((await call('/investigations',{token:'invalid'})).status,401);
    const userA={name:'Analyst A',email:'a@example.test',password:'Test-a-password'};
    const userB={name:'Analyst B',email:'b@example.test',password:'Test-b-password'};
    const a=await call('/auth/register',{method:'POST',body:userA});
    assert.equal(a.status,201);assert.equal(a.data.user.email,userA.email);assert.equal(a.data.user.passwordHash,undefined);
    const b=await call('/auth/register',{method:'POST',body:userB});
    assert.equal(b.status,201);
    assert.equal((await call('/auth/register',{method:'POST',body:userA})).status,409);
    const login=await call('/auth/login',{method:'POST',body:{email:'A@example.test',password:userA.password}});
    assert.equal(login.status,200);
    assert.equal((await call('/auth/login',{method:'POST',body:{email:userA.email,password:'wrong-password'}})).status,401);
    const token=login.data.token, other=b.data.token;
    assert.equal((await call('/investigations',{method:'POST',token,raw:'{'})).status,400);
    assert.equal((await call('/investigations',{method:'POST',token,body:{title:'x'}})).status,400);
    assert.equal((await call('/investigations',{method:'POST',token,body:{title:'Good title',ownerId:b.data.user.id}})).status,400);
    const c=await call('/investigations',{method:'POST',token,body:{title:'Review [a+b] attachment',severity:'high',description:'Synthetic observation',scanReference:'DEMO-001'}});
    assert.equal(c.status,201);assert.equal(c.data.ownerId,undefined);assert.equal(c.data.status,'open');
    const path='/investigations/'+c.data.id;
    assert.equal((await call(path,{token})).data.title,c.data.title);
    assert.equal((await call(path,{token:other})).status,404);
    assert.equal((await call(path,{token:other,method:'PATCH',body:{status:'resolved'}})).status,404);
    assert.equal((await call(path,{token:other,method:'DELETE'})).status,404);
    assert.equal((await call('/investigations?status=open&severity=high&q='+encodeURIComponent('[a+b]'),{token})).data.total,1);
    assert.equal((await call('/investigations?q='+encodeURIComponent('.*'),{token})).data.total,0);
    assert.equal((await call('/investigations',{token:other})).data.total,0);
    assert.equal((await call('/investigations/not-an-id',{token})).status,400);
    assert.equal((await call('/investigations?page=abc',{token})).status,400);
    assert.equal((await call(path,{token,method:'PATCH',body:{status:'unknown'}})).status,400);
    const updated=await call(path,{token,method:'PATCH',body:{status:'resolved',description:'Reviewed safely'}});
    assert.equal(updated.status,200);assert.equal(updated.data.description,'Reviewed safely');
    const listed=await call('/investigations',{token});
    assert.deepEqual(listed.data.stats,{open:0,investigating:0,resolved:1});
    assert.equal((await call('/investigations?status=open',{token})).data.total,0);
    assert.equal((await call(path,{token,method:'DELETE'})).status,204);
    assert.equal((await call(path,{token})).status,404);
    assert.equal((await call('/investigations',{token})).data.total,0);
  } finally {await new Promise(resolve=>server.close(resolve));}
}
