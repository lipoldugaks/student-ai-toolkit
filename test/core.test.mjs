import {test} from 'node:test';
import assert from 'node:assert/strict';
import {makePrompt,parseCards,researchLinks,formatTime,TOOLS} from '../docs/core.mjs';
test('study prompts include topic and notes',()=>{assert.match(makePrompt('quiz','CNN','lecture notes'),/five practice questions[\s\S]*CNN[\s\S]*lecture notes/)});
test('invalid tasks, blank topics, oversized notes rejected',()=>{for(const args of [['toString','topic'],['explain',' '],['plan','topic','A'.repeat(5001)]])assert.throws(()=>makePrompt(...args))});
test('flashcards parse and preserve slash in answers',()=>{assert.deepEqual(parseCards('Question / A / B\r\n\nOther / Answer'),[{question:'Question',answer:'A / B'},{question:'Other',answer:'Answer'}])});
test('flashcard invalid lines, blank input and limits reported',()=>{assert.throws(()=>parseCards('Bad line'),/line\(s\): 1/);assert.throws(()=>parseCards(' '),/at least one/);assert.throws(()=>parseCards('Q / A\n'.repeat(101)),/100/)});
test('research uses encoded queries and HTTPS',()=>{for(const item of researchLinks('ML & CNN?')){const url=new URL(item.url);assert.equal(url.protocol,'https:');assert.ok(Array.from(url.searchParams.values()).includes('ML & CNN?'))}assert.throws(()=>researchLinks(' '))});
test('timer formatting and directory data',()=>{assert.equal(formatTime(1500),'25:00');assert.equal(formatTime(61),'01:01');assert.equal(formatTime(-2),'00:00');assert.ok(TOOLS.every(t=>t.url.startsWith('https://')))});
