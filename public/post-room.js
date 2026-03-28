document.addEventListener('DOMContentLoaded', function() {
  updateNavigation();

  const user = getCurrentUser();
  const authMessageDiv = document.getElementById('authCheckMessage');
  const form = document.getElementById('postRoomForm');

  if (!user) {
    authMessageDiv.className = 'form-message error';
    authMessageDiv.textContent = '✗ You must be logged in to post a room. Please login first.';
    authMessageDiv.style.display = 'block';

    const loginLink = document.createElement('p');
    loginLink.innerHTML = '<a class="link-primary" href="/login">Click here to login</a>';
    authMessageDiv.appendChild(loginLink);
    return;
  }

  if (user.role !== 'landlord') {
    authMessageDiv.className = 'form-message error';
    authMessageDiv.textContent = '✗ Only landlords can post rooms. Please create a landlord account.';
    authMessageDiv.style.display = 'block';

    const registerLink = document.createElement('p');
    registerLink.innerHTML = '<a class="link-primary" href="/login">Click here to create a landlord account</a>';
    authMessageDiv.appendChild(registerLink);
    return;
  }

  form.style.display = 'block';

  // Image tab handling
  const tabButtons = document.querySelectorAll('.tab-btn');
  const uploadTab = document.getElementById('uploadTab');
  const urlTab = document.getElementById('urlTab');
  const uploadArea = document.getElementById('imageUploadArea');
  const fileInput = document.getElementById('imageFileInput');
  const previewDiv = document.getElementById('imagePreview');
  const previewImg = document.getElementById('previewImg');
  let selectedImageData = null;

  const messageDiv = document.getElementById('formMessage');

  function showFormMessage(text, type) {
    messageDiv.className = `form-message ${type}`;
    messageDiv.style.display = 'block';
    messageDiv.textContent = text;
  }

  function clearFormMessage() {
    messageDiv.className = 'form-message';
    messageDiv.style.display = 'none';
    messageDiv.textContent = '';
  }

  function clearImagePreview() {
    selectedImageData = null;
    fileInput.value = '';
    previewDiv.style.display = 'none';
    previewImg.src = '';
  }

  function switchImageTab(tab) {
    tabButtons.forEach(btn => btn.classList.remove('active'));
    document.querySelector(`.tab-btn[data-tab="${tab}"]`).classList.add('active');

    if (tab === 'upload') {
      uploadTab.style.display = 'block';
      urlTab.style.display = 'none';
      clearImagePreview();
      document.getElementById('imageUrl').value = '';
    } else {
      uploadTab.style.display = 'none';
      urlTab.style.display = 'block';
      clearImagePreview();
    }
  }

  tabButtons.forEach(button => {
    button.addEventListener('click', () => switchImageTab(button.dataset.tab));
  });

  fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) handleImageUpload(file);
  });

  uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('dragover');
  });

  uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('dragover');
  });

  uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      handleImageUpload(file);
    } else {
      showFormMessage('✗ Please drop an image file', 'error');
    }
  });

  function handleImageUpload(file) {
    if (file.size > 5 * 1024 * 1024) {
      showFormMessage('✗ Image must be less than 5MB', 'error');
      return;
    }

    if (!file.type.startsWith('image/')) {
      showFormMessage('✗ Please select a valid image file', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      selectedImageData = e.target.result;
      previewImg.src = selectedImageData;
      previewDiv.style.display = 'block';
      clearFormMessage();
    };
    reader.readAsDataURL(file);
  }

  form.addEventListener('submit', async function(e) {
    e.preventDefault();
    clearFormMessage();

    let imageSource = selectedImageData || document.getElementById('imageUrl').value;
    if (!imageSource) {
      showFormMessage('✗ Please select an image or provide a URL', 'error');
      return;
    }

    const roomData = {
      title: document.getElementById('title').value,
      price: parseInt(document.getElementById('price').value, 10),
      location: document.getElementById('location').value,
      description: document.getElementById('description').value,
      image: imageSource,
      phone: document.getElementById('phone').value,
      whatsapp: document.getElementById('phone').value,
      amenities: document.getElementById('amenities').value
        ? document.getElementById('amenities').value.split(',').map(a => a.trim())
        : []
    };

    const submitBtn = form.querySelector('.btn-submit');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = '⏳ Posting...';
    submitBtn.disabled = true;

    try {
      const result = await createRoom(roomData);

      if (!result.success) {
        showFormMessage(`✗ ${result.error || 'Failed to post room'}`, 'error');
        return;
      }

      showFormMessage('✓ Room posted successfully! Redirecting to your listing...', 'success');
      form.reset();
      clearImagePreview();

      setTimeout(() => {
        window.location.href = `/room-details?id=${result.data.id}`;
      }, 2000);
    } catch (error) {
      showFormMessage(`✗ Error: ${error.message}`, 'error');
    } finally {
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
    }
  });
});