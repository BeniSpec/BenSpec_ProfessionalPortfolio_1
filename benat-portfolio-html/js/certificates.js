/* ===========================
   BENAT PORTFOLIO — certificates.js
   Public certificate gallery + Owner-only Admin Mode
   =========================== */

(function () {
    "use strict";

    /* ---------------------------------------------
       CONFIG
       ---------------------------------------------
       Change ADMIN_PASSCODE to whatever you like before
       publishing the site. This is a light deterrent only —
       since this is a static site, anyone who reads the source
       could find it. Don't reuse a password you use elsewhere.
    --------------------------------------------- */
    const ADMIN_PASSCODE = "benat2026";
    const STORAGE_KEY = "benat_portfolio_certificates";
    const SESSION_KEY = "benat_portfolio_admin_unlocked";

    /* ---------------------------------------------
       SEED DATA
       Shown to every visitor out of the box. Replace or
       remove these once you've added your real certificates.
       This is what ships in the exported file too.
    --------------------------------------------- */
    const SEED_CERTIFICATES = [
        {
            id: "seed-1",
            title: "Data Science Fellowship",
            issuer: "ALX",
            date: "2026",
            image: "images/cert-placeholder.svg"
        }
    ];

    /* ---------------------------------------------
       STATE
    --------------------------------------------- */
    let certificates = loadCertificates();
    let isAdmin = sessionStorage.getItem(SESSION_KEY) === "true";

    /* ---------------------------------------------
       DOM REFS
    --------------------------------------------- */
    const certGrid = document.getElementById("certGrid");
    const certEmptyState = document.getElementById("certEmptyState");

    const adminUnlockBtn = document.getElementById("adminUnlockBtn");
    const adminLoginModal = document.getElementById("adminLoginModal");
    const adminLoginClose = document.getElementById("adminLoginClose");
    const adminPasscodeInput = document.getElementById("adminPasscode");
    const adminLoginError = document.getElementById("adminLoginError");
    const adminLoginSubmit = document.getElementById("adminLoginSubmit");

    const adminPanel = document.getElementById("adminPanel");
    const adminLogoutBtn = document.getElementById("adminLogoutBtn");
    const certUploadForm = document.getElementById("certUploadForm");
    const certTitleInput = document.getElementById("certTitleInput");
    const certIssuerInput = document.getElementById("certIssuerInput");
    const certDateInput = document.getElementById("certDateInput");
    const certFileInput = document.getElementById("certFileInput");
    const certUploadMessage = document.getElementById("certUploadMessage");

    const adminCertList = document.getElementById("adminCertList");
    const adminCertCount = document.getElementById("adminCertCount");
    const exportCertsBtn = document.getElementById("exportCertsBtn");
    const importCertsInput = document.getElementById("importCertsInput");

    const lightbox = document.getElementById("certLightbox");
    const lightboxImg = document.getElementById("certLightboxImg");
    const lightboxTitle = document.getElementById("certLightboxTitle");
    const lightboxMeta = document.getElementById("certLightboxMeta");
    const lightboxDownload = document.getElementById("certLightboxDownload");
    const lightboxClose = document.getElementById("certLightboxClose");

    /* ---------------------------------------------
       STORAGE HELPERS
    --------------------------------------------- */
    function loadCertificates() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return SEED_CERTIFICATES.slice();
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : SEED_CERTIFICATES.slice();
        } catch (err) {
            console.error("Could not read saved certificates:", err);
            return SEED_CERTIFICATES.slice();
        }
    }

    function saveCertificates() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(certificates));
        } catch (err) {
            console.error("Could not save certificates:", err);
            alert("Your browser couldn't save the certificate (storage might be full). Try exporting your list and clearing old entries.");
        }
    }

    /* ---------------------------------------------
       PUBLIC GALLERY RENDER
    --------------------------------------------- */
    function renderGallery() {
        certGrid.innerHTML = "";

        if (certificates.length === 0) {
            certEmptyState.classList.add("is-visible");
            return;
        }
        certEmptyState.classList.remove("is-visible");

        certificates.forEach((cert) => {
            const col = document.createElement("div");
            col.className = "col-md-6 col-lg-4 reveal active";

            col.innerHTML = `
                <div class="cert-card" data-id="${cert.id}">
                    <div class="cert-card-thumb">
                        <img src="${cert.image}" alt="${escapeHtml(cert.title)}" loading="lazy">
                    </div>
                    <div class="cert-card-body">
                        <h4>${escapeHtml(cert.title)}</h4>
                        <p class="cert-card-meta">
                            <i class="bi bi-award"></i> ${escapeHtml(cert.issuer)}${cert.date ? " · " + escapeHtml(cert.date) : ""}
                        </p>
                    </div>
                </div>
            `;

            col.querySelector(".cert-card").addEventListener("click", () => openLightbox(cert));
            certGrid.appendChild(col);
        });
    }

    function escapeHtml(str) {
        const div = document.createElement("div");
        div.textContent = str == null ? "" : String(str);
        return div.innerHTML;
    }

    /* ---------------------------------------------
       LIGHTBOX (public — view & download)
    --------------------------------------------- */
    function openLightbox(cert) {
        lightboxImg.src = cert.image;
        lightboxImg.alt = cert.title;
        lightboxTitle.textContent = cert.title;
        lightboxMeta.textContent = cert.issuer + (cert.date ? " · " + cert.date : "");
        lightboxDownload.href = cert.image;
        lightboxDownload.setAttribute("download", cert.title.replace(/\s+/g, "_") + ".png");
        lightbox.classList.add("is-open");
        document.body.style.overflow = "hidden";
    }

    function closeLightbox() {
        lightbox.classList.remove("is-open");
        document.body.style.overflow = "";
    }

    lightboxClose.addEventListener("click", closeLightbox);
    lightbox.querySelector(".cert-lightbox-backdrop").addEventListener("click", closeLightbox);
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            closeLightbox();
            closeAdminLogin();
        }
    });

    /* ---------------------------------------------
       ADMIN — LOGIN MODAL
    --------------------------------------------- */
    function openAdminLogin() {
        adminLoginModal.classList.add("is-open");
        adminPasscodeInput.value = "";
        adminLoginError.textContent = "";
        setTimeout(() => adminPasscodeInput.focus(), 50);
    }

    function closeAdminLogin() {
        adminLoginModal.classList.remove("is-open");
    }

    adminUnlockBtn.addEventListener("click", () => {
        if (isAdmin) {
            openAdminPanel();
        } else {
            openAdminLogin();
        }
    });

    adminLoginClose.addEventListener("click", closeAdminLogin);
    adminLoginModal.querySelector(".admin-modal-backdrop").addEventListener("click", closeAdminLogin);

    function attemptLogin() {
        const value = adminPasscodeInput.value.trim();
        if (value === ADMIN_PASSCODE) {
            isAdmin = true;
            sessionStorage.setItem(SESSION_KEY, "true");
            closeAdminLogin();
            openAdminPanel();
        } else {
            adminLoginError.textContent = "That passcode isn't right. Try again.";
        }
    }

    adminLoginSubmit.addEventListener("click", attemptLogin);
    adminPasscodeInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") attemptLogin();
    });

    /* ---------------------------------------------
       ADMIN — PANEL
    --------------------------------------------- */
    function openAdminPanel() {
        adminUnlockBtn.classList.add("is-unlocked");
        adminPanel.classList.add("is-open");
        renderAdminList();
    }

    function closeAdminPanel() {
        adminPanel.classList.remove("is-open");
    }

    adminLogoutBtn.addEventListener("click", () => {
        isAdmin = false;
        sessionStorage.removeItem(SESSION_KEY);
        adminUnlockBtn.classList.remove("is-unlocked");
        closeAdminPanel();
    });

    function renderAdminList() {
        adminCertCount.textContent = certificates.length;

        if (certificates.length === 0) {
            adminCertList.innerHTML = `<p class="admin-cert-list-empty">No certificates yet — add your first one above.</p>`;
            return;
        }

        adminCertList.innerHTML = "";
        certificates.forEach((cert) => {
            const row = document.createElement("div");
            row.className = "admin-cert-row";
            row.innerHTML = `
                <img src="${cert.image}" alt="${escapeHtml(cert.title)}">
                <div class="admin-cert-row-info">
                    <strong>${escapeHtml(cert.title)}</strong>
                    <span>${escapeHtml(cert.issuer)}${cert.date ? " · " + escapeHtml(cert.date) : ""}</span>
                </div>
                <button class="admin-cert-row-delete" title="Remove">
                    <i class="bi bi-trash3"></i>
                </button>
            `;
            row.querySelector(".admin-cert-row-delete").addEventListener("click", () => {
                if (confirm(`Remove "${cert.title}"? This can't be undone.`)) {
                    certificates = certificates.filter((c) => c.id !== cert.id);
                    saveCertificates();
                    renderGallery();
                    renderAdminList();
                }
            });
            adminCertList.appendChild(row);
        });
    }

    /* ---------------------------------------------
       ADMIN — UPLOAD FORM
    --------------------------------------------- */
    certUploadForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const title = certTitleInput.value.trim();
        const issuer = certIssuerInput.value.trim();
        const date = certDateInput.value.trim();
        const file = certFileInput.files[0];

        if (!title || !issuer || !file) {
            showUploadMessage("Please fill in the title, issuer and choose an image.", false);
            return;
        }

        if (file.size > 3 * 1024 * 1024) {
            showUploadMessage("That image is a bit large for browser storage — try one under 3MB.", false);
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            const newCert = {
                id: "cert-" + Date.now(),
                title,
                issuer,
                date,
                image: reader.result // base64 data URL
            };
            certificates.unshift(newCert);
            saveCertificates();
            renderGallery();
            renderAdminList();
            certUploadForm.reset();
            showUploadMessage(`"${title}" was added. It's visible in the gallery now.`, true);
        };
        reader.onerror = () => {
            showUploadMessage("Couldn't read that file. Please try a different image.", false);
        };
        reader.readAsDataURL(file);
    });

    function showUploadMessage(text, success) {
        certUploadMessage.textContent = text;
        certUploadMessage.classList.toggle("is-success", success);
        certUploadMessage.classList.toggle("is-error", !success);
    }

    /* ---------------------------------------------
       ADMIN — EXPORT / IMPORT
       Lets the owner move certificates between browsers,
       or "publish" them by committing the exported file
       into the project as the new seed data.
    --------------------------------------------- */
    exportCertsBtn.addEventListener("click", () => {
        const blob = new Blob([JSON.stringify(certificates, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "benat-certificates.json";
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
    });

    importCertsInput.addEventListener("change", () => {
        const file = importCertsInput.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = () => {
            try {
                const parsed = JSON.parse(reader.result);
                if (!Array.isArray(parsed)) throw new Error("File doesn't contain a certificate list.");
                certificates = parsed;
                saveCertificates();
                renderGallery();
                renderAdminList();
                alert("Certificates imported successfully.");
            } catch (err) {
                alert("That file couldn't be read as a certificate list. Make sure it's a JSON file exported from this same panel.");
            }
            importCertsInput.value = "";
        };
        reader.readAsText(file);
    });

    /* ---------------------------------------------
       INIT
    --------------------------------------------- */
    renderGallery();
    if (isAdmin) {
        adminUnlockBtn.classList.add("is-unlocked");
    }
})();
