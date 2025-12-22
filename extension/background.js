chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "AI_ANALYZE") {
    fetch("http://localhost:3001/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: message.text })
    })
      .then(res => res.json())
      .then(data => sendResponse({ ok: true, data }))
      .catch(err => {
        console.error("Background fetch failed", err);
        sendResponse({ ok: false });
      });

    return true; // 🔴 REQUIRED (keeps channel open)
  }
});
