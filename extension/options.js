// Saves options to chrome.storage
function save_options() {
  var apiKey = document.getElementById('api-key').value;
  var model = document.getElementById('model').value;
  chrome.storage.sync.set({
    openaiApiKey: apiKey,
    openaiModel: model
  }, function() {
    // Update status to let user know options were saved.
    var status = document.getElementById('status');
    status.className = 'status success show';
    setTimeout(function() {
      status.className = 'status';
    }, 1500);
  });
}

// Restores select box and checkbox state using the preferences
// stored in chrome.storage.
function restore_options() {
  chrome.storage.sync.get({
    openaiApiKey: '',
    openaiModel: 'gpt-4o'
  }, function(items) {
    document.getElementById('api-key').value = items.openaiApiKey;
    document.getElementById('model').value = items.openaiModel;
  });
}
document.addEventListener('DOMContentLoaded', restore_options);
document.getElementById('save').addEventListener('click', save_options);
