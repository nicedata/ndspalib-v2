import { ND_PREFIX } from "../../main/constants";
import { DialogResult, OVERLAY_MODE } from "../../main/types";
import { Logger } from "../../modules/logger";
import { Parameter } from "../../modules/parameter";
import { Util } from "../../modules/util";
import { KEYWORDS, PARAMETERS, SYNTAX } from "../../syntax/syntax";

const logger = new Logger('Dialog');
const syntax = SYNTAX.find(s => s.keyword === KEYWORDS.DIALOG);

// Dialog defaults, prefixed with ? to indicate they have not been set 
const DIALOG_DEFAULTS: Record<string, string> = {
    title: '?Title',
    message: '?Message',
    accept_label: '?Ok',
    dismiss_label: '?Cancel',
    confirm_label: '?Confirm',
    dismiss_url: ':none:',
};

export const DATA_ACCEPT_SELECTOR = '[data-accept]';
export const DATA_DISMISS_SELECTOR = '[data-dismiss]';
export const DATA_CONFIRM_SELECTOR = '[data-confirm]';

export abstract class AbstractDialog {
    protected uuid: string = Util.randomUUID();
    protected template!: HTMLTemplateElement;
    protected params!: Parameter;
    protected dialog_instance!: HTMLDialogElement;
    protected return_value: DialogResult = DialogResult.NONE;
    protected dismiss_url?: string;


    protected constructor(element: Element, private dialog_template: string) {
        // Get the dialog template
        const template_id = (element.getAttribute(PARAMETERS.DIALOG.name) ?? '').trim();
        this.template = document.getElementById(template_id) as HTMLTemplateElement;

        // Get the parameters defined on the element (nd-params="{...}")
        this.params = new Parameter(element);

        if (this.template) {
            // Get dialog values from the template first
            syntax?.optional.forEach(optional => {
                // Remove the nd- prefix, then convert dashes to underscores
                const mapped_name = optional.name.replace(ND_PREFIX, '').replaceAll('-', '_');
                const value = this.template.getAttribute(optional.name) ?? DIALOG_DEFAULTS[mapped_name];
                this.params.set_if_not_set(mapped_name, value);
            });
        } else {
            logger.error(`Template '${template_id}' not found, using default values.`);
        }

        // Set eventually unset values    
        for (let key in DIALOG_DEFAULTS) {
            this.params.set_if_not_set(key, DIALOG_DEFAULTS[key]);
        }

        // Finally set the dismiss URL
        this.dismiss_url = this.params.get('dismiss_url', DIALOG_DEFAULTS.dismiss_url);
    }

    abstract close(escaped: boolean): void;

    abstract attach_event_handlers(): void;

    abstract escape_handler(evt: KeyboardEvent): void;

    protected is_esc_key = (evt: KeyboardEvent): boolean => {
        return (evt.key === 'Escape' || evt.key === 'Esc');
    };

    private render = () => {
        let html = this.dialog_template;

        // Set base values
        html = html.replace('$id', this.uuid);

        // Set parameters
        for (const key in this.params.all()) {
            html = html.replace('$' + key, this.params.get(key));
        }

        // Display in browser as modal
        this.dialog_instance = Util.open_layer(html, OVERLAY_MODE.MODAL) as HTMLDialogElement;

        // Attach event handlers
        this.attach_event_handlers();

        // Show the dialog by setting the 'open' attribute
        this.dialog_instance?.setAttribute('open', '');
    };


    public execute = (): Promise<DialogResult> => {
        return new Promise<DialogResult>(async (resolve) => {
            logger.info(`Executing dialog '${this.uuid}'...`);

            // Render the dialog in the browser
            this.render();

            logger.info("Awaiting an action...");
            while (this.return_value === DialogResult.NONE) {
                await new Promise((res) => setTimeout(res, 100));
            }

            // Resolve
            logger.info(`Resolving promise (${this.uuid}). Result: '${this.return_value}'.`);
            resolve(this.return_value);
        });
    };

}
