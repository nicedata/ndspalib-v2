# Dialogs

Dialogs are used to interrupt a user with information that must be interacted with before continuing. When the dialog is open, the rest of the page is rendered inert and focus is trapped within the dialog. These dialogs are referred to as **modal dialogs**.

Dialogs contain a header, a message and one or more buttons to allow user interaction. They they may be closed by hitting the `<ESC>` key.

Our `ndspalib` provides four types of modal dialogs :

- `info` : displays urgent messages, errors, or notifications. Requires a single acknowledgement to proceed (*e.g.*, a simple "OK")
- `confirm` : prompts the user to make a choice before an action executes (*e.g.*, "Are you sure you want to delete this file ?")
- `validate` : the same as above, but with a checkbox that enables/disables the 'apply' button

Dialogs are shown before an action occurs. 

In the example below, a simple information dialog (`dlg-info`) is displayed before the navigation occurs.

```html
<a nd-nav nd-url="/partials/accept.html" class="btn btn-primary w-25" nd-target="#application" nd-dialog-id="dlg-info"
   nd-params="{title: 'This is a custom title', message: 'Custom message', accept_label: 'Yes !'}">Info</a>
```

> [!NOTE] 
>
> Dialogs may be dynamically defined using the `nd-params` attribute.

## Dialog states

A dialog may be closed by hitting the `<ESC>` key or by clicking the `accept` or `dismiss` buttons. 
Three dialog states are therefore defined :

| User interaction              | Resulting state | Effect                    |
| ----------------------------- | --------------- | ------------------------- |
| `<ESC>` key hit               | `ESCAPED`       | Nothing happens           |
| Accept (OK) button click      | `ACCEPTED`      | The accept action occurs  |
| Dismiss (Cancel) button click | `DISMISSED`     | The dismiss action occurs |

## Defining dialogs

Dialogs are described in `<template />` elements like this :

```html
<template nd-dialog id="dlg-info" nd-type="info" nd-title="This is an 'info' dialog" nd-message="You will be logged off." nd-accept-label="OK"></template>
```

### Dialog template attributes

| Attribute        | Description                                                  | Modality | Default  |
| ---------------- | ------------------------------------------------------------ | :------: | :------: |
| nd-dialog        | The keyword that identifies a dialog template.               | Required |          |
| id               | The template (dialog) id.                                    | Required |          |
| nd-type          | The dialog type (`info`, `confirm` or `validate`).           | Required |          |
| nd-title         | The dialog title.                                            | Optional |  ?Title  |
| nd-message       | The message to be displayed.                                 | Optional | ?Message |
| nd-accept-label  | The label of the accept button (e.g. 'OK', 'Yes', ...).      | Optional |   ?Ok    |
| nd-dismiss-label | The label of the dismiss button (e.g. 'Cancel, 'No', ...).   | Optional | ?Cancel  |
| nd-confirm-label | The label of the dismiss confirmation checkbox (applies to `nd-type="validate"` dialogs). | Optional | ?Confirm |
| nd-dismiss-url   | The URL where to navigate to on dialog dismiss               | Optional |  :none:  |

> [!Note] 
>
> If the optional attributes are missing in the template, the dialog defaults will be used.

### Overriding dialog template attributes

The template attributes may be overridden by specifying an `nd-params` pseudo-JSON (see https://json5.org/) attribute, like this :

```html
<... nd-params="{title: 'This is a custom title', message: 'Custom message', accept_label: 'Yes !'}" .../>
```

This allows templating engines (e.g. Jinja2, Mako, ASP, ...) to dynamically adapt dialogs at runtime.

Here is the relationship between the template attributes and the pseudo-JSON keys of an `nd-params` attribute :

| Template attribute | Pseudo-JSON key |      |
| ------------------ | --------------- | ---- |
| nd-title           | title           |      |
| nd-message         | message         |      |
| nd-accept-label    | accept_label    |      |
| nd-dismiss-label   | dismiss_label   |      |
| nd-dismiss-label   | confirm_label   |      |
| nd-dismiss-url     | dismiss_url     |      |

> [!Warning]
>
> Mind the underscores in the pseudo-JSON keys !

------

> Rev. 11.12.2026 - MM