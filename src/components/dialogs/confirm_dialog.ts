import { AbstractDialog, DATA_ACCEPT_SELECTOR, DATA_DISMISS_SELECTOR } from "./abstract_dialog";
import { DialogResult } from "../../main/types";
import { Fetcher } from "../../modules/fetcher";
import { CLICK, KEYDOWN, NONE } from "../../main/constants";
import { Util } from "../../modules/util";

const HTML_TEMPLATE = Util.compress(`
<dialog id="$id" class="nd-modal" role="document">
    <div class="nd-modal-content">
        <h5 class="nd-header">$title</h5>
        <div class="mb-1">$message</div>
        <div class="nd-footer">
            <button data-accept class="btn btn-danger me-2" style="width: 7rem">$accept_label</button>
            <button data-dismiss class="btn btn-primary" style="width: 7rem">$dismiss_label</button>
        </div>
    </div>
</dialog>`);

export class DlgConfirm extends AbstractDialog {
    private accept_btn?: HTMLButtonElement;
    private dismiss_btn?: HTMLButtonElement;

    constructor(private element: Element) {
        super(element, HTML_TEMPLATE);
    }

    private accept_handler = (e: Event) => {
        this.return_value = DialogResult.ACCEPT;
        this.dismiss_url = NONE;
        this.close();
    };

    private dismiss_handler = (e: Event) => {
        this.return_value = DialogResult.DISMISS;
        this.close();
    };

    escape_handler = (evt: KeyboardEvent): void => {
        if (!this.is_esc_key(evt)) return;
        this.return_value = DialogResult.ESCAPED;
        this.dismiss_url = NONE;
        this.close();
    };

    attach_event_handlers = (): void => {
        this.accept_btn = this.dialog_instance?.querySelector(DATA_ACCEPT_SELECTOR) as HTMLButtonElement;
        this.dismiss_btn = this.dialog_instance?.querySelector(DATA_DISMISS_SELECTOR) as HTMLButtonElement;
        this.accept_btn?.addEventListener(CLICK, this.accept_handler);
        this.dismiss_btn?.addEventListener(CLICK, this.dismiss_handler);
        document.addEventListener(KEYDOWN, this.escape_handler);
    };


    close = (): void => {
        this.accept_btn?.removeEventListener(CLICK, this.accept_handler);
        this.dismiss_btn?.removeEventListener(CLICK, this.dismiss_handler);
        document.removeEventListener(KEYDOWN, this.escape_handler);
        this.dialog_instance?.remove();
        (this.dismiss_url && this.dismiss_url !== NONE) ? Fetcher.get().redirect_to(this.dismiss_url) : {};
    };

}
