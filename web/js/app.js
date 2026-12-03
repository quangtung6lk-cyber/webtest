/**
 * APP CONTROLLER & UI HANDLERS
 * Quản lý tương tác người dùng, xử lý sự kiện, I/O File, Clipboards, Render Ma trận
 */

// Global State
const State = {
    currentAlgo: 'caesar',
    hillMatrix: [[3, 3], [2, 5]], // Default 2x2
    desData: { KEY: '', IP: '', ROUNDS: '', FP: '' },
    dhData: { PUB: '', SEC: '' },
    rsaData: { GEN: '', ENC: '', DEC: '' }
};

// ==========================================
// TOAST NOTIFICATION
// ==========================================
function showToast(message, type = 'info') {
    let container = document.getElementById('toastContainer');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toastContainer';
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let icon = 'ℹ️';
    if (type === 'success') icon = '✅';
    if (type === 'error') icon = '❌';

    toast.innerHTML = `<span>${icon}</span><span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(10px)';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}

// ==========================================
// FILE I/O & CLIPBOARD
// ==========================================
function triggerFileInput(inputId) {
    const fileElem = document.getElementById(inputId);
    if (fileElem) fileElem.click();
}

function handleFileSelect(event, targetTextareaId) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        const content = e.target.result;
        const target = document.getElementById(targetTextareaId);
        if (target) {
            target.value = content;
            showToast(`Đã tải file "${file.name}" (${file.size} bytes)`, 'success');
        }
    };
    reader.onerror = function() {
        showToast("Lỗi khi đọc file!", "error");
    };
    reader.readAsText(file, "UTF-8");
    // Reset file input
    event.target.value = '';
}

function saveToFile(content, defaultName = 'ket_qua.txt') {
    if (!content) {
        return showToast("Không có nội dung để lưu!", "error");
    }
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = defaultName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Đã tải xuống file "${defaultName}"`, 'success');
}

function copyToClipboard(text) {
    if (!text) {
        return showToast("Không có nội dung để sao chép!", "error");
    }
    navigator.clipboard.writeText(text).then(() => {
        showToast("Đã sao chép vào bộ nhớ tạm!", "success");
    }).catch(err => {
        showToast("Không thể sao chép: " + err, "error");
    });
}

function swapInputOutput(inId, outId) {
    const inEl = document.getElementById(inId);
    const outEl = document.getElementById(outId);
    if (!inEl || !outEl) return;
    const outVal = (outEl.tagName === 'TEXTAREA' || outEl.tagName === 'INPUT') ? outEl.value : outEl.innerText;
    if (!outVal.trim()) {
        return showToast("Ô kết quả đang trống, không thể đổi!", "error");
    }
    inEl.value = outVal;
    showToast("Đã đưa kết quả lên ô đầu vào!", "info");
}

// ==========================================
// TAB NAVIGATION
// ==========================================
function switchAlgorithm(algoKey) {
    State.currentAlgo = algoKey;

    // Update Sidebar active state
    document.querySelectorAll('.nav-item').forEach(item => {
        if (item.dataset.algo === algoKey) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });

    // Update Panes
    document.querySelectorAll('.tab-pane').forEach(pane => {
        if (pane.id === `pane-${algoKey}`) {
            pane.classList.add('active');
        } else {
            pane.classList.remove('active');
        }
    });

    // Set Topbar Title
    const activeItem = document.querySelector(`.nav-item[data-algo="${algoKey}"]`);
    if (activeItem) {
        const titleText = activeItem.querySelector('.algo-name').innerText;
        const badgeText = activeItem.querySelector('.algo-badge').innerText;
        document.getElementById('currentAlgoTitle').innerText = titleText;
        document.getElementById('currentAlgoBadge').innerText = badgeText;
    }

    if (algoKey === 'wheel') {
        setTimeout(() => {
            if (typeof LuckyWheel !== 'undefined') {
                LuckyWheel.drawWheel();
            }
        }, 50);
    }
}

// ==========================================
// 1. CAESAR
// ==========================================
function runCaesar(decrypt = false) {
    try {
        const text = document.getElementById('caesar_in').value;
        const k = document.getElementById('caesar_k').value;
        const res = CryptoCore.caesar.process(text, k, decrypt);
        document.getElementById('caesar_out').value = res.result;
        document.getElementById('caesar_analysis').innerText = res.analysis;
        showToast(`Caesar: Đã ${decrypt ? "giải mã" : "mã hóa"} thành công!`, 'success');
    } catch (e) {
        showToast(e.message, 'error');
    }
}

// ==========================================
// 2. VIGENÈRE
// ==========================================
function runVigenere(decrypt = false) {
    try {
        const text = document.getElementById('vigenere_in').value;
        const k = document.getElementById('vigenere_k').value;
        const res = CryptoCore.vigenere.process(text, k, decrypt);
        document.getElementById('vigenere_out').value = res.result;
        document.getElementById('vigenere_analysis').innerText = res.analysis;
        showToast(`Vigenère: Đã ${decrypt ? "giải mã" : "mã hóa"} thành công!`, 'success');
    } catch (e) {
        showToast(e.message, 'error');
    }
}

// ==========================================
// 3. AFFINE
// ==========================================
function runAffine(decrypt = false) {
    try {
        const text = document.getElementById('affine_in').value;
        const a = document.getElementById('affine_a').value;
        const b = document.getElementById('affine_b').value;
        const res = CryptoCore.affine.process(text, a, b, decrypt);
        document.getElementById('affine_out').value = res.result;
        document.getElementById('affine_analysis').innerText = res.analysis;
        showToast(`Affine: Đã ${decrypt ? "giải mã" : "mã hóa"} thành công!`, 'success');
    } catch (e) {
        showToast(e.message, 'error');
    }
}

// ==========================================
// 4. HILL CIPHER
// ==========================================
function renderHillGrid(n = 2) {
    const container = document.getElementById('hill_matrix_grid');
    if (!container) return;
    container.innerHTML = '';
    container.style.gridTemplateColumns = `repeat(${n}, 44px)`;

    const default2x2 = [[3, 3], [2, 5]];
    const default3x3 = [[6, 24, 1], [13, 16, 10], [20, 17, 15]];

    for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
            const input = document.createElement('input');
            input.type = 'number';
            input.className = 'matrix-cell';
            input.dataset.row = r;
            input.dataset.col = c;
            
            let defaultVal = 1;
            if (n === 2 && default2x2[r]) defaultVal = default2x2[r][c];
            else if (n === 3 && default3x3[r]) defaultVal = default3x3[r][c];
            
            input.value = defaultVal;
            container.appendChild(input);
        }
    }
}

function updateHillSize() {
    const n = parseInt(document.getElementById('hill_n').value, 10);
    if (isNaN(n) || n < 2 || n > 6) {
        return showToast("Cấp ma trận n phải từ 2 đến 6!", "error");
    }
    renderHillGrid(n);
    showToast(`Đã tạo lưới ma trận cấp ${n}x${n}`, 'info');
}

function getHillMatrixValues() {
    const n = parseInt(document.getElementById('hill_n').value, 10);
    const matrix = [];
    for (let r = 0; r < n; r++) {
        const row = [];
        for (let c = 0; c < n; c++) {
            const cell = document.querySelector(`.matrix-cell[data-row="${r}"][data-col="${c}"]`);
            if (!cell || cell.value === '') {
                throw new Error(`Chưa nhập giá trị tại ô [${r + 1}, ${c + 1}]!`);
            }
            row.push(parseInt(cell.value, 10));
        }
        matrix.push(row);
    }
    return matrix;
}

function runHill(decrypt = false) {
    try {
        const text = document.getElementById('hill_in').value;
        const matrix = getHillMatrixValues();
        const res = CryptoCore.hill.process(text, matrix, decrypt);
        document.getElementById('hill_out').value = res.result;
        document.getElementById('hill_analysis').innerText = res.analysis;
        showToast(`Hill: Đã ${decrypt ? "giải mã" : "mã hóa"} thành công!`, 'success');
    } catch (e) {
        showToast(e.message, 'error');
    }
}

// ==========================================
// 5. PLAYFAIR
// ==========================================
function updatePlayfairBoardDisplay(matrixStr) {
    const board = document.getElementById('playfair_board');
    if (!board) return;
    board.innerHTML = '';
    for (let c of matrixStr) {
        const cell = document.createElement('div');
        cell.className = 'playfair-cell';
        cell.innerText = c;
        board.appendChild(cell);
    }
}

function refreshPlayfairMatrix() {
    try {
        const kw = document.getElementById('playfair_k').value;
        const m = CryptoCore.playfair.getMatrix(kw);
        updatePlayfairBoardDisplay(m);
        showToast("Đã cập nhật bảng ma trận Playfair 5x5!", "info");
    } catch (e) {
        showToast(e.message, "error");
    }
}

function runPlayfair(decrypt = false) {
    try {
        const text = document.getElementById('playfair_in').value;
        const kw = document.getElementById('playfair_k').value;
        const res = CryptoCore.playfair.process(text, kw, decrypt);
        document.getElementById('playfair_out').value = res.result;
        document.getElementById('playfair_analysis').innerText = res.analysis;
        updatePlayfairBoardDisplay(res.matrix);
        showToast(`Playfair: Đã ${decrypt ? "giải mã" : "mã hóa"} thành công!`, 'success');
    } catch (e) {
        showToast(e.message, 'error');
    }
}

// ==========================================
// 6. HỆ MÃ HÀNG (Columnar Transposition)
// ==========================================
function runHang(decrypt = false) {
    try {
        const text = document.getElementById('hang_in').value;
        const k = document.getElementById('hang_k').value;
        const res = CryptoCore.hang.process(text, k, decrypt);
        document.getElementById('hang_out').value = res.result;
        document.getElementById('hang_analysis').innerText = res.analysis;
        showToast(`Hệ mã hàng: Đã ${decrypt ? "giải mã" : "mã hóa"} thành công!`, 'success');
    } catch (e) {
        showToast(e.message, 'error');
    }
}

// ==========================================
// 7. DES SINH KHÓA CON
// ==========================================
function runDesKeyGen() {
    try {
        const keyHex = document.getElementById('des_keygen_k').value;
        const res = CryptoCore.des.generateSubkeys(keyHex);
        
        let outputText = "";
        for (let s of res.keySteps) {
            outputText += `K${String(s.round).padEnd(2, ' ')}: ${s.Kn}\n`;
        }
        document.getElementById('des_keygen_out').value = outputText;
        document.getElementById('des_keygen_analysis').innerText = res.logKey;
        showToast("DES: Đã sinh thành công 16 khóa con!", "success");
    } catch (e) {
        showToast(e.message, 'error');
    }
}

// ==========================================
// 8. DES TOÀN DIỆN (16 VÒNG FEISTEL)
// ==========================================
function switchDesTab(tabName) {
    ['KEY', 'IP', 'ROUNDS', 'FP'].forEach(name => {
        const btn = document.getElementById(`btn_des_${name.toLowerCase()}`);
        if (btn) {
            if (name === tabName) btn.classList.add('active');
            else btn.classList.remove('active');
        }
    });

    const terminal = document.getElementById('des_analysis');
    if (terminal) {
        terminal.innerText = State.desData[tabName] || "Chưa có dữ liệu.\nVui lòng nhấn MÃ HÓA hoặc GIẢI MÃ trước.";
    }
}

function runDesFull(decrypt = false) {
    try {
        const text = document.getElementById('des_in').value;
        const keyHex = document.getElementById('des_k').value;
        const res = CryptoCore.des.processDES(text, keyHex, decrypt);

        document.getElementById('des_out').value = res.result;

        State.desData.KEY = res.logKey;
        State.desData.IP = res.logIP;
        State.desData.ROUNDS = res.logRounds;
        State.desData.FP = res.logFP;

        // Mặc định hiện tab ROUNDS
        switchDesTab('ROUNDS');
        showToast(`DES: Đã ${decrypt ? "giải mã" : "mã hóa"} thành công!`, 'success');
    } catch (e) {
        showToast(e.message, 'error');
    }
}

// ==========================================
// 9. RSA CƠ BẢN
// ==========================================
function switchRsaTab(tabName) {
    ['GEN', 'ENC', 'DEC'].forEach(name => {
        const btn = document.getElementById(`btn_rsa_${name.toLowerCase()}`);
        if (btn) {
            if (name === tabName) btn.classList.add('active');
            else btn.classList.remove('active');
        }
    });

    const terminal = document.getElementById('rsa_analysis');
    if (terminal) {
        terminal.innerText = State.rsaData[tabName] || "Chưa có dữ liệu.\nVui lòng thực hiện thao tác trước.";
    }
}

function runRsa(decrypt = false) {
    try {
        const text = document.getElementById('rsa_in').value;
        const p = document.getElementById('rsa_p').value;
        const q = document.getElementById('rsa_q').value;
        const e = document.getElementById('rsa_e').value;

        const res = CryptoCore.rsa.process(text, p, q, e, decrypt);
        document.getElementById('rsa_out').value = res.result;

        State.rsaData.GEN = res.logGen;
        if (decrypt) {
            State.rsaData.DEC = res.logAction;
            switchRsaTab('DEC');
        } else {
            State.rsaData.ENC = res.logAction;
            switchRsaTab('ENC');
        }
        showToast(`RSA: Đã ${decrypt ? "giải mã" : "mã hóa"} thành công!`, 'success');
    } catch (err) {
        showToast(err.message, 'error');
    }
}

function generateRandomPrimesRsa() {
    const primes = [17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97, 101, 103, 107, 109, 113, 127, 131, 137, 139, 149, 151, 157, 163, 167, 173, 179, 181, 191, 193, 197, 199, 211, 223, 227, 229, 233, 239, 241, 251, 257, 263];
    const p = primes[Math.floor(Math.random() * primes.length)];
    let q = primes[Math.floor(Math.random() * primes.length)];
    while (q === p) {
        q = primes[Math.floor(Math.random() * primes.length)];
    }

    document.getElementById('rsa_p').value = p;
    document.getElementById('rsa_q').value = q;
    showToast(`Đã chọn ngẫu nhiên: p = ${p}, q = ${q}`, 'info');
}

// ==========================================
// 10. DIFFIE-HELLMAN
// ==========================================
function switchDhTab(tabName) {
    ['PUB', 'SEC'].forEach(name => {
        const btn = document.getElementById(`btn_dh_${name.toLowerCase()}`);
        if (btn) {
            if (name === tabName) btn.classList.add('active');
            else btn.classList.remove('active');
        }
    });

    const terminal = document.getElementById('dh_analysis');
    if (terminal) {
        terminal.innerText = State.dhData[tabName] || "Chưa có dữ liệu.\nVui lòng nhấn nút TÍNH TOÁN.";
    }
}

function runDiffieHellman() {
    try {
        const q = document.getElementById('dh_q').value;
        const alpha = document.getElementById('dh_alpha').value;
        const xa = document.getElementById('dh_xa').value;
        const xb = document.getElementById('dh_xb').value;

        const res = CryptoCore.diffieHellman.process(q, alpha, xa, xb);

        document.getElementById('dh_ya').value = res.ya;
        document.getElementById('dh_yb').value = res.yb;
        document.getElementById('dh_k').value = res.k;

        State.dhData.PUB = res.logPub;
        State.dhData.SEC = res.logSec;

        switchDhTab('SEC');
        showToast(`Diffie-Hellman: Đã tính thành công khóa chung K = ${res.k}!`, 'success');
    } catch (e) {
        showToast(e.message, 'error');
    }
}

// ==========================================
// 11. RSA KÝ SỐ & XÁC THỰC
// ==========================================
function runRsaSign() {
    try {
        const text = document.getElementById('rsasig_in').value;
        const p = document.getElementById('rsasig_p').value;
        const q = document.getElementById('rsasig_q').value;
        const e = document.getElementById('rsasig_e').value;

        const res = CryptoCore.rsaSignature.sign(text, p, q, e);
        document.getElementById('rsasig_out').value = res.signature;
        document.getElementById('rsasig_analysis').innerText = res.analysis;

        // Tự động điền sang ô xác thực cho tiện thử nghiệm
        document.getElementById('rsasig_verify_msg').value = text;
        document.getElementById('rsasig_verify_sig').value = res.signature;
        document.getElementById('rsasig_verify_e').value = res.e;
        document.getElementById('rsasig_verify_n').value = res.n;

        showToast("Đã tạo chữ ký số RSA thành công!", "success");
    } catch (err) {
        showToast(err.message, 'error');
    }
}

function runRsaVerify() {
    try {
        const origText = document.getElementById('rsasig_verify_msg').value;
        const sig = document.getElementById('rsasig_verify_sig').value;
        const e = document.getElementById('rsasig_verify_e').value;
        const n = document.getElementById('rsasig_verify_n').value;

        const res = CryptoCore.rsaSignature.verify(origText, sig, e, n);
        document.getElementById('rsasig_analysis').innerText = res.analysis;

        const banner = document.getElementById('rsasig_status_banner');
        banner.style.display = 'flex';
        if (res.isValid) {
            banner.className = 'status-banner valid';
            banner.innerHTML = '<span>🛡️</span><span>CHỮ KÝ HỢP LỆ — Văn bản toàn vẹn và đúng nguồn gốc!</span>';
            showToast("Xác thực: Chữ ký hợp lệ!", "success");
        } else {
            banner.className = 'status-banner invalid';
            banner.innerHTML = '<span>⚠️</span><span>CẢNH BÁO: CHỮ KÝ SAI LỆCH HOẶC ĐÃ BỊ SỬA ĐỔI NỘI DUNG!</span>';
            showToast("Cảnh báo: Chữ ký không hợp lệ!", "error");
        }
    } catch (err) {
        showToast(err.message, 'error');
    }
}

// ==========================================
// BACKGROUND ANIMATION ENGINE (CRYPTO PARTICLES & MESH)
// ==========================================
const BackgroundAnimation = {
    canvas: null,
    ctx: null,
    particles: [],
    symbols: ['0', '1', '⊕', '⨂', 'mod', 'π', 'λ', 'Ki', 'RSA', 'DES', 'e', 'd', 'p', 'q', 'C', 'P', 'K'],
    particleCount: 55,
    mouse: { x: null, y: null, radius: 140 },
    animationFrameId: null,
    isRunning: true,

    init() {
        this.canvas = document.getElementById('cryptoCanvas');
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');
        this.resize();

        window.addEventListener('resize', () => this.resize());
        window.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
        });
        window.addEventListener('mouseout', () => {
            this.mouse.x = null;
            this.mouse.y = null;
        });

        this.createParticles();
        this.animate();
    },

    resize() {
        if (!this.canvas) return;
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.particleCount = Math.floor((this.canvas.width * this.canvas.height) / 22000);
        if (this.particleCount < 30) this.particleCount = 30;
        if (this.particleCount > 85) this.particleCount = 85;
        this.createParticles();
    },

    createParticles() {
        this.particles = [];
        for (let i = 0; i < this.particleCount; i++) {
            const isSymbol = Math.random() > 0.45;
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 0.7,
                vy: (Math.random() - 0.5) * 0.7,
                size: isSymbol ? Math.floor(Math.random() * 5 + 11) : (Math.random() * 2.5 + 1.5),
                isSymbol: isSymbol,
                text: this.symbols[Math.floor(Math.random() * this.symbols.length)],
                opacity: Math.random() * 0.35 + 0.15,
                angle: Math.random() * Math.PI * 2,
                spinSpeed: (Math.random() - 0.5) * 0.015
            });
        }
    },

    animate() {
        if (!this.isRunning) return;
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // 1. Vẽ các đường nối mạng lưới (Constellation Lines)
        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const dx = this.particles[i].x - this.particles[j].x;
                const dy = this.particles[i].y - this.particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < 115) {
                    const lineOpacity = (1 - dist / 115) * 0.22;
                    this.ctx.beginPath();
                    this.ctx.strokeStyle = `rgba(14, 165, 233, ${lineOpacity})`;
                    this.ctx.lineWidth = 1;
                    this.ctx.moveTo(this.particles[i].x, this.particles[i].y);
                    this.ctx.lineTo(this.particles[j].x, this.particles[j].y);
                    this.ctx.stroke();
                }
            }
        }

        // 2. Vẽ & cập nhật hạt và ký hiệu mật mã
        for (let p of this.particles) {
            // Tương tác chuột
            if (this.mouse.x !== null && this.mouse.y !== null) {
                const mdx = this.mouse.x - p.x;
                const mdy = this.mouse.y - p.y;
                const mDist = Math.sqrt(mdx * mdx + mdy * mdy);

                if (mDist < this.mouse.radius) {
                    // Kẻ đường nối tới chuột
                    const mouseLineOpacity = (1 - mDist / this.mouse.radius) * 0.45;
                    this.ctx.beginPath();
                    this.ctx.strokeStyle = `rgba(2, 132, 199, ${mouseLineOpacity})`;
                    this.ctx.lineWidth = 1.3;
                    this.ctx.moveTo(p.x, p.y);
                    this.ctx.lineTo(this.mouse.x, this.mouse.y);
                    this.ctx.stroke();

                    // Đẩy nhẹ hạt
                    const force = (this.mouse.radius - mDist) / this.mouse.radius;
                    p.x -= (mdx / mDist) * force * 1.5;
                    p.y -= (mdy / mDist) * force * 1.5;
                }
            }

            // Di chuyển
            p.x += p.vx;
            p.y += p.vy;
            p.angle += p.spinSpeed;

            // Nảy tường biên
            if (p.x < 0) p.x = this.canvas.width;
            if (p.x > this.canvas.width) p.x = 0;
            if (p.y < 0) p.y = this.canvas.height;
            if (p.y > this.canvas.height) p.y = 0;

            // Render
            if (p.isSymbol) {
                this.ctx.save();
                this.ctx.translate(p.x, p.y);
                this.ctx.rotate(p.angle);
                this.ctx.font = `600 ${p.size}px 'JetBrains Mono', monospace`;
                this.ctx.fillStyle = `rgba(3, 105, 161, ${p.opacity})`;
                this.ctx.textAlign = 'center';
                this.ctx.textBaseline = 'middle';
                this.ctx.fillText(p.text, 0, 0);
                this.ctx.restore();
            } else {
                this.ctx.beginPath();
                this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                this.ctx.fillStyle = `rgba(14, 165, 233, ${p.opacity})`;
                this.ctx.fill();
            }
        }

        this.animationFrameId = requestAnimationFrame(() => this.animate());
    },

    toggle() {
        this.isRunning = !this.isRunning;
        const btn = document.getElementById('toggleBgEffectBtn');
        const text = document.getElementById('bgEffectStatusText');
        const orbs = document.querySelectorAll('.ambient-orb, .bg-cyber-grid');

        if (this.isRunning) {
            this.animate();
            orbs.forEach(el => el.style.display = '');
            if (btn) btn.classList.remove('paused');
            if (text) text.innerText = 'Hiệu Ứng Nền: Bật';
            showToast('Đã bật hiệu ứng động nền!', 'info');
        } else {
            if (this.animationFrameId) cancelAnimationFrame(this.animationFrameId);
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            orbs.forEach(el => el.style.display = 'none');
            if (btn) btn.classList.add('paused');
            if (text) text.innerText = 'Hiệu Ứng Nền: Tắt';
            showToast('Đã tạm dừng hiệu ứng nền.', 'info');
        }
    }
};

function toggleBackgroundAnimation() {
    BackgroundAnimation.toggle();
}

// ==========================================
// VÒNG QUAY MAY MẮN (LUCKY WHEEL ENGINE)
// ==========================================
const LuckyWheel = {
    canvas: null,
    ctx: null,
    items: [
        { key: 'caesar', name: 'Caesar Cipher', icon: '🏛️', color: '#38bdf8', desc: 'Mã hóa dịch vòng theo hệ số K modulo 26.' },
        { key: 'vigenere', name: 'Vigenère Cipher', icon: '🔠', color: '#fbbf24', desc: 'Mã hóa đa bảng chữ cái Z26 bằng từ khóa lặp lại.' },
        { key: 'affine', name: 'Affine Cipher', icon: '📐', color: '#a78bfa', desc: 'Hệ mã tuyến tính C = (a*P + b) mod 26.' },
        { key: 'hill', name: 'Hill Cipher', icon: '🧮', color: '#34d399', desc: 'Mã hóa ma trận khối nxn khả nghịch modulo 26.' },
        { key: 'playfair', name: 'Playfair Cipher', icon: '🎲', color: '#f87171', desc: 'Bảng ma trận 5x5 mã hóa từng cặp ký tự hoán vị.' },
        { key: 'hang', name: 'Hệ Mã Hàng', icon: '📊', color: '#e879f9', desc: 'Mã hóa hoán vị cột theo dãy số khóa K.' },
        { key: 'des_keygen', name: 'DES Sinh Khóa', icon: '🔑', color: '#facc15', desc: 'Sinh 16 khóa con qua hoán vị PC-1, Shift và PC-2.' },
        { key: 'des_full', name: 'DES Toàn Diện', icon: '🛡️', color: '#818cf8', desc: 'Mật mã khối Feistel 16 vòng hoàn chỉnh.' },
        { key: 'rsa', name: 'RSA Cơ Bản', icon: '🗝️', color: '#2dd4bf', desc: 'Mã hóa bất đối xứng cặp số nguyên tố (p, q, e).' },
        { key: 'diffie_hellman', name: 'Diffie-Hellman', icon: '🤝', color: '#fb923c', desc: 'Giao thức thỏa thuận và trao đổi khóa phiên chung K.' },
        { key: 'rsa_sig', name: 'RSA Chữ Ký Số', icon: '✍️', color: '#4ade80', desc: 'Tạo chữ ký số và kiểm tra tính toàn vẹn thông điệp.' }
    ],
    currentAngle: 0,
    isSpinning: false,
    spinCount: 0,
    lastWinner: null,
    audioCtx: null,

    init() {
        this.canvas = document.getElementById('wheelCanvas');
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');
        this.renderRewardsList();
        this.drawWheel();
    },

    playTickSound() {
        try {
            if (!this.audioCtx) {
                const AudioContext = window.AudioContext || window.webkitAudioContext;
                this.audioCtx = new AudioContext();
            }
            if (this.audioCtx.state === 'suspended') {
                this.audioCtx.resume();
            }
            const osc = this.audioCtx.createOscillator();
            const gain = this.audioCtx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(650, this.audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(180, this.audioCtx.currentTime + 0.04);
            gain.gain.setValueAtTime(0.08, this.audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + 0.04);
            osc.connect(gain);
            gain.connect(this.audioCtx.destination);
            osc.start();
            osc.stop(this.audioCtx.currentTime + 0.04);
        } catch (e) {}
    },

    renderRewardsList() {
        const grid = document.getElementById('wheelRewardsGrid');
        if (!grid) return;
        grid.innerHTML = '';
        this.items.forEach((item, index) => {
            const div = document.createElement('div');
            div.className = 'wheel-reward-item';
            div.innerHTML = `
                <span class="color-dot" style="background: ${item.color};"></span>
                <span>${item.icon} ${item.name}</span>
            `;
            grid.appendChild(div);
        });
    },

    drawWheel() {
        if (!this.ctx || !this.canvas) return;
        const width = this.canvas.width;
        const height = this.canvas.height;
        const cx = width / 2;
        const cy = height / 2;
        const radius = cx - 10;
        const numItems = this.items.length;
        const arc = (Math.PI * 2) / numItems;

        this.ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < numItems; i++) {
            const item = this.items[i];
            const startAngle = this.currentAngle + i * arc;
            const endAngle = startAngle + arc;

            // Vẽ nan quạt
            this.ctx.beginPath();
            this.ctx.moveTo(cx, cy);
            this.ctx.arc(cx, cy, radius, startAngle, endAngle);
            this.ctx.closePath();
            this.ctx.fillStyle = item.color;
            this.ctx.fill();

            // Viền nan
            this.ctx.strokeStyle = '#ffffff';
            this.ctx.lineWidth = 2.5;
            this.ctx.stroke();

            // Vẽ icon và tên thuật toán
            this.ctx.save();
            this.ctx.translate(cx, cy);
            this.ctx.rotate(startAngle + arc / 2);
            this.ctx.textAlign = 'right';
            this.ctx.fillStyle = '#0f172a';
            this.ctx.font = 'bold 13.5px "Plus Jakarta Sans", sans-serif';

            // Đổ bóng chữ
            this.ctx.shadowColor = 'rgba(255, 255, 255, 0.8)';
            this.ctx.shadowBlur = 4;

            const textDist = radius - 26;
            this.ctx.fillText(`${item.icon} ${item.name}`, textDist, 5);
            this.ctx.restore();
        }

        // Vẽ vòng tròn trung tâm trang trí
        this.ctx.beginPath();
        this.ctx.arc(cx, cy, 48, 0, Math.PI * 2);
        this.ctx.fillStyle = '#ffffff';
        this.ctx.shadowColor = 'rgba(0, 0, 0, 0.15)';
        this.ctx.shadowBlur = 10;
        this.ctx.fill();
        this.ctx.lineWidth = 4;
        this.ctx.strokeStyle = '#fbbf24';
        this.ctx.stroke();
    },

    pickWeightedWinnerIndex() {
        // Nhóm 4 thuật toán chiếm 90% tỉ lệ quay trúng (mỗi thuật toán 22.5%)
        const highPriorityKeys = ['caesar', 'hang', 'affine', 'vigenere'];
        const isHighPriority = Math.random() < 0.90; // 90% xác suất

        if (isHighPriority) {
            const chosenKey = highPriorityKeys[Math.floor(Math.random() * highPriorityKeys.length)];
            return this.items.findIndex(item => item.key === chosenKey);
        } else {
            // 10% còn lại chia đều cho 7 thuật toán khác (mỗi thuật toán ~1.43%)
            const remainingItems = this.items.filter(item => !highPriorityKeys.includes(item.key));
            const chosenKey = remainingItems[Math.floor(Math.random() * remainingItems.length)].key;
            return this.items.findIndex(item => item.key === chosenKey);
        }
    },

    spin() {
        if (this.isSpinning) return;
        this.isSpinning = true;
        this.spinCount++;

        const countText = document.getElementById('spinCountText');
        if (countText) countText.innerText = `Lượt quay: ${this.spinCount}`;

        // 1. Chọn trước thuật toán theo tỉ lệ trọng số (90% trúng 4 thuật toán yêu cầu)
        const targetIndex = this.pickWeightedWinnerIndex();
        const numItems = this.items.length;
        const arc = (Math.PI * 2) / numItems;
        const pointerAngle = (3 * Math.PI) / 2; // Đỉnh trên cùng (270 độ)

        // 2. Tính góc dừng chính xác an toàn ở khoảng giữa nan quạt (35% đến 65%)
        const sliceOffset = arc * (0.35 + Math.random() * 0.30);
        let targetFinalAngle = (pointerAngle - targetIndex * arc - sliceOffset) % (Math.PI * 2);
        if (targetFinalAngle < 0) targetFinalAngle += Math.PI * 2;

        const currentNormalized = (this.currentAngle % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        let deltaAngle = (targetFinalAngle - currentNormalized + Math.PI * 2) % (Math.PI * 2);

        // 3. Thêm từ 6 đến 8 vòng quay nguyên để bánh xe quay tít rồi giảm tốc dần
        const extraFullRounds = 6 + Math.floor(Math.random() * 3);
        const totalRotation = deltaAngle + extraFullRounds * Math.PI * 2;

        const spinDuration = 4800; // 4.8 giây
        const startTimestamp = performance.now();
        const startAngle = this.currentAngle;
        let lastTickAngle = startAngle;

        const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);

        const animateSpin = (now) => {
            const elapsed = now - startTimestamp;
            const progress = Math.min(elapsed / spinDuration, 1);
            const easedProgress = easeOutQuart(progress);

            this.currentAngle = startAngle + totalRotation * easedProgress;
            this.drawWheel();

            // Âm thanh tick khi lướt qua các nan
            if (Math.abs(this.currentAngle - lastTickAngle) >= arc) {
                this.playTickSound();
                lastTickAngle = this.currentAngle;
            }

            if (progress < 1) {
                requestAnimationFrame(animateSpin);
            } else {
                this.isSpinning = false;
                this.onSpinComplete(targetIndex);
            }
        };

        requestAnimationFrame(animateSpin);
    },

    onSpinComplete(targetIndex) {
        const winner = this.items[targetIndex];
        this.lastWinner = winner;

        // Cập nhật lịch sử quay
        this.addToHistory(winner);

        // Kích hoạt pháo hoa giấy & hiển thị Modal chúc mừng
        ConfettiCelebration.start();
        showCelebrationModal(winner);
    },

    addToHistory(winner) {
        const list = document.getElementById('wheelHistoryList');
        if (!list) return;

        // Xóa thông báo trống
        if (list.innerText.includes('Chưa có lượt quay nào')) {
            list.innerHTML = '';
        }

        const now = new Date();
        const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;

        const itemDiv = document.createElement('div');
        itemDiv.style.cssText = `
            display: flex; align-items: center; justify-content: space-between;
            padding: 8px 12px; background: #ffffff; border: 1px solid #e0f2fe;
            border-radius: 8px; font-size: 13px; font-weight: 600;
        `;
        itemDiv.innerHTML = `
            <span>🎯 Lượt ${this.spinCount}: <strong style="color: #0369a1;">${winner.icon} ${winner.name}</strong></span>
            <span style="font-size: 11px; color: var(--text-light);">${timeStr}</span>
        `;
        list.insertBefore(itemDiv, list.firstChild);
    }
};

function spinLuckyWheel() {
    LuckyWheel.spin();
}

// ==========================================
// CONFETTI CELEBRATION ENGINE
// ==========================================
const ConfettiCelebration = {
    canvas: null,
    ctx: null,
    particles: [],
    isActive: false,
    animId: null,

    init() {
        this.canvas = document.getElementById('confettiCanvas');
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');
        this.resize();
        window.addEventListener('resize', () => this.resize());
    },

    resize() {
        if (!this.canvas) return;
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    },

    start() {
        this.init();
        if (!this.canvas) return;
        this.particles = [];
        this.isActive = true;

        const colors = ['#f43f5e', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4', '#ec4899', '#eab308'];

        // Tạo 120 hạt pháo hoa giấy tung tóe
        for (let i = 0; i < 120; i++) {
            this.particles.push({
                x: this.canvas.width / 2 + (Math.random() - 0.5) * 300,
                y: this.canvas.height / 2 - 50,
                vx: (Math.random() - 0.5) * 16,
                vy: (Math.random() - 0.8) * 18,
                size: Math.random() * 8 + 6,
                color: colors[Math.floor(Math.random() * colors.length)],
                rotation: Math.random() * 360,
                rotSpeed: (Math.random() - 0.5) * 12,
                opacity: 1,
                gravity: 0.35,
                shape: Math.random() > 0.5 ? 'rect' : 'circle'
            });
        }

        if (this.animId) cancelAnimationFrame(this.animId);
        this.animate();

        // Tự động kết thúc sau 4.5 giây
        setTimeout(() => {
            this.stop();
        }, 4500);
    },

    animate() {
        if (!this.isActive || !this.ctx) return;
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        for (let p of this.particles) {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += p.gravity;
            p.rotation += p.rotSpeed;
            p.opacity -= 0.003;

            if (p.opacity <= 0) continue;

            this.ctx.save();
            this.ctx.translate(p.x, p.y);
            this.ctx.rotate((p.rotation * Math.PI) / 180);
            this.ctx.fillStyle = p.color;
            this.ctx.globalAlpha = Math.max(p.opacity, 0);

            if (p.shape === 'rect') {
                this.ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
            } else {
                this.ctx.beginPath();
                this.ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
                this.ctx.fill();
            }
            this.ctx.restore();
        }

        this.animId = requestAnimationFrame(() => this.animate());
    },

    stop() {
        this.isActive = false;
        if (this.ctx && this.canvas) {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
        if (this.animId) cancelAnimationFrame(this.animId);
    }
};

// ==========================================
// CELEBRATION MODAL CONTROLLER
// ==========================================
function showCelebrationModal(winner) {
    const overlay = document.getElementById('celebrationOverlay');
    const iconEl = document.getElementById('celebrationIcon');
    const nameEl = document.getElementById('celebrationWinnerName');
    const descEl = document.getElementById('celebrationWinnerDesc');

    if (iconEl) iconEl.innerText = winner.icon;
    if (nameEl) nameEl.innerText = winner.name;
    if (descEl) descEl.innerText = winner.desc;

    if (overlay) overlay.classList.add('show');
    showToast(`🎉 Chúc mừng! Bạn quay trúng ô: ${winner.name}`, 'success');
}

function closeCelebrationModal() {
    const overlay = document.getElementById('celebrationOverlay');
    if (overlay) overlay.classList.remove('show');
    ConfettiCelebration.stop();
}

function goToWinnerAlgorithm() {
    closeCelebrationModal();
    if (LuckyWheel.lastWinner && LuckyWheel.lastWinner.key) {
        switchAlgorithm(LuckyWheel.lastWinner.key);
        showToast(`Đã chuyển tới thuật toán: ${LuckyWheel.lastWinner.name}`, 'info');
    }
}

// ==========================================
// 13. UNIVERSAL DECODER CONTROLLER
// ==========================================

// Từ điển từ vựng tiếng Việt không dấu & tiếng Anh phổ biến phục vụ đánh giá ngữ nghĩa
const DECODER_DICTIONARY = new Set([
    // Tiếng Việt không dấu phổ biến
    "chao", "toi", "la", "ban", "anh", "em", "nguoi", "trong", "khong", "duoc",
    "chung", "nhung", "chuc", "thanh", "cong", "viet", "nam", "hoc", "sinh",
    "truong", "khoa", "thong", "tin", "an", "toan", "mat", "ma", "giai", "cua",
    "cho", "va", "co", "tai", "ngay", "nay", "day", "khi", "neu", "thi", "de",
    "voi", "boi", "theo", "cac", "den", "ra", "vao", "tren", "duoi", "mot", "hai",
    "ba", "bon", "nam", "sau", "bay", "tam", "chin", "muoi", "ha", "noi", "sai",
    "gon", "lap", "trinh", "he", "thong", "du", "lieu", "may", "tinh", "mang",
    "cong", "nghe", "bai", "tap", "kiem", "tra", "thi", "sinh", "vien", "giao",
    "vien", "dai", "hoc", "thu", "do", "dat", "nuoc", "que", "huong", "gia",
    "dinh", "ban", "be", "cong", "ty", "du", "an", "ke", "hoach", "thuc", "hien",
    "thoi", "gian", "dia", "diem", "yeu", "thuong", "hanh", "phuc", "vui", "ve",
    "khoe", "manh", "binh", "an", "may", "man", "phat", "trien", "quoc", "gia",
    "dan", "toc", "lich", "su", "van", "hoa", "chinh", "tri", "kinh", "te", "xa",
    "hoi", "the", "gioi", "tu", "do", "doc", "lap", "hoa", "binh", "mat", "khau",
    "bi", "mat", "thuat", "toan", "ma", "hoa", "chu", "ky", "dien", "tu", "xac",
    "thuc", "toan", "ven", "khoi", "dong", "ket", "noi", "may", "chu", "client",
    "server", "web", "app", "trang", "chu", "tai", "khoan", "dang", "nhap",
    "chinh", "xac", "hoan", "toan", "rat", "nhieu", "it", "tot", "dep", "hay",
    "xau", "dung", "sai", "chuan", "nhan", "gui", "tin", "nhan", "thu", "chia",
    "se", "tim", "kiem", "xem", "doc", "viet", "nghe", "noi", "hieu", "biet",
    "nho", "quen", "dong", "y", "tu", "choi", "bat", "dau", "ket", "thuc",
    "tiep", "tuc", "tro", "giup", "thu", "nghiem", "dich", "vong",
    // Tiếng Anh phổ biến
    "the", "be", "to", "of", "and", "a", "in", "that", "have", "i", "it", "for",
    "not", "on", "with", "he", "as", "you", "do", "at", "this", "but", "his", "by",
    "from", "they", "we", "say", "her", "she", "or", "an", "will", "my", "one",
    "all", "would", "there", "their", "what", "so", "up", "out", "if", "about",
    "who", "get", "which", "go", "me", "when", "make", "can", "like", "time", "no",
    "just", "him", "know", "take", "people", "into", "year", "your", "good", "some",
    "could", "them", "see", "other", "than", "then", "now", "look", "only", "come",
    "its", "over", "think", "also", "back", "after", "use", "two", "how", "our",
    "work", "first", "well", "way", "even", "new", "want", "because", "any", "these",
    "give", "day", "most", "us", "hello", "world", "security", "cipher", "crypto",
    "attack", "secret", "system", "information", "network", "computer", "password",
    "algorithm", "message", "key", "encryption", "decryption", "code", "data", "test",
    "success", "valid", "public", "private", "signature", "verify"
]);

// Hàm tính điểm đánh giá văn bản có nghĩa (Meaningful Text Scoring)
function scoreMeaningfulText(text) {
    if (!text || typeof text !== 'string') return 0;
    const len = text.length;
    if (len === 0) return 0;

    // 1. Kiểm tra tỷ lệ ký tự in được (printable ASCII + Unicode)
    let printable = 0;
    for (let i = 0; i < len; i++) {
        const code = text.charCodeAt(i);
        if ((code >= 32 && code <= 126) || code === 10 || code === 13 || code > 127) {
            printable++;
        }
    }
    const printRatio = printable / len;
    if (printRatio < 0.8) return 0; // Trừ khử dữ liệu rác không đọc được

    const lower = text.toLowerCase();
    const words = lower.match(/[a-z]+/g) || [];
    if (words.length === 0) return 0;

    // 2. Đếm số từ khớp trong từ điển
    let dictMatches = 0;
    let matchedLetters = 0;
    for (const w of words) {
        if (DECODER_DICTIONARY.has(w)) {
            dictMatches++;
            matchedLetters += w.length;
        }
    }

    // 3. Nếu chuỗi dính liền không dấu cách (vd: CHAOVIETNAM), quét từ con
    let subMatches = 0;
    if (words.length <= 2 && lower.length >= 4) {
        for (const dw of DECODER_DICTIONARY) {
            if (dw.length >= 3 && lower.includes(dw)) {
                subMatches++;
                matchedLetters += dw.length;
            }
        }
    }

    // 4. Đánh giá tỷ lệ nguyên âm (A, E, I, O, U, Y)
    const vowels = lower.match(/[aeiouy]/g) || [];
    const letters = lower.match(/[a-z]/g) || [];
    let vowelFactor = 1.0;
    if (letters.length > 0) {
        const vRatio = vowels.length / letters.length;
        if (vRatio >= 0.22 && vRatio <= 0.65) {
            vowelFactor = 1.25;
        } else if (vRatio < 0.12 || vRatio > 0.80) {
            vowelFactor = 0.25;
        }
    }

    // 5. Tần số các chữ cái phổ biến (E, T, A, O, I, N, S, H, R, D, L, C, U, M)
    const commonLetters = lower.match(/[etaoinsrdlcum]/g) || [];
    const commonRatio = letters.length > 0 ? (commonLetters.length / letters.length) : 0;

    let score = (dictMatches * 35) + (subMatches * 20) + (matchedLetters * 2.5) + (commonRatio * 15);
    score *= vowelFactor;
    score *= printRatio;

    return Math.max(0, score);
}

// Chuyển đổi giữa chế độ Tự Động và Thủ Công
function switchDecoderMode(mode) {
    const btnAuto = document.getElementById('decModeBtnAuto');
    const btnManual = document.getElementById('decModeBtnManual');
    const autoCont = document.getElementById('decoder_auto_container');
    const manualCont = document.getElementById('decoder_manual_container');

    if (mode === 'auto') {
        if (btnAuto) btnAuto.classList.add('active');
        if (btnManual) btnManual.classList.remove('active');
        if (autoCont) autoCont.style.display = 'block';
        if (manualCont) manualCont.style.display = 'none';
    } else {
        if (btnManual) btnManual.classList.add('active');
        if (btnAuto) btnAuto.classList.remove('active');
        if (manualCont) manualCont.style.display = 'block';
        if (autoCont) autoCont.style.display = 'none';
    }
}

// Xóa dữ liệu chế độ tự động
function clearAutoDecoder() {
    const inEl = document.getElementById('auto_decoder_input');
    const outEl = document.getElementById('auto_decoder_output');
    const banner = document.getElementById('auto_detect_banner');
    const term = document.getElementById('auto_decoder_analysis');

    if (inEl) inEl.value = '';
    if (outEl) outEl.value = '';
    if (banner) banner.style.display = 'none';
    if (term) term.innerText = 'Nhập bản mã vào ô trên và nhấn "TỰ ĐỘNG PHÂN TÍCH & GIẢI MÃ" để hệ thống tự động thử nghiệm và trình bày các bước giải...';
    showToast('Đã xóa dữ liệu giải mã tự động!', 'info');
}

// Sao chép kết quả tự động
function copyAutoDecoderResult() {
    const out = document.getElementById('auto_decoder_output').value;
    if (!out) {
        return showToast('Chưa có kết quả để sao chép!', 'error');
    }
    copyToClipboard(out);
}

// Thử mẫu ngẫu nhiên
function insertDecoderSample() {
    const samples = [
        { name: "Caesar (K=3)", cipher: "Khoor Zruog, gdqj thu nghiem he thong ma hoa" },
        { name: "Caesar Tiếng Việt (K=3)", cipher: "Pd krd glfk frqj yrl khoor ylhwqdp" },
        { name: "Affine (a=5, b=8)", cipher: "Zeccf Nficw, qwkx ov nkv xli cku" },
        { name: "Hệ Mã Hàng", cipher: "HO LL EV NO" },
        { name: "Vigenère (Khóa 'KEY')", cipher: "Rijvs Uyvjn, kxry dlc lseq dsmv" }
    ];
    const item = samples[Math.floor(Math.random() * samples.length)];
    const inEl = document.getElementById('auto_decoder_input');
    if (inEl) {
        inEl.value = item.cipher;
        showToast(`Đã nạp mẫu thử: ${item.name}`, 'info');
    }
}

// Hàm sinh hoán vị phụ trợ cho Hệ Mã Hàng
function generatePermutations(arr) {
    if (arr.length <= 1) return [arr];
    const result = [];
    for (let i = 0; i < arr.length; i++) {
        const current = arr[i];
        const remaining = arr.slice(0, i).concat(arr.slice(i + 1));
        const remPerms = generatePermutations(remaining);
        for (const p of remPerms) {
            result.push([current].concat(p));
        }
    }
    return result;
}

// ========================================================
// HỆ THỐNG GIẢI MÃ & TỰ ĐỘNG NHẬN DIỆN MẬT MÃ (AUTO CRACK)
// ========================================================
function runAutoDecoder() {
    try {
        const rawInput = document.getElementById('auto_decoder_input').value.trim();
        if (!rawInput) {
            throw new Error("Vui lòng nhập hoặc dán đoạn mã cần giải mã vào ô đầu vào!");
        }

        const outEl = document.getElementById('auto_decoder_output');
        const banner = document.getElementById('auto_detect_banner');
        const titleEl = document.getElementById('auto_detected_title');
        const descEl = document.getElementById('auto_detected_desc');
        const termEl = document.getElementById('auto_decoder_analysis');

        termEl.innerText = "⏳ Đang quét và thử nghiệm trên tất cả các thuật toán mã hóa...";

        const candidates = [];

        // --------------------------------------------------------
        // 1. KIỂM TRA ĐỊNH DẠNG ĐẶC THÙ: SỐ NGUYÊN (RSA / RSA CHỮ KÝ)
        // --------------------------------------------------------
        const isNumericSequence = /^\[?\s*([0-9]+[\s,]+)+[0-9]+\s*\]?$/.test(rawInput);
        if (isNumericSequence) {
            try {
                const normNumbers = rawInput.replace(/,/g, ' ').replace(/[\[\]]/g, '').trim();
                // Thử giải mã RSA với bộ khóa mẫu (p=61, q=53, e=17)
                const rsaRes = CryptoCore.rsa.process(normNumbers, 61, 53, 17, true);
                if (rsaRes && rsaRes.result) {
                    const score = scoreMeaningfulText(rsaRes.result);
                    candidates.push({
                        algo: "RSA Cipher (Khóa công khai)",
                        key: "p = 61, q = 53, e = 17, d = 2753",
                        text: rsaRes.result,
                        score: score + 40,
                        methodLog: rsaRes.analysis,
                        formula: "M = C^d mod n với d = 2753, n = 3233"
                    });
                }
            } catch (e) {}

            try {
                // Thử khôi phục từ Chữ ký số RSA (S^e mod n)
                const tokens = rawInput.replace(/,/g, ' ').replace(/[\[\]]/g, '').trim().split(/\s+/);
                const pVal = 61n, qVal = 53n, eVal = 17n, nVal = pVal * qVal;
                const recChars = [];
                for (const t of tokens) {
                    const s = BigInt(t);
                    const m = CryptoCore.rsaSignature.modPow(s, eVal, nVal);
                    recChars.push(String.fromCharCode(Number(m)));
                }
                const sigText = recChars.join('');
                const sigScore = scoreMeaningfulText(sigText);
                candidates.push({
                    algo: "RSA Signature (Xác thực Chữ ký số)",
                    key: "Khóa công khai: e = 17, n = 3233",
                    text: sigText,
                    score: sigScore + 35,
                    methodLog: `Khôi phục thông điệp qua công thức chữ ký: M' = S^e mod n\nModulus n = ${nVal}, e = ${eVal}`,
                    formula: "M' = S^e mod n"
                });
            } catch (e) {}
        }

        // --------------------------------------------------------
        // 2. KIỂM TRA ĐỊNH DẠNG KHỐI HEX (DES CIPHER)
        // --------------------------------------------------------
        const cleanHex = rawInput.replace(/\s+/g, '').toUpperCase();
        if (/^[0-9A-F]+$/.test(cleanHex) && cleanHex.length % 16 === 0) {
            const commonDesKeys = [
                "133457799BBCDFF1",
                "0123456789ABCDEF",
                "AABBCCDDEEFF0011",
                "0E329232EA6D0D73"
            ];
            for (const dKey of commonDesKeys) {
                try {
                    const desRes = CryptoCore.des.processDES(cleanHex, dKey, true);
                    if (desRes && desRes.result) {
                        const score = scoreMeaningfulText(desRes.result);
                        candidates.push({
                            algo: "DES Block Cipher",
                            key: `Khóa 64-bit Hex: ${dKey}`,
                            text: desRes.result,
                            score: score + 25,
                            methodLog: desRes.analysis,
                            formula: "16 vòng mạng Feistel DES với dãy khóa con nghịch đảo K16 -> K1"
                        });
                    }
                } catch (e) {}
            }
        }

        // --------------------------------------------------------
        // 3. THỬ NGHIỆM: CAESAR CIPHER (VÉT CẠN TOÀN BỘ 26 KHÓA K)
        // --------------------------------------------------------
        for (let k = 1; k < 26; k++) {
            try {
                const cRes = CryptoCore.caesar.process(rawInput, k, true);
                const score = scoreMeaningfulText(cRes.result);
                candidates.push({
                    algo: "Caesar Cipher (Mã dịch vòng)",
                    key: `Độ dời K = ${k}`,
                    text: cRes.result,
                    score: score,
                    methodLog: `Áp dụng dịch lùi K = ${k} vị trí trên bảng chữ cái Latinh:\nCông thức: P = (C - ${k} + 26) mod 26`,
                    formula: `P = (C - ${k}) mod 26`
                });
            } catch (e) {}
        }

        // --------------------------------------------------------
        // 4. THỬ NGHIỆM: AFFINE CIPHER (312 CẶP KHÓA (a, b))
        // --------------------------------------------------------
        const coprimes = [3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25]; // bỏ qua a=1 vì đã tính ở Caesar
        for (const a of coprimes) {
            for (let b = 0; b < 26; b++) {
                try {
                    const aRes = CryptoCore.affine.process(rawInput, a, b, true);
                    const score = scoreMeaningfulText(aRes.result);
                    if (score > 10) { // Chỉ giữ những kết quả có tiềm năng
                        const aInv = CryptoCore.affine.modInverse(a, 26);
                        candidates.push({
                            algo: "Affine Cipher (Tuyến tính)",
                            key: `a = ${a}, b = ${b} (a⁻¹ = ${aInv})`,
                            text: aRes.result,
                            score: score,
                            methodLog: `Khóa mã: a = ${a}, b = ${b}\nTìm nghịch đảo a⁻¹ mod 26 = ${aInv}\nCông thức giải mã: P = ${aInv} × (C - ${b}) mod 26`,
                            formula: `P = ${aInv} × (C - ${b}) mod 26`
                        });
                    }
                } catch (e) {}
            }
        }

        // --------------------------------------------------------
        // 5. THỬ NGHIỆM: HỆ MÃ HÀNG (ROW TRANSPOSITION)
        // --------------------------------------------------------
        // Thử các hoán vị độ dài cột m = 2, 3, 4
        for (let m = 2; m <= 4; m++) {
            const baseCols = Array.from({ length: m }, (_, i) => i + 1);
            const perms = generatePermutations(baseCols);
            for (const p of perms) {
                try {
                    const hRes = CryptoCore.hang.process(rawInput, p.join(','), true);
                    const score = scoreMeaningfulText(hRes.result);
                    if (score > 15) {
                        candidates.push({
                            algo: "Hệ Mã Hàng (Row Transposition)",
                            key: `Thứ tự cột: [${p.join(', ')}]`,
                            text: hRes.result,
                            score: score,
                            methodLog: `Tái lập bảng hoán vị theo thứ tự đọc cột [${p.join(', ')}]:\n` + hRes.analysis,
                            formula: `Hoán vị cột ma trận bậc ${m}`
                        });
                    }
                } catch (e) {}
            }
        }

        // --------------------------------------------------------
        // 6. THỬ NGHIỆM: VIGENÈRE CIPHER (DANH SÁCH TỪ KHÓA PHỔ BIẾN)
        // --------------------------------------------------------
        const commonVigenereKeys = [
            "KEY", "PASS", "SECRET", "CRYPTO", "CIPHER", "MATMA", "ANTOAN",
            "VIETNAM", "HANOI", "SECURITY", "KHOA", "TEST", "HELLO", "SYSTEM",
            "ATTT", "KMA", "HUST", "BM", "CODE", "WORLD", "LOVE", "ADMIN"
        ];
        for (const kw of commonVigenereKeys) {
            try {
                const vRes = CryptoCore.vigenere.process(rawInput, kw, true);
                const score = scoreMeaningfulText(vRes.result);
                if (score > 15) {
                    candidates.push({
                        algo: "Vigenère Cipher (Đa bảng)",
                        key: `Từ khóa: "${kw}"`,
                        text: vRes.result,
                        score: score,
                        methodLog: `Giải mã đa bảng với từ khóa tuần hoàn "${kw}":\nCông thức: P[i] = (C[i] - K[i] + 26) mod 26`,
                        formula: `P[i] = (C[i] - K[i]) mod 26`
                    });
                }
            } catch (e) {}
        }

        // --------------------------------------------------------
        // 7. THỬ NGHIỆM: PLAYFAIR CIPHER (CÁC KHÓA PHỔ BIẾN)
        // --------------------------------------------------------
        const commonPlayfairKeys = ["MONARCHY", "SECRET", "CRYPTO", "KEYWORD", "VIETNAM"];
        for (const pkw of commonPlayfairKeys) {
            try {
                const pfRes = CryptoCore.playfair.process(rawInput, pkw, true);
                const score = scoreMeaningfulText(pfRes.result);
                if (score > 15) {
                    candidates.push({
                        algo: "Playfair Cipher (Bảng 5x5)",
                        key: `Khóa ma trận: "${pkw}"`,
                        text: pfRes.result,
                        score: score,
                        methodLog: `Giải mã theo cặp ký tự trên ma trận Playfair 5x5 tạo từ khóa "${pkw}":\n` + pfRes.analysis,
                        formula: "Dịch chuyển ngược trên ma trận Playfair 5x5"
                    });
                }
            } catch (e) {}
        }

        // --------------------------------------------------------
        // 8. TỔNG HỢP, XẾP HẠNG & LỰA CHỌN KẾT QUẢ TỐT NHẤT
        // --------------------------------------------------------
        if (candidates.length === 0) {
            throw new Error("Không thể nhận dạng được loại mã hóa phù hợp. Vui lòng kiểm tra lại văn bản đầu vào!");
        }

        // Sắp xếp các ứng viên theo điểm số có nghĩa từ cao xuống thấp
        candidates.sort((a, b) => b.score - a.score);
        const best = candidates[0];

        // Tính độ tin cậy ước lượng (%)
        let confidence = 95.0;
        if (best.score > 80) confidence = 99.4;
        else if (best.score > 40) confidence = 94.2;
        else if (best.score > 20) confidence = 86.5;
        else confidence = 75.0;

        // Cập nhật giao diện đầu ra
        outEl.value = best.text;

        if (banner) {
            banner.style.display = 'flex';
            if (titleEl) titleEl.innerText = `Đã phát hiện: ${best.algo} (${best.key})`;
            if (descEl) descEl.innerText = `Độ tin cậy: ${confidence}% • Nhận diện cấu trúc ngôn ngữ tự nhiên tiếng Việt / tiếng Anh khớp chính xác!`;
        }

        // Lập bảng phân tích và thuyết minh cách giải mã trong Terminal
        let terminalReport = `╔════════════════════════════════════════════════════════════════════════════════════╗\n` +
                             `║       KẾT QUẢ NHẬN DIỆN & TỰ ĐỘNG BẺ KHÓA MẬT MÃ (SMART AUTO-SOLVER)               ║\n` +
                             `╚════════════════════════════════════════════════════════════════════════════════════╝\n\n` +
                             `[1. ĐẶC ĐIỂM BẢN MÃ ĐẦU VÀO]\n` +
                             ` • Chuỗi bản mã : "${rawInput}"\n` +
                             ` • Độ dài       : ${rawInput.length} ký tự\n` +
                             ` • Thuật toán phát hiện chính xác nhất: [ ${best.algo} ]\n` +
                             ` • Tham số / Khóa tìm thấy            : [ ${best.key} ]\n` +
                             ` • Điểm đánh giá ngữ nghĩa            : ${best.score.toFixed(1)} điểm (Độ tin cậy: ${confidence}%)\n\n` +
                             `[2. BẢNG XẾP HẠNG CÁC THUẬT TOÁN ĐÃ THỬ NGHIỆM]\n` +
                             `Hệ thống đã thử quét đồng loạt các thuật toán và chấm điểm mức độ có nghĩa của văn bản:\n\n` +
                             `HẠNG | THUẬT TOÁN ĐÃ THỬ              | KHÓA / THAM SỐ         | ĐIỂM NGỮ NGHĨA | TRẠNG THÁI\n` +
                             `-----+--------------------------------+------------------------+----------------+--------------------\n`;

        const topCandidates = candidates.slice(0, 6);
        topCandidates.forEach((c, idx) => {
            const rank = (idx + 1).toString().padStart(2, ' ');
            const algoName = c.algo.padEnd(30, ' ').substring(0, 30);
            const keyInfo = c.key.padEnd(22, ' ').substring(0, 22);
            const scoreStr = c.score.toFixed(1).padStart(14, ' ');
            const status = idx === 0 ? "✓ CHÍNH XÁC NHẤT" : "Tiềm năng";
            terminalReport += ` ${rank}  | ${algoName} | ${keyInfo} | ${scoreStr} | ${status}\n`;
        });

        terminalReport += `\n[3. TRÌNH BÀY CHI TIẾT CÁCH GIẢI MÃ]\n` +
                          ` • Công thức giải mã : ${best.formula}\n` +
                          ` • Quá trình tính toán chi tiết:\n\n` +
                          (best.methodLog || "Áp dụng phép biến đổi ngược tương ứng để khôi phục lại từng ký tự.") + `\n\n` +
                          `[4. KẾT LUẬN VĂN BẢN RÕ (PLAINTEXT)]:\n` +
                          `➔ "${best.text}"\n`;

        termEl.innerText = terminalReport;
        showToast(`Tự động giải mã thành công! Phát hiện: ${best.algo}`, 'success');

    } catch (err) {
        showToast(err.message, 'error');
        const termEl = document.getElementById('auto_decoder_analysis');
        if (termEl) {
            termEl.innerText = `[LỖI TRONG QUÁ TRÌNH TỰ ĐỘNG GIẢI MÃ]:\n${err.message}\n\nHãy thử kiểm tra lại văn bản hoặc chuyển sang tab "Giải Mã Thủ Công" để nhập khóa cụ thể.`;
        }
    }
}

function onDecoderCipherChange() {
    const type = document.getElementById('decoder_cipher_type').value;
    const allPanels = document.querySelectorAll('.dec-param-panel');
    allPanels.forEach(p => p.style.display = 'none');

    const defaultHint = document.getElementById('dec-hint-default');

    if (!type) {
        if (defaultHint) defaultHint.style.display = 'block';
        return;
    }

    const targetPanel = document.getElementById(`dec-param-${type}`);
    if (targetPanel) {
        targetPanel.style.display = 'block';
    } else if (defaultHint) {
        defaultHint.style.display = 'block';
    }

    if (type === 'hill') {
        renderDecoderHillGrid();
    }
}

function renderDecoderHillGrid() {
    const nEl = document.getElementById('dec_hill_n');
    const container = document.getElementById('dec_hill_grid_wrapper');
    if (!nEl || !container) return;
    const n = parseInt(nEl.value, 10) || 2;

    container.innerHTML = '';
    const gridDiv = document.createElement('div');
    gridDiv.className = 'dec-hill-grid';
    gridDiv.style.gridTemplateColumns = `repeat(${n}, 56px)`;

    const default2x2 = [[3, 3], [2, 5]];
    const default3x3 = [[6, 24, 1], [13, 16, 10], [20, 17, 15]];

    for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
            const input = document.createElement('input');
            input.type = 'number';
            input.className = 'dec-matrix-cell';
            input.dataset.row = r;
            input.dataset.col = c;
            let val = 1;
            if (n === 2 && default2x2[r]) val = default2x2[r][c];
            else if (n === 3 && default3x3[r]) val = default3x3[r][c];
            input.value = val;
            gridDiv.appendChild(input);
        }
    }
    container.appendChild(gridDiv);
}

function getDecoderHillMatrix() {
    const nEl = document.getElementById('dec_hill_n');
    const n = parseInt(nEl.value, 10) || 2;
    const matrix = [];
    for (let r = 0; r < n; r++) {
        const row = [];
        for (let c = 0; c < n; c++) {
            const cell = document.querySelector(`.dec-matrix-cell[data-row="${r}"][data-col="${c}"]`);
            if (!cell || cell.value === '') {
                throw new Error(`Chưa nhập ô ma trận [${r + 1}, ${c + 1}]!`);
            }
            row.push(parseInt(cell.value, 10));
        }
        matrix.push(row);
    }
    return matrix;
}

function clearDecoder() {
    document.getElementById('decoder_input').value = '';
    document.getElementById('decoder_output').value = '';
    document.getElementById('decoder_analysis').innerText = 'Chọn thuật toán và nhấn "GIẢI MÃ NGAY" để xem phân tích chi tiết từng bước...';
    showToast('Đã xóa dữ liệu bảng giải mã!', 'info');
}

function copyDecoderResult() {
    const out = document.getElementById('decoder_output').value;
    if (!out) {
        return showToast('Chưa có kết quả để sao chép!', 'error');
    }
    copyToClipboard(out);
}

function runDecoder() {
    try {
        const cipherInput = document.getElementById('decoder_input').value.trim();
        const cipherType = document.getElementById('decoder_cipher_type').value;

        if (!cipherType) {
            throw new Error("Vui lòng chọn thuật toán cần giải mã ở Bước 1!");
        }
        if (!cipherInput) {
            throw new Error("Vui lòng nhập văn bản mã hóa (Ciphertext) cần giải mã!");
        }

        const outEl = document.getElementById('decoder_output');
        const termEl = document.getElementById('decoder_analysis');

        let resultText = "";
        let analysisSteps = "";

        switch (cipherType) {
            // ----------------------------------------------------
            // 1. CAESAR CIPHER
            // ----------------------------------------------------
            case 'caesar': {
                const kVal = document.getElementById('dec_caesar_k').value;
                const k = parseInt(kVal, 10);
                if (isNaN(k)) throw new Error("Khóa dịch K phải là một số nguyên hợp lệ!");
                const shift = ((k % 26) + 26) % 26;

                const res = CryptoCore.caesar.process(cipherInput, shift, true);
                resultText = res.result;

                analysisSteps = `╔════════════════════════════════════════════════════════════════════════════════════╗\n` +
                                `║             QUÁ TRÌNH GIẢI MÃ: CAESAR SHIFT CIPHER                                 ║\n` +
                                `╚════════════════════════════════════════════════════════════════════════════════════╝\n\n` +
                                `[BƯỚC 1: XÁC ĐỊNH THAM SỐ GIẢI MÃ]\n` +
                                ` • Bản mã C       : "${cipherInput}"\n` +
                                ` • Khóa dời K     : ${k} (Quy chuẩn modulo 26 = ${shift})\n` +
                                ` • Nguyên lý      : Mỗi chữ cái C được dịch lùi K vị trí trong bảng chữ cái Latinh\n` +
                                ` • Công thức giải mã: P = (C - K) mod 26 = (C + ${26 - shift}) mod 26\n\n` +
                                `[BƯỚC 2: CHI TIẾT TỪNG KÝ TỰ]\n`;

                for (let i = 0; i < cipherInput.length; i++) {
                    const ch = cipherInput[i];
                    if (/[a-zA-Z]/.test(ch)) {
                        const isUpper = (ch === ch.toUpperCase());
                        const base = isUpper ? 65 : 97;
                        const cVal = ch.charCodeAt(0) - base;
                        const pVal = (cVal - shift + 26) % 26;
                        const pChar = String.fromCharCode(base + pVal);
                        analysisSteps += `  Ký tự '${ch}' (vị trí ${cVal}) ➔ (${cVal} - ${shift} + 26) mod 26 = ${pVal} ➔ '${pChar}'\n`;
                    } else {
                        analysisSteps += `  Ký tự '${ch}' ➔ Giữ nguyên (ký tự đặc biệt / khoảng trắng)\n`;
                    }
                }

                analysisSteps += `\n[BƯỚC 3: KẾT QUẢ VĂN BẢN RÕ]\n` +
                                 ` • Plaintext (P) = "${resultText}"\n`;
                break;
            }

            // ----------------------------------------------------
            // 2. CAESAR BRUTE-FORCE (TẤT CẢ 26 KHÓA)
            // ----------------------------------------------------
            case 'caesar_brute': {
                analysisSteps = `╔════════════════════════════════════════════════════════════════════════════════════╗\n` +
                                `║      GIẢI MÃ VÉT CẠN TOÀN BỘ KHÔNG GIAN KHÓA CAESAR (BRUTE-FORCE 26 KEYS)           ║\n` +
                                `╚════════════════════════════════════════════════════════════════════════════════════╝\n\n` +
                                `Bản mã cần phá: "${cipherInput}"\n` +
                                `Tổng số khả năng: 26 khóa (K = 0 -> 25)\n\n` +
                                `STT | KHÓA K | VĂN BẢN GIẢI MÃ TƯƠNG ỨNG\n` +
                                `----+--------+------------------------------------------------------------------------\n`;

                const allResults = [];
                for (let k = 0; k < 26; k++) {
                    const res = CryptoCore.caesar.process(cipherInput, k, true);
                    const kStr = k.toString().padStart(2, ' ');
                    analysisSteps += ` ${kStr} | K = ${kStr} | ${res.result}\n`;
                    allResults.push(`[K = ${k}]: ${res.result}`);
                }

                analysisSteps += `\n>> Hãy quan sát danh sách trên và chọn dòng có ý nghĩa ngôn ngữ nhất!`;
                resultText = allResults.join('\n');
                break;
            }

            // ----------------------------------------------------
            // 3. VIGENÈRE CIPHER
            // ----------------------------------------------------
            case 'vigenere': {
                const key = document.getElementById('dec_vigenere_key').value.trim();
                if (!key) throw new Error("Vui lòng nhập từ khóa (Keyword) của Vigenère!");

                const res = CryptoCore.vigenere.process(cipherInput, key, true);
                resultText = res.result;

                analysisSteps = `╔════════════════════════════════════════════════════════════════════════════════════╗\n` +
                                `║             QUÁ TRÌNH GIẢI MÃ: VIGENÈRE POLYALPHABETIC CIPHER                      ║\n` +
                                `╚════════════════════════════════════════════════════════════════════════════════════╝\n\n` +
                                `[BƯỚC 1: XÁC ĐỊNH KHÓA & BẢN MÃ]\n` +
                                ` • Bản mã C    : "${cipherInput}"\n` +
                                ` • Từ khóa K   : "${key.toUpperCase()}" (Độ dài: ${key.length})\n` +
                                ` • Công thức giải mã: P[i] = (C[i] - K[i % |K|] + 26) mod 26\n\n` +
                                `[BƯỚC 2: BẢNG GIẢI MÃ CHI TIẾT THEO TỪNG KÝ TỰ]\n` +
                                res.analysis + `\n\n` +
                                `[BƯỚC 3: KẾT QUẢ KHÔI PHỤC]\n` +
                                ` • Plaintext (P) = "${resultText}"\n`;
                break;
            }

            // ----------------------------------------------------
            // 4. AFFINE CIPHER
            // ----------------------------------------------------
            case 'affine': {
                const a = parseInt(document.getElementById('dec_affine_a').value, 10);
                const b = parseInt(document.getElementById('dec_affine_b').value, 10);
                if (isNaN(a) || isNaN(b)) throw new Error("Vui lòng nhập đầy đủ hệ số a và b!");

                const gcd = CryptoCore.affine.gcd(a, 26);
                if (gcd !== 1) {
                    throw new Error(`Hệ số a = ${a} không hợp lệ! Yêu cầu gcd(a, 26) = 1 (gcd hiện tại = ${gcd}). Không tồn tại nghịch đảo modulo 26!`);
                }

                const aInv = CryptoCore.affine.modInverse(a, 26);
                const res = CryptoCore.affine.process(cipherInput, a, b, true);
                resultText = res.result;

                analysisSteps = `╔════════════════════════════════════════════════════════════════════════════════════╗\n` +
                                `║             QUÁ TRÌNH GIẢI MÃ: AFFINE CIPHER                                       ║\n` +
                                `╚════════════════════════════════════════════════════════════════════════════════════╝\n\n` +
                                `[BƯỚC 1: TÍNH PHẦN TỬ NGHỊCH ĐẢO]\n` +
                                ` • Khóa mã hóa: a = ${a}, b = ${b}\n` +
                                ` • Kiểm tra gcd(${a}, 26) = 1 (Thỏa mãn điều kiện khả nghịch)\n` +
                                ` • Tìm a⁻¹ mod 26 sao cho (${a} × a⁻¹) ≡ 1 (mod 26)\n` +
                                `   ➔ a⁻¹ = ${aInv} (Vì ${a} × ${aInv} = ${a * aInv} ≡ 1 mod 26)\n\n` +
                                `[BƯỚC 2: CÔNG THỨC GIẢI MÃ]\n` +
                                ` • P = a⁻¹ × (C - b) mod 26 = ${aInv} × (C - ${b}) mod 26\n\n` +
                                `[BƯỚC 3: CHI TIẾT TÍNH TOÁN]\n` +
                                res.analysis + `\n\n` +
                                `[BƯỚC 4: KẾT QUẢ HOÀN CHỈNH]\n` +
                                ` • Plaintext (P) = "${resultText}"\n`;
                break;
            }

            // ----------------------------------------------------
            // 5. HILL CIPHER
            // ----------------------------------------------------
            case 'hill': {
                const matrix = getDecoderHillMatrix();
                const res = CryptoCore.hill.process(cipherInput, matrix, true);
                resultText = res.result;

                analysisSteps = `╔════════════════════════════════════════════════════════════════════════════════════╗\n` +
                                `║             QUÁ TRÌNH GIẢI MÃ: HILL MATRIX CIPHER                                  ║\n` +
                                `╚════════════════════════════════════════════════════════════════════════════════════╝\n\n` +
                                `[BƯỚC 1: MA TRẬN KHÓA K]\n` +
                                matrix.map(row => `   [ ${row.join(', ')} ]`).join('\n') + `\n\n` +
                                `[BƯỚC 2: TÍNH ĐỊNH THỨC & MA TRẬN NGHỊCH ĐẢO K⁻¹ mod 26]\n` +
                                res.analysis + `\n\n` +
                                `[BƯỚC 3: KẾT QUẢ GIẢI MÃ]\n` +
                                ` • Plaintext (P) = "${resultText}"\n`;
                break;
            }

            // ----------------------------------------------------
            // 6. PLAYFAIR CIPHER
            // ----------------------------------------------------
            case 'playfair': {
                const keyword = document.getElementById('dec_playfair_key').value.trim();
                if (!keyword) throw new Error("Vui lòng nhập từ khóa tạo ma trận Playfair 5x5!");

                const res = CryptoCore.playfair.process(cipherInput, keyword, true);
                resultText = res.result;

                analysisSteps = `╔════════════════════════════════════════════════════════════════════════════════════╗\n` +
                                `║             QUÁ TRÌNH GIẢI MÃ: PLAYFAIR CIPHER (5x5 GRID)                          ║\n` +
                                `╚════════════════════════════════════════════════════════════════════════════════════╝\n\n` +
                                `[BƯỚC 1: XÂY DỰNG MA TRẬN PLAYFAIR 5x5 VỚI TỪ KHÓA "${keyword.toUpperCase()}"]\n` +
                                res.analysis + `\n\n` +
                                `[BƯỚC 2: KẾT QUẢ KHÔI PHỤC TỪNG CẶP CHỮ CÁI]\n` +
                                ` • Plaintext = "${resultText}"\n`;
                break;
            }

            // ----------------------------------------------------
            // 7. HỆ MÃ HÀNG (TRANSPOSITION)
            // ----------------------------------------------------
            case 'hang': {
                const keyStr = document.getElementById('dec_hang_key').value.trim();
                if (!keyStr) throw new Error("Vui lòng nhập chuỗi khóa hoán vị (ví dụ: 3,1,4,2)!");

                const res = CryptoCore.hang.process(cipherInput, keyStr, true);
                resultText = res.result;

                analysisSteps = `╔════════════════════════════════════════════════════════════════════════════════════╗\n` +
                                `║             QUÁ TRÌNH GIẢI MÃ: HỆ MÃ HÀNG (ROW TRANSPOSITION CIPHER)               ║\n` +
                                `╚════════════════════════════════════════════════════════════════════════════════════╝\n\n` +
                                res.analysis + `\n\n` +
                                `[KẾT QUẢ VĂN BẢN GỐC]:\n"${resultText}"\n`;
                break;
            }

            // ----------------------------------------------------
            // 8. DES - TOÀN DIỆN
            // ----------------------------------------------------
            case 'des': {
                const desKey = document.getElementById('dec_des_key').value.trim();
                if (!desKey) throw new Error("Vui lòng nhập khóa DES 16 ký tự Hex (64-bit)!");
                if (!/^[0-9A-Fa-f]{16}$/.test(desKey)) {
                    throw new Error("Khóa DES phải gồm chính xác 16 ký tự Hex (ví dụ: 133457799BBCDFF1)!");
                }

                const cleanHex = cipherInput.replace(/\s+/g, '').toUpperCase();
                if (!/^[0-9A-Fa-f]+$/.test(cleanHex) || cleanHex.length % 16 !== 0) {
                    throw new Error("Bản mã DES phải là chuỗi Hex có độ dài chia hết cho 16 (mỗi khối 64-bit)!");
                }

                const res = CryptoCore.des.processDES(cleanHex, desKey, true);
                resultText = res.result;

                analysisSteps = `╔════════════════════════════════════════════════════════════════════════════════════╗\n` +
                                `║             QUÁ TRÌNH GIẢI MÃ: DES (DATA ENCRYPTION STANDARD)                      ║\n` +
                                `╚════════════════════════════════════════════════════════════════════════════════════╝\n\n` +
                                `[BƯỚC 1: XÁC THỰC ĐẦU VÀO & KHÓA]\n` +
                                ` • Khóa 64-bit Hex : ${desKey.toUpperCase()}\n` +
                                ` • Bản mã Hex      : ${cleanHex}\n` +
                                ` • Số khối 64-bit  : ${cleanHex.length / 16} khối\n` +
                                ` • Nguyên lý DES   : Áp dụng mạng Feistel 16 vòng với các khóa con đảo ngược K16 ➔ K1\n\n` +
                                `[BƯỚC 2: DIỄN BIẾN GIẢI MÃ TỪNG KHỐI]\n` +
                                res.analysis + `\n\n` +
                                `[BƯỚC 3: KẾT QUẢ VĂN BẢN RÕ SAU KHI GỠ PKCS#7 PADDING]\n` +
                                ` • Plaintext (UTF-8): "${resultText}"\n`;
                break;
            }

            // ----------------------------------------------------
            // 9. RSA CIPHER
            // ----------------------------------------------------
            case 'rsa': {
                const p = document.getElementById('dec_rsa_p').value;
                const q = document.getElementById('dec_rsa_q').value;
                const e = document.getElementById('dec_rsa_e').value;

                // Chuẩn hóa input: chấp nhận cách nhau bởi dấu cách, phẩy hoặc xuống dòng
                const normalizedCipher = cipherInput.replace(/,/g, ' ').replace(/\s+/g, ' ').trim();

                const res = CryptoCore.rsa.process(normalizedCipher, p, q, e, true);
                resultText = res.result;

                const { n, phi, d } = CryptoCore.rsa.generateKeys(p, q, e);

                analysisSteps = `╔════════════════════════════════════════════════════════════════════════════════════╗\n` +
                                `║             QUÁ TRÌNH GIẢI MÃ: RSA PUBLIC KEY CRYPTOSYSTEM                         ║\n` +
                                `╚════════════════════════════════════════════════════════════════════════════════════╝\n\n` +
                                `[BƯỚC 1: THIẾT LẬP THAM SỐ KHÓA RSA]\n` +
                                ` • Số nguyên tố p  = ${p}, q = ${q}\n` +
                                ` • Modulus n       = p × q = ${n}\n` +
                                ` • Hàm Euler φ(n)  = (p - 1) × (q - 1) = ${phi}\n` +
                                ` • Khóa công khai e= ${e}\n` +
                                ` • Khóa bí mật d   = e⁻¹ mod φ(n) = ${d} (Giải mã: M = C^d mod n)\n\n` +
                                `[BƯỚC 2: GIẢI MÃ TỪNG KHỐI MÃ HÓA C]\n` +
                                res.analysis + `\n\n` +
                                `[BƯỚC 3: VĂN BẢN RÕ KHÔI PHỤC ĐƯỢC]\n` +
                                ` • Plaintext (M) = "${resultText}"\n`;
                break;
            }

            // ----------------------------------------------------
            // 10. RSA SIGNATURE VERIFICATION & RECOVERY
            // ----------------------------------------------------
            case 'rsa_sig_verify': {
                const p = document.getElementById('dec_rsasig_p').value;
                const q = document.getElementById('dec_rsasig_q').value;
                const e = document.getElementById('dec_rsasig_e').value;
                let sigInput = document.getElementById('dec_rsasig_sig').value.trim();

                if (!sigInput) {
                    sigInput = cipherInput;
                }

                const pVal = BigInt(p);
                const qVal = BigInt(q);
                const eVal = BigInt(e);
                const nVal = pVal * qVal;

                const sigTokens = sigInput.replace(/,/g, ' ').replace(/\s+/g, ' ').trim().split(' ');
                const recoveredChars = [];
                let stepLog = "";

                for (let i = 0; i < sigTokens.length; i++) {
                    const s = BigInt(sigTokens[i]);
                    const m = CryptoCore.rsaSignature.modPow(s, eVal, nVal);
                    const ch = String.fromCharCode(Number(m));
                    recoveredChars.push(ch);
                    stepLog += `  Khối chữ ký ${i + 1}: S = ${s} ➔ M' = ${s}^${eVal} mod ${nVal} = ${m} (Ký tự: '${ch}')\n`;
                }

                resultText = recoveredChars.join('');

                analysisSteps = `╔════════════════════════════════════════════════════════════════════════════════════╗\n` +
                                `║             XÁC THỰC VÀ KHÔI PHỤC TỪ CHỮ KÝ SỐ RSA                                 ║\n` +
                                `╚════════════════════════════════════════════════════════════════════════════════════╝\n\n` +
                                `[BƯỚC 1: KHÓA CÔNG KHAI DÙNG ĐỂ KIỂM TRA]\n` +
                                ` • Số nguyên tố p  = ${p}, q = ${q}\n` +
                                ` • Modulus n       = p × q = ${nVal}\n` +
                                ` • Khóa công khai e= ${eVal}\n` +
                                ` • Nguyên lý      : Khôi phục thông điệp gốc M' = S^e mod n\n\n` +
                                `[BƯỚC 2: GIẢI MÃ TỪNG KHỐI CHỮ KÝ S]\n` +
                                stepLog + `\n` +
                                `[BƯỚC 3: THÔNG ĐIỆP GỐC ĐƯỢC CHỮ KÝ BẢO VỆ]\n` +
                                ` • Plaintext khôi phục = "${resultText}"\n`;
                break;
            }

            default:
                throw new Error("Thuật toán chưa được hỗ trợ!");
        }

        outEl.value = resultText;
        termEl.innerText = analysisSteps;
        showToast("Giải mã thành công! Đã phân tích chi tiết các bước.", "success");

    } catch (err) {
        showToast(err.message, "error");
        const termEl = document.getElementById('decoder_analysis');
        if (termEl) {
            termEl.innerText = `[LỖI GIẢI MÃ]: ${err.message}\n\nVui lòng kiểm tra lại tính hợp lệ của bản mã và các tham số đầu vào.`;
        }
    }
}

// ==========================================
// INITIALIZATION ON DOM READY
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize Hill Grid 2x2
    renderHillGrid(2);

    // 2. Initialize Playfair Matrix
    try {
        refreshPlayfairMatrix();
    } catch (e) {}

    // 3. Register Sidebar Clicks
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const algo = item.dataset.algo;
            if (algo) switchAlgorithm(algo);
        });
    });

    // 4. Initialize Background Animation Engine
    try {
        BackgroundAnimation.init();
    } catch (e) {
        console.warn('Background animation init error:', e);
    }

    // 5. Initialize Lucky Wheel
    try {
        LuckyWheel.init();
    } catch (e) {
        console.warn('Lucky wheel init error:', e);
    }

    // 6. Initialize Universal Decoder Grid
    try {
        renderDecoderHillGrid();
    } catch (e) {}

    console.log("Crypto Suite Web initialized successfully with Universal Decoder!");
});

