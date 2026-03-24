document.getElementById('scan-btn').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const url = tab.url;

  const btn = document.getElementById('scan-btn');
  const btnText = document.getElementById('btn-text');
  const loader = document.getElementById('btn-loader');
  const logs = document.getElementById('scan-logs');
  const resultsDiv = document.getElementById('results');

  // Reset UI
  btn.disabled = true;
  btnText.textContent = 'Analyzing...';
  loader.style.display = 'block';
  logs.style.display = 'block';
  resultsDiv.style.display = 'none';

  // Extract content from page
  const [{ result: pageData }] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => ({
      title: document.title,
      text: document.body.innerText.slice(0, 5000), // More context from extension
      links: Array.from(document.querySelectorAll('a')).map(a => a.href)
    })
  });

  try {
    const response = await fetch('http://localhost:3000/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        url,
        title: pageData.title,
        text: pageData.text,
        links: pageData.links
      })
    });

    if (!response.ok) throw new Error('Analysis failed');

    const result = await response.json();

    // Display Results
    document.getElementById('res-decision').textContent = result.decision;
    document.getElementById('res-url').textContent = new URL(url).hostname;
    document.getElementById('res-score').textContent = result.risk_score;
    document.getElementById('res-summary').textContent = result.summary;

    const redFlagsList = document.getElementById('res-red-flags');
    redFlagsList.innerHTML = '';
    (result.red_flags || []).forEach(f => {
      const li = document.createElement('li');
      li.textContent = `• ${f}`;
      redFlagsList.appendChild(li);
    });

    const posSignalsList = document.getElementById('res-positive-signals');
    posSignalsList.innerHTML = '';
    (result.positive_signals || []).forEach(f => {
      const li = document.createElement('li');
      li.textContent = `• ${f}`;
      posSignalsList.appendChild(li);
    });

    resultsDiv.style.display = 'block';
    logs.style.display = 'none';

  } catch (error) {
    console.error(error);
    alert('Analysis failed. Make sure the backend is running at http://localhost:3000');
  } finally {
    btn.disabled = false;
    btnText.textContent = 'Run Scan';
    loader.style.display = 'none';
  }
});
