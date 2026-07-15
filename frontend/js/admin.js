/**
 * Admin panel logic.
 */

let adminArticles = [];
let adminDoctors = [];
let adminObjects = [];
let selectedArticleId = null;
let selectedDoctorId = null;
let selectedObjectId = null;

function initAdminPage() {
    const authSection = document.getElementById('auth-section');
    const editorSection = document.getElementById('editor-section');

    if (!authSection || !editorSection) return;

    checkAdminAuth().then((user) => {
        if (user?.is_admin) {
            authSection.innerHTML = '<div class="alert alert-success">Ви увійшли як адмін.</div>';
            editorSection.style.display = 'block';
            loadAdminCategories();
            loadAdminDoctors();
            loadAdminObjects();
            loadAdminArticles();
            bindAdminForm();
            bindAdminTabs();
            switchAdminTab('articles');
        } else {
            authSection.innerHTML = `
                <div class="card">
                    <h2>Вхід для адміністратора</h2>
                    <form id="login-form">
                        <div class="filter-group">
                            <label for="login-username">Логін</label>
                            <input type="text" id="login-username" required>
                        </div>
                        <div class="filter-group">
                            <label for="login-password">Пароль</label>
                            <input type="password" id="login-password" required>
                        </div>
                        <button type="submit" class="btn btn-primary">Увійти</button>
                    </form>
                    <div id="login-message" class="mt-2"></div>
                </div>
            `;
            editorSection.style.display = 'none';
            document.getElementById('login-form').addEventListener('submit', handleAdminLogin);
        }
    }).catch(() => {
        authSection.innerHTML = '<div class="alert alert-danger">Не вдалося перевірити авторизацію.</div>';
    });
}

async function handleAdminLogin(event) {
    event.preventDefault();
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;
    const message = document.getElementById('login-message');

    try {
        await loginAdmin(username, password);
        message.innerHTML = '<div class="alert alert-success">Успішний вхід.</div>';
        setTimeout(() => initAdminPage(), 400);
    } catch (error) {
        message.innerHTML = '<div class="alert alert-danger">Невірний логін або пароль.</div>';
    }
}

function bindAdminForm() {
    const articleForm = document.getElementById('article-form');
    const doctorForm = document.getElementById('doctor-form');
    const objectForm = document.getElementById('object-form');
    const resetArticleButton = document.getElementById('reset-form');
    const resetDoctorButton = document.getElementById('reset-doctor-form');
    const resetObjectButton = document.getElementById('reset-object-form');

    if (articleForm) articleForm.addEventListener('submit', handleArticleSubmit);
    if (doctorForm) doctorForm.addEventListener('submit', handleDoctorSubmit);
    if (objectForm) objectForm.addEventListener('submit', handleObjectSubmit);

    if (resetArticleButton) resetArticleButton.addEventListener('click', resetAdminForm);
    if (resetDoctorButton) resetDoctorButton.addEventListener('click', resetDoctorForm);
    if (resetObjectButton) resetObjectButton.addEventListener('click', resetObjectForm);
}

function bindAdminTabs() {
    const tabButtons = document.querySelectorAll('[data-tab]');
    tabButtons.forEach((button) => {
        button.addEventListener('click', () => {
            switchAdminTab(button.getAttribute('data-tab'));
        });
    });
}

function switchAdminTab(tabName) {
    const panels = document.querySelectorAll('.admin-tab-panel');
    const buttons = document.querySelectorAll('[data-tab]');

    panels.forEach((panel) => {
        panel.style.display = panel.id === `tab-${tabName}` ? 'block' : 'none';
    });

    buttons.forEach((button) => {
        if (button.getAttribute('data-tab') === tabName) {
            button.classList.add('active');
        } else {
            button.classList.remove('active');
        }
    });
}

async function loadAdminCategories() {
    const select = document.getElementById('category-id');
    if (!select) return;

    try {
        const categories = await fetchCategories();
        select.innerHTML = '<option value="">Без категорії</option>';
        categories.forEach((category) => {
            const option = document.createElement('option');
            option.value = category.id;
            option.textContent = category.name;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Failed to load categories for admin', error);
    }
}

async function loadAdminDoctors() {
    const select = document.getElementById('article-doctor-id');
    const container = document.getElementById('admin-doctor-list');
    if (!select && !container) return;

    try {
        const doctors = await fetchDoctors();
        adminDoctors = doctors || [];

        if (select) {
            select.innerHTML = '<option value="">Оберіть лікаря</option>';
            adminDoctors.forEach((doctor) => {
                const option = document.createElement('option');
                option.value = doctor.id;
                option.textContent = doctor.name;
                select.appendChild(option);
            });
        }

        if (container) {
            container.innerHTML = '';
            adminDoctors.forEach((doctor) => {
                const card = document.createElement('div');
                card.className = 'card';
                card.innerHTML = `
                    <h3>${escapeHtml(doctor.name)}</h3>
                    <p>${escapeHtml(doctor.desc || 'Без опису')}</p>
                    <div class="flex gap-2 mt-2">
                        <button class="btn btn-primary" data-action="edit-doctor" data-id="${doctor.id}">Редагувати</button>
                        <button class="btn btn-secondary" data-action="delete-doctor" data-id="${doctor.id}">Видалити</button>
                    </div>
                `;
                container.appendChild(card);
            });

            container.querySelectorAll('[data-action="edit-doctor"]').forEach((button) => {
                button.addEventListener('click', () => fillDoctorEditor(button.getAttribute('data-id')));
            });
            container.querySelectorAll('[data-action="delete-doctor"]').forEach((button) => {
                button.addEventListener('click', () => deleteSelectedDoctor(button.getAttribute('data-id')));
            });
        }
    } catch (error) {
        if (container) container.innerHTML = '<div class="alert alert-danger">Не вдалося завантажити лікарів.</div>';
    }
}

async function loadAdminObjects() {
    const container = document.getElementById('admin-object-list');
    if (!container) return;

    try {
        const objects = await fetchObjects();
        adminObjects = objects || [];
        container.innerHTML = '';
        adminObjects.forEach((obj) => {
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <h3>${escapeHtml(obj.name)}</h3>
                <div class="flex gap-2 mt-2">
                    <button class="btn btn-primary" data-action="edit-object" data-id="${obj.id}">Редагувати</button>
                    <button class="btn btn-secondary" data-action="delete-object" data-id="${obj.id}">Видалити</button>
                </div>
            `;
            container.appendChild(card);
        });

        container.querySelectorAll('[data-action="edit-object"]').forEach((button) => {
            button.addEventListener('click', () => fillObjectEditor(button.getAttribute('data-id')));
        });
        container.querySelectorAll('[data-action="delete-object"]').forEach((button) => {
            button.addEventListener('click', () => deleteSelectedObject(button.getAttribute('data-id')));
        });
    } catch (error) {
        container.innerHTML = '<div class="alert alert-danger">Не вдалося завантажити об\'єкти.</div>';
    }
}

async function loadAdminArticles() {
    const container = document.getElementById('admin-article-list');
    if (!container) return;

    try {
        const data = await fetchArticles(1, 50);
        adminArticles = data.items || [];
        container.innerHTML = '';
        adminArticles.forEach((article) => {
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <h3>${escapeHtml(article.name || article.title || 'Без назви')}</h3>
                <p>${escapeHtml(article.description || article.desc || 'Без опису')}</p>
                <div class="flex gap-2 mt-2">
                    <button class="btn btn-primary" data-action="edit" data-id="${article.id}">Редагувати</button>
                    <button class="btn btn-secondary" data-action="delete" data-id="${article.id}">Видалити</button>
                </div>
            `;
            container.appendChild(card);
        });

        container.querySelectorAll('[data-action="edit"]').forEach((button) => {
            button.addEventListener('click', () => fillEditor(button.getAttribute('data-id')));
        });
        container.querySelectorAll('[data-action="delete"]').forEach((button) => {
            button.addEventListener('click', () => deleteSelectedArticle(button.getAttribute('data-id')));
        });
    } catch (error) {
        container.innerHTML = '<div class="alert alert-danger">Не вдалося завантажити статті.</div>';
    }
}

async function handleDoctorSubmit(event) {
    event.preventDefault();
    const name = document.getElementById('doctor-name').value;
    const desc = document.getElementById('doctor-desc').value;
    const photo = document.getElementById('doctor-photo').value;

    const payload = { name, desc, photo };

    try {
        if (selectedDoctorId) {
            await updateDoctor(selectedDoctorId, payload);
        } else {
            await createDoctor(payload);
        }
        resetDoctorForm();
        loadAdminDoctors();
    } catch (error) {
        alert('Не вдалося зберегти лікаря');
    }
}

async function deleteSelectedDoctor(doctorId) {
    const confirmed = confirm('Видалити лікаря?');
    if (!confirmed) return;

    try {
        await deleteDoctor(doctorId);
        loadAdminDoctors();
    } catch (error) {
        alert('Не вдалося видалити лікаря');
    }
}

function fillDoctorEditor(doctorId) {
    const doctor = adminDoctors.find((item) => String(item.id) === String(doctorId));
    if (!doctor) return;

    selectedDoctorId = doctor.id;
    document.getElementById('doctor-edit-id').value = doctor.id;
    document.getElementById('doctor-name').value = doctor.name || '';
    document.getElementById('doctor-desc').value = doctor.desc || '';
    document.getElementById('doctor-photo').value = doctor.photo || '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetDoctorForm() {
    selectedDoctorId = null;
    document.getElementById('doctor-edit-id').value = '';
    document.getElementById('doctor-name').value = '';
    document.getElementById('doctor-desc').value = '';
    document.getElementById('doctor-photo').value = '';
}

async function handleObjectSubmit(event) {
    event.preventDefault();
    const name = document.getElementById('object-name').value;
    const photo = document.getElementById('object-photo').value;

    const payload = { name, photo };

    try {
        if (selectedObjectId) {
            await updateObject(selectedObjectId, payload);
        } else {
            await createObject(payload);
        }
        resetObjectForm();
        loadAdminObjects();
    } catch (error) {
        alert('Не вдалося зберегти об\'єкт');
    }
}

async function deleteSelectedObject(objectId) {
    const confirmed = confirm('Видалити об\'єкт?');
    if (!confirmed) return;

    try {
        await deleteObject(objectId);
        loadAdminObjects();
    } catch (error) {
        alert('Не вдалося видалити об\'єкт');
    }
}

function fillObjectEditor(objectId) {
    const obj = adminObjects.find((item) => String(item.id) === String(objectId));
    if (!obj) return;

    selectedObjectId = obj.id;
    document.getElementById('object-id').value = obj.id;
    document.getElementById('object-name').value = obj.name || '';
    document.getElementById('object-photo').value = obj.photo || '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetObjectForm() {
    selectedObjectId = null;
    document.getElementById('object-id').value = '';
    document.getElementById('object-name').value = '';
    document.getElementById('object-photo').value = '';
}

async function handleArticleSubmit(event) {
    event.preventDefault();
    const name = document.getElementById('article-name').value;
    const description = document.getElementById('article-description').value;
    const markdownText = document.getElementById('markdown-text').value;
    const categoryId = document.getElementById('category-id').value;
    const doctorId = document.getElementById('article-doctor-id').value;

    const payload = {
        name,
        title: name,
        description,
        desc: description,
        markdown_text: markdownText,
        content: markdownText,
        doctor_id: doctorId ? Number(doctorId) : null,
        category_id: categoryId ? Number(categoryId) : null,
    };

    try {
        if (selectedArticleId) {
            await updateArticle(selectedArticleId, payload);
        } else {
            await createArticle(payload);
        }
        resetAdminForm();
        loadAdminArticles();
    } catch (error) {
        alert('Не вдалося зберегти статтю');
    }
}

async function deleteSelectedArticle(articleId) {
    const confirmed = confirm('Видалити статтю?');
    if (!confirmed) return;

    try {
        await deleteArticle(articleId);
        loadAdminArticles();
    } catch (error) {
        alert('Не вдалося видалити статтю');
    }
}

function fillEditor(articleId) {
    const article = adminArticles.find((item) => String(item.id) === String(articleId));
    if (!article) return;

    selectedArticleId = article.id;
    document.getElementById('article-id').value = article.id;
    document.getElementById('article-name').value = article.name || article.title || '';
    document.getElementById('article-description').value = article.description || article.desc || '';
    document.getElementById('markdown-text').value = article.markdown_text || article.content || '';
    document.getElementById('category-id').value = article.category_id || '';
    const doctorSelect = document.getElementById('article-doctor-id');
    if (doctorSelect) {
        doctorSelect.value = article.doctor_id || article.doctor?.id || '';
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetAdminForm() {
    selectedArticleId = null;
    document.getElementById('article-id').value = '';
    document.getElementById('article-name').value = '';
    document.getElementById('article-description').value = '';
    document.getElementById('markdown-text').value = '';
    document.getElementById('category-id').value = '';
    const doctorSelect = document.getElementById('article-doctor-id');
    if (doctorSelect) doctorSelect.value = '';
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

document.addEventListener('DOMContentLoaded', initAdminPage);
