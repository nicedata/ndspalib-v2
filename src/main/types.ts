export interface KeyValuePair<K, V> {
    key: K;
    value: V;
}

export type KVPair = Record<string, any>;

// Overlay modes
export enum OVERLAY_MODE {
    MODAL, // Modal dialogs
    TRANSIENT, // Alerts, toasts, ....
};


export enum CheckResult {
    SUCCESS = 'SUCCESS',
    FAILURE = 'FAILURE',
}

export enum DialogResult {
    NONE = '',
    ACCEPT = 'ACCEPT',
    DISMISS = 'DISMISS',
    APPLY = 'APPLY',
    ESCAPED = 'ESCAPED'
}

export enum AlertSeverity {
    INFO = 'info',
    SUCCESS = 'success',
    WARNING = 'warning',
    DANGER = 'danger',
}
