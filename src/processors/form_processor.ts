import { Form } from "../modules/form";
import { KEYWORDS } from "../syntax/syntax";
import { AbstractProcessor } from "./abstract_processor";

export class FormProcessor extends AbstractProcessor {
    constructor() {
        super();
    }

    /**
     * Process a given fragment.
     */
    process = (fragment: Element) => {
        // Process this fragment
        fragment.querySelectorAll(`[${KEYWORDS.FORM.name}]`).forEach((element) => {
            // Create a new Form instance
            const ff = new Form(element as HTMLFormElement);
            this.logger.info("New form instance created.");
        });
    };

    /**
     * Clean the DOM (remove unused handlers)
     */
    postprocess = () => { };
};
