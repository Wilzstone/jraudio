import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

class FakeElement extends EventTarget {
  constructor({value = '', hidden = false} = {}) {
    super();
    this.value = value;
    this.hidden = hidden;
    this.attributes = {};
  }
  setAttribute(name, value) { this.attributes[name] = value; }
}

function runGate({nameValue = '', phoneValue = ''} = {}) {
  const name = new FakeElement({value: nameValue});
  const phone = new FakeElement({value: phoneValue});
  const stage = new FakeElement({hidden: true});
  const hint = new FakeElement({hidden: false});
  const form = {
    querySelector(selector) {
      return ({
        '[name="nama_pelanggan"]': name,
        '[name="no_hp"]': phone,
        '#jr-stage-preview': stage,
        '[data-stage-gate-hint]': hint,
      })[selector] ?? null;
    },
  };
  const document = {
    readyState: 'complete',
    querySelector(selector) {
      return selector === '[data-stage-contact-form]' ? form : null;
    },
  };
  const source = readFileSync(new URL('../../public/assets/stage-preview/stage-contact-gate.js', import.meta.url), 'utf8');
  vm.runInNewContext(source, {document, CustomEvent, console});
  return {name, phone, stage, hint};
}

let checks = 0;
{
  const {name, phone, stage, hint} = runGate();
  assert.equal(stage.hidden, true); checks++;
  name.value = 'Budi';
  name.dispatchEvent(new Event('input'));
  assert.equal(stage.hidden, true, 'Nama saja tidak boleh membuka preview'); checks++;
  phone.value = '0812-3456-7890';
  phone.dispatchEvent(new Event('input'));
  assert.equal(stage.hidden, true, 'Nomor dengan tanda hubung tidak sesuai validasi backend'); checks++;
  phone.value = '081234567890';
  phone.dispatchEvent(new Event('input'));
  assert.equal(stage.hidden, false, 'Nama + nomor WA valid harus membuka preview'); checks++;
  assert.equal(stage.attributes['aria-hidden'], 'false'); checks++;
  assert.equal(hint.hidden, true); checks++;
}
{
  const {name, phone, stage} = runGate({nameValue: '   ', phoneValue: '+6281234567890'});
  assert.equal(stage.hidden, true, 'Nama kosong tidak boleh membuka preview'); checks++;
  name.value = 'Rina';
  name.dispatchEvent(new Event('change'));
  assert.equal(stage.hidden, false, 'Nomor +62 yang valid harus membuka preview'); checks++;
}

console.log(`PASS ${checks} assertions: contact gate follows name + WhatsApp validation`);
