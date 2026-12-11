import { AbstractProcessor } from "./abstract_processor";
import { Select } from "../modules/select";
import { Util } from "../modules/util";
import { KEYWORDS } from "../syntax/syntax";

export class SelectProcessor extends AbstractProcessor {
    constructor() {
        super();
    }

    process = (fragment: Element) => {
        fragment.querySelectorAll(`[${KEYWORDS.SELECT.name}]`).forEach((element) => {
            this.logger.info(`Processing element ${Util.truncate(element.outerHTML)}`);
            new Select(element as HTMLSelectElement);
        });
    };

    postprocess = () => { };
};
