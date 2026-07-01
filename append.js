// Ice Physics Scrollbar
const scrollBox = document.querySelector('.page-scroll');
const iceTrack = document.getElementById('iceScrollTrack');
const iceThumb = document.getElementById('iceScrollThumb');

if (scrollBox && iceTrack && iceThumb) {
  let isDragging = false;
  let startY = 0;
  let currentThumbY = 0;
  let lastThumbY = 0;
  let velocity = 0;
  let animationFrameId = null;

  function updateScroll() {
    const trackH = iceTrack.offsetHeight;
    const thumbH = iceThumb.offsetHeight;
    const maxThumbY = trackH - thumbH;
    const maxScroll = scrollBox.scrollHeight - scrollBox.clientHeight;
    
    if (maxThumbY <= 0 || maxScroll <= 0) return;
    const ratio = currentThumbY / maxThumbY;
    scrollBox.scrollTop = ratio * maxScroll;
  }

  function applyPhysics() {
    if (isDragging) return;
    
    // Slippery ice friction (momentum decays slowly)
    velocity *= 0.95; 
    
    if (Math.abs(velocity) > 0.1) {
      currentThumbY += velocity;
      
      const maxThumbY = iceTrack.offsetHeight - iceThumb.offsetHeight;
      if (currentThumbY < 0) {
        currentThumbY = 0;
        velocity *= -0.5; // slight bounce off top wall
      } else if (currentThumbY > maxThumbY) {
        currentThumbY = maxThumbY;
        velocity *= -0.5; // slight bounce off bottom wall
      }
      
      iceThumb.style.transform = `translateY(${currentThumbY}px)`;
      updateScroll();
      
      animationFrameId = requestAnimationFrame(applyPhysics);
    }
  }

  iceThumb.addEventListener('pointerdown', (e) => {
    isDragging = true;
    startY = e.clientY - currentThumbY;
    velocity = 0;
    if (animationFrameId) cancelAnimationFrame(animationFrameId);
    iceThumb.setPointerCapture(e.pointerId);
  });

  iceThumb.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const newY = e.clientY - startY;
    
    const maxThumbY = iceTrack.offsetHeight - iceThumb.offsetHeight;
    lastThumbY = currentThumbY;
    currentThumbY = Math.max(0, Math.min(newY, maxThumbY));
    
    // Track momentum
    velocity = currentThumbY - lastThumbY;
    
    iceThumb.style.transform = `translateY(${currentThumbY}px)`;
    updateScroll();
  });

  iceThumb.addEventListener('pointerup', (e) => {
    isDragging = false;
    iceThumb.releasePointerCapture(e.pointerId);
    // Let go! Kick off the momentum loop
    animationFrameId = requestAnimationFrame(applyPhysics);
  });

  // Sync scrollbar if scrolled normally (mouse wheel)
  scrollBox.addEventListener('scroll', () => {
    if (isDragging || Math.abs(velocity) > 0.1) return;
    const maxScroll = scrollBox.scrollHeight - scrollBox.clientHeight;
    if (maxScroll <= 0) return;
    
    const ratio = scrollBox.scrollTop / maxScroll;
    const maxThumbY = iceTrack.offsetHeight - iceThumb.offsetHeight;
    currentThumbY = ratio * maxThumbY;
    iceThumb.style.transform = `translateY(${currentThumbY}px)`;
  });
}
