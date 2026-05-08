(function (global) {
    const tabs = document.querySelectorAll('.tab-btn');
    const contents = document.querySelectorAll('.tab-content');

    let currentTab = 'law1';

    function switchTab(tabId) {
        if (currentTab === 'law1') global.KeplerLaw1.stop();
        if (currentTab === 'law2') global.KeplerLaw2.stop();
        if (currentTab === 'law3') global.KeplerLaw3.stop();
        if (currentTab === 'assignments' && global.KeplerAssignments) global.KeplerAssignments.stop();

        tabs.forEach(btn => btn.classList.remove('active'));
        contents.forEach(content => content.classList.remove('active'));

        const tabBtn = document.querySelector(`[data-tab="${tabId}"]`);
        if (tabBtn) tabBtn.classList.add('active');

        const tabContent = document.getElementById(tabId);
        if (tabContent) tabContent.classList.add('active');

        currentTab = tabId;

        if (currentTab === 'law1') global.KeplerLaw1.start();
        if (currentTab === 'law2') global.KeplerLaw2.start();
        if (currentTab === 'law3') global.KeplerLaw3.start();
        if (currentTab === 'assignments' && global.KeplerAssignments) global.KeplerAssignments.start();
    }

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const target = tab.getAttribute('data-tab');
            switchTab(target);
        });
    });

    // Initial Start
    switchTab('law1');

    // Expose for onClick
    global.switchTab = switchTab;

})(window);
