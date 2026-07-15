/**
 * API Client Module
 * Handles all communication with the FastAPI backend
 */

const API_BASE_URL = 'http://localhost:8000/api';
const APP_BASE_URL = API_BASE_URL.replace('/api', '');

async function fetchArticles(page = 1, perPage = 10, categoryId = null, search = '') {
    try {
        let url = `${API_BASE_URL}/articles?page=${page}&per_page=${perPage}`;

        if (categoryId) {
            url += `&category_id=${categoryId}`;
        }
        if (search) {
            url += `&search=${encodeURIComponent(search)}`;
        }

        const response = await fetch(url);
        if (!response.ok) throw new Error('Failed to fetch articles');
        return await response.json();
    } catch (error) {
        console.error('Error fetching articles:', error);
        throw error;
    }
}

async function fetchArticleById(articleId) {
    try {
        const response = await fetch(`${API_BASE_URL}/articles/${articleId}`);
        if (!response.ok) throw new Error('Article not found');
        return await response.json();
    } catch (error) {
        console.error('Error fetching article:', error);
        throw error;
    }
}

async function fetchCategories() {
    try {
        const response = await fetch(`${API_BASE_URL}/categories`);
        if (!response.ok) throw new Error('Failed to fetch categories');
        return await response.json();
    } catch (error) {
        console.error('Error fetching categories:', error);
        throw error;
    }
}

async function fetchCategoryById(categoryId) {
    try {
        const response = await fetch(`${API_BASE_URL}/categories/${categoryId}`);
        if (!response.ok) throw new Error('Category not found');
        return await response.json();
    } catch (error) {
        console.error('Error fetching category:', error);
        throw error;
    }
}

async function fetchDoctors() {
    try {
        const response = await fetch(`${API_BASE_URL}/doctors`);
        if (!response.ok) throw new Error('Failed to fetch doctors');
        return await response.json();
    } catch (error) {
        console.error('Error fetching doctors:', error);
        throw error;
    }
}

async function createDoctor(doctorData) {
    try {
        const response = await fetch(`${API_BASE_URL}/doctors`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(doctorData),
        });
        if (!response.ok) throw new Error('Failed to create doctor');
        return await response.json();
    } catch (error) {
        console.error('Error creating doctor:', error);
        throw error;
    }
}

async function updateDoctor(doctorId, doctorData) {
    try {
        const response = await fetch(`${API_BASE_URL}/doctors/${doctorId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(doctorData),
        });
        if (!response.ok) throw new Error('Failed to update doctor');
        return await response.json();
    } catch (error) {
        console.error('Error updating doctor:', error);
        throw error;
    }
}

async function deleteDoctor(doctorId) {
    try {
        const response = await fetch(`${API_BASE_URL}/doctors/${doctorId}`, {
            method: 'DELETE',
            credentials: 'include',
        });
        if (!response.ok) throw new Error('Failed to delete doctor');
        return await response.json();
    } catch (error) {
        console.error('Error deleting doctor:', error);
        throw error;
    }
}

async function fetchObjects() {
    try {
        const response = await fetch(`${API_BASE_URL}/objects`);
        if (!response.ok) throw new Error('Failed to fetch objects');
        return await response.json();
    } catch (error) {
        console.error('Error fetching objects:', error);
        throw error;
    }
}

async function createObject(objectData) {
    try {
        const response = await fetch(`${API_BASE_URL}/objects`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(objectData),
        });
        if (!response.ok) throw new Error('Failed to create object');
        return await response.json();
    } catch (error) {
        console.error('Error creating object:', error);
        throw error;
    }
}

async function updateObject(objectId, objectData) {
    try {
        const response = await fetch(`${API_BASE_URL}/objects/${objectId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(objectData),
        });
        if (!response.ok) throw new Error('Failed to update object');
        return await response.json();
    } catch (error) {
        console.error('Error updating object:', error);
        throw error;
    }
}

async function deleteObject(objectId) {
    try {
        const response = await fetch(`${API_BASE_URL}/objects/${objectId}`, {
            method: 'DELETE',
            credentials: 'include',
        });
        if (!response.ok) throw new Error('Failed to delete object');
        return await response.json();
    } catch (error) {
        console.error('Error deleting object:', error);
        throw error;
    }
}

async function createArticle(articleData) {
    try {
        const response = await fetch(`${API_BASE_URL}/articles`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include',
            body: JSON.stringify(articleData),
        });
        if (!response.ok) throw new Error('Failed to create article');
        return await response.json();
    } catch (error) {
        console.error('Error creating article:', error);
        throw error;
    }
}

async function updateArticle(articleId, articleData) {
    try {
        const response = await fetch(`${API_BASE_URL}/articles/${articleId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include',
            body: JSON.stringify(articleData),
        });
        if (!response.ok) throw new Error('Failed to update article');
        return await response.json();
    } catch (error) {
        console.error('Error updating article:', error);
        throw error;
    }
}

async function deleteArticle(articleId) {
    try {
        const response = await fetch(`${API_BASE_URL}/articles/${articleId}`, {
            method: 'DELETE',
            credentials: 'include',
        });
        if (!response.ok) throw new Error('Failed to delete article');
        return await response.json();
    } catch (error) {
        console.error('Error deleting article:', error);
        throw error;
    }
}

async function createCategory(categoryData) {
    try {
        const response = await fetch(`${API_BASE_URL}/categories`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(categoryData),
        });
        if (!response.ok) throw new Error('Failed to create category');
        return await response.json();
    } catch (error) {
        console.error('Error creating category:', error);
        throw error;
    }
}

async function loginAdmin(username, password) {
    const response = await fetch(`${APP_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ username, password }),
    });

    if (!response.ok) throw new Error('Invalid credentials');
    return await response.json();
}

async function logoutAdmin() {
    const response = await fetch(`${APP_BASE_URL}/api/auth/logout`, {
        method: 'POST',
        credentials: 'include',
    });

    if (!response.ok) throw new Error('Logout failed');
    return await response.json();
}

async function checkAdminAuth() {
    try {
        const response = await fetch(`${APP_BASE_URL}/api/auth/me`, {
            credentials: 'include',
        });
        if (!response.ok) return null;
        return await response.json();
    } catch (error) {
        return null;
    }
}

async function checkApiHealth() {
    try {
        const response = await fetch(`${APP_BASE_URL}/api/health`);
        return response.ok;
    } catch (error) {
        return false;
    }
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('uk-UA', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
}

function truncateText(text, length = 150) {
    return text.length > length ? text.substring(0, length) + '...' : text;
}
