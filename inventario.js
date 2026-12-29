'use strict';
const $ = selector => document.querySelector(selector);
const form = $('#movimiento');
const product = $('#producto');
const quantity = $('#cantidad');
const catalog = [
  {name: 'Válvula de paso', initial: 20, received: 10, issued: 6},
  {name: 'Filtro de malla', initial: 12, received: 5, issued: 2},
  {name: 'Conector de PVC', initial: 40, received: 60, issued: 15}
];
catalog.forEach(({name}, i) => product.add(new Option(name, i)));
const current = () => catalog[product.selectedIndex];
const balance = () => current().rows.at(-1).balance;
const units = n => n === 1 ? '1 unidad' : n + ' unidades';
const direction = () => form.elements.tipo.value;

function record(item, change) {
  const last = item.rows.at(-1);
  item.rows.push({ change, balance: last.balance + change });
}
function reset() {
  form.reset();
  product.selectedIndex = 0;
  for (const item of catalog) {
    item.rows = [{change: 0, balance: item.initial}];
    record(item, item.received);
    record(item, -item.issued);
  }
  render();
}
function validation(message = '') {
  $('#error').textContent = message;
  quantity.setAttribute('aria-invalid', String(Boolean(message)));
  if (message) quantity.focus();
}
function render(note = '') {
  validation();
  const item = current();
  const body = $('tbody');
  body.replaceChildren();
  $('caption').textContent = 'Kardex en unidades de ' + item.name;
  $('#saldo').textContent = units(balance());
  for (let i = item.rows.length - 1; i >= 0; i--) {
    const row = body.insertRow();
    const entry = item.rows[i];
    const title = i ? (entry.change > 0 ? 'Ingreso ' : 'Salida ') + '#' + i : 'Saldo inicial';
    for (const value of [title, entry.change > 0 ? entry.change : '·', entry.change < 0 ? -entry.change : '·', entry.balance]) {
      row.insertCell().textContent = value;
    }
  }
  $('.ledger').scrollTop = 0;
  $('button[type=submit]').textContent = 'Registrar ' + direction();
  $('#respuesta').textContent = note + item.name + ' tiene ' + units(balance()) + ' en almacén.';
}
form.addEventListener('submit', event => {
  event.preventDefault();
  const count = quantity.valueAsNumber;
  if (!Number.isInteger(count) || count < 1 || count > 99999) {
    validation('Ingresa un número entero entre 1 y 99 999.');
    return;
  }
  const out = direction() === 'salida';
  if (out && count > balance()) {
    validation('Saldo insuficiente. Disponible en almacén: ' + units(balance()) + '.');
    return;
  }
  record(current(), out ? -count : count);
  render('Registré ' + (out ? 'la salida' : 'el ingreso') + ' de ' + units(count) + '. ');
});
quantity.addEventListener('input', () => validation());
form.addEventListener('change', event => {
  if (event.target !== quantity) render();
});
$('#reset').addEventListener('click', () => {
  reset();
  $('#respuesta').textContent = 'Demo reiniciada. Se restauraron los saldos de los tres productos.';
});
reset();
$('.workspace').hidden = false;
