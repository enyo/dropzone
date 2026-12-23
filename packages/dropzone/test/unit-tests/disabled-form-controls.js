import { Dropzone } from "../../src/dropzone";

describe("disabled form controls", function () {
  let form;

  beforeEach(function () {
    form = document.createElement("form");
    document.body.appendChild(form);
  });

  afterEach(function () {
    form.remove();
  });

  function collect() {
    let data = new FormData();
    Dropzone.prototype._addFormElementData.call({ element: form }, data);
    return Array.from(data.entries());
  }

  function expectEntries(expected) {
    expect(Array.from(new FormData(form).entries())).toEqual(expected);
    expect(collect()).toEqual(expected);
  }

  let disabledControls = [
    ["text input", '<input name="omitted" value="disabled" disabled>'],
    ["hidden input", '<input type="hidden" name="omitted" value="disabled" disabled>'],
    ["textarea", '<textarea name="omitted" disabled>disabled</textarea>'],
    ["select", '<select name="omitted" disabled><option selected>disabled</option></select>'],
    [
      "multiple select",
      '<select name="omitted" multiple disabled><option selected>one</option><option selected>two</option></select>',
    ],
    [
      "checked checkbox",
      '<input type="checkbox" name="omitted" value="disabled" checked disabled>',
    ],
    ["checked radio", '<input type="radio" name="omitted" value="disabled" checked disabled>'],
    ["button", '<button type="button" name="omitted" value="disabled" disabled>Button</button>'],
  ];

  for (let [name, markup] of disabledControls) {
    it(`should omit a disabled ${name}`, function () {
      form.innerHTML = '<input name="kept" value="enabled">' + markup;
      expectEntries([["kept", "enabled"]]);
    });
  }

  it("should omit controls disabled by a fieldset", function () {
    form.innerHTML = `
      <input name="kept" value="enabled">
      <fieldset disabled>
        <input name="text" value="disabled">
        <textarea name="notes">disabled</textarea>
        <select name="choice"><option selected>disabled</option></select>
        <input type="checkbox" name="checked" value="disabled" checked>
        <button type="button" name="button" value="disabled">Button</button>
      </fieldset>
    `;

    expect(form.querySelector('[name="text"]').disabled).toBe(false);
    expectEntries([["kept", "enabled"]]);
  });

  it("should keep the first legend exception without keeping later legends", function () {
    form.innerHTML = `
      <fieldset disabled>
        <legend>
          <input name="first" value="enabled">
          <input name="directly-disabled" value="disabled" disabled>
        </legend>
        <input name="outside-legend" value="disabled">
        <legend><input name="second" value="disabled"></legend>
      </fieldset>
    `;

    expectEntries([["first", "enabled"]]);
  });

  it("should keep an outer disabled fieldset effective through a nested legend", function () {
    form.innerHTML = `
      <fieldset disabled>
        <legend><input name="outer-legend" value="enabled"></legend>
        <fieldset>
          <legend><input name="inner-legend" value="disabled"></legend>
          <input name="inner-body" value="disabled">
        </fieldset>
      </fieldset>
    `;

    expectEntries([["outer-legend", "enabled"]]);
  });

  it("should use the disabled state at the time form data is collected", function () {
    form.innerHTML = `
      <input name="toggle" value="enabled">
      <input name="readonly" value="retained" readonly>
    `;
    let input = form.querySelector('[name="toggle"]');

    expectEntries([
      ["toggle", "enabled"],
      ["readonly", "retained"],
    ]);
    input.disabled = true;
    expectEntries([["readonly", "retained"]]);
    input.disabled = false;
    expectEntries([
      ["toggle", "enabled"],
      ["readonly", "retained"],
    ]);
  });

  it("should preserve enabled and readonly controls and existing button behavior", function () {
    form.innerHTML = `
      <input name="text" value="enabled">
      <input name="readonly" value="retained" readonly>
      <textarea name="notes" readonly>retained</textarea>
      <select name="choice" multiple>
        <option selected>one</option>
        <option selected>two</option>
        <option>unselected</option>
      </select>
      <input type="checkbox" name="checked" value="yes" checked>
      <input type="checkbox" name="unchecked" value="no">
      <input type="radio" name="radio" value="yes" checked>
      <input type="radio" name="other-radio" value="no">
      <input value="unnamed">
      <button type="button" name="button" value="retained">Button</button>
    `;

    expect(collect()).toEqual([
      ["text", "enabled"],
      ["readonly", "retained"],
      ["notes", "retained"],
      ["choice", "one"],
      ["choice", "two"],
      ["checked", "yes"],
      ["radio", "yes"],
      ["button", "retained"],
    ]);
  });
});
