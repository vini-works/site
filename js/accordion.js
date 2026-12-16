// A animação de altura fica no CSS (.accordion); fechado, o conteúdo sai do foco via inert
export function setAccordion(trigger, panel, isOpen) {
    panel.classList.toggle('is__open', isOpen);
    panel.inert = !isOpen;
    trigger.setAttribute('aria-expanded', String(isOpen));
}
