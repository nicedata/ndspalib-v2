import { AbstractProcessor } from "./abstract_processor";
import { ND_EVENTS, NO_CONTEXT } from "../main/constants";
import { KEYWORDS, PARAMETERS } from "../syntax/syntax";
import { Logger } from "../modules/logger";
import { Util } from "../modules/util";
import { HandlerTracker } from "../trackers/handler_tracker";

const logger = new Logger('Context');

type TKeys = 'show' | 'hide' | 'enable' | 'disable' | 'remove' | 'reset';
type TParameters = Record<TKeys, string>;



class Context {
    public name!: string;
    public source!: string;
    public params: TParameters = { show: '', hide: '', enable: '', disable: '', remove: '', reset: '' };

    constructor(element: HTMLElement) {
        this.source = element.outerHTML;
        const truncated_html = Util.truncate(this.source);

        for (const data in element.dataset) {
            if (data === 'name') {
                this.name = element.dataset[data] || '';
                if (!this.name)
                    logger.error(`No context name is defined on element ${truncated_html}.`);
            } else {
                if (data in this.params) {
                    this.params[data as TKeys] = element.dataset[data] ?? '';
                } else {
                    logger.warn(`Invalid context parameter '${data}' on element ${truncated_html}.`);
                }
            }
        }
    }
}

export class ContextProcessor extends AbstractProcessor {
    private active_context: string = NO_CONTEXT;
    private contexts: Context[] = [];

    constructor() {
        super();

        // Add an event listeners
        this.logger.info(`Adding a listener to handle '${ND_EVENTS.CONTEXT}' events.`);
        // document.addEventListener(ND_EVENTS.CONTEXT, this.#set_context);
        // document.addEventListener(ND_EVENTS.REFRESH_AFTER, this.#after_refresh);
        document.addEventListener(ND_EVENTS.CONTEXT, () => { });
        document.addEventListener(ND_EVENTS.REFRESH_AFTER, () => { });
    }

    private apply_context = () => {
        this.logger.info(`Applying context '${this.active_context}'.`);
        const context_names = this.active_context !== NO_CONTEXT ? [NO_CONTEXT, this.active_context] : [NO_CONTEXT];
        for (const name of context_names) {
            this.contexts.forEach(context => {
                if (context.name !== name) return;

                for (const key of Object.keys(context.params) as TKeys[]) {
                    const selector: string = context.params[key];
                    const targets = Util.get_targets(selector);

                    switch (key) {
                        case 'show':
                            targets.forEach(t => { t.hidden = false; });
                            break;
                        case 'hide':
                            targets.forEach(t => { t.hidden = true; });
                            break;
                        case 'enable':
                            targets.forEach(t => { (t as HTMLButtonElement).disabled = false; });
                            break;
                        case 'disable':
                            targets.forEach(t => { (t as HTMLButtonElement).disabled = true; });
                            break;
                        case 'remove':
                            targets.forEach(t => { t.remove(); });
                            break;
                        case 'reset':
                            targets.forEach(t => {
                                t instanceof HTMLFormElement ? t.reset() : {};
                                // t.dispatchEvent(new CustomEvent(ND_EVENTS.RESET));
                            });
                            break;
                    }
                }
            });
        }
    };

    public get_context = (): string => {
        return this.active_context;
    };

    public set_context = (context: string): void => {
        this.active_context = context;
        this.apply_context();
    };

    // private trapped_handler = (handler: EventListener): EventListener => {
    //     return (event: Event): void => {
    //         const target = event.target as HTMLElement;
    //         handler(event);

    //         const context = target.getAttribute('nd-set-context');
    //         context ? ContextProcessor.getInstance().set_context(context) : {};
    //     };
    // };


    private click_handler = (event: Event): void => {
        console.log('CT>', event.target);
        const context = (event.target as Element).getAttribute(PARAMETERS.SETCONTEXT.name) || '';
        if (this.contexts.flatMap(c => c.name).includes(context)) {
            this.active_context = context;
            this.apply_context();
            return;
        }
        this.logger.error(`Context '${context}' is not defined. Is a context template missing ?`);
    };

    public process = (fragment: HTMLElement): void => {
        // console.log('Process>', fragment.querySelectorAll(`[${PARAMETERS.SETCONTEXT.name}]`).length);
        // Process context definitions
        fragment.querySelectorAll(`[${KEYWORDS.CONTEXT.name}]`).forEach((element: Element) => {
            const source = element.outerHTML;

            this.logger.info(`Processing '${KEYWORDS.CONTEXT.name}' on element`, Util.truncate(source));

            // If not already present, add !
            this.contexts.find((ctx) => ctx.source === source) ? {} : this.contexts.push(new Context(element as HTMLElement));
        });

        // Process context setting elements
        fragment.querySelectorAll(`[${PARAMETERS.SETCONTEXT.name}]`).forEach((element: Element) => {
            // console.log('E>', element);
            const source = element.outerHTML;
            this.logger.info(`Processing '${PARAMETERS.SETCONTEXT.name}' on element`, Util.truncate(source));

            // Context switches are handled in the HandlerTracker.
            // This is why an empty function is supplied here.
            HandlerTracker.getInstance().add_listener(element as HTMLElement, "click", () => { }, 'set-context', false);
        });
    };


    public postprocess = (): void => {
        // TODO : add set-context click handlers here !
        this.logger.info(`Postprocessing ${this.contexts.length} context(s).`);
        document.body.querySelectorAll(`[${PARAMETERS.SETCONTEXT.name}]`).forEach(e => {
            // console.log('Postprocess>', e);
        });
        this.apply_context();
    };
};
