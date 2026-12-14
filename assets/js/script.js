




 
// ========================================
// Are.na 이미지 불러오기
// ========================================

const ARENA_API =
    'https://api.are.na/v3/channels/ca-a-ete/contents?per=100';

const rightMenu = document.querySelector('.right-image-menu');
const rightImages = rightMenu.querySelectorAll(':scope > img');
const imageStack = document.querySelector('.image-stack');
const stackImages = imageStack.querySelectorAll('img');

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

    imgs.forEach(img => {

        const filename = img.dataset.arenaFilename;

        const block = blocks.find(
            b => normalize(b.title || '') === normalize(filename)
        );

        if (block && block.image?.src) {
            img.src = block.image.src;
            console.log('이미지 연결:', filename);
        } else {
            console.warn('이미지 없음:', filename);
        }

    });

    console.log('Are.na 이미지 연결 완료');
}


// ========================================
// Central Image Stack Position
// 첫 번째 배경 이미지의 1/2 지점부터 시작
// ========================================

function setStackPosition() {

    const firstImageHeight = rightImages[0].offsetHeight;
    const startPosition = firstImageHeight / 2;

    let remainingHeight = 0;

    for (let i = 1; i < rightImages.length; i++) {
        remainingHeight += rightImages[i].offsetHeight;
    }

    imageStack.style.marginTop =
        `-${remainingHeight + firstImageHeight - startPosition}px`;
}


// ========================================
// Central Image Stack Overlap
// 0-26부터 아래로 갈수록 간격 확대
// ========================================

function setImageOverlap() {

    const startIndex = [...stackImages].findIndex(
        img => img.dataset.arenaFilename === '0-26.png'
    );

    stackImages.forEach((img, index) => {

        if (index === 0) {
            img.style.marginTop = '0px';
            return;
        }

        const previousImage = stackImages[index - 1];

        let overlapRatio = 0.16;

        if (startIndex !== -1 && index >= startIndex) {
            const step = index - startIndex;

            // 한 이미지마다 겹침 비율을 4%p씩 감소
            overlapRatio = 0.16 - (step * 0.04);
        }

        const overlap =
            previousImage.getBoundingClientRect().height * overlapRatio;

        img.style.marginTop = `${-overlap}px`;

    });

}


// ========================================
// Scroll Image Interaction
// 0-26부터 스크롤 이동 속도 감소
// ========================================

function updateImageStack() {

    const scrollY = window.scrollY;

    const startIndex = [...stackImages].findIndex(
        img => img.dataset.arenaFilename === '0-26.png'
    );

    stackImages.forEach((img, index) => {

        let moveAmount;

        if (startIndex !== -1 && index >= startIndex) {

            const step = index - startIndex;

            // 하단 구간은 스크롤 이동을 훨씬 느리게
            const startMove = startIndex * scrollY * 0.024;
            const lowerMove = step * scrollY * 0.002;

            moveAmount = startMove + lowerMove;

        } else {

            moveAmount = index * scrollY * 0.024;

        }

        img.style.transform =
            `translateY(-${moveAmount}px)`;

    });

}

// ========================================
// Initialize
// ========================================

async function initializePage() {

    try {
        await loadArenaImages();

        await Promise.all(
            [...rightImages, ...stackImages].map(img => {

                if (img.complete && img.naturalHeight > 0) {
                    return Promise.resolve();
                }

                return new Promise(resolve => {
                    img.addEventListener('load', resolve, { once: true });
                    img.addEventListener('error', resolve, { once: true });
                });

            })
        );

        setStackPosition();
        setImageOverlap();
        updateImageStack();

    } catch (error) {
        console.error('페이지 초기화 실패:', error);
    }

}


// ========================================
// Scroll & Resize Events
// ========================================

window.addEventListener('scroll', updateImageStack, {
    passive: true
});

window.addEventListener('resize', () => {
    setStackPosition();
    setImageOverlap();
    updateImageStack();
});

initializePage();


// ========================================
// Central Image Stack 진단
// ========================================

function checkStackImages() {

    console.log('===== 중앙 이미지 스택 검사 =====');

    stackImages.forEach((img, index) => {

        const filename = img.dataset.arenaFilename;

        if (img.complete && img.naturalWidth > 0) {

            console.log(
                `✓ ${index + 1}. ${filename} — 정상`,
                img.naturalWidth + ' × ' + img.naturalHeight
            );

        } else {

            console.warn(
                `✕ ${index + 1}. ${filename} — 이미지 로딩 실패`
            );

        }

    });

}

window.addEventListener('load', () => {
    setTimeout(checkStackImages, 1500);
});
