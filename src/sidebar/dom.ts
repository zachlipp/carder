export const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;

export function showStatus(el: HTMLElement, message: string, isError: boolean): void {
  el.textContent = message;
  el.className = isError ? "error" : "";
}
