import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createApp} from '../src/app.js';
import {memoryRepository} from './memory-repository.js';
import {runWorkflows} from './workflows.js';
test('HTTP workflows against an explicit in-memory test double',async()=>{
  await runWorkflows(createApp({repo:memoryRepository(),secret:'test-only-secret-'.repeat(3)}));
});
test('startup rejects a placeholder JWT secret',()=>assert.throws(()=>createApp({repo:memoryRepository(),secret:'replace-with-at-least-32-random-characters'})));
