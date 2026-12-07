

// ========================================
// Are.na 이미지 불러오기
// ========================================

const ARENA_API =
    'https://api.are.na/v3/channels/ca-a-ete/contents?per=100';

async function loadArenaImages() {

    const response = await fetch(ARENA_API);

    if (!response.ok) {
        throw new Error('Are.na API 오류: ' + response.status);
    }

    const result = await response.json();

    const normalize = name => name
        .normalize('NFC')
        .trim()
        .replace(/\.(png|jpe?g|webp|gif)$/i, '')
        .replace(/\s+/g, '')
        .toLowerCase();

    const blocks = result.data.filter(
        block => block.type === 'Image'
    );

    const imgs = document.querySelectorAll(
        'img[data-arena-filename]'
    );

    let successCount = 0;

    imgs.forEach(img => {

        const filename = img.dataset.arenaFilename;

        const block = blocks.find(
            b => normalize(b.title || '') === normalize(filename)
        );

        if (block && block.image?.src) {

            img.src = block.image.src;
            successCount++;

            console.log('이미지 연결:', filename);

        } else {

            console.warn('이미지 없음:', filename);

        }

    });

    console.log(
        `이미지 연결 완료: ${successCount} / ${imgs.length}`
    );

}

loadArenaImages().catch(error => {
    console.error('이미지 로딩 실패:', error);
});


// ========================================
// Scroll Image Interaction
// ========================================

const stackImages = document.querySelectorAll(
    '.image-stack img'
);

function updateImageStack() {

    const scrollY = window.scrollY;

    stackImages.forEach((img, index) => {

        const moveAmount = index * scrollY * 0.07;

        img.style.transform =
            `translateY(-${moveAmount}px)`;

    });

}

window.addEventListener(
    'scroll',
    updateImageStack,
    { passive: true }
);

updateImageStack();

/* =========================
   Right Menu Slow Scroll
========================= */

