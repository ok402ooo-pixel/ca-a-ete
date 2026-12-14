


// ========================================
// Archive System
// Are.na + Local Images
// ========================================

const imageGrid = document.getElementById('imageGrid');

const archiveSource = document.body.dataset.archiveSource;


// ========================================
// Lightbox Elements
// ========================================

const lightbox = document.getElementById('imageLightbox');
const lightboxImage = document.getElementById('lightboxImage');
const lightboxCaption = document.getElementById('lightboxCaption');
const lightboxClose = document.getElementById('lightboxClose');


// ========================================
// 1. Window Strike - Are.na
// ========================================

const ARENA_API =
    'https://api.are.na/v3/channels/window-strike/contents';


async function loadArenaImages() {

    let page = 1;
    let allImages = [];
    let hasMore = true;

    while (hasMore) {

        const url =
            `${ARENA_API}?per=100&page=${page}&sort=position_asc`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`Are.na API 오류: ${response.status}`);
        }

        const result = await response.json();

        if (!Array.isArray(result.data)) {
            throw new Error('Are.na 이미지 목록을 찾지 못했습니다.');
        }

        const images = result.data.filter(
            block => block.type === 'Image'
        );

        allImages = allImages.concat(images);

        hasMore = result.meta?.has_more_pages === true;
        page++;
    }

    const formattedImages = allImages
        .filter(block => block.image?.src)
        .map(block => ({
            src: block.image.src,
            title: block.title || ''
        }));

    renderArchiveImages(formattedImages);

}


// ========================================
// 2. Museum of World insects - Local
// ========================================

const MUSEUM_JSON =
    '../파일/Museum%20of%20World%20insects/images.json';

const MUSEUM_IMAGE_FOLDER =
    '../파일/Museum%20of%20World%20insects/web/';


async function loadLocalImages() {

    const response = await fetch(MUSEUM_JSON);

    if (!response.ok) {
        throw new Error(
            `로컬 이미지 목록을 불러오지 못했습니다. (${response.status})`
        );
    }

    const result = await response.json();

    if (!Array.isArray(result.images)) {
        throw new Error('images.json에서 이미지 목록을 찾지 못했습니다.');
    }

    const formattedImages = result.images.map(item => ({
        src: MUSEUM_IMAGE_FOLDER + encodeURIComponent(item.filename),
        title: item.title || item.filename
    }));

    renderArchiveImages(formattedImages);

}


// ========================================
// 3. Render Images
// 5 Independent Columns
// ========================================

function renderArchiveImages(images) {

    imageGrid.innerHTML = '';

    const columnCount = 5;
    const columns = [];

    for (let i = 0; i < columnCount; i++) {

        const column = document.createElement('div');
        column.className = 'archive-column';

        columns.push(column);
        imageGrid.appendChild(column);
    }

    let displayedCount = 0;

    images.forEach((item, index) => {

        if (!item.src) return;

        const button = document.createElement('button');

        button.className = 'archive-image-button';
        button.type = 'button';
        button.style.zIndex = index + 1;

        const img = document.createElement('img');

        img.src = item.src;
        img.alt = item.title || `Archive ${index + 1}`;
        img.loading = 'lazy';
        img.decoding = 'async';

        button.appendChild(img);

        button.addEventListener('click', () => {
            openLightbox(item.src, item.title);
        });

        const columnIndex = index % columnCount;

        columns[columnIndex].appendChild(button);

        displayedCount++;
    });

    console.log('화면에 표시된 이미지:', displayedCount);

    if (displayedCount === 0) {
        imageGrid.innerHTML = `
            <p class="loading-message">
                표시할 이미지가 없습니다.
            </p>
        `;
    }

}


// ========================================
// 4. Lightbox
// ========================================

function openLightbox(src, title) {

    if (!lightbox) return;

    lightboxImage.src = src;
    lightboxImage.alt = title;
    lightboxCaption.textContent = title;

    lightbox.classList.add('active');

    document.body.style.overflow = 'hidden';

}


function closeLightbox() {

    if (!lightbox) return;

    lightbox.classList.remove('active');

    lightboxImage.src = '';
    lightboxImage.alt = '';
    lightboxCaption.textContent = '';

    document.body.style.overflow = '';

}


// ========================================
// 5. Close Events
// ========================================

if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
}

if (lightbox) {

    lightbox.addEventListener('click', event => {
        if (event.target === lightbox) {
            closeLightbox();
        }
    });

}

document.addEventListener('keydown', event => {

    if (event.key === 'Escape') {
        closeLightbox();
    }

});


// ========================================
// 6. Initialize
// ========================================

async function initializeArchive() {

    try {

        imageGrid.innerHTML = `
            <p class="loading-message">Loading archive...</p>
        `;

        if (archiveSource === 'local') {

            console.log('Museum: 로컬 이미지 불러오기');

            await loadLocalImages();

        } else {

            console.log('Window Strike: Are.na 이미지 불러오기');

            await loadArenaImages();

        }

    } catch (error) {

        console.error('아카이브 로딩 실패:', error);

        imageGrid.innerHTML = `
            <p class="loading-message">
                아카이브를 불러오지 못했습니다.<br><br>
                ${error.message}
            </p>
        `;

    }

}


if (imageGrid) {
    initializeArchive();
}
