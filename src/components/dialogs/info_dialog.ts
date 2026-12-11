import { AbstractDialog, DATA_ACCEPT_SELECTOR } from "./abstract_dialog";
import { DialogResult } from "../../main/types";
import { Util } from "../../modules/util";
import { KEYWORDS, SYNTAX } from "../../syntax/syntax";
import { CLICK, KEYDOWN } from "../../main/constants";

const HTML_TEMPLATE = Util.compress(`
<dialog id="$id" class="nd-modal" role="document">
    <div class="nd-modal-content">
        <h5 class="nd-header">$title</h5>
        <div class="mb-1">$message</div>
        <div class="nd-footer">
            <button data-accept class="btn btn-danger me-2" style="width: 7rem">$accept_label</button>
        </div>
    </div>
</dialog>`);

const syntax = SYNTAX.find(s => s.keyword === KEYWORDS.DIALOG);


export class DlgInfo extends AbstractDialog {
    private accept_btn?: HTMLButtonElement;

    constructor(element: Element) {
        super(element, HTML_TEMPLATE);
    }

    private accept_handler = () => {
        this.return_value = DialogResult.ACCEPT;
        this.close();
    };

    escape_handler = (evt: KeyboardEvent): void => {
        if (!this.is_esc_key(evt)) return;
        this.return_value = DialogResult.ESCAPED;
        this.close();
    };


    close = () => {
        this.accept_btn?.removeEventListener(CLICK, this.accept_handler);
        document.removeEventListener(KEYDOWN, this.escape_handler);
        this.dialog_instance?.remove();
    };

    attach_event_handlers = (): void => {
        this.accept_btn = this.dialog_instance?.querySelector(DATA_ACCEPT_SELECTOR) as HTMLButtonElement;
        this.accept_btn?.addEventListener(CLICK, this.accept_handler);
        document.addEventListener(KEYDOWN, this.escape_handler);
    };
}
