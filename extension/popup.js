document.getElementById('settings-btn').addEventListener('click', () => {
  chrome.runtime.openOptionsPage();
});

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

  // Get Settings
  const settings = await new Promise(resolve => {
    chrome.storage.sync.get({
      openaiApiKey: '',
      openaiModel: 'gpt-4o'
    }, resolve);
  });

  if (!settings.openaiApiKey) {
    alert('Please set your OpenAI API Key in settings first.');
    chrome.runtime.openOptionsPage();
    btn.disabled = false;
    btnText.textContent = 'Run Scan';
    loader.style.display = 'none';
    return;
  }

  // Extract content from page
  const [{ result: pageData }] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => ({
      title: document.title,
      text: document.body.innerText.slice(0, 5000), 
      links: Array.from(document.querySelectorAll('a')).map(a => a.href)
    })
  });

  try {
    const criticalLinks = (pageData.links || []).filter(l => 
        l?.includes("policy") || l?.includes("shipping") || l?.includes("refund") || 
        l?.includes("terms") || l?.includes("contact") || l?.includes("about")
    ).slice(0, 5);

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${settings.openaiApiKey}`
      },
      body: JSON.stringify({ 
        model: settings.openaiModel,
        messages: [
          {
            role: "system",
            content: `You are an advanced AI Risk Analysis System for payment processors. 
            Analyze the following merchant website data and return ONLY a JSON object with the following structure:
            {
              "decision": "APPROVE | APPROVE WITH MONITORING | REQUEST MORE INFO | REJECT",
              "risk_score": 0-100,
              "summary": "Short analysis summary",
              "red_flags": ["string"],
              "positive_signals": ["string"]
            }
            Follow the 7-step analysis framework:
            1. Crawl analysis.
            2. Data extraction.
            3. Classification.
            4. Multi-layer Analysis (Policy, Product, Trust).
            5. Red Flag Detection.
            6. Scoring (Weights: 30% Policy, 30% Product, 40% Trust).
            7. Final Decision.`
          },
          {
            role: "user",
            content: `Analyze the following merchant website data for URL: ${url}
            Title: ${pageData.title}
            Extracted Text: ${pageData.text}
            Discovered Critical Links: ${criticalLinks.join(", ")}`
          }
        ],
        response_format: { type: "json_object" }
      })
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'OpenAI API Error');
    }

    const data = await response.json();
    const result = JSON.parse(data.choices[0].message.content);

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
    alert('Analysis failed: ' + error.message);
  } finally {
    btn.disabled = false;
    btnText.textContent = 'Run Scan';
    loader.style.display = 'none';
  }
});
