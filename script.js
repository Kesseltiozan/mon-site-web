/* ===== CreditHistory — script.js ===== */
document.addEventListener('DOMContentLoaded', () => {

    /* ---------- Меню пользователя ---------- */
    const userMenu = document.querySelector('.user-menu');
    if (userMenu) {
        userMenu.addEventListener('click', (e) => {
            e.stopPropagation();
            userMenu.querySelector('.dropdown').classList.toggle('open');
        });
        document.addEventListener('click', () => {
            userMenu.querySelector('.dropdown').classList.remove('open');
        });
    }

    /* ---------- Уведомления ---------- */
    function showToast(msg) {
        let t = document.getElementById('toast');
        if (!t) {
            t = document.createElement('div');
            t.id = 'toast';
            document.body.appendChild(t);
        }
        t.textContent = msg;
        t.classList.add('show');
        setTimeout(() => t.classList.remove('show'), 2500);
    }
    document.querySelectorAll('[data-toast]').forEach(el =>
        el.addEventListener('click', () => showToast(el.dataset.toast))
    );

    /* ---------- Поиск по клиентам ---------- */
    const search = document.getElementById('client-search');
    if (search) {
        search.addEventListener('input', () => {
            const q = search.value.toLowerCase();
            document.querySelectorAll('#clients-table tbody tr').forEach(row => {
                row.style.display = row.textContent.toLowerCase().includes(q) ? '' : 'none';
            });
        });
    }

    /* ---------- Фильтры истории ---------- */
    const btnShow = document.getElementById('btn-filter');
    if (btnShow) {
        btnShow.addEventListener('click', () => {
            const type = document.getElementById('filter-type').value;
            const rows = document.querySelectorAll('#payments-table tbody tr');
            let found = 0;
            rows.forEach(row => {
                const match = (type === 'all' || row.dataset.type === type);
                row.style.display = match ? '' : 'none';
                if (match) found++;
            });
            const empty = document.getElementById('no-results');
            if (empty) empty.style.display = found ? 'none' : 'block';
            showToast('Фильтр применён: ' + (type === 'all' ? 'все операции' : type));
        });
    }

    /* ---------- Прогресс погашения ---------- */
    const bar = document.getElementById('pay-progress');
    if (bar) {
        setTimeout(() => {
            bar.style.width = bar.dataset.percent + '%';
        }, 300);
    }

    /* ---------- Модальное окно ---------- */
    const modal = document.getElementById('credit-modal');
    document.querySelectorAll('[data-modal-open]').forEach(b =>
        b.addEventListener('click', () => modal.classList.add('open')));
    document.querySelectorAll('[data-modal-close]').forEach(b =>
        b.addEventListener('click', () => modal.classList.remove('open')));
    modal && modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('open');
    });

    /* ---------- Досрочное погашение ---------- */
    const payBtn = document.getElementById('btn-payoff');
    if (payBtn) {
        payBtn.addEventListener('click', () => {
            modal.classList.remove('open');
            showToast('Заявка на досрочное погашение отправлена!');
        });
    }

    /* ---------- Анимация счётчиков статистики ---------- */
    function animateValue(el) {
        const target = +el.dataset.value;
        const duration = 1200;
        const start = performance.now();
        function step(now) {
            const p = Math.min((now - start) / duration, 1);
            el.textContent = Math.round(target * p).toLocaleString('ru-RU');
            if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }
    document.querySelectorAll('[data-value]').forEach(animateValue);

    /* ---------- График кредитов по месяцам ---------- */
    const chart = document.getElementById('bar-chart');
    if (chart) {
        const data = [12, 14, 10, 16, 18, 15, 20, 22, 19, 21, 24, 26];
        const max = Math.max(...data);
        setTimeout(() => {
            chart.querySelectorAll('.bar').forEach((bar, i) => {
                bar.style.height = (data[i] / max * 100) + '%';
                bar.querySelector('span').textContent = data[i];
            });
        }, 300);
    }
});
