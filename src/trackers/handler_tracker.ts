/**
 * HandlerTracker is a singleton class that keeps track of event handlers added to elements in the DOM.
 *
 * It is designed to work with the ndspalib framework to automatically remove event listeners from elements that are no longer in the DOM after a DOM update.
 * The main idea is to use a WeakRef to keep track of the elements without preventing them from being garbage collected.
 *
 * It allows to automatically remove event listeners from elements that are no longer in the DOM after a DOM update.
 * It provides a postprocess method that should be called after each DOM update to remove event listeners from elements that are no longer in the DOM.
 * It also provides an add_listener method to add event listeners to elements and track them.
 */
import { Util } from "../modules/util";
import { AbstractProcessor } from "../processors/abstract_processor";
import { ContextProcessor } from "../processors/context_processor";


/**
 * A TrackedItem is a structure to keep track of an event handler.
 * It contains a WeakRef to the element, the tracker ID, the event, the handler and the use_capture flag.
 */
class TrackedItem {
    weakref: WeakRef<HTMLElement>;
    trackid: string;
    event: string;
    origin: string;
    tag_name: string;
    handler: EventListenerOrEventListenerObject;
    use_capture: boolean;

    constructor(weakref: WeakRef<HTMLElement>, trackid: string, event: string, handler: EventListener, origin: string, tag_name: string, use_capture: boolean) {
        this.weakref = weakref; // A WeakRef to the element
        this.trackid = trackid; // The tracker ID (from the data-ndtrack attribute)
        this.event = event; //The event to listen for
        this.origin = origin;
        this.tag_name = tag_name.toLowerCase();
        this.handler = handler; // The event handler function
        this.use_capture = use_capture; // The use_capture flag for the event listener
    }
}

const trapped_handler = (handler: EventListener): EventListener => {
    return (event: Event): void => {
        const target = event.target as HTMLElement;
        handler(event);
        const context = target.getAttribute('nd-set-context');
        context ? ContextProcessor.getInstance().set_context(context) : {};
    };
};


/**
 * HandlerTracker is a singleton class that keeps track of event handlers added to elements in the DOM.
 */
export class HandlerTracker extends AbstractProcessor {
    private tracked_handlers: TrackedItem[] = []; // A list of TrackedItems
    constructor() {
        super();
    }

    process = (fragment: Element): void => { };


    /**
     * Postprocess method to be called after each DOM update to remove event listeners from elements that are no longer in the DOM.
     * It checks each tracked handler and if the element is no longer in the DOM, it removes the event listener and removes the handler from the tracked list.
     * It also logs the number of handlers removed and kept after the postprocessing.
     */
    postprocess = (): void => {
        const tracker_count = this.tracked_handlers.length;
        this.logger.info(`Postprocessing : ${tracker_count} handler(s) to check.`);
        // Sorted handlers log
        // console.log(this.tracked_handlers.sort((a, b) => { return a.trackid.localeCompare(b.trackid); }));
        if (this.tracked_handlers.length === 0) return;

        // We use slice() to create a copy of the tracked_handlers array because we will modify the original array while iterating.
        let deleted_count = 0;
        this.tracked_handlers.slice().forEach((item) => {
            const uuid = item.trackid;

            // If the element is still in the DOM, we keep the handler and do nothing
            const selector = `[data-ndtrack="${uuid}"]`;
            if (document.querySelector(selector)) return;

            // If the element is no longer in the DOM, we remove the event listener and remove the handler from the tracked list
            // We use the WeakRef to get the element, if it is still in memory.
            // If it is not in memory, it means that it has been garbage collected and we don't need to do anything.
            const element = item.weakref.deref();
            if (element) {
                element.removeEventListener(item.event, item.handler, item.use_capture);
                this.logger.info(`Removed '${item.event}' handler on '${element.tagName.toLowerCase()}' (${uuid}).`);
            } else {
                this.logger.info(`Element '${uuid}' already went to garbage (GC).`);
            }

            // We remove the handler from the tracked list
            const index = this.tracked_handlers.findIndex(({ trackid }) => trackid === uuid);
            this.tracked_handlers.splice(index, 1);
            deleted_count++;
        });
        this.logger.info(`Postprocessing : ${deleted_count} handler(s) removed.`);
        this.logger.info(`Handler(s) remaining : ${this.tracked_handlers.length}.`);
    };

    /**
     * Adds an event listener to an element and tracks it. It uses the _register_listener method to register the event listener and track it.
     * If the element doesn't have a 'data-ndtrack' attribute, it will be generated automatically.
     *
     * @param {*} element
     * @param {*} event
     * @param {*} handler
     * @param {*} use_capture
     */
    add_listener = (element: HTMLElement, event: string, handler: EventListener, origin: string = '', use_capture: boolean = false) => {
        // Tracked ID
        const trackid = element.dataset.ndtrack ? element.dataset.ndtrack : Util.randomUUID();
        element.dataset.ndtrack = trackid;

        const weakref = new WeakRef(element);
        const new_handler = trapped_handler(handler);
        weakref.deref()?.addEventListener(event, new_handler, use_capture);
        const tracked_item = new TrackedItem(weakref, trackid, event, new_handler, origin, element.tagName, use_capture);
        this.tracked_handlers.push(tracked_item);
        this.logger.info(`Tracking '${event}' handler on element '${element.tagName.toLowerCase()}' (${trackid}).`);
        this.logger.info(`Total handler(s): ${this.tracked_handlers.length}.`);
    };
};

