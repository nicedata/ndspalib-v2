import { AbstractDialog, DATA_ACCEPT_SELECTOR, DATA_CONFIRM_SELECTOR, DATA_DISMISS_SELECTOR } from "./abstract_dialog";
import { DialogResult } from "../../main/types";
import { Fetcher } from "../../modules/fetcher";
import { Util } from "../../modules/util";
import { CLICK, KEYDOWN, NONE } from "../../main/constants";

const HTML_TEMPLATE = Util.compress(`
<dialog id="$id" class="nd-modal" role="document">
    <div class="nd-modal-content">
        <h5 class="nd-header">$title</h5>
        <div class="mb-1">$message</div>
        <div class="nd-footer">
            <div class="col-6">
                <input data-confirm type="checkbox">
                    <label>
                        <!-- Left arrow -->
                        <svg style="margin-bottom: 4px" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-arrow-left" viewBox="0 0 16 16">
                            <path fill-rule="evenodd" d="M15 8a.5.5 0 0 0-.5-.5H2.707l3.147-3.146a.5.5 0 1 0-.708-.708l-4 4a.5.5 0 0 0 0 .708l4 4a.5.5 0 0 0 .708-.708L2.707 8.5H14.5A.5.5 0 0 0 15 8"/>
                        </svg>
                        $confirm_label
                    </label>
            </div>
            <div class="col-6 text-end">
                <button data-accept class="btn btn-danger me-2" style="width: 7rem" disabled>$accept_label</button>
                <button data-dismiss class="btn btn-primary" style="width: 7rem">$dismiss_label</button>
            <div>
        </div>
    </div>
</dialog>`);

export class DlgSecureConfirm extends AbstractDialog {
    private accept_btn?: HTMLButtonElement;
    private dismiss_btn?: HTMLButtonElement;
    private confirm_cb?: HTMLInputElement;

    constructor(private element: Element) {
        super(element, HTML_TEMPLATE);
    }

    private accept_handler = () => {
        this.return_value = DialogResult.ACCEPT;
        this.dismiss_url = NONE;
        this.close();
    };

    private dismiss_handler = () => {
        this.return_value = DialogResult.DISMISS;
        this.close();
    };

    escape_handler = (evt: KeyboardEvent): void => {
        this.return_value = DialogResult.ESCAPED;
        this.dismiss_url = NONE;
        this.close();
    };

    // Confirmation checkbox event handler
    private confirm_cb_handler = () => {
        if (this.confirm_cb?.checked) {
            this.accept_btn ? this.accept_btn.disabled = false : {}; // Enable the accept button
        } else {
            this.accept_btn ? this.accept_btn.disabled = true : {}; // Disable the accept buttons
        }
    };

    attach_event_handlers = (): void => {
        this.accept_btn = this.dialog_instance?.querySelector(DATA_ACCEPT_SELECTOR) as HTMLButtonElement;
        this.dismiss_btn = this.dialog_instance?.querySelector(DATA_DISMISS_SELECTOR) as HTMLButtonElement;
        this.confirm_cb = this.dialog_instance?.querySelector(DATA_CONFIRM_SELECTOR) as HTMLInputElement;
        this.accept_btn?.addEventListener(CLICK, this.accept_handler);
        this.dismiss_btn?.addEventListener(CLICK, this.dismiss_handler);
        this.confirm_cb.addEventListener(CLICK, this.confirm_cb_handler);
        document.addEventListener(KEYDOWN, this.escape_handler);
    };


    close = (): void => {
        this.accept_btn?.removeEventListener(CLICK, this.accept_handler);
        this.dismiss_btn?.removeEventListener(CLICK, this.dismiss_handler);
        this.dismiss_btn?.removeEventListener(CLICK, this.confirm_cb_handler);
        document.removeEventListener(KEYDOWN, this.escape_handler);
        this.dialog_instance?.remove();
        (this.dismiss_url && this.dismiss_url !== NONE) ? Fetcher.get().redirect_to(this.dismiss_url) : {};
    };
}
