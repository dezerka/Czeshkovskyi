/**
 * Frontend Application Logic
 * Handles DOM manipulation and user interactions
 */

let currentPage = 1;
let currentCategory = null;
let currentSearch = '';
const ITEMS_PER_PAGE = 10;

/**
 * Initialize the application
 */
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

async function initializeApp() {
    const isHealthy = await checkApiHealth();
    if (!isHealthy) {
        console.warn('API backend is not available');
    }

    await setupAuthNavigation();
    setupNavigation();

    const currentPath = window.location.pathname;

    if (currentPath.includes('article-detail')) {
        loadArticleDetail();
    } else if (currentPath.includes('articles')) {
        loadArticlesPage();
    } else {
        loadHomePage();
    }
}

async function setupAuthNavigation() {
    const adminLink = document.getElementById('admin-nav-link');
    if (!adminLink) return;

    try {
        const user = await checkAdminAuth();
        adminLink.textContent = user?.is_admin ? 'Панель адміна' : 'Адмін';
    } catch (error) {
        adminLink.textContent = 'Адмін';
    }
}

/**
 * Setup navigation menu and hamburger
 */
function setupNavigation() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    if (hamburger) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // Close menu on link click
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }
}

/**
 * Load and display home page content
 */
async function loadHomePage() {
    try {
        const articlesData = await fetchArticles(1, 6);
        displayFeaturedArticles(articlesData.items);

        const categories = await fetchCategories();
        displayCategories(categories);
    } catch (error) {
        console.error('Error loading home page:', error);
    }
}

/**
 * Display featured articles on home page
 */
function displayFeaturedArticles(articles) {
    const container = document.getElementById('featured-list');
    if (!container) return;

    container.innerHTML = '';

    articles.forEach(article => {
        const card = createArticleCard(article);
        container.appendChild(card);
    });
}

/**
 * Create article card element
 */
function createArticleCard(article) {
    const title = article.name || article.title || 'Без назви';
    const description = article.description || article.desc || 'Без опису';
    const doctorName = article.doctor ? article.doctor.name : (article.author || 'Невідомий автор');

    const card = document.createElement('div');
    card.className = 'article-card';
    card.innerHTML = `
        <div class="article-card-image">📄</div>
        <div class="article-card-content">
            <h3 class="article-card-title">${escapeHtml(title)}</h3>
            <p class="article-card-description">${escapeHtml(description)}</p>
            <div class="article-card-meta">
                <span>${escapeHtml(doctorName)}</span>
                <span>${formatDate(article.created_at)}</span>
            </div>
            <div class="article-card-footer">
                <a href="article-detail.html?id=${article.id}" class="btn btn-primary">Читати далі</a>
            </div>
        </div>
    `;
    return card;
}

/**
 * Display categories
 */
function displayCategories(categories) {
    const container = document.getElementById('categories-list');
    if (!container) return;

    container.innerHTML = '';

    if (categories.length === 0) {
        container.innerHTML = '<p>Категорії не знайдені</p>';
        return;
    }

    categories.forEach(category => {
        const card = document.createElement('div');
        card.className = 'category-card';
        card.innerHTML = `
            <div class="category-card-icon">📂</div>
            <h3>${escapeHtml(category.name)}</h3>
            <p>${escapeHtml(category.description || 'Без опису')}</p>
        `;
        card.style.cursor = 'pointer';
        card.addEventListener('click', () => {
            window.location.href = `articles.html?category=${category.id}`;
        });
        container.appendChild(card);
    });
}

/**
 * Load articles page
 */
async function loadArticlesPage() {
    try {
        const urlParams = new URLSearchParams(window.location.search);
        currentCategory = urlParams.get('category');
        currentSearch = urlParams.get('search') || '';
        currentPage = parseInt(urlParams.get('page')) || 1;

        await populateCategoryFilter();
        await loadArticles();
        setupArticlesPageListeners();
    } catch (error) {
        console.error('Error loading articles page:', error);
        showError('Помилка завантаження статей');
    }
}

/**
 * Populate category filter dropdown
 */
async function populateCategoryFilter() {
    const categoryFilter = document.getElementById('category-filter');
    if (!categoryFilter) return;

    try {
        const categories = await fetchCategories();

        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category.id;
            option.textContent = category.name;
            if (currentCategory && currentCategory == category.id) {
                option.selected = true;
            }
            categoryFilter.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading categories:', error);
    }
}

/**
 * Load and display articles
 */
async function loadArticles() {
    const articlesList = document.getElementById('articles-list');
    const loading = document.getElementById('loading');
    const errorDiv = document.getElementById('error-message');
    const emptyState = document.getElementById('empty-state');
    const pagination = document.getElementById('pagination');

    if (!articlesList) return;

    loading.style.display = 'flex';
    articlesList.style.display = 'none';
    errorDiv.style.display = 'none';
    emptyState.style.display = 'none';

    try {
        const data = await fetchArticles(currentPage, ITEMS_PER_PAGE, currentCategory, currentSearch);

        loading.style.display = 'none';

        if (data.items.length === 0) {
            emptyState.style.display = 'block';
            if (pagination) pagination.style.display = 'none';
        } else {
            articlesList.style.display = 'grid';
            articlesList.innerHTML = '';
            data.items.forEach(article => {
                const card = createArticleCard(article);
                articlesList.appendChild(card);
            });

            if (pagination) {
                displayPagination(data.page, Math.ceil(data.total / ITEMS_PER_PAGE), data.total);
            }
        }
    } catch (error) {
        loading.style.display = 'none';
        errorDiv.style.display = 'block';
        errorDiv.textContent = 'Помилка завантаження статей. Спробуйте пізніше.';
    }
}

/**
 * Setup event listeners for articles page
 */
function setupArticlesPageListeners() {
    const searchInput = document.getElementById('search-input');
    const categoryFilter = document.getElementById('category-filter');
    const clearButton = document.getElementById('clear-filters');

    if (searchInput) {
        searchInput.value = currentSearch;
        searchInput.addEventListener('change', () => {
            currentSearch = searchInput.value;
            currentPage = 1;
            updateArticlesPageUrl();
            loadArticles();
        });
    }

    if (categoryFilter) {
        categoryFilter.addEventListener('change', () => {
            currentCategory = categoryFilter.value || null;
            currentPage = 1;
            updateArticlesPageUrl();
            loadArticles();
        });
    }

    if (clearButton) {
        clearButton.addEventListener('click', () => {
            currentSearch = '';
            currentCategory = null;
            currentPage = 1;
            if (searchInput) searchInput.value = '';
            if (categoryFilter) categoryFilter.value = '';
            updateArticlesPageUrl();
            loadArticles();
        });
    }
}

/**
 * Update URL with current filters
 */
function updateArticlesPageUrl() {
    const params = new URLSearchParams();
    if (currentSearch) params.set('search', currentSearch);
    if (currentCategory) params.set('category', currentCategory);
    if (currentPage > 1) params.set('page', currentPage);

    const newUrl = params.toString()
        ? `articles.html?${params.toString()}`
        : 'articles.html';
    window.history.replaceState({}, '', newUrl);
}

/**
 * Display pagination controls
 */
function displayPagination(currentPageNum, totalPages, totalItems) {
    const paginationDiv = document.getElementById('pagination');
    if (!paginationDiv) return;

    paginationDiv.innerHTML = '';

    const prevButton = document.createElement('button');
    prevButton.textContent = '← Попередня';
    prevButton.disabled = currentPageNum === 1;
    prevButton.addEventListener('click', () => {
        if (currentPageNum > 1) {
            currentPage = currentPageNum - 1;
            updateArticlesPageUrl();
            loadArticles();
            window.scrollTo(0, 0);
        }
    });
    paginationDiv.appendChild(prevButton);

    for (let i = Math.max(1, currentPageNum - 2); i <= Math.min(totalPages, currentPageNum + 2); i++) {
        const button = document.createElement('button');
        button.textContent = i;
        button.className = i === currentPageNum ? 'active' : '';
        button.addEventListener('click', () => {
            currentPage = i;
            updateArticlesPageUrl();
            loadArticles();
            window.scrollTo(0, 0);
        });
        paginationDiv.appendChild(button);
    }

    const nextButton = document.createElement('button');
    nextButton.textContent = 'Наступна →';
    nextButton.disabled = currentPageNum === totalPages;
    nextButton.addEventListener('click', () => {
        if (currentPageNum < totalPages) {
            currentPage = currentPageNum + 1;
            updateArticlesPageUrl();
            loadArticles();
            window.scrollTo(0, 0);
        }
    });
    paginationDiv.appendChild(nextButton);

    paginationDiv.style.display = 'flex';
}

/**
 * Load and display single article
 */
async function loadArticleDetail() {
    const urlParams = new URLSearchParams(window.location.search);
    const articleId = urlParams.get('id');

    if (!articleId) {
        showError('ID статті не знайдено');
        return;
    }

    const loading = document.getElementById('loading');
    const articleContent = document.getElementById('article-content');
    const errorDiv = document.getElementById('error-message');

    try {
        loading.style.display = 'flex';
        const article = await fetchArticleById(articleId);

        loading.style.display = 'none';
        displayArticleDetail(article);
        articleContent.style.display = 'block';
    } catch (error) {
        loading.style.display = 'none';
        errorDiv.style.display = 'block';
        errorDiv.textContent = 'Статтю не знайдено';
    }
}

/**
 * Display article detail content
 */
function displayArticleDetail(article) {
    const title = article.name || article.title || 'Без назви';
    const doctor = article.doctor || null;
    const doctorName = doctor ? doctor.name : (article.author || 'Невідомий автор');
    const doctorDescription = doctor && doctor.desc ? doctor.desc : '';
    const bodyText = article.markdown_text || article.content || 'Текст відсутній';

    document.getElementById('article-title').textContent = title;
    document.getElementById('article-date').textContent = `📅 ${formatDate(article.created_at)}`;

    const categorySpan = document.getElementById('article-category');
    if (article.category) {
        categorySpan.textContent = `📂 ${article.category.name}`;
        categorySpan.style.display = 'inline';
    } else {
        categorySpan.style.display = 'none';
    }

    const updatedEl = document.getElementById('article-updated');
    if (article.updated_at) {
        updatedEl.textContent = `Оновлено: ${formatDate(article.updated_at)}`;
        updatedEl.style.display = 'inline';
    } else {
        updatedEl.style.display = 'none';
    }

    const publishedEl = document.getElementById('article-published');
    if (typeof article.is_published !== 'undefined') {
        publishedEl.textContent = article.is_published === 1 ? 'Статус: Опубліковано' : 'Статус: Чернетка';
        publishedEl.style.display = 'inline';
    } else {
        publishedEl.style.display = 'none';
    }

    const doctorCard = document.getElementById('doctor-card');
    const doctorAvatar = document.getElementById('doctor-avatar');
    const doctorNameElement = document.getElementById('article-doctor-name');
    const doctorDescElement = document.getElementById('article-doctor-desc');

    if (doctor) {
        doctorNameElement.textContent = doctor.name;
        doctorDescElement.textContent = doctor.desc || 'Лікар, який підготував цю статтю.';
        doctorCard.style.display = 'flex';
        doctorAvatar.className = 'doctor-avatar-wrap';
        doctorAvatar.style.width = '80px';
        doctorAvatar.style.height = '80px';

        const photo = doctor.photo && String(doctor.photo).trim();
        doctorAvatar.innerHTML = '';
        if (photo) {
            const normalizedPhoto = /^https?:\/\//i.test(photo) || photo.startsWith('data:') || photo.startsWith('/')
                ? photo
                : `assets/images/${photo}`;
            const img = document.createElement('img');
            img.src = normalizedPhoto;
            img.alt = doctor.name;
            img.style.width = '100%';
            img.style.height = '100%';
            img.style.objectFit = 'cover';
            doctorAvatar.appendChild(img);
        } else {
            const initials = (doctor.name || 'Л').split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase();
            const placeholder = document.createElement('div');
            placeholder.className = 'doctor-avatar-placeholder';
            placeholder.textContent = initials;
            doctorAvatar.appendChild(placeholder);
        }
    } else {
        doctorCard.style.display = 'none';
    }

    document.getElementById('article-body').innerHTML = renderMarkdownToHtml(bodyText);
    document.title = `${title} - Article Hub`;
}

function renderMarkdownToHtml(markdown) {
    const source = (markdown || '').trim();
    if (!source) {
        return '<p>Текст відсутній</p>';
    }

    const lines = source.replace(/\r\n/g, '\n').split('\n');
    const html = [];
    let paragraphLines = [];
    let listItems = [];
    let orderedList = false;
    let codeLines = [];
    let inCodeBlock = false;
    let codeLanguage = '';

    const flushParagraph = () => {
        if (paragraphLines.length > 0) {
            html.push(`<p>${paragraphLines.map((l) => renderInlineMarkdown(l)).join('<br>')}</p>`);
            paragraphLines = [];
        }
    };

    const flushList = () => {
        if (listItems.length > 0) {
            const tag = orderedList ? 'ol' : 'ul';
            html.push(`<${tag}>${listItems.map((item) => `<li>${renderInlineMarkdown(item)}</li>`).join('')}</${tag}>`);
            listItems = [];
            orderedList = false;
        }
    };

    const flushCodeBlock = () => {
        if (codeLines.length > 0) {
            const languageClass = codeLanguage ? ` class="language-${escapeHtml(codeLanguage)}"` : '';
            html.push(`<pre><code${languageClass}>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
            codeLines = [];
            codeLanguage = '';
        }
    };

    lines.forEach((line) => {
        if (/^```/.test(line)) {
            flushParagraph();
            flushList();
            if (!inCodeBlock) {
                inCodeBlock = true;
                codeLanguage = line.replace(/^```/, '').trim();
            } else {
                flushCodeBlock();
                inCodeBlock = false;
            }
            return;
        }

        if (inCodeBlock) {
            codeLines.push(line);
            return;
        }

        if (/^#{1,6}\s/.test(line)) {
            flushParagraph();
            flushList();
            const level = line.match(/^#+/)[0].length;
            const text = line.replace(/^#{1,6}\s/, '');
            html.push(`<h${level}>${renderInlineMarkdown(text)}</h${level}>`);
            return;
        }

        if (/^\s*[-*+]\s+/.test(line)) {
            flushParagraph();
            const item = line.replace(/^\s*[-*+]\s+/, '').trim();
            if (listItems.length === 0) {
                orderedList = false;
            }
            listItems.push(item);
            return;
        }

        if (/^\s*\d+\.\s+/.test(line)) {
            flushParagraph();
            const item = line.replace(/^\s*\d+\.\s+/, '').trim();
            if (listItems.length === 0) {
                orderedList = true;
            }
            listItems.push(item);
            return;
        }

        if (!line.trim()) {
            flushParagraph();
            flushList();
            return;
        }

        paragraphLines.push(line.trim());
    });

    flushParagraph();
    flushList();
    if (inCodeBlock) {
        flushCodeBlock();
    }

    return html.join('');
}

function renderInlineMarkdown(text) {
    const source = text || '';
    const segments = [];
    let lastIndex = 0;
    const codeRegex = /`([^`]+)`/g;

    while (true) {
        const match = codeRegex.exec(source);
        if (!match) {
            break;
        }
        segments.push(escapeHtml(source.slice(lastIndex, match.index)));
        segments.push(`<code>${escapeHtml(match[1])}</code>`);
        lastIndex = match.index + match[0].length;
    }

    segments.push(escapeHtml(source.slice(lastIndex)));

    let rendered = segments.join('');
    rendered = rendered.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_match, label, href) => {
        return `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a>`;
    });
    rendered = rendered.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    rendered = rendered.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    return rendered;
}

/**
 * Show error message
 */
function showError(message) {
    const errorDiv = document.getElementById('error-message');
    if (errorDiv) {
        errorDiv.textContent = message;
        errorDiv.style.display = 'block';
    } else {
        alert(message);
    }
}

/**
 * Escape HTML special characters
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}