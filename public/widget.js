(function () {
    const container = document.getElementById('trustflow-widget');
    if (!container) return;

    const spaceSlug = container.getAttribute('data-space');
    if (!spaceSlug) return;

    // Create iframe
    const iframe = document.createElement('iframe');
    const origin = document.currentScript ? new URL(document.currentScript.src).origin : 'https://trustflow.app';

    iframe.src = `${origin}/embed/${spaceSlug}`;
    iframe.style.width = '100%';
    iframe.style.border = 'none';
    iframe.style.overflow = 'hidden';
    iframe.style.minHeight = '400px'; // Default height

    // Listen for resize messages from iframe
    window.addEventListener('message', function (e) {
        if (e.origin !== origin) return;
        if (e.data.type === 'trustflow-resize' && e.data.height) {
            iframe.style.height = `${e.data.height}px`;
        }
    });

    container.appendChild(iframe);
})();
