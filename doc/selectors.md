# Selectors

In web pages, we often need to select data from a dropdown list. Such a list is implemented in HTML with the `<select ... />` element.
Our `ndspalib` library enhances the native features of this element :

- get the select options from the server
- use URLs in options (along with values)
- update page segments with the selected value or with server sent data
- show or hide parts of the page depending on the selected option
- achieve more complex operations that would need a lot of JS code

## Select attributes

| Attribute   | Description                                                  | Modality |
| ----------- | ------------------------------------------------------------ | :------: |
| nd-select   | The keyword that identifies a select element. <br />Only `<select>...</select>`  elements my bear this attribute ! | Required |
| nd-target   | A CSS selector to identify the element(s) which will be affected if a selection changes. | See note |
| nd-inform   | CSS selector to identify other `select` element(s) that have to be updated if the selection changes. | See note |
| nd-selected | Set the select element initial to the given option value. Refers to an `<option />` value. | Optional |
| nd-url      | URL to fetch the select element options from. The backend must return a list of `option>...</option>`. | Optional |
| nd-default  | The first (default) option label (e.g. `-- Select a model --`). | Optional |

> [!Note]
>
> At least one of `nd-target` of `nd-inform` must be present !

### Examples

#### Basic

```html
<select nd-select nd-target=".numbers" nd-default="-- Select a value --">
    <option value="1">One</option>
    <option value="2">Two</option>
    <option value="3">Three</option>
    <option value="4">Four</option>
</select>

<div nd-sync class="numbers"></div>
<p  nd-sync class="numbers"></p>
```

In this case, a `-- Select a value --` first option would be added. On selection changes, the elements bearing the `numbers` class attribute will be updated with the selected **value** (`<div class="numbers" .../>` `<p class="numbers" .../>` in this case).

> [!Note]
>
> Please see the meaning of the `nd-sync` attribute in the **Target attributes** section. 

#### Getting options from the backend

```html
<select nd-select nd-target="p .level-dependent .testor #d5" nd-default="-- Select your level --" nd-url="/partials/select-options.html"></select>
```

All of the selector options are retrieved from the server (`nd-url="/partials/select-options.html"`). This is what the server returns :

```html
<option value="beginner">Beginner</option>
<option value="intermediate">Intermediate</option>
<option value="expert">Expert</option>
<option value="superuser">Super User</option>
```

> [!Warning]
>
> The backend **must** return a list of `<option ...>...</option>` !

#### Having URLs in the option value

```html
<select nd-select nd-target=".urls" nd-default="-- Select a value --" class="form-select w-25 mb-3">
    <option value="https://aisenseapi.com/services/v1/random_number/1/1">One</option>
    <option value="https://aisenseapi.com/services/v1/random_number/1/2">Two</option>
    <option value="https://aisenseapi.com/services/v1/random_number/1/3">Three</option>
    <option value="https://aisenseapi.com/services/v1/random_number/1/4">Four</option>
</select>

<div class="urls" nd-sync></div>
<div class="urls" nd-fetch></div>
```

In this more complex case, the `<div class="urls" nd-sync></div>` element will be updated with the selected **value** (i.e. an URL). 
The `<div class="urls" nd-fetch></div>` element will be updated with the **data fetched from the URL** defined in the selected **value**.

> [!note]
>
> Please see the meaning of the `nd-sync` `nd-fetch` attributes in the **Target attributes** section. 

#### Cascaded selectors 

In this example, a second select element is updated when the selection of the first one changes.

```html
<!-- Main selector -->
<select id="brands" nd-select nd-inform="#models" nd-default="-- Select a brand --">
	<option value="VW cars" nd-url="/partials/volkswagen.html">Volkswagen</option>
	<option value="Mercedes cars" nd-url="/partials/mercedes.html">Mercedes</option>
	<option value="Audi cars" nd-url="/partials/audi.html">Audi</option>
	<option value="Renault cars" nd-url="/partials/renault.html">Renault</option>
</select>

<!-- Cascaded selector -->
<select id="models" nd-select nd-target="#result_div #result" nd-default="-- Select a model --"></select>
```

When the main selector selection changes, the options of the cascaded selector are set from the URL residing in the main selector option `nd-url` attribute.

## Options

The selector's options may have following attributes.

| Attribute | Description                                            |
| --------- | ------------------------------------------------------ |
| value     | The traditional option value attribute.                |
| nd-url    | An URL to fetch data from when the option is selected. |

This allows to use both a value and an URL to perform page update operations.

## Targets

Targets are specified in the select element with the `nd-target` attribute which contains a CSS selector as shown here :

```html
<select nd-select class="..." nd-target="p .level-dependent .testor #d5" nd-url="/partials/select-options.html">
```

In this specific example, the affected targets by a selection change will be :

1. all paragraphs
2. all elements bearing the `.level-dependent` and `.testor` classes
3. the element that has `id="d5"`

### Target attributes

When the selector selection changes, targets may be affected in many ways, depending on the attributes they bear. Here is a list of possible attributes.

| Attribute   | Description                                                  |  Affects   |
| ----------- | ------------------------------------------------------------ | :--------: |
| nd-show-for | Visibility of the target element(s) based on the selected value. <br />The value may be specific (e.g. `nd-show-for="2"`)  or any (`nd-show-for="*"`).<br />If the selected option has no value, the element is hidden. | Visibility |
| nd-hide-for | Invisibility of the target element(s) based on the selected value.<br />The value may be specific (e.g. `nd-show-for="2"`)  or any (`nd-show-for="*"`).<br />If the selected option has no value, the element is shown. | Visibility |
| nd-sync     | If `nd-sync` has no value : replace the element content by the selected option value.<br />If `nd-sync` contains an URL : add the selected value to the URL and replace the content with data fetched from this URL. |  Content   |
| nd-fetch    | Replace the element content with data fetched from the URL in the selected option value. |  Content   |
| nd-reset    | Clear the element (destroy the inner HTML) when the selection changes. |  Content   |

### Target special attributes

Special attributes may be set on elements to modify their behavior.

| Attribute      | Description                              | Affects  |
| -------------- | ---------------------------------------- | :------: |
| nd-activate    | Transforms the element to be clickable.  | Behavior |
| nd-set-context | Sets the specified context when clicked. | Behavior |

### A complex example

The scenario is the following :

- A selector is initially displayed (`<select id="my_select" ...>...</select>`, allowing the user to select one of 3 items.
- Once an item is selected, the button (`<button id="my_button" ...>...</button>`) becomes visible :
  - Its label is the selected option value
  - It becomes an `nd-url` attribute which contains the selected option `nd-url`
  - It is transformed into an active clickable
- If the user clicks on this button :
  - The button is hidden
  - a new section (`<div id="my_result" nd-show-for="*" nd-reset></div>`) is updated from the button's `nd-url` and becomes visible
  - the context is set to `operation_launched`
  - the context reset button becomes (``) visible

```html
 <div id="select_operation" class="border border-secondary-subtle rounded p-3">
    <div class="row d-flex align-items-center">
        <div class="col-3">
            <select id="my_select" nd-select nd-default="-- Select an item --" nd-target="#my_button #my_result #my_context" class="form-select mt-3 mb-3">
                <option value="Item 0" nd-url="/partials/zero.html">Item 0</option>
                <option value="Item 1" nd-url="/partials/one.html">Item 1</option>
                <option value="Item 2" nd-url="/partials/two.html">Item 2</option>
            </select>
        </div>
        <div class="col-2">
            <!-- The button wil be updated from the select options -->
            <button id="my_button" nd-activate nd-show-for="*" nd-target="#my_result" nd-set-context="operation_launched" class="form-control btn btn-outline-primary"></button>
        </div>
    </div>
</div>

<div id="my_result" nd-show-for="*" nd-reset></div>

<div id="my_context" class="border border-secondary-subtle rounded p-3 mt-3">
    <div class="row d-flex align-items-center">
        <div class="col-2">
            <button nd-set-context="::none::" class="form-control btn btn-outline-primary">Reset context</button>
        </div>
    </div>
</div>

<template nd-context data-name="::none::" data-show="#select_operation" data-hide="#my_result #my_context"></template>
<template nd-context data-name="operation_launched" data-show="#my_result #my_context" data-hide="#select_operation"></template>
```

This illustrates how we can set up complex web pages without using JavaScript.

------

> Rev. 11.12.2026 - MM
