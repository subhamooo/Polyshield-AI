import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import App from '../../App';
import { request } from '../../services/investigations';
vi.mock('../../services/investigations',()=>({request:vi.fn()}));
let records;
const sample = {id:'a'.repeat(24),title:'Review demo',description:'Synthetic finding',severity:'high',status:'open',scanReference:'DEMO-001',updatedAt:'2026-12-20T10:00:00Z'};
beforeEach(()=>{
  records=[];
  request.mockReset();
  request.mockImplementation(async (url,opts={})=>{
    if(url==='/health') return {status:'ok'};
    if(url==='/ai-health') return {status:'not configured'};
    if(url.startsWith('/auth/')) return {user:{name:'Demo Analyst'},token:'test-token'};
    if(url.startsWith('/investigations?')) return {items:records,total:records.length,pages:1,stats:{open:records.filter(r=>r.status==='open').length,investigating:0,resolved:records.filter(r=>r.status==='resolved').length}};
    if(opts.method==='POST') {records=[{...sample,...opts.body}];return records[0];}
    if(opts.method==='PATCH') {records=[{...records[0],...opts.body}];return records[0];}
    if(opts.method==='DELETE') {records=[];return null;}
    throw Error('Unexpected request');
  });
});
afterEach(cleanup);
async function login(){
  fireEvent.change(screen.getByLabelText('Email'),{target:{value:'demo@example.test'}});
  fireEvent.change(screen.getByLabelText('Password'),{target:{value:'safe-password'}});
  fireEvent.click(screen.getByRole('button',{name:'Sign in to workspace'}));
  await screen.findByRole('heading',{name:'Investigations'});
  await screen.findByText('No investigations match your filters.');
}
describe('MERN workspace',()=>{
  it('creates, edits, resolves, deletes and signs out through the UI',async()=>{
    render(<App/>);
    await login();
    fireEvent.click(screen.getByRole('button',{name:'New investigation'}));
    fireEvent.change(screen.getByLabelText('Title'),{target:{value:sample.title}});
    fireEvent.change(screen.getByLabelText('Investigation notes'),{target:{value:sample.description}});
    fireEvent.change(screen.getByLabelText('Severity',{exact:true}),{target:{value:'high'}});
    fireEvent.click(screen.getByRole('button',{name:'Save investigation'}));
    await screen.findByText(sample.title);
    expect(request).toHaveBeenCalledWith('/investigations',expect.objectContaining({method:'POST',token:'test-token',body:expect.objectContaining({title:sample.title})}));
    fireEvent.click(screen.getByRole('button',{name:'Edit '+sample.title}));
    fireEvent.change(screen.getByLabelText('Status',{exact:true}),{target:{value:'resolved'}});
    fireEvent.click(screen.getByRole('button',{name:'Save investigation'}));
    await screen.findByText('Investigation updated.');
    expect(request).toHaveBeenCalledWith('/investigations/'+sample.id,expect.objectContaining({method:'PATCH',body:expect.objectContaining({status:'resolved'})}));
    fireEvent.click(screen.getByRole('button',{name:'Delete '+sample.title}));
    fireEvent.click(screen.getByRole('button',{name:'Confirm delete'}));
    await screen.findByText('No investigations match your filters.');
    fireEvent.click(screen.getByRole('button',{name:'Sign out'}));
    await screen.findByRole('button',{name:'Sign in to workspace'});
  });
  it('registers with name then signs in',async()=>{
    render(<App/>);
    fireEvent.click(screen.getByRole('button',{name:'Create account'}));
    fireEvent.change(screen.getByLabelText('Name'),{target:{value:'Demo Analyst'}});
    fireEvent.change(screen.getByLabelText('Email'),{target:{value:'demo@example.test'}});
    fireEvent.change(screen.getByLabelText('Password'),{target:{value:'safe-password'}});
    fireEvent.click(screen.getByRole('button',{name:'Register and sign in'}));
    await screen.findByRole('heading',{name:'Investigations'});
    expect(request).toHaveBeenCalledWith('/auth/register',expect.objectContaining({body:{name:'Demo Analyst',email:'demo@example.test',password:'safe-password'}}));
  });
  it('shows failed authentication without opening the board',async()=>{
    request.mockImplementation(async url=>{if(url.startsWith('/auth/'))throw Error('Incorrect email or password.');return {status:'ok'};});
    render(<App/>);
    fireEvent.change(screen.getByLabelText('Email'),{target:{value:'demo@example.test'}});
    fireEvent.change(screen.getByLabelText('Password'),{target:{value:'wrong-password'}});
    fireEvent.click(screen.getByRole('button',{name:'Sign in to workspace'}));
    expect(await screen.findByRole('alert')).toHaveTextContent('Incorrect email or password.');
    expect(screen.queryByRole('heading',{name:'Investigations'})).not.toBeInTheDocument();
  });
});
