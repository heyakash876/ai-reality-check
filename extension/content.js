console.log("✅ AI Reality Check active");

let popupEl = null;

/* ===============================
   TEXT SELECTION HANDLER
================================ */
document.addEventListener("mouseup", () => {
    setTimeout(async () => {
        const selection = window.getSelection();
        if (!selection) return;

        const text = selection.toString().trim();
        if (!text) return;

        const finding = analyzeText(text);

        if (finding) {
            showPopup(finding);
        } else {
            // Show loading state
            showLoading();

            const aiResult = await aiFallback(text);

            if (aiResult) {
                showPopup({
                    name: "AI Warning",
                    severity: aiResult.risk ? "MEDIUM" : "LOW",
                    message: aiResult.message
                });
            } else {
                showPopup({
                    name: "AI Reality Check",
                    severity: "LOW",
                    message: "No obvious security or correctness risks detected."
                });
            }
        }
    }, 120);
});

/* ===============================
   STATIC RISK RULES
================================ */
const RISK_RULES = [
    {
        name: "Eval Usage",
        pattern: /\beval\s*\(/i,
        severity: "HIGH",
        message:
            "`eval()` executes arbitrary code and is unsafe in production environments."
    },
    {
        name: "TLS Verification Disabled",
        pattern: /NODE_TLS_REJECT_UNAUTHORIZED\s*=\s*["']?0["']?/i,
        severity: "HIGH",
        message:
            "Disabling TLS verification exposes you to man-in-the-middle attacks."
    },
    {
        name: "innerHTML Assignment",
        pattern: /\.innerHTML\s*=/i,
        severity: "MEDIUM",
        message:
            "Using innerHTML can lead to XSS vulnerabilities if input is not sanitized."
    }
];

function analyzeText(text) {
    return RISK_RULES.find(rule => rule.pattern.test(text)) || null;
}

/* ===============================
   AI FALLBACK (BACKGROUND)
================================ */
function aiFallback(text) {
    return new Promise(resolve => {
        chrome.runtime.sendMessage(
            { type: "AI_ANALYZE", text },
            response => {
                if (!response || !response.ok) {
                    resolve(null);
                } else {
                    try {
                        resolve(JSON.parse(response.data.result));
                    } catch (e) {
                        resolve(null);
                    }
                }
            }
        );
    });
}

/* ===============================
   POPUP UI
================================ */
function showPopup(finding) {
    removePopup();

    popupEl = document.createElement("div");
    popupEl.id = "ai-reality-check-popup";
    popupEl.classList.add(finding.severity.toLowerCase());

    popupEl.innerHTML = `
    <div style="font-weight:600;margin-bottom:6px;">
      ${finding.severity === "HIGH" ? "⚠️" : "ℹ️"} ${finding.name}
    </div>
    <div style="font-size:13px; line-height: 1.5;">
      ${parseMarkdown(finding.message)}
    </div>
    <div style="
        display:flex; justify-content:space-between; align-items:center; margin-top:10px;
    ">
        <div style="font-size:11px;opacity:0.7;">
            Severity: ${finding.severity}
        </div>
        <div style="display:flex; gap:8px;">
            <button id="arc-copy" class="arc-btn" style="
                background:rgba(255,255,255,0.1); border:none; color:white; padding:4px 8px; border-radius:6px; cursor:pointer;
            ">Copy</button>
            <button id="arc-close" class="arc-btn" style="
                background:rgba(255,255,255,0.1); border:none; color:white; padding:4px 8px; border-radius:6px; cursor:pointer;
            ">Dismiss</button>
        </div>
    </div>
  `;

    // Prevent popup clicks from re-triggering selection
    popupEl.addEventListener("mousedown", e => e.stopPropagation());
    popupEl.addEventListener("mouseup", e => e.stopPropagation());
    popupEl.addEventListener("click", e => e.stopPropagation());

    document.body.appendChild(popupEl);

    // Position finding
    popupEl.style.position = "fixed";
    popupEl.style.top = "20px";
    popupEl.style.right = "20px";
    popupEl.style.zIndex = "2147483647";
    popupEl.style.background = "#111827";
    popupEl.style.color = "#f9fafb";
    popupEl.style.padding = "14px";
    popupEl.style.borderRadius = "10px";
    popupEl.style.maxWidth = "320px";

    document.getElementById("arc-close").onclick = removePopup;

    document.getElementById("arc-copy").onclick = () => {
        navigator.clipboard.writeText(finding.message);
        const btn = document.getElementById("arc-copy");
        btn.textContent = "Copied!";
        setTimeout(() => btn.textContent = "Copy", 1500);
    };
}

function showLoading() {
    removePopup();
    popupEl = document.createElement("div");
    popupEl.id = "ai-reality-check-popup";
    popupEl.className = "arc-scanning";

    popupEl.innerHTML = `
        <div style="display:flex; align-items:center; gap:10px;">
            <div class="pulse-circle"></div>
            <div style="font-weight:500;">Scanning...</div>
        </div>
    `;

    popupEl.style.position = "fixed";
    popupEl.style.top = "20px";
    popupEl.style.right = "20px";
    popupEl.style.zIndex = "2147483647";
    popupEl.style.background = "#111827";
    popupEl.style.color = "#f9fafb";
    popupEl.style.padding = "12px 16px";
    popupEl.style.borderRadius = "30px"; // Pill shape
    popupEl.style.boxShadow = "0 10px 25px rgba(0,0,0,0.4)";
    popupEl.style.border = "1px solid rgba(255,255,255,0.1)";

    document.body.appendChild(popupEl);
}

function parseMarkdown(text) {
    if (!text) return "";
    return text
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>');
}

function removePopup() {
    if (popupEl) {
        popupEl.remove();
        popupEl = null;
    }
}
