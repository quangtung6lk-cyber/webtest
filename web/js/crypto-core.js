/**
 * CRYPTO CORE ENGINE
 * Triển khai đầy đủ 11 thuật toán mã hóa & giải mã tương thích chuẩn logic Python
 */

const CryptoCore = {
    // ==========================================
    // 1. CAESAR CIPHER
    // ==========================================
    caesar: {
        process(text, key, decrypt = false) {
            if (!text) throw new Error("Chưa nhập văn bản!");
            let k = parseInt(key, 10);
            if (isNaN(k)) throw new Error("Hệ số K phải là số nguyên!");
            if (decrypt) k = -k;

            // Xử lý k modulo 26 an toàn (cả âm lẫn dương)
            k = ((k % 26) + 26) % 26;

            let result = "";
            let log = `--- PHÂN TÍCH CAESAR (${decrypt ? "GIẢI MÃ" : "MÃ HÓA"}) ---\n`;
            log += `Độ dời K = ${key} (Hiệu chỉnh mod 26: ${k})\n\n`;

            for (let i = 0; i < text.length; i++) {
                const c = text[i];
                const code = c.charCodeAt(0);
                if (code >= 65 && code <= 90) {
                    const shifted = ((code - 65 + k) % 26) + 65;
                    result += String.fromCharCode(shifted);
                } else if (code >= 97 && code <= 122) {
                    const shifted = ((code - 97 + k) % 26) + 97;
                    result += String.fromCharCode(shifted);
                } else {
                    result += c;
                }
            }

            log += `Kết quả hoàn tất (${result.length} ký tự).`;
            return { result, analysis: log };
        }
    },

    // ==========================================
    // 2. VIGENÈRE CIPHER (Z26 - Chữ & Số)
    // ==========================================
    vigenere: {
        process(text, keyStr, decrypt = false) {
            if (!text) throw new Error("Chưa nhập văn bản!");
            let kw = (keyStr || "").replace(/,/g, ' ').trim();
            if (!kw) throw new Error("Chưa nhập khóa K!");

            let k = [];
            const noSpaceKw = kw.replace(/\s+/g, '');
            if (/^[a-zA-Z]+$/.test(noSpaceKw)) {
                k = noSpaceKw.split('').map(c => c.toUpperCase().charCodeAt(0) - 65);
            } else {
                const parts = kw.split(/\s+/);
                k = parts.map(p => {
                    const num = parseInt(p, 10);
                    if (isNaN(num)) throw new Error("Khóa K không hợp lệ (nhập từ khóa chữ cái hoặc dãy số)!");
                    return ((num % 26) + 26) % 26;
                });
            }

            if (k.length === 0) throw new Error("Khóa K không hợp lệ!");

            const dir = decrypt ? -1 : 1;
            let result = "";
            let keyIdx = 0;

            let log = `--- PHÂN TÍCH VIGENÈRE (${decrypt ? "GIẢI MÃ" : "MÃ HÓA"}) ---\n`;
            log += `Khóa K: [${k.join(', ')}] (Độ dài: ${k.length})\n\n`;

            for (let i = 0; i < text.length; i++) {
                const c = text[i];
                const code = c.charCodeAt(0);
                let base = -1;
                if (code >= 65 && code <= 90) base = 65;
                else if (code >= 97 && code <= 122) base = 97;

                if (base !== -1) {
                    const shift = k[keyIdx % k.length] * dir;
                    const charCode = ((code - base + shift) % 26 + 26) % 26 + base;
                    result += String.fromCharCode(charCode);
                    keyIdx++;
                } else {
                    result += c;
                }
            }

            log += `Số ký tự được biến đổi qua khóa: ${keyIdx}\n`;
            return { result, analysis: log };
        }
    },

    // ==========================================
    // 3. AFFINE CIPHER (ax + b mod 26)
    // ==========================================
    affine: {
        gcd(a, b) {
            a = Math.abs(a);
            b = Math.abs(b);
            while (b) {
                let t = b;
                b = a % b;
                a = t;
            }
            return a;
        },
        modInverse(a, m = 26) {
            a = ((a % m) + m) % m;
            for (let x = 1; x < m; x++) {
                if ((a * x) % m === 1) return x;
            }
            return -1;
        },
        process(text, aVal, bVal, decrypt = false) {
            if (!text) throw new Error("Chưa nhập văn bản!");
            const a = parseInt(aVal, 10);
            const b = parseInt(bVal, 10);
            if (isNaN(a) || isNaN(b)) throw new Error("Hệ số a và b phải là số nguyên!");

            if (this.gcd(a, 26) !== 1) {
                throw new Error(`Hệ số a = ${a} không nguyên tố cùng nhau với 26 (gcd(${a}, 26) = ${this.gcd(a, 26)} != 1). Vui lòng chọn a thuộc {1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25}!`);
            }

            let log = `--- PHÂN TÍCH HỆ MÃ AFFINE (${decrypt ? "GIẢI MÃ" : "MÃ HÓA"}) ---\n`;
            log += `Công thức mã hóa: C = (${a} * P + ${b}) mod 26\n`;
            const aInv = this.modInverse(a, 26);
            log += `Nghịch đảo modular a^-1 mod 26 = ${aInv}\n`;
            log += `Công thức giải mã: P = ${aInv} * (C - ${b}) mod 26\n\n`;

            let result = "";
            for (let i = 0; i < text.length; i++) {
                const c = text[i];
                const code = c.charCodeAt(0);
                if (code >= 65 && code <= 90) {
                    const p = code - 65;
                    let val = decrypt ? (aInv * (p - b)) : (a * p + b);
                    val = ((val % 26) + 26) % 26;
                    result += String.fromCharCode(val + 65);
                } else if (code >= 97 && code <= 122) {
                    const p = code - 97;
                    let val = decrypt ? (aInv * (p - b)) : (a * p + b);
                    val = ((val % 26) + 26) % 26;
                    result += String.fromCharCode(val + 97);
                } else {
                    result += c;
                }
            }

            return { result, analysis: log };
        }
    },

    // ==========================================
    // 4. HILL CIPHER (Ma trận n x n)
    // ==========================================
    hill: {
        getMinor(m, i, j) {
            return m.filter((_, rowIdx) => rowIdx !== i)
                    .map(row => row.filter((_, colIdx) => colIdx !== j));
        },
        getDet(m) {
            const n = m.length;
            if (n === 1) return m[0][0];
            if (n === 2) return m[0][0] * m[1][1] - m[0][1] * m[1][0];
            let det = 0;
            for (let c = 0; c < n; c++) {
                const sign = (c % 2 === 0) ? 1 : -1;
                det += sign * m[0][c] * this.getDet(this.getMinor(m, 0, c));
            }
            return det;
        },
        getAdjugate(m) {
            const n = m.length;
            if (n === 1) return [[1]];
            const adj = [];
            for (let i = 0; i < n; i++) {
                const row = [];
                for (let j = 0; j < n; j++) {
                    const sign = ((i + j) % 2 === 0) ? 1 : -1;
                    row.push(sign * this.getDet(this.getMinor(m, j, i)));
                }
                adj.push(row);
            }
            return adj;
        },
        gcd(a, b) {
            a = Math.abs(a);
            b = Math.abs(b);
            while (b) {
                let t = b;
                b = a % b;
                a = t;
            }
            return a;
        },
        modInverse(a, m = 26) {
            a = ((a % m) + m) % m;
            for (let x = 1; x < m; x++) {
                if ((a * x) % m === 1) return x;
            }
            return -1;
        },
        process(textRaw, matrix, decrypt = false) {
            if (!textRaw) throw new Error("Chưa nhập văn bản!");
            let t = textRaw.toUpperCase().replace(/[^A-Z]/g, '');
            if (!t) throw new Error("Văn bản cần có ít nhất một chữ cái A-Z!");

            const m = matrix.length;
            if (m < 2) throw new Error("Cấp ma trận phải >= 2!");

            // Kiểm tra số nguyên trong ma trận
            for (let i = 0; i < m; i++) {
                for (let j = 0; j < m; j++) {
                    if (isNaN(matrix[i][j])) throw new Error("Vui lòng nhập đầy đủ số nguyên vào tất cả các ô của ma trận!");
                }
            }

            const detKRaw = this.getDet(matrix);
            const detK = ((detKRaw % 26) + 26) % 26;

            if (this.gcd(detK, 26) !== 1) {
                throw new Error(`Định thức Det(K) = ${detKRaw} (mod 26 = ${detK}).\nƯCLN(${detK}, 26) = ${this.gcd(detK, 26)} != 1. Ma trận không khả nghịch trên Z26!`);
            }

            let log = `=== BẢNG PHÂN TÍCH ${decrypt ? "GIẢI MÃ" : "MÃ HÓA"} HILL ===\n\n`;
            log += `Cấp ma trận (m) = ${m}\n`;
            log += `Định thức Det(K) = ${detKRaw} ≡ ${detK} (mod 26) [Khả nghịch]\n`;

            let K_work;
            if (decrypt) {
                const detInv = this.modInverse(detK, 26);
                const adjK = this.getAdjugate(matrix);
                K_work = adjK.map(row => row.map(v => ((v * detInv) % 26 + 26) % 26));
                log += `Nghịch đảo Det(K)^-1 = ${detInv}\nMa trận giải mã K^-1 mod 26:\n`;
            } else {
                K_work = matrix.map(row => row.map(v => ((v % 26) + 26) % 26));
                log += `Ma trận mã hóa K mod 26:\n`;
            }

            for (let row of K_work) {
                log += "  | " + row.map(x => String(x).padStart(3, ' ')).join("  ") + " |\n";
            }
            log += "-----------------------------------\n\n";

            // Đệm 'X' nếu chuỗi không chia hết cho m
            if (t.length % m !== 0) {
                const padCount = m - (t.length % m);
                t += 'X'.repeat(padCount);
                log += `Tự động thêm ${padCount} ký tự 'X' để đủ khối chia hết cho ${m}.\n\n`;
            }

            let result = "";
            for (let i = 0; i < t.length; i += m) {
                const blockStr = t.slice(i, i + m);
                const block = blockStr.split('').map(c => c.charCodeAt(0) - 65);
                const resBlock = [];

                log += `[${blockStr.split('').join(', ')}] -> `;

                for (let col = 0; col < m; col++) {
                    let sum = 0;
                    for (let row = 0; row < m; row++) {
                        sum += block[row] * K_work[row][col];
                    }
                    const val = ((sum % 26) + 26) % 26;
                    resBlock.push(val);
                    result += String.fromCharCode(val + 65);
                }

                log += `[${resBlock.map(v => String.fromCharCode(v + 65)).join(', ')}]\n`;
            }

            if (decrypt) {
                result = result.replace(/X+$/, '');
            }

            return { result, analysis: log };
        }
    },

    // ==========================================
    // 5. PLAYFAIR CIPHER (Ma trận 5x5)
    // ==========================================
    playfair: {
        getMatrix(keyword) {
            let kw = (keyword || "").toUpperCase().replace(/J/g, 'I');
            kw = kw.replace(/[^A-Z]/g, '');
            if (!kw) throw new Error("Từ khóa K phải chứa ít nhất 1 chữ cái!");

            let m = "";
            const alpha = kw + "ABCDEFGHIKLMNOPQRSTUVWXYZ";
            for (let c of alpha) {
                if (c >= 'A' && c <= 'Z' && !m.includes(c)) {
                    m += c;
                }
            }
            return m;
        },
        process(text, keyword, decrypt = false) {
            if (!text) throw new Error("Chưa nhập văn bản!");
            const m = this.getMatrix(keyword);

            let t = text.toUpperCase().replace(/[^A-Z]/g, '').replace(/J/g, 'I');
            if (!t) throw new Error("Văn bản cần có ít nhất 1 chữ cái A-Z!");

            if (!decrypt) {
                let prepared = "";
                let i = 0;
                while (i < t.length) {
                    const a = t[i];
                    if (i + 1 < t.length) {
                        const b = t[i + 1];
                        if (a === b) {
                            prepared += a + 'X';
                            i += 1;
                        } else {
                            prepared += a + b;
                            i += 2;
                        }
                    } else {
                        prepared += a + 'X';
                        i += 1;
                    }
                }
                t = prepared;
            } else {
                if (t.length % 2 !== 0) t += 'X';
            }

            const d = decrypt ? -1 : 1;
            let result = "";

            let log = `=== BẢNG PHÂN TÍCH PLAYFAIR (${decrypt ? "GIẢI MÃ" : "MÃ HÓA"}) ===\n\n`;
            log += "Ma trận Playfair 5x5:\n";
            for (let r = 0; r < 5; r++) {
                log += "  " + m.slice(r * 5, r * 5 + 5).split('').join('   ') + "\n";
            }
            log += "\nCác cặp biến đổi:\n";

            for (let i = 0; i < t.length; i += 2) {
                const c1 = t[i];
                const c2 = t[i + 1];
                const idx1 = m.indexOf(c1);
                const idx2 = m.indexOf(c2);
                const r1 = Math.floor(idx1 / 5), col1 = idx1 % 5;
                const r2 = Math.floor(idx2 / 5), col2 = idx2 % 5;

                let out1, out2;
                if (r1 === r2) {
                    out1 = m[r1 * 5 + ((col1 + d) % 5 + 5) % 5];
                    out2 = m[r2 * 5 + ((col2 + d) % 5 + 5) % 5];
                } else if (col1 === col2) {
                    out1 = m[(((r1 + d) % 5 + 5) % 5) * 5 + col1];
                    out2 = m[(((r2 + d) % 5 + 5) % 5) * 5 + col2];
                } else {
                    out1 = m[r1 * 5 + col2];
                    out2 = m[r2 * 5 + col1];
                }
                result += out1 + out2;
                log += `  (${c1}, ${c2}) -> (${out1}, ${out2})\n`;
            }

            return { result, matrix: m, analysis: log };
        }
    },

    // ==========================================
    // 6. HỆ MÃ HÀNG (Columnar Transposition)
    // ==========================================
    hang: {
        parseKey(keyStr) {
            const parts = (keyStr || "").replace(/,/g, ' ').trim().split(/\s+/);
            const k = parts.map(p => {
                const n = parseInt(p, 10);
                if (isNaN(n)) throw new Error("Khóa phải là dãy số nguyên cách nhau bằng dấu cách hoặc phẩy!");
                return n;
            });
            if (k.length === 0) throw new Error("Khóa K không được để trống!");
            return k;
        },
        process(text, keyStr, decrypt = false) {
            if (!text) throw new Error("Chưa nhập văn bản!");
            const k = this.parseKey(keyStr);
            const m = k.length;
            const t = text;

            let log = `=== BẢNG PHÂN TÍCH HỆ MÃ HÀNG (${decrypt ? "GIẢI MÃ" : "MÃ HÓA"}) ===\n\n`;
            log += "Khóa K (Cột):  " + k.join("   ") + "\n";
            log += "-".repeat(m * 4 + 15) + "\n";

            let result = "";
            if (decrypt) {
                const baseLen = Math.floor(t.length / m);
                const rem = t.length % m;
                const lengths = Array.from({ length: m }, (_, i) => i < rem ? baseLen + 1 : baseLen);

                // Sắp xếp các chỉ số theo thứ tự tăng dần của giá trị khóa
                const sortedIndices = k.map((val, idx) => ({ val, idx }))
                                       .sort((a, b) => a.val - b.val)
                                       .map(item => item.idx);

                const cols = {};
                let pos = 0;
                for (let idx of sortedIndices) {
                    cols[idx] = t.slice(pos, pos + lengths[idx]);
                    pos += lengths[idx];
                }

                const rows = Math.ceil(t.length / m);
                for (let r = 0; r < rows; r++) {
                    let rowStr = "               ";
                    for (let col = 0; col < m; col++) {
                        if (r < cols[col].length) {
                            const ch = cols[col][r];
                            result += ch;
                            rowStr += ch + "   ";
                        } else {
                            rowStr += "*   ";
                        }
                    }
                    log += rowStr + "\n";
                }
            } else {
                const rows = Math.ceil(t.length / m);
                for (let r = 0; r < rows; r++) {
                    let rowStr = "               ";
                    for (let col = 0; col < m; col++) {
                        const idx = r * m + col;
                        rowStr += (idx < t.length ? t[idx] : "*") + "   ";
                    }
                    log += rowStr + "\n";
                }

                const colsStr = [];
                for (let col = 0; col < m; col++) {
                    let s = "";
                    for (let i = col; i < t.length; i += m) {
                        s += t[i];
                    }
                    colsStr.push(s);
                }

                const sortedCols = k.map((val, idx) => ({ val, col: colsStr[idx] }))
                                    .sort((a, b) => a.val - b.val)
                                    .map(item => item.col);

                result = sortedCols.join('');
            }

            return { result, analysis: log };
        }
    },

    // ==========================================
    // 7 & 8. DES KEY GENERATION & DES ENCRYPTION
    // ==========================================
    des: {
        PC1: [
            57, 49, 41, 33, 25, 17, 9,  1,  58, 50, 42, 34, 26, 18,
            10, 2,  59, 51, 43, 35, 27, 19, 11, 3,  60, 52, 44, 36,
            63, 55, 47, 39, 31, 23, 15, 7,  62, 54, 46, 38, 30, 22,
            14, 6,  61, 53, 45, 37, 29, 21, 13, 5,  28, 20, 12, 4
        ],
        PC2: [
            14, 17, 11, 24, 1,  5,  3,  28, 15, 6,  21, 10,
            23, 19, 12, 4,  26, 8,  16, 7,  27, 20, 13, 2,
            41, 52, 31, 37, 47, 55, 30, 40, 51, 45, 33, 48,
            44, 49, 39, 56, 34, 53, 46, 42, 50, 36, 29, 32
        ],
        SHIFTS: [1, 1, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 1],
        IP: [
            58, 50, 42, 34, 26, 18, 10, 2,  60, 52, 44, 36, 28, 20, 12, 4,
            62, 54, 46, 38, 30, 22, 14, 6,  64, 56, 48, 40, 32, 24, 16, 8,
            57, 49, 41, 33, 25, 17, 9,  1,  59, 51, 43, 35, 27, 19, 11, 3,
            61, 53, 45, 37, 29, 21, 13, 5,  63, 55, 47, 39, 31, 23, 15, 7
        ],
        FP: [
            40, 8, 48, 16, 56, 24, 64, 32, 39, 7, 47, 15, 55, 23, 63, 31,
            38, 6, 46, 14, 54, 22, 62, 30, 37, 5, 45, 13, 53, 21, 61, 29,
            36, 4, 44, 12, 52, 20, 60, 28, 35, 3, 43, 11, 51, 19, 59, 27,
            34, 2, 42, 10, 50, 18, 58, 26, 33, 1, 41,  9, 49, 17, 57, 25
        ],
        E_BOX: [
            32, 1,  2,  3,  4,  5,  4,  5,  6,  7,  8,  9,
            8,  9,  10, 11, 12, 13, 12, 13, 14, 15, 16, 17,
            16, 17, 18, 19, 20, 21, 20, 21, 22, 23, 24, 25,
            24, 25, 26, 27, 28, 29, 28, 29, 30, 31, 32, 1
        ],
        P_BOX: [
            16, 7,  20, 21, 29, 12, 28, 17, 1,  15, 23, 26, 5,  18, 31, 10,
            2,  8,  24, 14, 32, 27, 3,  9,  19, 13, 30, 6,  22, 11, 4,  25
        ],
        S_BOX: [
            [[14,4,13,1,2,15,11,8,3,10,6,12,5,9,0,7], [0,15,7,4,14,2,13,1,10,6,12,11,9,5,3,8], [4,1,14,8,13,6,2,11,15,12,9,7,3,10,5,0], [15,12,8,2,4,9,1,7,5,11,3,14,10,0,6,13]],
            [[15,1,8,14,6,11,3,4,9,7,2,13,12,0,5,10], [3,13,4,7,15,2,8,14,12,0,1,10,6,9,11,5], [0,14,7,11,10,4,13,1,5,8,12,6,9,3,2,15], [13,8,10,1,3,15,4,2,11,6,7,12,0,5,14,9]],
            [[10,0,9,14,6,3,15,5,1,13,12,7,11,4,2,8], [13,7,0,9,3,4,6,10,2,8,5,14,12,11,15,1], [13,6,4,9,8,15,3,0,11,1,2,12,5,10,14,7], [1,10,13,0,6,9,8,7,4,15,14,3,11,5,2,12]],
            [[7,13,14,3,0,6,9,10,1,2,8,5,11,12,4,15], [13,8,11,5,6,15,0,3,4,7,2,12,1,10,14,9], [10,6,9,0,12,11,7,13,15,1,3,14,5,2,8,4], [3,15,0,6,10,1,13,8,9,4,5,11,12,7,2,14]],
            [[2,12,4,1,7,10,11,6,8,5,3,15,13,0,14,9], [14,11,2,12,4,7,13,1,5,0,15,10,3,9,8,6], [4,2,1,11,10,13,7,8,15,9,12,5,6,3,0,14], [11,8,12,7,1,14,2,13,6,15,0,9,10,4,5,3]],
            [[12,1,10,15,9,2,6,8,0,13,3,4,14,7,5,11], [10,15,4,2,7,12,9,5,6,1,13,14,0,11,3,8], [9,14,15,5,2,8,12,3,7,0,4,10,1,13,11,6], [4,3,2,12,9,5,15,10,11,14,1,7,6,0,8,13]],
            [[4,11,2,14,15,0,8,13,3,12,9,7,5,10,6,1], [13,0,11,7,4,9,1,10,14,3,5,12,2,15,8,6], [1,4,11,13,12,3,7,14,10,15,6,8,0,5,9,2], [6,11,13,8,1,4,10,7,9,5,0,15,14,2,3,12]],
            [[13,2,8,4,6,15,11,1,10,9,3,14,5,0,12,7], [1,15,13,8,10,3,7,4,12,5,6,11,0,14,9,2], [7,11,4,1,9,12,14,2,0,6,10,13,15,3,5,8], [2,1,14,7,4,10,8,13,15,12,9,0,3,5,6,11]]
        ],
        permute(bits, table) {
            let res = "";
            for (let i = 0; i < table.length; i++) {
                res += bits[table[i] - 1];
            }
            return res;
        },
        leftShift(bits, n) {
            return bits.slice(n) + bits.slice(0, n);
        },
        xor(b1, b2) {
            let res = "";
            for (let i = 0; i < b1.length; i++) {
                res += (b1[i] !== b2[i]) ? "1" : "0";
            }
            return res;
        },
        formatBits(bits, chunk) {
            const arr = [];
            for (let i = 0; i < bits.length; i += chunk) {
                arr.push(bits.slice(i, i + chunk));
            }
            return arr.join("  ");
        },
        binToHex(b) {
            let hex = "";
            for (let i = 0; i < b.length; i += 4) {
                const chunk = b.slice(i, i + 4);
                hex += parseInt(chunk, 2).toString(16).toUpperCase();
            }
            return hex;
        },
        hexToBin(hex) {
            let bin = "";
            for (let i = 0; i < hex.length; i++) {
                bin += parseInt(hex[i], 16).toString(2).padStart(4, '0');
            }
            return bin;
        },
        // Sinh 16 khóa con (dùng cho cả B1Sinhkhoa và DES tổng)
        generateSubkeys(keyHex) {
            const cleanKey = (keyHex || "").trim().toUpperCase();
            if (cleanKey.length !== 16) throw new Error("Khóa K phải đúng 16 ký tự Hex (64-bit)!");
            if (!/^[0-9A-F]{16}$/.test(cleanKey)) throw new Error("Khóa K chỉ được chứa ký tự thập lục phân (0-9, A-F)!");

            const keyBin = this.hexToBin(cleanKey);
            const pc1Res = this.permute(keyBin, this.PC1);
            let C = pc1Res.slice(0, 28);
            let D = pc1Res.slice(28);

            const subkeys = [];
            const keySteps = [];

            let logKey = "=== BƯỚC 1: SINH 16 KHÓA CON DES ===\n";
            logKey += `Khóa K gốc (64-bit):\n  ${this.formatBits(keyBin, 8)}\n\n`;
            logKey += `Sau hoán vị PC-1 (56-bit):\n  ${pc1Res}\n`;
            logKey += `  C0: ${C}\n  D0: ${D}\n\n`;
            logKey += "3. Dịch trái vòng tròn & Áp dụng PC-2:\n";
            logKey += "--------------------------------------------------\n";

            for (let i = 0; i < 16; i++) {
                const shift = this.SHIFTS[i];
                C = this.leftShift(C, shift);
                D = this.leftShift(D, shift);
                const CD = C + D;
                const Kn = this.permute(CD, this.PC2);
                subkeys.push(Kn);

                keySteps.push({ round: i + 1, shift, C, D, Kn });
                logKey += `Vòng ${String(i + 1).padEnd(2, ' ')} (Dịch ${shift} bit) -> K${i + 1}: ${this.formatBits(Kn, 6)}\n`;
            }

            return { subkeys, keySteps, logKey, keyBin };
        },

        // Feistel F Function
        feistelF(R, K) {
            const expandedR = this.permute(R, this.E_BOX);
            const xorRes = this.xor(expandedR, K);

            let sboxOutput = "";
            for (let i = 0; i < 8; i++) {
                const block6 = xorRes.slice(i * 6, i * 6 + 6);
                const row = parseInt(block6[0] + block6[5], 2);
                const col = parseInt(block6.slice(1, 5), 2);
                const val = this.S_BOX[i][row][col];
                sboxOutput += val.toString(2).padStart(4, '0');
            }

            const pboxRes = this.permute(sboxOutput, this.P_BOX);
            return { pboxRes, expandedR, xorRes, sboxOutput };
        },

        // DES Full Process
        processDES(msg, keyHex, isDecrypt = false) {
            const { subkeys, logKey } = this.generateSubkeys(keyHex);
            if (!msg) throw new Error("Vui lòng nhập văn bản!");

            let msgBin = "";
            let workKeys = [];

            if (isDecrypt) {
                const cleanHex = msg.trim().replace(/\s+/g, '').toUpperCase();
                if (!/^[0-9A-F]+$/.test(cleanHex) || cleanHex.length % 16 !== 0) {
                    throw new Error("Giải mã yêu cầu văn bản đầu vào là chuỗi Hex có độ dài chia hết cho 16!");
                }
                msgBin = this.hexToBin(cleanHex);
                workKeys = [...subkeys].reverse();
            } else {
                // Mã hóa: chuyển text UTF-8 sang byte array, thêm PKCS#7 padding
                const encoder = new TextEncoder();
                const bytes = Array.from(encoder.encode(msg));
                const padLen = 8 - (bytes.length % 8);
                for (let i = 0; i < padLen; i++) {
                    bytes.push(padLen);
                }
                msgBin = bytes.map(b => b.toString(2).padStart(8, '0')).join('');
                workKeys = subkeys;
            }

            let outBin = "";
            let logIP = "";
            let logRounds = "";
            let logFP = "";

            const totalBlocks = msgBin.length / 64;

            for (let blockIdx = 0; blockIdx < msgBin.length; blockIdx += 64) {
                const block = msgBin.slice(blockIdx, blockIdx + 64);
                const blockNum = (blockIdx / 64) + 1;

                // Hoán vị khởi đầu IP
                const ipRes = this.permute(block, this.IP);
                let L = ipRes.slice(0, 32);
                let R = ipRes.slice(32);

                if (blockIdx === 0) {
                    logIP = `=== BƯỚC 2: HOÁN VỊ KHỞI ĐẦU IP (Khối 1/${totalBlocks}) ===\n`;
                    logIP += `Đầu vào 64-bit:\n  ${this.formatBits(block, 8)}\n\n`;
                    logIP += `Sau IP -> Chia đôi L0, R0:\n`;
                    logIP += `  L0: ${this.formatBits(L, 8)}\n  R0: ${this.formatBits(R, 8)}\n`;

                    logRounds = `=== BƯỚC 3: CHI TIẾT 16 VÒNG LẶP FEISTEL (Khối 1/${totalBlocks}) ===\n`;
                    logRounds += "----------------------------------------------------------------------\n";
                }

                // 16 Vòng Feistel
                for (let r = 0; r < 16; r++) {
                    const fRes = this.feistelF(R, workKeys[r]);
                    const nextR = this.xor(L, fRes.pboxRes);
                    const nextL = R;

                    if (blockIdx === 0) {
                        logRounds += `VÒNG ${r + 1}:\n`;
                        logRounds += `  K${isDecrypt ? (16 - r) : (r + 1)}: ${this.formatBits(workKeys[r], 6)}\n`;
                        logRounds += `  E(R${r}): ${this.formatBits(fRes.expandedR, 6)}\n`;
                        logRounds += `  E(R${r}) ⊕ K: ${this.formatBits(fRes.xorRes, 6)}\n`;
                        logRounds += `  Qua 8 S-Boxes (32-bit): ${this.formatBits(fRes.sboxOutput, 8)}\n`;
                        logRounds += `  Sau P-Box f(R${r}, K): ${this.formatBits(fRes.pboxRes, 8)}\n`;
                        logRounds += `  L${r + 1} = R${r}: ${this.formatBits(nextL, 8)}\n`;
                        logRounds += `  R${r + 1} = L${r} ⊕ f: ${this.formatBits(nextR, 8)}\n`;
                        logRounds += "----------------------------------------------------------------------\n";
                    }

                    L = nextL;
                    R = nextR;
                }

                // Đảo khối R16 + L16
                const preFP = R + L;
                const finalBlock = this.permute(preFP, this.FP);
                outBin += finalBlock;

                if (blockIdx === 0) {
                    logFP = `=== BƯỚC 4: HOÁN VỊ NGHỊCH ĐẢO FP (Khối 1/${totalBlocks}) ===\n`;
                    logFP += `Khối sau vòng 16 (ghép R16 + L16):\n  ${this.formatBits(preFP, 8)}\n\n`;
                    logFP += `Sau hoán vị kết thúc FP (64-bit):\n  ${this.formatBits(finalBlock, 8)}\n`;
                    logFP += `Dạng Hex: ${this.binToHex(finalBlock)}\n`;
                }
            }

            let result = "";
            if (isDecrypt) {
                // Nhị phân sang bytes
                const bytes = [];
                for (let i = 0; i < outBin.length; i += 8) {
                    bytes.push(parseInt(outBin.slice(i, i + 8), 2));
                }

                // Loại bỏ PKCS#7 padding
                const padLen = bytes[bytes.length - 1];
                if (padLen >= 1 && padLen <= 8) {
                    let validPadding = true;
                    for (let i = bytes.length - padLen; i < bytes.length; i++) {
                        if (bytes[i] !== padLen) {
                            validPadding = false;
                            break;
                        }
                    }
                    if (validPadding) {
                        bytes.splice(bytes.length - padLen, padLen);
                    }
                }

                const decoder = new TextDecoder('utf-8');
                try {
                    result = decoder.decode(new Uint8Array(bytes));
                } catch (e) {
                    result = bytes.map(b => String.fromCharCode(b)).join('');
                }
            } else {
                result = this.binToHex(outBin);
            }

            return {
                result,
                logKey,
                logIP,
                logRounds,
                logFP,
                analysis: `${logKey}\n\n${logIP}\n\n${logRounds}\n\n${logFP}`
            };
        }
    },

    // ==========================================
    // 9. RSA CIPHER (MÃ HÓA & GIẢI MÃ CƠ BẢN)
    // ==========================================
    rsa: {
        isPrime(n) {
            n = BigInt(n);
            if (n <= 1n) return false;
            if (n <= 3n) return true;
            if (n % 2n === 0n || n % 3n === 0n) return false;
            let i = 5n;
            while (i * i <= n) {
                if (n % i === 0n || n % (i + 2n) === 0n) return false;
                i += 6n;
            }
            return true;
        },
        gcd(a, b) {
            a = BigInt(a);
            b = BigInt(b);
            while (b !== 0n) {
                let t = b;
                b = a % b;
                a = t;
            }
            return a;
        },
        modInverse(e, phi) {
            e = BigInt(e);
            phi = BigInt(phi);
            let a = e, b = phi;
            let x0 = 1n, x1 = 0n;
            while (b !== 0n) {
                let q = a / b;
                let t = a - q * b;
                a = b;
                b = t;
                let tx = x0 - q * x1;
                x0 = x1;
                x1 = tx;
            }
            if (a !== 1n) throw new Error("e và phi(n) không nguyên tố cùng nhau, không tồn tại nghịch đảo modular!");
            return ((x0 % phi) + phi) % phi;
        },
        modPow(base, exp, mod) {
            base = BigInt(base) % BigInt(mod);
            exp = BigInt(exp);
            mod = BigInt(mod);
            let res = 1n;
            while (exp > 0n) {
                if (exp % 2n === 1n) res = (res * base) % mod;
                base = (base * base) % mod;
                exp /= 2n;
            }
            return res;
        },
        generateKeys(pVal, qVal, eVal) {
            const p = BigInt(pVal);
            const q = BigInt(qVal);
            const e = BigInt(eVal);

            if (!this.isPrime(p) || !this.isPrime(q)) {
                throw new Error("p và q bắt buộc phải là các số nguyên tố!");
            }
            if (p === q) {
                throw new Error("p và q phải là hai số nguyên tố phân biệt (khác nhau)!");
            }

            const n = p * q;
            const phi = (p - 1n) * (q - 1n);

            if (this.gcd(e, phi) !== 1n) {
                throw new Error(`Khóa e = ${e} không nguyên tố cùng nhau với phi(n) = ${phi} (gcd != 1). Hãy chọn e khác!`);
            }

            const d = this.modInverse(e, phi);

            let logGen = "=== BƯỚC 1: TẠO KHÓA RSA ===\n";
            logGen += `1. Hai số nguyên tố: p = ${p}, q = ${q}\n`;
            logGen += `2. Modulus n = p * q = ${n}\n`;
            logGen += `3. Phi(n) = (p - 1) * (q - 1) = ${phi}\n`;
            logGen += `4. Khóa công khai e = ${e} (thỏa mãn gcd(e, phi) = 1)\n`;
            logGen += `5. Khóa riêng tư d = e^-1 mod phi(n) = ${d}\n\n`;
            logGen += `>> Khóa công khai (Public Key):  KU = { e: ${e}, n: ${n} }\n`;
            logGen += `>> Khóa riêng tư (Private Key): KR = { d: ${d}, n: ${n} }\n`;

            return { n, phi, d, logGen };
        },
        process(text, pVal, qVal, eVal, decrypt = false) {
            if (!text) throw new Error("Chưa nhập văn bản!");
            const { n, phi, d, logGen } = this.generateKeys(pVal, qVal, eVal);
            const e = BigInt(eVal);

            let result = "";
            let logAction = "";

            if (decrypt) {
                const parts = text.trim().split(/\s+/);
                const cipherVals = parts.map(p => {
                    const num = BigInt(p);
                    if (isNaN(num)) throw new Error("Bản mã giải mã phải là các số nguyên cách nhau bởi dấu cách!");
                    return num;
                });

                logAction = "=== BƯỚC GIẢI MÃ RSA ===\n";
                logAction += `Công thức: M = C^d mod n\n`;
                logAction += `Khóa riêng: d = ${d}, n = ${n}\n\n`;

                const plainChars = [];
                for (let c of cipherVals) {
                    const m = Number(this.modPow(c, d, n));
                    plainChars.push(String.fromCharCode(m));
                }
                result = plainChars.join('');
                logAction += `Giải mã thành công: "${result}"`;
            } else {
                const plainNums = text.split('').map(c => BigInt(c.charCodeAt(0)));
                logAction = "=== BƯỚC MÃ HÓA RSA ===\n";
                logAction += `Công thức: C = M^e mod n\n`;
                logAction += `Khóa công khai: e = ${e}, n = ${n}\n\n`;
                logAction += "Chi tiết chuyển đổi từng ký tự:\n";

                const cipherNums = [];
                for (let i = 0; i < text.length; i++) {
                    const char = text[i];
                    const m = plainNums[i];
                    if (m >= n) {
                        throw new Error(`Ký tự '${char}' có mã ${m} >= n (${n}). Vui lòng chọn số nguyên tố p, q lớn hơn để n > ${m}!`);
                    }
                    const c = this.modPow(m, e, n);
                    cipherNums.push(c.toString());
                    logAction += `  Ký tự '${char}' (ASCII ${m}) -> C = ${m}^${e} mod ${n} = ${c}\n`;
                }
                result = cipherNums.join(' ');
            }

            return {
                result,
                logGen,
                logAction,
                analysis: `${logGen}\n\n${logAction}`
            };
        }
    },

    // ==========================================
    // 10. DIFFIE-HELLMAN KEY EXCHANGE
    // ==========================================
    diffieHellman: {
        isPrime(n) {
            return CryptoCore.rsa.isPrime(n);
        },
        modPow(base, exp, mod) {
            return CryptoCore.rsa.modPow(base, exp, mod);
        },
        isPrimitiveRoot(alphaVal, qVal) {
            const alpha = BigInt(alphaVal);
            const q = BigInt(qVal);
            if (alpha <= 1n || alpha >= q) return false;

            const phi = q - 1n;
            const factors = new Set();
            let n = phi;

            // Thừa số 2
            while (n % 2n === 0n) {
                factors.add(2n);
                n /= 2n;
            }
            // Thừa số lẻ
            let i = 3n;
            while (i * i <= n) {
                while (n % i === 0n) {
                    factors.add(i);
                    n /= i;
                }
                i += 2n;
            }
            if (n > 2n) factors.add(n);

            for (let p of factors) {
                if (this.modPow(alpha, phi / p, q) === 1n) {
                    return false;
                }
            }
            return true;
        },
        process(qVal, alphaVal, xaVal, xbVal) {
            const q = BigInt(qVal);
            const alpha = BigInt(alphaVal);
            const xa = BigInt(xaVal);
            const xb = BigInt(xbVal);

            if (!this.isPrime(q)) {
                throw new Error(`q = ${q} không phải là số nguyên tố!`);
            }
            if (!this.isPrimitiveRoot(alpha, q)) {
                throw new Error(`alpha = ${alpha} không phải là căn nguyên thủy (primitive root) của q = ${q}!`);
            }
            if (xa >= q || xb >= q) {
                throw new Error(`Khóa riêng XA (${xa}) và XB (${xb}) bắt buộc phải nhỏ hơn q (${q})!`);
            }

            // Tính khóa công khai
            const ya = this.modPow(alpha, xa, q);
            const yb = this.modPow(alpha, xb, q);

            // Tính khóa bí mật phiên chung
            const ka = this.modPow(yb, xa, q);
            const kb = this.modPow(ya, xb, q);

            let logPub = "=== BƯỚC 1: TÍNH KHÓA CÔNG KHAI (YA & YB) ===\n";
            logPub += `Tham số toàn cục công khai: q = ${q}, căn nguyên thủy alpha = ${alpha}\n\n`;
            logPub += `* Phía Alice:\n`;
            logPub += `  - Khóa riêng bí mật: XA = ${xa}\n`;
            logPub += `  - Khóa công khai YA = alpha^XA mod q = ${alpha}^${xa} mod ${q} = ${ya}\n\n`;
            logPub += `* Phía Bob:\n`;
            logPub += `  - Khóa riêng bí mật: XB = ${xb}\n`;
            logPub += `  - Khóa công khai YB = alpha^XB mod q = ${alpha}^${xb} mod ${q} = ${yb}\n`;

            let logSec = "=== BƯỚC 2: TÍNH KHÓA BÍ MẬT CHUNG (SESSION KEY K) ===\n";
            logSec += `Sau khi trao đổi khóa công khai qua mạng:\n\n`;
            logSec += `* Alice nhận YB = ${yb} từ Bob:\n`;
            logSec += `  K = YB^XA mod q = ${yb}^${xa} mod ${q} = ${ka}\n\n`;
            logSec += `* Bob nhận YA = ${ya} từ Alice:\n`;
            logSec += `  K = YA^XB mod q = ${ya}^${xb} mod ${q} = ${kb}\n\n`;
            logSec += `>> KẾT LUẬN: Khóa bí mật chung K = ${ka} (Alice và Bob hoàn toàn trùng khớp!).\n`;

            return {
                ya: ya.toString(),
                yb: yb.toString(),
                k: ka.toString(),
                logPub,
                logSec,
                analysis: `${logPub}\n\n${logSec}`
            };
        }
    },

    // ==========================================
    // 11. RSA DIGITAL SIGNATURE (KÝ & XÁC THỰC)
    // ==========================================
    rsaSignature: {
        isPrime(n) { return CryptoCore.rsa.isPrime(n); },
        gcd(a, b) { return CryptoCore.rsa.gcd(a, b); },
        modInverse(e, phi) { return CryptoCore.rsa.modInverse(e, phi); },
        modPow(base, exp, mod) { return CryptoCore.rsa.modPow(base, exp, mod); },

        generateKeys(pVal, qVal, eVal) {
            return CryptoCore.rsa.generateKeys(pVal, qVal, eVal);
        },

        // Ký số: S = M^d mod n
        sign(message, pVal, qVal, eVal) {
            if (!message) throw new Error("Vui lòng nhập văn bản cần ký!");
            const { n, phi, d, logGen } = this.generateKeys(pVal, qVal, eVal);

            const mValues = [];
            for (let char of message) {
                const code = BigInt(char.charCodeAt(0));
                if (code >= n) {
                    throw new Error(`Ký tự '${char}' có mã ${code} >= n (${n}). Vui lòng chọn p, q lớn hơn (ví dụ p=257, q=263)!`);
                }
                mValues.push(code);
            }

            const signatureVals = mValues.map(m => this.modPow(m, d, n));
            const signatureStr = signatureVals.join(' ');

            let log = logGen + "\n";
            log += "=== TIẾN HÀNH TẠO CHỮ KÝ SỐ (RSA SIGNING) ===\n";
            log += `Công thức chữ ký: S = M^d mod n\n`;
            log += `Khóa ký bí mật: d = ${d}, n = ${n}\n\n`;
            log += "Chi tiết từng ký tự:\n";
            for (let i = 0; i < message.length; i++) {
                log += `  Ký tự '${message[i]}' (M = ${mValues[i]}) -> S = ${mValues[i]}^${d} mod ${n} = ${signatureVals[i]}\n`;
            }

            return { signature: signatureStr, d: d.toString(), n: n.toString(), e: eVal.toString(), analysis: log };
        },

        // Xác thực chữ ký số: M' = S^e mod n so sánh với M
        verify(originalMessage, signatureStr, eVal, nVal) {
            if (!originalMessage) throw new Error("Chưa nhập văn bản gốc để đối chiếu!");
            if (!signatureStr) throw new Error("Chưa nhập chữ ký số cần xác thực!");

            const e = BigInt(eVal);
            const n = BigInt(nVal);
            if (n <= 1n || e <= 1n || e >= n) {
                throw new Error("Khóa công khai (e, n) không hợp lệ!");
            }

            const expectedCodes = originalMessage.split('').map(c => BigInt(c.charCodeAt(0)));
            const sigParts = signatureStr.trim().split(/\s+/);
            const sigCodes = sigParts.map(s => {
                const num = BigInt(s);
                if (num < 0n || num >= n) {
                    throw new Error(`Chữ ký chứa giá trị không hợp lệ (phải nằm trong khoảng 0 <= S < n)!`);
                }
                return num;
            });

            if (sigCodes.length !== expectedCodes.length) {
                return {
                    isValid: false,
                    analysis: `=== KẾT QUẢ XÁC THỰC: THẤT BẠI ===\n\nSố lượng khối chữ ký (${sigCodes.length}) không khớp với độ dài văn bản gốc (${expectedCodes.length}).\nVăn bản hoặc chữ ký đã bị chỉnh sửa!`
                };
            }

            let log = "=== QUÁ TRÌNH XÁC THỰC CHỮ KÝ SỐ (RSA VERIFICATION) ===\n";
            log += `Công thức khôi phục: M' = S^e mod n\n`;
            log += `Khóa công khai xác thực: e = ${e}, n = ${n}\n\n`;

            let isValid = true;
            const recoveredChars = [];

            for (let i = 0; i < sigCodes.length; i++) {
                const s = sigCodes[i];
                const recoveredM = this.modPow(s, e, n);
                recoveredChars.push(String.fromCharCode(Number(recoveredM)));

                const origChar = originalMessage[i];
                const expectedM = expectedCodes[i];
                const match = (recoveredM === expectedM);
                if (!match) isValid = false;

                log += `  Khối ${i + 1}: S = ${s} -> M' = ${s}^${e} mod ${n} = ${recoveredM} (Ký tự: '${String.fromCharCode(Number(recoveredM))}') | Gốc: '${origChar}' (ASCII ${expectedM}) -> ${match ? "✓ KHỚP" : "✗ SAI LỆCH"}\n`;
            }

            log += "\n--------------------------------------------------\n";
            if (isValid) {
                log += ">> KẾT LUẬN: CHỮ KÝ HỢP LỆ VÀ NGUYÊN BẢN (AUTHENTIC & INTEGRITY VERIFIED)!";
            } else {
                log += ">> KẾT LUẬN: CHỮ KÝ HOẶC NỘI DUNG VĂN BẢN ĐÃ BỊ THAY ĐỔI / GIẢ MẠO (INVALID SIGNATURE)!";
            }

            return {
                isValid,
                recoveredText: recoveredChars.join(''),
                analysis: log
            };
        }
    }
};

// Xuất nếu chạy trong môi trường module
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CryptoCore;
}

