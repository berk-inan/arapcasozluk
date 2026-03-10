const STORAGE_KEY = 'arapcaTurkceSozluk';
const USERS_KEY = 'arapcaTurkceSozlukUsers';
const SESSION_KEY = 'arapcaTurkceSozlukSession';

// Başlangıç sözlük verisi (birkaç örnek kelime)
const defaultDictionary = [
    { arabic: 'كتاب', turkish: 'Kitap', type: 'İsim (İsm)', example: '' },
    { arabic: 'ماء', turkish: 'Su', type: 'İsim (İsm)', example: '' },
    { arabic: 'بيت', turkish: 'Ev', type: 'İsim (İsm)', example: '' },
    { arabic: 'شكراً', turkish: 'Teşekkürler', type: 'Kalıp İfade', example: '' },
    { arabic: 'مرحبا', turkish: 'Merhaba', type: 'Kalıp İfade', example: '' },
    { arabic: 'صَباح الخير', turkish: 'Günaydın', type: 'Kalıp İfade', example: '' },
];

function getDictionary() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
        try {
            return JSON.parse(stored);
        } catch {
            return [...defaultDictionary];
        }
    }
    return [...defaultDictionary];
}

function saveDictionary(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// ========== Auth ==========
function getUsers() {
    const stored = localStorage.getItem(USERS_KEY);
    return stored ? JSON.parse(stored) : [];
}

function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getSession() {
    const stored = localStorage.getItem(SESSION_KEY);
    return stored ? JSON.parse(stored) : null;
}

function setSession(user) {
    if (user) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    } else {
        localStorage.removeItem(SESSION_KEY);
    }
}

function checkAuth() {
    const session = getSession();
    const authWrapper = document.getElementById('authWrapper');
    const appContent = document.getElementById('appContent');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const authHeaderInfo = document.getElementById('authHeaderInfo');
    const welcomeMessage = document.getElementById('welcomeMessage');
    
    if (session) {
        if (authWrapper) authWrapper.hidden = true;
        if (appContent) appContent.hidden = false;
        if (loginForm) loginForm.reset();
        if (registerForm) registerForm.reset();
        
        if (authHeaderInfo && welcomeMessage) {
            authHeaderInfo.hidden = false;
            welcomeMessage.textContent = `Sayın ${session.username} hoş geldiniz.`;
        }
    } else {
        if (authWrapper) authWrapper.hidden = false;
        if (appContent) appContent.hidden = true;
        if (authHeaderInfo) authHeaderInfo.hidden = true;
    }
}

function initAuth() {
    const showRegisterLink = document.getElementById('showRegisterLink');
    const showLoginLink = document.getElementById('showLoginLink');
    const loginContainer = document.getElementById('loginContainer');
    const registerContainer = document.getElementById('registerContainer');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const logoutBtn = document.getElementById('logoutBtn');

    if (showRegisterLink) {
        showRegisterLink.addEventListener('click', (e) => {
            e.preventDefault();
            loginContainer.hidden = true;
            registerContainer.hidden = false;
        });
    }

    if (showLoginLink) {
        showLoginLink.addEventListener('click', (e) => {
            e.preventDefault();
            registerContainer.hidden = true;
            loginContainer.hidden = false;
        });
    }

    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const username = document.getElementById('regUsername').value.trim();
            const email = document.getElementById('regEmail').value.trim();
            const password = document.getElementById('regPassword').value;

            if (!username || !email || !password) {
                alert('Lütfen tüm alanları doldurun.');
                return;
            }

            const users = getUsers();
            if (users.find(u => u.email === email)) {
                alert('Bu e-posta adresi ile zaten kayıtlı bir kullanıcı var.');
                return;
            }

            const newUser = { username, email, password }; // Gerçek bir uygulamada şifre hashlenir.
            users.push(newUser);
            saveUsers(users);
            
            alert('Kayıt başarılı! Şimdi giriş yapabilirsiniz.');
            registerForm.reset();
            registerContainer.hidden = true;
            loginContainer.hidden = false;
        });
    }

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value.trim();
            const password = document.getElementById('loginPassword').value;

            const users = getUsers();
            const user = users.find(u => u.email === email && u.password === password);

            if (user) {
                setSession(user);
                checkAuth();
                initLetterList();
                handleSearch();
            } else {
                alert('Geçersiz e-posta veya şifre.');
            }
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            setSession(null);
            checkAuth();
        });
    }
    
    checkAuth();
}
// ==========================

function stripHtml(html) {
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
}

function normalizeForSearch(text) {
    return stripHtml(text || '')
        .toLowerCase()
        .trim()
        .replace(/\s+/g, ' ');
}

function searchDictionary(query) {
    if (!query || !query.trim()) return [];
    const dict = getDictionary();
    const normalized = normalizeForSearch(query);
    return dict.filter(
        (entry) =>
            normalizeForSearch(entry.arabic).includes(normalized) ||
            normalizeForSearch(entry.turkish).includes(normalized)
    );
}

let lastRenderedEntries = [];
let currentDetailEntry = null;
let currentEditEntry = null;

function showEntryDetail(entry) {
    currentDetailEntry = entry;
    const panel = document.getElementById('entryDetailPanel');
    const detailArabic = document.getElementById('detailArabic');
    const detailTurkish = document.getElementById('detailTurkish');
    const detailTypeBlock = document.getElementById('detailTypeBlock');
    const detailType = document.getElementById('detailType');
    const detailVersesBlock = document.getElementById('detailVersesBlock');
    const detailVerses = document.getElementById('detailVerses');
    const detailExampleBlock = document.getElementById('detailExampleBlock');
    const detailExample = document.getElementById('detailExample');
    if (!panel || !entry) return;
    detailArabic.innerHTML = entry.arabic || '';
    detailTurkish.textContent = entry.turkish || '';
    
    if (entry.type && entry.type.trim()) {
        detailType.textContent = entry.type;
        detailTypeBlock.hidden = false;
    } else {
        detailTypeBlock.hidden = true;
    }
    
    if (entry.verses && entry.verses.trim()) {
        detailVerses.textContent = entry.verses;
        detailVersesBlock.hidden = false;
    } else {
        detailVersesBlock.hidden = true;
    }
    if (entry.example && entry.example.trim()) {
        detailExample.textContent = entry.example;
        detailExampleBlock.hidden = false;
    } else {
        detailExampleBlock.hidden = true;
    }
    panel.hidden = false;
}

function hideEntryDetail() {
    const panel = document.getElementById('entryDetailPanel');
    if (panel) panel.hidden = true;
    currentDetailEntry = null;
}

function deleteCurrentEntry() {
    if (!currentDetailEntry) return;
    if (!confirm('Bu kelimeyi silmek istiyor musunuz?')) return;
    const dict = getDictionary();
    const idx = dict.findIndex(
        (e) => e.arabic === currentDetailEntry.arabic && e.turkish === currentDetailEntry.turkish
    );
    if (idx === -1) return;
    dict.splice(idx, 1);
    saveDictionary(dict);
    hideEntryDetail();
    handleSearch();
    renderLetterButtons();
}

function startEditCurrentEntry() {
    if (!currentDetailEntry) return;
    currentEditEntry = currentDetailEntry;
    const arabicInput = document.getElementById('arabicWord');
    if (arabicInput.isContentEditable) {
        arabicInput.innerHTML = currentDetailEntry.arabic || '';
    } else {
        arabicInput.value = currentDetailEntry.arabic || '';
    }
    document.getElementById('turkishWord').value = currentDetailEntry.turkish || '';
    document.getElementById('wordType').value = currentDetailEntry.type || '';
    document.getElementById('quranVerses').value = currentDetailEntry.verses || '';
    document.getElementById('exampleSentence').value = currentDetailEntry.example || '';
    const titleEl = document.getElementById('addSectionTitle');
    const btnEl = document.getElementById('addFormSubmitBtn');
    const cancelBtn = document.getElementById('addFormCancelEdit');
    if (titleEl) titleEl.textContent = 'Kelimeyi düzenle';
    if (btnEl) btnEl.textContent = 'Güncelle';
    if (cancelBtn) cancelBtn.hidden = false;
    hideEntryDetail();
    document.getElementById('addSection').scrollIntoView({ behavior: 'smooth' });
}

function cancelEditMode() {
    currentEditEntry = null;
    const titleEl = document.getElementById('addSectionTitle');
    const btnEl = document.getElementById('addFormSubmitBtn');
    const cancelBtn = document.getElementById('addFormCancelEdit');
    if (titleEl) titleEl.textContent = 'Yeni Kelime Ekle';
    if (btnEl) btnEl.textContent = 'Ekle';
    if (cancelBtn) cancelBtn.hidden = true;
}

function renderResults(entries) {
    const container = document.getElementById('resultContent');
    lastRenderedEntries = entries || [];
    if (!entries || entries.length === 0) {
        container.innerHTML = '<p class="no-results">Sonuç bulunamadı. Farklı bir kelime deneyin veya yeni kelime ekleyin.</p>';
        hideEntryDetail();
        return;
    }
    container.innerHTML = entries
        .map(
            (e, i) => `
        <div class="entry-card entry-card-compact" data-entry-index="${i}" role="button" tabindex="0">
            <div class="entry-arabic">${e.arabic || ''}</div>
            <div class="entry-turkish">
                ${escapeHtml(e.turkish)} 
                ${e.type ? `<span class="entry-type-badge">${escapeHtml(e.type)}</span>` : ''}
            </div>
        </div>
    `
        )
        .join('');
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function handleSearch() {
    const input = document.getElementById('searchInput');
    const query = (input && input.value) || '';
    const results = searchDictionary(query);
    renderResults(results);
}

function showMessage(element, text, type) {
    const existing = element.querySelector('.message');
    if (existing) existing.remove();
    const msg = document.createElement('div');
    msg.className = `message ${type}`;
    msg.textContent = text;
    element.appendChild(msg);
    setTimeout(() => msg.remove(), 3000);
}

function getActiveInput() {
    const searchInput = document.getElementById('searchInput');
    const arabicWord = document.getElementById('arabicWord');
    const exampleSentence = document.getElementById('exampleSentence');
    const active = document.activeElement;
    if (active === searchInput || active === arabicWord || active === exampleSentence) return active;
    
    // Varsayılan odaklama stratejisi
    const addKeyboard = document.getElementById('arabicKeyboardAdd');
    if (addKeyboard && !addKeyboard.hidden) return arabicWord;
    return searchInput;
}

function insertAtCursor(inputEl, text) {
    if (!inputEl) return;
    const start = inputEl.selectionStart || 0;
    const end = inputEl.selectionEnd || 0;
    const value = inputEl.value || '';
    const newValue = value.slice(0, start) + text + value.slice(end);
    inputEl.value = newValue;
    const newPos = start + text.length;
    inputEl.setSelectionRange(newPos, newPos);
    inputEl.focus();
    if (inputEl.id === 'searchInput') handleSearch();
}

// Arapça alfabe (abjad sırası)
const ARABIC_LETTERS = ['ا', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ذ', 'ر', 'ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ع', 'غ', 'ف', 'ق', 'ك', 'ل', 'م', 'ن', 'ه', 'و', 'ي', 'ء'];

// Arapça ilk harfi al (أ إ آ → ا, ى → ي vb. normalize et)
function getFirstLetterArabic(str) {
    const t = stripHtml(str || '').trim();
    if (!t) return '';
    let ch = t.charAt(0);
    const alefVariants = ['أ', 'إ', 'آ', 'ٱ'];
    if (alefVariants.indexOf(ch) !== -1) return 'ا';
    if (ch === 'ى' || ch === 'ئ') return 'ي';
    if (ch === 'ة') return 'ة';
    return ch;
}

function groupDictionaryByLetter() {
    const dict = getDictionary();
    const byLetter = {};
    ARABIC_LETTERS.forEach((letter) => {
        byLetter[letter] = [];
    });
    byLetter['ة'] = [];
    byLetter[''] = [];
    dict.forEach((entry) => {
        const letter = getFirstLetterArabic(entry.arabic);
        if (byLetter[letter] !== undefined) {
            byLetter[letter].push(entry);
        } else {
            byLetter[''].push(entry);
        }
    });
    return byLetter;
}

function renderLetterButtons() {
    const container = document.getElementById('letterButtons');
    if (!container) return;
    const byLetter = groupDictionaryByLetter();
    const letters = [...ARABIC_LETTERS, 'ة'];
    container.innerHTML = letters
        .map(
            (letter) =>
                `<button type="button" class="letter-btn letter-btn-arabic" data-letter="${escapeHtml(letter)}" title="${escapeHtml(letter)} (${byLetter[letter] ? byLetter[letter].length : 0})">${escapeHtml(letter)}</button>`
        )
        .join('');
}

function showWordsByLetter(letter) {
    const byLetter = groupDictionaryByLetter();
    const entries = byLetter[letter] || [];
    const resultEl = document.getElementById('letterResult');
    if (!resultEl) return;
    document.querySelectorAll('.letter-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.getAttribute('data-letter') === letter);
    });
    lastRenderedEntries = entries;
    if (entries.length === 0) {
        resultEl.innerHTML = '<p class="no-results">Bu harfte kayıtlı kelime yok.</p>';
        return;
    }
    resultEl.innerHTML = entries
        .map(
            (e, i) => `
        <div class="entry-card entry-card-compact" data-entry-index="${i}" data-from-letter="true" role="button" tabindex="0">
            <div class="entry-arabic">${e.arabic || ''}</div>
            <div class="entry-turkish">
                ${escapeHtml(e.turkish)}
                ${e.type ? `<span class="entry-type-badge">${escapeHtml(e.type)}</span>` : ''}
            </div>
        </div>
    `
        )
        .join('');
}

function initLetterList() {
    renderLetterButtons();
    const container = document.getElementById('letterButtons');
    const resultEl = document.getElementById('letterResult');
    if (!container) return;
    container.addEventListener('click', (e) => {
        const btn = e.target.closest('.letter-btn');
        if (!btn) return;
        const letter = btn.getAttribute('data-letter');
        showWordsByLetter(letter);
    });
    // Başlangıçta seçili harf yok; placeholder gösterilir
    if (resultEl) {
        resultEl.innerHTML = '<p class="placeholder">Yukarıdan bir harf seçin.</p>';
    }
}

let currentColor = '';

function initArabicKeyboard() {
    document.querySelectorAll('.arabic-keyboard').forEach((keyboard) => {
        const swatches = keyboard.querySelectorAll('.color-swatch');
        swatches.forEach(swatch => {
            const color = swatch.getAttribute('data-color');
            swatch.style.backgroundColor = color;
            swatch.addEventListener('click', () => {
                const isActive = swatch.classList.contains('active');
                swatches.forEach(s => s.classList.remove('active'));
                if (isActive) {
                    currentColor = '';
                } else {
                    swatch.classList.add('active');
                    currentColor = color;
                }
            });
        });

        keyboard.querySelectorAll('.key[data-action="toggle-colors"]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const panel = keyboard.querySelector('.keyboard-color-panel');
                if (panel) panel.hidden = !panel.hidden;
            });
        });

        keyboard.querySelectorAll('.key[data-char]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const input = getActiveInput();
                const char = btn.getAttribute('data-char');
                
                if (input && input.isContentEditable) {
                    input.focus();
                    if (currentColor) {
                        document.execCommand('insertHTML', false, `<span style="color: ${currentColor}">${char}</span>`);
                    } else {
                        document.execCommand('insertHTML', false, char);
                    }
                } else {
                    insertAtCursor(input, char);
                }
            });
        });

        keyboard.querySelectorAll('.key[data-action="backspace"]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const input = getActiveInput();
                if (!input) return;
                
                if (input.isContentEditable) {
                    input.focus();
                    document.execCommand('delete', false, null);
                } else {
                    const start = input.selectionStart || 0;
                    const end = input.selectionEnd || 0;
                    if (start === 0 && end === 0) return;
                    const value = input.value || '';
                    const delStart = start === end ? Math.max(0, start - 1) : start;
                    const delEnd = start === end ? start : end;
                    input.value = value.slice(0, delStart) + value.slice(delEnd);
                    input.setSelectionRange(delStart, delStart);
                    input.focus();
                    if (input.id === 'searchInput') handleSearch();
                }
            });
        });

        keyboard.querySelectorAll('.key[data-action="toggle-symbols"]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const panel = keyboard.querySelector('.keyboard-symbols-panel');
                if (panel) panel.hidden = !panel.hidden;
            });
        });
    });
}

function initAddSectionKeyboardToggle() {
    const toggleBtn = document.getElementById('addSectionKbdToggle');
    const keyboardAdd = document.getElementById('arabicKeyboardAdd');
    if (!toggleBtn || !keyboardAdd) return;

    toggleBtn.addEventListener('click', () => {
        const isHidden = keyboardAdd.hidden;
        keyboardAdd.hidden = !isHidden;
        toggleBtn.textContent = isHidden ? '⌨ Klavyeyi gizle' : '⌨ Arapça klavye';
        if (isHidden) {
            document.getElementById('arabicWord').focus();
        }
    });
}

function init() {
    initAuth();

    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    const addForm = document.getElementById('addForm');
    const addSection = document.querySelector('.add-section');

    initArabicKeyboard();
    initAddSectionKeyboardToggle();
    initLetterList();

    document.addEventListener('click', (e) => {
        const card = e.target.closest('.entry-card[data-entry-index]');
        if (!card) return;
        const i = parseInt(card.getAttribute('data-entry-index'), 10);
        if (isNaN(i) || !lastRenderedEntries[i]) return;
        showEntryDetail(lastRenderedEntries[i]);
    });

    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter') return;
        const card = e.target.closest('.entry-card[data-entry-index]');
        if (!card) return;
        const i = parseInt(card.getAttribute('data-entry-index'), 10);
        if (isNaN(i) || !lastRenderedEntries[i]) return;
        showEntryDetail(lastRenderedEntries[i]);
    });

    const detailClose = document.getElementById('entryDetailClose');
    if (detailClose) detailClose.addEventListener('click', hideEntryDetail);
    const detailEdit = document.getElementById('entryDetailEdit');
    if (detailEdit) detailEdit.addEventListener('click', startEditCurrentEntry);
    const detailDelete = document.getElementById('entryDetailDelete');
    if (detailDelete) detailDelete.addEventListener('click', deleteCurrentEntry);
    const cancelEditBtn = document.getElementById('addFormCancelEdit');
    if (cancelEditBtn) cancelEditBtn.addEventListener('click', () => { cancelEditMode(); addForm.reset(); });

    if (searchInput) {
        searchInput.addEventListener('input', handleSearch);
        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                handleSearch();
            }
        });
    }
    if (searchBtn) searchBtn.addEventListener('click', handleSearch);

    if (addForm) {
        addForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const arabicInput = document.getElementById('arabicWord');
            const arabic = arabicInput.isContentEditable ? arabicInput.innerHTML.trim() : arabicInput.value.trim();
            const turkish = document.getElementById('turkishWord').value.trim();
            const type = document.getElementById('wordType').value;
            const verses = (document.getElementById('quranVerses').value || '').trim();
            const example = (document.getElementById('exampleSentence').value || '').trim();

            if (!stripHtml(arabic).trim() || !turkish) {
                showMessage(addSection, 'Lütfen Arapça ve Türkçe alanlarını doldurun.', 'error');
                return;
            }

            const dict = getDictionary();
            if (currentEditEntry) {
                const idx = dict.findIndex(
                    (e) => e.arabic === currentEditEntry.arabic && e.turkish === currentEditEntry.turkish
                );
                if (idx !== -1) {
                    dict[idx] = { arabic, turkish, type, verses, example };
                    saveDictionary(dict);
                }
                cancelEditMode();
                addForm.reset();
                if (arabicInput.isContentEditable) arabicInput.innerHTML = '';
                document.getElementById('addFormCancelEdit').hidden = true;
                showMessage(addSection, 'Kelime güncellendi.', 'success');
            } else {
                dict.unshift({ arabic, turkish, type, verses, example });
                saveDictionary(dict);
                addForm.reset();
                if (arabicInput.isContentEditable) arabicInput.innerHTML = '';
                showMessage(addSection, 'Kelime başarıyla eklendi.', 'success');
            }
            handleSearch();
            renderLetterButtons();
        });
    }

    const arabicWord = document.getElementById('arabicWord');
    if (arabicWord) {
        arabicWord.addEventListener('paste', (e) => {
            if (arabicWord.isContentEditable) {
                e.preventDefault();
                const text = (e.originalEvent || e).clipboardData.getData('text/plain');
                document.execCommand('insertText', false, text);
            }
        });
    }
}

document.addEventListener('DOMContentLoaded', init);
