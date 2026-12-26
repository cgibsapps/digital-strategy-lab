(function () {
    'use strict';
    if (window.ScrollCore) {
        const params = new URLSearchParams(window.location.search);
        if (params.get('embed') === 'true') {
            document.body.classList.add('se-embed');
        }
    }
})();
