
// Global Variables
let currentPage = 1;
const totalPages = 3;
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
let lastOut = 0;

// Book Navigation Logic
function nextPage(pageNumber) {
    const sheet = document.getElementById(`sheet-${pageNumber}`);
    if (sheet) {
        sheet.classList.add('flipped');
        playPaperSound();
        currentPage = pageNumber + 1;
        updateBookPosition();
    }
}

function prevPage(pageNumber) {
    const sheet = document.getElementById(`sheet-${pageNumber}`);
    if (sheet) {
        sheet.classList.remove('flipped');
        playPaperSound();
        currentPage = pageNumber;
        updateBookPosition();
    }
}

function updateBookPosition() {
    const book = document.getElementById('book');
    const sheet1 = document.getElementById('sheet-1');
    if (sheet1.classList.contains('flipped')) {
        book.classList.add('book-open');
    } else {
        book.classList.remove('book-open');
    }
}

// Sound Effect (Pink Noise + Bandpass Filter)
function playPaperSound() {
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }

    const duration = 0.5;
    const bufferSize = audioCtx.sampleRate * duration;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + (0.02 * white)) / 1.02;
        lastOut = data[i];
        data[i] *= 3.5; 
    }

    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 400;
    filter.Q.value = 0.5;

    const gainNode = audioCtx.createGain();
    gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.8, audioCtx.currentTime + 0.1);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    noise.start();
}

// Floating Hearts Generator
function createFloatingHeart() {
    const container = document.getElementById('hearts-container');
    if (!container) return;

    const heart = document.createElement('div');
    heart.classList.add('floating-heart');
    
    const symbols = ['❤️', '💖', '💕', '💗', '💓'];
    heart.innerText = symbols[Math.floor(Math.random() * symbols.length)];
    
    const size = Math.random() * 20 + 15; 
    heart.style.fontSize = `${size}px`;
    
    const left = Math.random() * 100; 
    heart.style.left = `${left}%`;
    
    const duration = Math.random() * 5 + 5; 
    heart.style.animationDuration = `${duration}s`;
    
    const delay = Math.random() * 2;
    heart.style.animationDelay = `${delay}s`;

    container.appendChild(heart);

    setTimeout(() => {
        heart.remove();
    }, (duration + delay) * 1000);
}

// Start generating hearts
setInterval(createFloatingHeart, 800);

// Photostrip Logic
function generatePhotostrip() {
    const canvas = document.getElementById('photostrip-canvas');
    const ctx = canvas.getContext('2d');
    const photo1Input = document.getElementById('photo1');
    const photo2Input = document.getElementById('photo2');
    const photo3Input = document.getElementById('photo3');
    
    const width = 300;
    const height = 900;
    canvas.width = width;
    canvas.height = height;

    // Background
    ctx.fillStyle = '#fce7f3'; 
    ctx.fillRect(0, 0, width, height);

    const loadImage = (file) => {
        return new Promise((resolve) => {
            if (!file) {
                resolve(null);
                return;
            }
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => resolve(img);
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        });
    };

    Promise.all([
        loadImage(photo1Input.files[0]),
        loadImage(photo2Input.files[0]),
        loadImage(photo3Input.files[0])
    ]).then(images => {
        const photoHeight = 230;
        const photoWidth = 260;
        const startX = 20;
        let startY = 20;
        const gap = 20;

        images.forEach((img, index) => {
            ctx.fillStyle = 'white';
            ctx.fillRect(startX, startY, photoWidth, photoHeight);
            
            if (img) {
                const scale = Math.max(photoWidth / img.width, photoHeight / img.height);
                const x = (photoWidth / 2) - (img.width / 2) * scale;
                const y = (photoHeight / 2) - (img.height / 2) * scale;
                
                ctx.save();
                ctx.beginPath();
                ctx.rect(startX, startY, photoWidth, photoHeight);
                ctx.clip();
                ctx.drawImage(img, startX + x, startY + y, img.width * scale, img.height * scale);
                ctx.restore();
            } else {
                ctx.fillStyle = '#e5e7eb';
                ctx.fillRect(startX, startY, photoWidth, photoHeight);
                ctx.fillStyle = '#9ca3af';
                ctx.font = '20px Arial';
                ctx.textAlign = 'center';
                ctx.fillText('No Photo', startX + photoWidth/2, startY + photoHeight/2);
            }
            startY += photoHeight + gap;
        });

        // Decorations
        ctx.fillStyle = '#db2777';
        for(let i=0; i<width; i+=20) {
            ctx.beginPath();
            ctx.arc(i, 10, 2, 0, Math.PI*2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(i, height-10, 2, 0, Math.PI*2);
            ctx.fill();
        }

        // Footer Text
        const footerCenter = startY + (height - startY) / 2 - 10;
        
        ctx.fillStyle = '#831843';
        ctx.font = 'bold 32px "Dancing Script"';
        ctx.textAlign = 'center';
        ctx.fillText('Hiyori & Yori', width/2, footerCenter - 15);
        
        ctx.font = 'bold 16px "Nunito"';
        ctx.fillStyle = '#db2777';
        ctx.fillText('Happy 1st Mensiversary', width/2, footerCenter + 15);
        
        ctx.font = '14px Arial';
        ctx.fillStyle = '#9ca3af';
        ctx.fillText(new Date().toLocaleDateString(), width/2, footerCenter + 40);

        const btn = document.getElementById('download-btn');
        btn.disabled = false;
        btn.classList.remove('opacity-50', 'cursor-not-allowed');
    });
}

function downloadPhotostrip() {
    const canvas = document.getElementById('photostrip-canvas');
    const link = document.createElement('a');
    link.download = 'Hiyori-Yori-Photostrip.png';
    link.href = canvas.toDataURL();
    link.click();
}

// Envelope Logic
function createEnvelope() {
    const wishInput = document.getElementById('wish-input').value;
    const fbId = document.getElementById('fb-id').value;
    const lineId = document.getElementById('line-id').value;

    if (!wishInput) {
        alert('Tulis pesannya dulu dong!');
        return;
    }

    // Populate hidden letter template for download
    document.getElementById('letter-content-display').innerText = `"${wishInput}"`;

    document.getElementById('letter-form').classList.add('hidden');
    document.getElementById('envelope-view').classList.remove('hidden');
    document.getElementById('envelope-view').classList.add('flex');
    
    setTimeout(() => {
        const flap = document.getElementById('envelope-flap');
        if(flap) {
            flap.style.transform = 'rotateX(180deg)';
            flap.style.zIndex = '1';
        }
    }, 500);

    if (fbId) {
        const fbLink = document.getElementById('link-fb');
        fbLink.href = `https://m.me/${fbId}`;
        fbLink.classList.remove('opacity-50', 'pointer-events-none');
    }
    
    // Default Line ID fallback logic
    const finalLineId = lineId ? lineId : 'yorckwithyou';
    const lineLink = document.getElementById('link-line');
    lineLink.href = `https://line.me/ti/p/~${finalLineId}`;
    lineLink.classList.remove('opacity-50', 'pointer-events-none');
}

function resetLetter() {
    document.getElementById('letter-form').classList.remove('hidden');
    document.getElementById('envelope-view').classList.add('hidden');
    document.getElementById('envelope-view').classList.remove('flex');
    const flap = document.getElementById('envelope-flap');
    if(flap) flap.style.transform = 'rotateX(0deg)';
}

function downloadLetterImage() {
    // Target the hidden letter template instead of the envelope visual
    const element = document.getElementById('hidden-letter-template');
    
    // Temporarily make it visible in viewport for better capture (though fixed off-screen usually works)
    // We can just capture it as is since it is rendered but off-screen.
    
    html2canvas(element, {
        scale: 2, // Better resolution
        backgroundColor: '#ffffff'
    }).then(canvas => {
        const link = document.createElement('a');
        link.download = 'Surat-Cinta-Hiyori.png';
        link.href = canvas.toDataURL('image/png');
        link.click();
    });
}

// Cover Upload
const coverUpload = document.getElementById('upload-cover');
if (coverUpload) {
    coverUpload.addEventListener('change', function(e) {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = function(e) {
                document.getElementById('cover-photo').src = e.target.result;
            }
            reader.readAsDataURL(e.target.files[0]);
        }
    });
}

// === OVERLAY & CERTIFICATE LOGIC ===

function showAboutOverlay() {
    const overlay = document.getElementById('about-overlay');
    overlay.classList.remove('hidden');
    
    // Re-initialize AOS for the overlay content
    if (typeof AOS !== 'undefined') {
        setTimeout(() => {
            AOS.init({
                once: true,
                duration: 800,
                easing: 'ease-out-cubic',
            });
            AOS.refresh();
        }, 100);
    }
}

function hideAboutOverlay() {
    const overlay = document.getElementById('about-overlay');
    overlay.classList.add('hidden');
}

function downloadCertificate() {
    const certificateNode = document.getElementById('certificate-content');
    const downloadBtn = document.querySelector('button[onclick="downloadCertificate()"]');
    
    const originalText = downloadBtn.innerHTML;
    downloadBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> Generating...';
    downloadBtn.disabled = true;

    if (typeof html2canvas === 'undefined') {
        alert('Library html2canvas belum dimuat. Mohon refresh halaman.');
        downloadBtn.innerHTML = originalText;
        downloadBtn.disabled = false;
        return;
    }

    // Use html2canvas with better settings for high quality output
    html2canvas(certificateNode, {
        scale: 3, // Higher scale for better resolution
        backgroundColor: '#ffffff', // Force white background
        useCORS: true,
        logging: false,
        allowTaint: true,
        onclone: (clonedDoc) => {
            // Ensure the cloned element has specific styles if needed
            const clonedNode = clonedDoc.getElementById('certificate-content');
            if(clonedNode) {
                clonedNode.style.transform = 'none'; // Reset any transform that might cause clipping
                clonedNode.style.margin = '0';
                clonedNode.style.boxShadow = 'none'; // Remove shadow for cleaner image
            }
        }
    }).then(canvas => {
        const link = document.createElement('a');
        link.download = 'Hiyori-Best-Girlfriend-Certificate.png';
        link.href = canvas.toDataURL('image/png');
        link.click();

        downloadBtn.innerHTML = originalText;
        downloadBtn.disabled = false;
    }).catch(err => {
        console.error('Error generating certificate:', err);
        alert('Gagal mendownload sertifikat. Silakan coba lagi.');
        downloadBtn.innerHTML = originalText;
        downloadBtn.disabled = false;
    });
}
