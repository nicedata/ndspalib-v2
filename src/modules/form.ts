import { DlgConfirm } from "../components/dialogs/confirm_dialog";
import { DialogFactory } from "../components/dialogs/dialog_factory";
import { DlgInfo } from "../components/dialogs/info_dialog";
import { DlgSecureConfirm } from "../components/dialogs/secure_confirm_dialog";
import { ND_EVENTS } from "../main/constants";
import { DialogResult } from "../main/types";
import { PARAMETERS } from "../syntax/syntax";
import { HandlerTracker } from "../trackers/handler_tracker";
import { Fetcher } from "./fetcher";
import { Logger } from "./logger";
import { Util } from "./util";

const logger = new Logger('Form');
const handler_tracker = HandlerTracker.getInstance();


export class Form {
    form: HTMLFormElement;
    form_str: string;
    is_dirty: boolean;
    targets_selector: string;
    confirm_dialog: DlgConfirm | DlgInfo | DlgSecureConfirm | null;
    accept_url: string;
    dismiss_url: string;
    constructor(form: HTMLFormElement) {
        this.form = form;
        this.form_str = Util.serialize_form(this.form); // Store the original form data
        this.is_dirty = false; // Initial form is not dirty !
        this.targets_selector = ""; // Target selector
        this.confirm_dialog = DialogFactory.create(form);
        this.accept_url = '';
        this.dismiss_url = 'null';


        // Targets
        const target = (form.getAttribute(PARAMETERS.TARGET.name) ?? '').trim();
        const dialog = DialogFactory.create(form);


        const form_actions = [
            { name: "nd-accept", element: form.querySelector<HTMLElement>("[nd-accept]"), handler: this.accept, required: true },
            { name: "nd-apply", element: form.querySelector<HTMLElement>("[nd-apply]"), handler: this.apply, required: false },
            { name: "nd-dismiss", element: form.querySelector<HTMLElement>("[nd-dismiss]"), handler: this.dismiss, required: false },
            { name: "nd-revert", element: form.querySelector<HTMLElement>("[nd-revert]"), handler: this.revert, required: false },
            { name: "nd-clear", element: form.querySelector<HTMLElement>("[nd-clear]"), handler: this.clear, required: false },
        ];

        form_actions.forEach((a) => {
            a.required && !a.element ? logger.error(`Required element with an '${a.name}' attribute is required !`) : {};
            a.element ? handler_tracker.add_listener(a.element, "click", a.handler) : {};
            a.name === "nd-accept" && a.element ? (this.accept_url = a.element.getAttribute("nd-url") ?? '') : {};
            a.name === "nd-dismiss" && a.element ? (this.dismiss_url = a.element.getAttribute("nd-url") ?? '') : {};
        });

        // Add 'change' listeners to all fields
        // This is done to track changes and set the dirty flag
        form.querySelectorAll("[name]").forEach((field) => {
            handler_tracker.add_listener(field as HTMLElement, "change", this.on_change);
        });

        // Add  a form 'submit' listener
        handler_tracker.add_listener(this.form, "submit", this.on_submit);

        // Add a listener for server sent 'nd:form:reset'
        handler_tracker.add_listener(this.form, ND_EVENTS.FORM_RESET, this.on_reset_request);
        handler_tracker.add_listener(this.form, ND_EVENTS.RESET, this.on_reset_request);
    }

    close = async (reason: string) => {
        logger.info(`Closing form. Reason: '${reason}.'`);

        // Finally perfom redirections (if any)
        switch (reason) {
            case "accept":
                this.accept_url ? await Fetcher.get().fetch_data(this.accept_url) : {};
                break;
            case "dismiss":
                this.dismiss_url ? await Fetcher.get().fetch_data(this.dismiss_url) : {};
                break;
        }
        document.dispatchEvent(new CustomEvent("nd:close:custom"));
    };

    save_state = () => {
        logger.info("Saving form state.");
        this.form_str = Util.serialize_form(this.form);
        this.is_dirty = false;
    };

    on_reset_request = (event: Event) => {
        this.form.reset();
        const first_input = this.form.querySelector("input");
        first_input ? first_input.focus() : {};
    };

    on_change = () => {
        // Capture the new state and compare to the original one
        this.is_dirty = this.form_str !== Util.serialize_form(this.form);
    };

    on_submit = (event: Event) => {
        // Trap the default handling !
        event.preventDefault();
    };

    confirm = async () => {
        this.form.setAttribute("novalidate", "");
        const result = this.confirm_dialog ? await this.confirm_dialog.execute() === DialogResult.ACCEPT : true;
        this.form.removeAttribute("novalidate");
        const first_input = this.form.querySelector("input");
        first_input ? first_input.focus() : {};
        return result;
    };

    accept = async () => {
        // Submit the form
        // Check vaidity 
        if (!this.form.reportValidity()) return;

        logger.info(`Submit: submitting. Form is valid.`);
        const reply = await Fetcher.get().send_form(this.form, "accept");
        reply ? this.update_targets(reply) : {};

        // Close the form
        this.close("accept");
    };

    update_targets = (reply: string) => {
        const targets = Util.get_targets(this.targets_selector);
        if (reply && targets) {
            const fragment = Util.create_fragment(reply);
            targets.forEach((target) => {
                Util.clear_node(target);
                Util.insert_fragment(target, fragment, false, true);
            });
        }
    };

    apply = async () => {
        // Check whether the form has been changed
        if (!this.is_dirty) {
            logger.info("Apply: no changes.");
            return;
        }

        // Check vaidity
        if (!this.form.reportValidity()) return;

        // Submit the form
        logger.info(`Apply: submitting. Form is valid.`);
        const reply = await Fetcher.get().send_form(this.form, "apply");
        reply ? this.update_targets(reply) : {};

        // Save the current state
        this.save_state();
    };

    dismiss = async () => {
        logger.info("Dismissing, dirty form: ", this.is_dirty);
        let do_proceed = true;

        // If form is dirty, run a confirmation dialog (are you sure ?)
        this.is_dirty ? (do_proceed = await this.confirm()) : {};

        // Action: close
        do_proceed ? this.close("dismiss") : {};
    };

    clear = async () => {
        logger.info("Clearing, dirty form: ", this.is_dirty);
        let do_proceed = true;

        // If form is dirty, run a confirmation dialog (are you sure ?)
        if (this.is_dirty) do_proceed = await this.confirm();

        // Action: close
        do_proceed ? this.form.reset() : {};
    };

    revert = async () => {
        logger.info("Revering, dirty form: ", this.is_dirty);
        // Check whether the form has been changed
        if (!this.is_dirty) {
            logger.info("Revert: no changes.");
            return;
        }

        // Run a confirmation dialog (are you sure ?)
        if (await this.confirm()) {
            logger.info("Revert: restoring previous state.");
            Util.deserialize_form(this.form, this.form_str);
            this.is_dirty = false;
        } else {
            logger.info("Revert: action cancelled.");
        }
    };
};
