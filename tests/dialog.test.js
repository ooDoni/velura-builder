import test from 'node:test'
import assert from 'node:assert/strict'
import { openDialog } from '../src/dialog.js'

test('opening and closing a dialog preserves document, list scroll and trigger focus', () => {
  const panel = {scrollTop:370,scrollLeft:4,isConnected:true,parentElement:null}
  const trigger = {scrollTop:0,scrollLeft:0,isConnected:true,parentElement:panel,focus(options){assert.equal(options.preventScroll,true);focused=this}}
  let focused = trigger
  const view = {scrollX:0,scrollY:4707,scrollTo({left,top}){this.scrollX=left;this.scrollY=top}}
  const dialog = {showModal(){view.scrollY=0;panel.scrollTop=0},querySelector(){return {focus(options){assert.equal(options.preventScroll,true)}}},close(){view.scrollY=0;panel.scrollTop=0;focused=null}}
  const close = openDialog(dialog,{activeElement:trigger},view)
  assert.equal(view.scrollY,4707)
  assert.equal(panel.scrollTop,370)
  close()
  assert.equal(view.scrollY,4707)
  assert.equal(panel.scrollTop,370)
  assert.equal(focused,trigger)
})
