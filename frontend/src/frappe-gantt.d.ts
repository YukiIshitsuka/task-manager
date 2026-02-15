
declare module 'frappe-gantt' {
    export default class Gantt {
        constructor(wrapper: HTMLElement | string, tasks: any[], options?: any);
        refresh(tasks: any[]): void;
        change_view_mode(mode: string): void;
    }
}
